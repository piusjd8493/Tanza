// Checks the maths of the smart brain (src/tz-brain.js). Run: npm run test:brain
import assert from "node:assert/strict";
import "../src/tz-brain.js";
const B = globalThis.TZBrain, DAY = 864e5, now = Date.parse("2026-12-25T12:00:00Z");
const ago = (d) => new Date(now - d * DAY).toISOString();
let id = 0;
const sale = (d, items, x = {}) => { items = items.map((i) => ({ price: 1000, cost: 800, ...i })); return { id: "s" + ++id, at: ago(d), items, total: items.reduce((s, i) => s + i.qty * i.price, 0), ...x }; };
const P = (x) => ({ id: "a", name: "Sugar", unit: "kg", qty: 20, cost: 800, price: 1000, reorder: "", ...x });
const env = (products, sales = [], x = {}) => ({ products, sales, restocks: [], now, days: 14, lowDef: 5, dec: false,
  level: (p) => (p.reorder !== "" && p.reorder != null ? p.reorder : 5), ucost: (p) => p.cost || 0, packs: (p) => [p.pk, ...(p.pks || [])].filter(Boolean), net: (s) => s.total, ...x });
const daily = (n, items, from = 0) => Array.from({ length: n }, (_, k) => sale(from + k + 0.5, items));
const near = (a, b, e = 0.01) => assert.ok(Math.abs(a - b) <= e, a + " should be about " + b);
const tests = {
  "2 a day for 30 days: speed 2, 10 days left, buy 8 to last 14 days"() {
    const r = B.think(env([P()], daily(30, [{ pid: "a", qty: 2 }]))).by.a; near(r.rate, 2); near(r.left, 10); assert.equal(r.safety, 0); assert.equal(r.soon, false); assert.equal(r.want, 0);
    const s = B.think(env([P({ qty: 6 })], daily(30, [{ pid: "a", qty: 2 }]))); near(s.by.a.left, 3); assert.equal(s.by.a.want, 22); assert.equal(s.soon.length, 1); assert.equal(s.list[0].p.id, "a"); },
  "a carton of 12 counts as 12 pieces once, not twice"() {
    const r = B.think(env([P({ qty: 24 })], daily(20, [{ pid: "a", qty: 1, pk: 12, use: [{ pid: "a", qty: 12 }] }]))).by.a; near(r.rate, 12); near(r.left, 2); },
  "food made from stock uses its ingredients"() {
    const r = B.think(env([P({ qty: 10 }), { id: "m", name: "Chapati", kind: "made", price: 500, ing: [{ pid: "a", qty: 0.5 }] }], daily(20, [{ pid: "m", qty: 4, use: [{ pid: "a", qty: 2 }] }]))); near(r.by.a.rate, 2); near(r.by.a.left, 5); assert.equal(r.by.m.rate, 0); },
  "days with an empty shelf do not make the product look slow"() {
    // sold 5 a day until 10 days ago, then finished; 50 arrived just now
    const r = B.think(env([P({ qty: 50 })], daily(20, [{ pid: "a", qty: 5 }], 10), { restocks: [{ id: "r0", at: ago(31), pid: "a", qty: 100, type: "restock" }, { id: "r1", at: ago(0.1), pid: "a", qty: 50, type: "restock" }] })).by.a; near(r.rate, 5, 0.5); },
  "newest days count more"() {
    const r = B.think(env([P()], [...daily(14, [{ pid: "a", qty: 6 }]), ...daily(28, [{ pid: "a", qty: 1 }], 14)])).by.a; assert.ok(r.rate > (14 * 6 + 28) / 42, String(r.rate)); },
  "one very big sale does not decide the speed"() {
    const r = B.think(env([P()], [...daily(30, [{ pid: "a", qty: 2 }]), sale(1.4, [{ pid: "a", qty: 500 }])])).by.a; assert.ok(r.rate < 3, String(r.rate)); },
  "up and down sales get safety stock"() {
    const r = B.think(env([P({ qty: 3 })], Array.from({ length: 15 }, (_, k) => sale(2 * k + 0.5, [{ pid: "a", qty: 6 }])))).by.a; assert.ok(r.safety > 0 && r.safety <= r.rate * 3 + 1e-9); assert.equal(r.want, Math.ceil(Math.round((r.rate * 14 + r.safety - 3) * 1000) / 1000)); },
  "a return is taken off the day it was sold"() {
    const l = daily(30, [{ pid: "a", qty: 2 }]), s = l[3]; l.push(sale(0.2, [{ pid: "a", qty: -2 }], { ret: s.id })); const a = B.think(env([P()], l)).by.a, b = B.think(env([P()], l.filter((x) => x !== s && !x.ret))).by.a; near(a.rate, b.rate); },
  "a returned carton is 12 pieces"() { assert.deepEqual(B.moves({ pid: "a", qty: -1, pk: 12 }, P()), [{ pid: "a", qty: -12 }]); },
  "no sales: low stock follows the owner's own level"() {
    const r = B.think(env([P({ qty: 2, reorder: 10 })])); assert.equal(r.low.length, 1); assert.equal(r.by.a.want, 18); assert.equal(B.think(env([P({ qty: 11, reorder: 10 })])).list.length, 0); },
  "one sale is not enough to say it will finish"() { assert.equal(B.think(env([P({ qty: 6 })], [sale(1, [{ pid: "a", qty: 6 }])])).soon.length, 0); },
  "price below cost, for one and for the carton"() {
    const r = B.think(env([P({ price: 700, pk: { u: "carton", n: 12, price: 9000 } }), P({ id: "b", cost: 1000, price: 1250 })])); assert.equal(r.loss.length, 2); near(r.margin, 0.25); assert.equal(r.loss.find((x) => !x.unit).tip, 1000); assert.equal(r.loss.find((x) => x.unit).tip, 12000); },
  "buy price went up: keep the same profit"() {
    const r = B.think(env([P({ cost: 900, price: 1000, ph: [{ at: ago(1), c: 800, p: 1000 }] })])); assert.equal(r.up.length, 1); assert.equal(r.up[0].tip, 1150);
    assert.equal(B.think(env([P({ cost: 900, price: 1150, ph: [{ at: ago(1), c: 900, p: 1000 }, { at: ago(1), c: 800, p: 1000 }] })])).up.length, 0); },
  "not sold for 30 days"() {
    const R = [{ id: "r", at: ago(40), pid: "b", qty: 5, type: "restock" }]; const r = B.think(env([P(), P({ id: "b", qty: 5 })], daily(40, [{ pid: "a", qty: 1 }]), { restocks: R })); assert.deepEqual(r.slow.map((x) => [x.p.id, x.val]), [["b", 4000]]); },
  "stock that will expire before it is sold"() {
    const r = B.think(env([P({ qty: 100, exp: "2027-01-24" })], daily(30, [{ pid: "a", qty: 1 }]))); assert.equal(r.waste[0].over, 69); },
  "a clearly weak week is told, a normal one is not"() {
    const w = (last) => [...daily(7, [{ pid: "a", qty: last }]), ...daily(35, [{ pid: "a", qty: 10 }], 7)]; assert.equal(B.think(env([P()], w(5))).drop.pct, 50); assert.equal(B.think(env([P()], w(9))).drop, null); },
  "every change gives a new answer, no change gives the same one"() {
    const e = env([P()], daily(10, [{ pid: "a", qty: 2 }])), a = B.run("x", e); assert.equal(B.run("x", e), a); e.products[0].price = 500; const b = B.run("x", e); assert.notEqual(a, b); assert.equal(b.loss.length, 1);
    e.sales.push(sale(0, [{ pid: "a", qty: 3 }])); assert.notEqual(B.run("x", e), b); },
  "something made with no ingredients moves no stock, and a new cost to make is seen at once"() {
    const m = { id: "m", name: "Cake", kind: "made", price: 1000, ing: [], xc: 600 }, e = env([m], [], { ucost: (p) => p.xc || p.cost || 0 });
    assert.deepEqual(B.moves({ pid: "m", qty: 2, use: [] }, m), []); assert.deepEqual(B.moves({ pid: "m", qty: -2 }, m), []);
    assert.equal(B.run("m", e).loss.length, 0); m.xc = 1200; assert.equal(B.run("m", e).loss.length, 1); },
  "it never changes the shop's data"() { const e = env([P({ qty: -2, price: 500 })], daily(9, [{ pid: "a", qty: 2 }])), s = JSON.stringify([e.products, e.sales]); const r = B.think(e); assert.equal(JSON.stringify([e.products, e.sales]), s); assert.equal(r.neg.length, 1); assert.equal(r.out.length, 0); },
  "small money keeps its cents"() { assert.equal(B.nice(1.21, true), 1.25); assert.equal(B.nice(1.21, false), 2); assert.equal(B.nice(3120), 3150); },
  "every sentence is in all the languages"() { for (const [k, v] of Object.entries(B.TR)) { assert.equal(v.length, B.LG.length, k); const h = (s) => (s.match(/\{\d\}/g) || []).sort().join(); v.forEach((s) => assert.equal(h(s), h(k), k + " / " + s)); } },
};
let bad = 0;
for (const [name, f] of Object.entries(tests)) { try { f(); console.log("ok   " + name); } catch (e) { bad++; console.log("FAIL " + name + "\n     " + e.message.split("\n").join("\n     ")); } }
console.log(bad ? bad + " failed" : "All " + Object.keys(tests).length + " checks passed"); process.exit(bad ? 1 : 0);
