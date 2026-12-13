import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const sharing = require('../src/sharing.js');

const ROOT = path.resolve(import.meta.dirname, '..');
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const readmeMd = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');

function assertCaseExactFileExists(relPath) {
  const cleanRel = relPath.replace(/^\.\//, '');
  const fullPath = path.join(ROOT, cleanRel);
  assert.equal(fs.existsSync(fullPath), true, `Missing referenced asset: ${relPath}`);
  const actualName = path.basename(fs.realpathSync.native(fullPath));
  assert.equal(actualName, path.basename(cleanRel), `Case mismatch for asset: ${relPath}`);
}

describe('Festive-Zen HTML, accessibility, SEO, and assets', () => {
  it('resolves all referenced local media, script, and image assets with exact case', () => {
    const htmlRefs = [...indexHtml.matchAll(/(?:src|poster)="(\.\/[^"]+)"/g)].map((m) => m[1]);
    assert.ok(htmlRefs.length >= 4, 'Expected at least 4 local asset references in index.html');
    for (const ref of htmlRefs) {
      assertCaseExactFileExists(ref);
    }
    assertCaseExactFileExists('./desktop-preview.png');
    assert.ok(readmeMd.includes('desktop-preview.png'));
  });

  it('allows pinch-zoom and includes Open Graph & Twitter SEO metadata', () => {
    assert.match(indexHtml, /<html lang="en">/);
    assert.doesNotMatch(indexHtml, /user-scalable=no/i);
    assert.doesNotMatch(indexHtml, /maximum-scale=1\.0/i);
    assert.match(indexHtml, /<meta name="description"/);
    assert.match(indexHtml, /<meta property="og:title"/);
    assert.match(indexHtml, /<meta property="og:image" content="\.\/diwali-poster\.jpg"/);
    assert.match(indexHtml, /<meta name="twitter:card"/);
  });

  it('builds linkBox without innerHTML string interpolation', () => {
    assert.doesNotMatch(indexHtml, /linkBox\.innerHTML\s*=/);
    assert.match(indexHtml, /document\.createElement\("a"\)/);
  });
});

describe('FestiveSharing helper functions', () => {
  it('normalizes sender names with max-length clamp and default fallback', () => {
    assert.equal(sharing.formatSenderName('  aditthan  '), 'ADITTHAN');
    assert.equal(sharing.formatSenderName('   '), 'ADITTHAN');
    assert.equal(sharing.formatSenderName(null), 'ADITTHAN');
    const longName = 'A'.repeat(60);
    assert.equal(sharing.formatSenderName(longName).length, sharing.MAX_NAME_LENGTH);
  });

  it('builds encoded share URLs stripping stale query strings', () => {
    const url = sharing.buildShareUrl('https://festive-zen.vercel.app/?old=1', 'Priya & Raj');
    assert.equal(url, 'https://festive-zen.vercel.app/?name=Priya%20%26%20Raj');
  });

  it('builds valid WhatsApp share intents with encoded greeting and URL', () => {
    const wa = sharing.buildWhatsAppShareUrl('https://festive-zen.vercel.app/', 'Karthik');
    assert.ok(wa.startsWith('https://api.whatsapp.com/send?text='));
    const decoded = decodeURIComponent(wa.split('text=')[1]);
    assert.match(decoded, /HAPPY DIWALI FROM KARTHIK/);
    assert.match(decoded, /https:\/\/festive-zen\.vercel\.app\/\?name=Karthik/);
  });
});
