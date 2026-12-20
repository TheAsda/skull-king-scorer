import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, test } from 'node:test';
import { JSDOM } from 'jsdom';

// Exercise the built page, templates and event handlers together.
const asset = path => readFileSync(new URL('../public/' + path, import.meta.url), 'utf8');
const { window } = new JSDOM(asset('game/index.html'), {
  url: 'https://example.test/skull-king-scorer/game/',
  runScripts: 'outside-only',
});
after(() => window.close());
const { document, location, history, localStorage } = window;
const initialBody = document.body.innerHTML;
window.eval(asset('scripts/nunjucks-slim.min.js'));
window.eval(asset('scripts/templates.js'));
Object.assign(globalThis, { window, document, location, history, nunjucks: window.nunjucks });
Object.defineProperty(globalThis, 'localStorage', { value: localStorage });

// jsdom has no modal or scrolling implementation.
window.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
window.HTMLDialogElement.prototype.close = function () {
  if (!this.open) return;
  this.open = false;
  this.dispatchEvent(new window.Event('close'));
};
window.HTMLElement.prototype.scrollIntoView = () => {};

const { GameData, roundStatus } = await import('../public/scripts/game-data.js');
const element = selector => document.querySelector(selector);
const takes = () => GameData.state.rounds[0].map(seat => seat.take);
function click(selector) {
  const button = element(selector);
  assert.ok(button && !button.disabled && !button.closest('[hidden]'), selector);
  button.click();
}

function type(digits) {
  for (const key of digits) {
    assert.ok(element('#picker').open);
    document.activeElement.dispatchEvent(new window.KeyboardEvent('keydown', {
      key, bubbles: true, cancelable: true,
    }));
  }
}

async function start(t, cards) {
  document.body.innerHTML = initialBody;
  GameData.startGame(['Аня', 'Саша', 'Лиза'], [cards]);
  const id = encodeURIComponent(t.name);
  await import(`../public/scripts/shared.js?${id}`);
  await import(`../public/scripts/game.js?${id}`);
  click('#next');
}

test('one and zero go to different players when ten is unavailable', async t => {
  await start(t, 10);
  type('300');
  click('#next');
  type('3');
  assert.equal(element('#numbers [value="10"]').disabled, true);
  type('10');
  assert.deepEqual(takes(), [3, 1, 0]);
  assert.equal(element('#picker').open, false);
});

test('typing ten still records a single bid or trick count when available', async t => {
  await start(t, 10);
  type('1000');
  assert.deepEqual(GameData.state.rounds[0].map(seat => seat.bet), [10, 0, 0]);
  click('#next');
  type('1000');
  assert.deepEqual(takes(), [10, 0, 0]);
  assert.equal(roundStatus(0).valid, true);
});

test('clearing a bid locks the trick picker until the missing bid is restored', async t => {
  await start(t, 5);
  type('500');
  click('#next');
  type('5');
  click('#picker [data-close]');
  click('[data-seat="2"] [data-entry="bet"]');
  click('#clear');
  const tricks = document.querySelectorAll('[data-entry="take"]');
  assert.ok([...tricks].every(button => button.disabled));
  tricks[0].click();
  assert.equal(element('#picker').open, false);
  assert.deepEqual(takes(), [5, null, null]);
  click('#next');
  type('0');
  click('#next');
  click('#zero-rest');
  assert.deepEqual(takes(), [5, 0, 0]);
  assert.equal(roundStatus(0).valid, true);
});
