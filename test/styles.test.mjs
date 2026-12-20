import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';

const prefix = '/skull-king-scorer/';
const pages = [
  ['', '.seascape'],
  ['new-game/', '.mode'],
  ['players/', '.counts'],
  ['game/', '#round-switcher'],
  ['results/', '.victory'],
];

for (const [path, selector] of pages) {
  test(`${prefix}${path} renders with no external stylesheet requests`, t => {
    const file = new URL(`../public/${path}index.html`, import.meta.url);
    // jsdom loads no subresources, so a cached or missing CSS response cannot help.
    const { window } = new JSDOM(readFileSync(file, 'utf8'));
    t.after(() => window.close());
    const { document } = window;
    const style = selector => window.getComputedStyle(document.querySelector(selector));
    assert.equal(style('html').getPropertyValue('--sea').trim(), '#051c27');
    assert.equal(style('.symbols').display, 'none');
    assert.equal(style('[data-help] svg').width, '1.3em');
    if (!path) assert.equal(style('#new-game-button').background, 'var(--gold)');
    const rules = [...document.styleSheets].flatMap(sheet => [...sheet.cssRules]);
    assert.ok(rules.some(rule => rule.selectorText === selector), `Missing ${selector}`);
    assert.equal(document.querySelector('link[rel="stylesheet"]'), null);

    const styles = [...document.querySelectorAll('style')].map(el => el.textContent).join('\n');
    const assets = [...styles.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)].map(match => match[1]);
    assert.ok(assets.some(url => url.endsWith('.woff2')));
    assert.ok(assets.some(url => url.endsWith('moonrise.webp')));
    for (const url of assets) {
      assert.ok(url.startsWith(prefix + 'assets/'), url);
      assert.ok(existsSync(new URL('../public/' + url.slice(prefix.length), import.meta.url)), url);
    }
  });
}
