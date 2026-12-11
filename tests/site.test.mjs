import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { site } from '../src/site.js';

const root = resolve('dist');
const pages = ['index.html', 'privacy/index.html', 'termsOfService.html', '404.html'];
const html = (file) => (existsSync(resolve(root, file)) ? readFileSync(resolve(root, file), 'utf8') : '');
const visible = (document) => document
  .replace(/<script[\s\S]*?<\/script>/g, '')
  .replace(/<style[\s\S]*?<\/style>/g, '')
  .replace(/<[^>]*>/g, '')
  .replaceAll('&amp;', '&')
  .replaceAll('&lt;', '<')
  .replaceAll('&gt;', '>')
  .replaceAll('&quot;', '"')
  .replaceAll('&rsquo;', '\u2019')
  .replaceAll('&mdash;', '\u2014');

const allowedRemote = new Set([
  `mailto:${site.email}`,
  `https://${site.domain}/`,
  `https://${site.domain}/privacy/`,
  `https://${site.domain}/termsOfService.html`,
  `https://${site.domain}/404.html`,
  site.store,
  'https://reportaproblem.apple.com',
]);

test('pages are BlinkAway Cleaner documents', () => {
  assert.equal(site.store, 'https://apps.apple.com/app/id0000000000');
  for (const file of pages) {
    const doc = html(file);
    assert.ok(doc, `missing ${file}`);
    assert.match(doc, /<html lang="en"/);
    assert.ok(doc.includes('data-site="blinkaway-cleaner"'));
    assert.ok(doc.includes(site.name));
    assert.match(doc, /<main[\s>]/);
    assert.match(doc, /<h1[\s>]/);
    assert.doesNotMatch(doc, /Tydi|Dupefix|App name|Via Scope|Sayvia|RoamScope|Tossly|Voxio|19151010382@163\.com|19353540212@163\.com|6831053000/i);
    assert.match(doc, /(?:©|&copy;)2026 BlinkAway Cleaner/);
    assert.ok(doc.includes(`href="mailto:${site.email}"`));
  }
  assert.ok(html('index.html').includes(`href="https://${site.domain}/"`));
  assert.ok(html('privacy/index.html').includes(`href="https://${site.domain}/privacy/"`));
  assert.ok(html('termsOfService.html').includes(`href="https://${site.domain}/termsOfService.html"`));
});

test('homepage is the artwork with the download badge', () => {
  const doc = html('index.html').replace(/<script[\s\S]*?<\/script>/g, '');
  assert.equal((doc.match(/<img\b/g) ?? []).length, 1);
  assert.match(doc, new RegExp(`src="${site.image}"`));
  assert.match(doc, /alt="[^"]*Smart Cleanup[^"]*"/);
  assert.match(doc, new RegExp(`width="${site.width}"`));
  assert.match(doc, new RegExp(`height="${site.height}"`));
  const badges = [...doc.matchAll(/<a\b[^>]*class="store-hotspot"[^>]*>/g)];
  assert.equal(badges.length, 1);
  const [anchor] = badges[0];
  assert.ok(anchor.includes(`href="${site.store}"`));
  assert.ok(anchor.includes(`aria-label="View ${site.name} on the App Store."`));
  assert.match(anchor, /left:[^;]+%/);
  assert.match(anchor, /top:[^;]+%/);
  assert.doesNotMatch(doc, /id="store-note"/);
  assert.match(doc, /href="\/privacy\/"/);
  assert.match(doc, /href="\/termsOfService\.html"/);
  assert.ok(existsSync(resolve(root, 'images/blinkaway-cleaner.webp')));
  for (const badge of site.badges) {
    assert.ok(badge.x >= 0 && badge.x + badge.width <= site.width);
    assert.ok(badge.y >= badge.height / 2 && badge.y + badge.height / 2 <= site.height);
  }
});

test('privacy policy keeps the supplied page and works without JavaScript', () => {
  const doc = html('privacy/index.html');
  assert.doesNotMatch(doc, /<script\b|<link[^>]*rel="stylesheet"/);
  assert.equal((doc.match(/<h1[\s>]/g) ?? []).length, 1);
  assert.equal((doc.match(/<h2[\s>]/g) ?? []).length, 6);
  assert.match(doc, /<a href="\/privacy\/" aria-current="page">/);
  const text = visible(doc);
  for (const phrase of [
    'BlinkAway Cleaner Privacy Policy',
    'Last updated: November 10, 2026',
    '1. We do not collect personal information',
    '2. Use and sharing of data',
    '3. Cookies and similar technologies',
    '4. Data security',
    '5. Changes to this policy',
    '6. Contact us',
    site.email,
  ]) {
    assert.ok(text.includes(phrase), `missing privacy text: ${phrase}`);
  }
  assert.ok(doc.includes(`href="mailto:${site.email}"`));
  assert.ok(doc.includes('href="/termsOfService.html"'));
  assert.ok(doc.includes('href="/"'));
  assert.doesNotMatch(doc, /href="privacy\.html"|href="privacy-en\.html"|href="termsOfService\.html"/);
});

test('terms keep the supplied page and work without JavaScript', () => {
  const doc = html('termsOfService.html');
  assert.doesNotMatch(doc, /<script\b|<link[^>]*rel="stylesheet"/);
  assert.equal((doc.match(/<h1[\s>]/g) ?? []).length, 1);
  assert.equal((doc.match(/<h2[\s>]/g) ?? []).length, 12);
  assert.match(doc, /<a href="\/termsOfService\.html" aria-current="page">/);
  const text = visible(doc);
  for (const phrase of [
    'BlinkAway Cleaner Terms of Service',
    'Last updated: November 13, 2026',
    '1. Acceptance of Terms',
    '2. Description of Service',
    '3. Subscription & Payment',
    '4. Pricing Changes',
    '5. Refund Policy',
    '12. Contact Us',
    site.email,
  ]) {
    assert.ok(text.includes(phrase), `missing terms text: ${phrase}`);
  }
  assert.ok(doc.includes(`href="mailto:${site.email}"`));
  assert.ok(doc.includes('href="/privacy/"'));
  assert.ok(doc.includes('href="/"'));
  assert.doesNotMatch(doc, /href="privacy\.html"|href="privacy-en\.html"/);
});

test('local links and the artwork resolve inside the build', () => {
  for (const file of pages) {
    const document = html(file);
    for (const [, target] of document.matchAll(/(?:href|src)="([^"]*)"/g)) {
      if (allowedRemote.has(target)) continue;
      assert.ok(target.startsWith('/') || target.startsWith('#'), `unexpected target ${target} in ${file}`);
      const [path, fragment] = target.split('#');
      const dest = !path ? file : path.endsWith('/') ? `${path.slice(1)}index.html` : path.slice(1);
      assert.ok(existsSync(resolve(root, dest)), `${file} missing ${target}`);
      if (fragment) assert.ok(html(dest).includes(`id="${fragment}"`), `${file} missing #${fragment}`);
    }
  }
});
