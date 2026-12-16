/** Regresi timer/lifecycle HeroCarousel. Jalankan: node tests/hero-carousel.test.cjs */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// DOM kecil untuk menguji komponen asli dengan jam terkendali, tanpa menunggu nyata.
class Events {
  constructor() { this.listeners = new Map(); }
  addEventListener(type, handler) { if (!this.listeners.has(type)) this.listeners.set(type, new Set()); this.listeners.get(type).add(handler); }
  removeEventListener(type, handler) { this.listeners.get(type)?.delete(handler); }
  emit(type, event = {}) { for (const handler of this.listeners.get(type) || []) handler(event); }
}
class Node extends Events {
  constructor(className = '') {
    super(); this.className = className; this.children = []; this.dataset = {}; this.attrs = {};
    this.style = { setProperty(key, value) { this[key] = value; } };
    this.classList = {
      toggle: (name, on) => { const values = new Set(this.className.split(' ').filter(Boolean)); if (on) values.add(name); else values.delete(name); this.className = [...values].join(' '); },
      remove: name => this.classList.toggle(name, false),
      contains: name => this.className.split(' ').includes(name)
    };
  }
  get childElementCount() { return this.children.length; }
  get firstChild() { return this.children[0]; }
  setAttribute(name, value) { this.attrs[name] = value; }
  replaceChildren(...nodes) { this.children = nodes; nodes.forEach(node => node.parent = this); }
  insertBefore(node, before) { const index = this.children.indexOf(before); this.children.splice(index < 0 ? 0 : index, 0, node); node.parent = this; }
  remove() { this.parent.children = this.parent.children.filter(node => node !== this); }
  contains(node) { return !!node && (node === this || this.children.some(child => child.contains(node))); }
  matches() { return !!this.hover; }
  closest() { return this.dataset.slideIndex === undefined ? null : this; }
}
function setup({count = 3, motion = {}, reduced = false, hidden = false} = {}) {
  const timers = new Map(); let now = 0, timerId = 0;
  const document = new Events(); document.hidden = hidden; document.activeElement = null; document.createElement = () => new Node();
  const media = new Events(); media.matches = reduced;
  let observer;
  const context = vm.createContext({document, URL, URLSearchParams, getComputedStyle: () => ({backgroundImage:'linear-gradient(black,blue), url("old.jpg")'})});
  context.window = context;
  context.matchMedia = () => media;
  context.setTimeout = (handler, delay) => { const id = ++timerId; timers.set(id, {handler, due:now + delay}); return id; };
  context.clearTimeout = id => timers.delete(id);
  context.IntersectionObserver = class {
    constructor(callback) { this.callback = callback; observer = this; }
    observe() {}
    disconnect() { this.disconnected = true; }
  };
  for (const file of ['js/core/models.js','js/core/component.js','js/components/carousels.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context, {filename:file});
  const root = new Node(); const previous = new Node(), next = new Node(), dots = new Node();
  root.replaceChildren(new Node('hero-slide active'), new Node('hero-slide'), new Node('hero-slide'), previous, next, dots);
  root.querySelector = selector => ({'[data-hero-prev]':previous, '[data-hero-next]':next, '[data-hero-dots]':dots})[selector] || null;
  root.querySelectorAll = () => root.children.filter(node => node.classList.contains('hero-slide'));
  const items = Array.from({length:count}, (_, index) => ({id:'hero-' + index, image:'wallpaper-' + index + '.jpg', alt:'Wallpaper ' + index}));
  const hero = new context.BTC.HeroCarousel(root, items, motion).mount();
  observer.callback([{isIntersecting:true}]);
  function advance(ms) {
    const target = now + ms;
    while (true) {
      const pending = [...timers.entries()].filter(([, timer]) => timer.due <= target).sort((a,b) => a[1].due - b[1].due)[0];
      if (!pending) break;
      now = pending[1].due; timers.delete(pending[0]); pending[1].handler();
    }
    now = target;
  }
  return {hero, root, previous, next, dots, timers, document, media, observer, advance};
}
let passed = 0;
function test(name, run) { run(); passed++; console.log('PASS ' + name); }
test('banner otomatis 1 → 2 → 3 → 1 setiap enam detik dan indikator ikut berubah', () => {
  const {hero, dots, advance, timers} = setup();
  advance(5999); assert.equal(hero.model.index, 0);
  advance(1); assert.equal(hero.model.index, 1); assert.equal(dots.children[1].attrs['aria-current'], 'true');
  advance(6000); assert.equal(hero.model.index, 2);
  advance(6000); assert.equal(hero.model.index, 0); assert.equal(timers.size, 1);
});
test('panah/titik tetap memilih slide dan mengulang jeda tanpa timer ganda', () => {
  const {hero, previous, next, dots, advance, timers} = setup();
  advance(5000); next.emit('click'); assert.equal(hero.model.index, 1);
  advance(1000); assert.equal(hero.model.index, 1);
  dots.emit('click', {target:dots.children[2]}); assert.equal(hero.model.index, 2);
  previous.emit('click'); assert.equal(hero.model.index, 1);
  advance(6000); assert.equal(hero.model.index, 2); assert.equal(timers.size, 1);
});
test('hover dan fokus menjeda bersama; keluar dari satu alasan belum memulai timer', () => {
  const {hero, root, next, advance, timers} = setup();
  root.emit('pointerenter', {pointerType:'mouse'}); root.emit('focusin'); advance(12000); assert.equal(hero.model.index, 0);
  root.emit('pointerleave'); assert.equal(timers.size, 0);
  root.emit('focusout', {relatedTarget:next}); assert.equal(timers.size, 0);
  root.emit('focusout', {relatedTarget:null}); advance(5999); assert.equal(hero.model.index, 0);
  advance(1); assert.equal(hero.model.index, 1);
});
test('tab tersembunyi dan banner di luar layar berhenti tanpa mengejar slide terlewat', () => {
  const {hero, document, observer, advance, timers} = setup();
  document.hidden = true; document.emit('visibilitychange'); advance(30000); assert.equal(hero.model.index, 0);
  observer.callback([{isIntersecting:false}]); document.hidden = false; document.emit('visibilitychange'); assert.equal(timers.size, 0);
  observer.callback([{isIntersecting:true}]); advance(6000); assert.equal(hero.model.index, 1);
});
test('reduced motion mematikan autoplay tetapi pilihan manual masih berfungsi', () => {
  const {hero, media, next, advance, timers} = setup({reduced:true});
  assert.equal(timers.size, 0); next.emit('click'); assert.equal(hero.model.index, 1);
  media.matches = false; media.emit('change', {matches:false}); advance(6000); assert.equal(hero.model.index, 2);
  media.matches = true; media.emit('change', {matches:true}); advance(12000); assert.equal(hero.model.index, 2);
});
test('autoplay false, daftar kosong/satu item tidak menjalankan timer', () => {
  for (const options of [{motion:{autoplay:false}}, {count:0}, {count:1}]) {
    const {timers, root, previous, next} = setup(options); assert.equal(timers.size, 0); assert.equal(root.dataset.btcAutoplay, 'off');
    if (options.count !== undefined) { assert.equal(previous.disabled, true); assert.equal(next.disabled, true); }
  }
});
test('interval dapat diedit, nilai rusak memakai default, dan nilai terlalu cepat dibatasi', () => {
  for (const [interval, wait] of [[8000,8000], ['invalid',6000], [0,6000], [10,1000]]) {
    const {hero, advance} = setup({motion:{interval}}); advance(wait - 1); assert.equal(hero.model.index, 0); advance(1); assert.equal(hero.model.index, 1);
  }
});
test('destroy melepas timer, observer, dan listener agar feature yang dihapus benar-benar berhenti', () => {
  const {hero, root, next, document, media, observer, advance, timers} = setup();
  hero.destroy(); advance(18000); next.emit('click'); root.emit('pointerleave'); document.emit('visibilitychange'); media.emit('change', {matches:false});
  assert.equal(hero.model.index, 0); assert.equal(timers.size, 0); assert.equal(observer.disconnected, true); assert.equal(root.dataset.btcAutoplay, 'off');
});
test('sentuhan tidak meninggalkan jeda hover dan tambahan slide memakai data yang sesuai', () => {
  const {hero, root, advance} = setup({count:4});
  root.emit('pointerenter', {pointerType:'touch'}); advance(18000); assert.equal(hero.model.index, 3);
  assert.equal(hero.slides[3].dataset.heroId, 'hero-3'); assert.match(hero.slides[3].style.backgroundImage, /wallpaper-3.jpg/);
});
console.log(`${passed} hero carousel scenario tests passed.`);
