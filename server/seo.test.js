import test from 'node:test';
import assert from 'node:assert/strict';
import { resolve, render, sitemap, verificationCode } from './seo.js';

const site = { brand: 'Co', menu: [{ label: 'Products', link: '/products' }] };
const home = { tagline: 'Hello' };
const pages = [{ type: 'product', slug: 'crm', title: 'CRM $& </script>', summary: 'S', cover: '/a.jpg', blocks: [] }];
const shell = '<head><title>x</title>\n<meta name="description" content="x"></head><body><div id="root"></div></body>';

test('addresses resolve, redirect or 404', () => {
  assert.equal(resolve('/products/crm', pages, site, home).page.slug, 'crm');
  assert.equal(resolve('/crm', pages, site, home).redirect, '/products/crm');
  assert.equal(resolve('/nothing', pages, site, home).status, 404);
  assert.equal(resolve('/portal/x', pages, site, home).noindex, true);
});

test('page text is escaped and tags use the serving domain', () => {
  const out = render(shell, resolve('/products/crm', pages, site, home), 'https://example.test', { site, home });
  assert.match(out, /<link rel="canonical" href="https:\/\/example\.test\/products\/crm">/);
  assert.match(out, /<title>CRM \$&amp; &lt;\/script&gt; \| Co<\/title>/);
  assert.equal(out.match(/<\/script>/g).length, 1);
  assert.match(sitemap('https://example.test', pages), /<loc>https:\/\/example\.test\/products\/crm<\/loc>/);
});

test('verification code accepts the whole tag and rejects markup', () => {
  assert.equal(verificationCode('<meta name="google-site-verification" content="abcDEF123_-xyz" />'), 'abcDEF123_-xyz');
  assert.equal(verificationCode('"><script>'), '');
});
