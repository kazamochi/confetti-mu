// node test-mu.js — core logic checks for confetti-mu.
"use strict";
const assert = require("assert");
const C = require("./confetti-mu.js");

// Every palette / shape set / background combination builds a valid-looking SVG.
let combos = 0;
for (const palette of Object.keys(C.PALETTES)) {
  for (const shapeSet of Object.keys(C.SHAPE_SETS)) {
    for (const background of Object.keys(C.BACKGROUNDS)) {
      const svg = C.buildSvg({ palette, shapeSet, background, count: 80, size: 1, seed: 42 });
      assert(svg.startsWith("<svg "), palette + "/" + shapeSet);
      assert(svg.endsWith("</svg>"));
      assert(!svg.includes("NaN"), "NaN in " + palette + "/" + shapeSet);
      assert(!svg.includes("undefined"));
      combos++;
    }
  }
}

// Determinism: same seed -> same layout; different seed -> different layout.
const a = C.makePieces({ palette: "party", shapeSet: "mix", count: 50, size: 1, seed: 7 });
const b = C.makePieces({ palette: "party", shapeSet: "mix", count: 50, size: 1, seed: 7 });
const d = C.makePieces({ palette: "party", shapeSet: "mix", count: 50, size: 1, seed: 8 });
assert.deepStrictEqual(a, b);
assert.notDeepStrictEqual(a, d);

// Count clamping and piece bounds.
assert.strictEqual(C.makePieces({ count: 99999, seed: 1 }).length, 600);
assert.strictEqual(C.makePieces({ count: -5, seed: 1 }).length, 0);
for (const p of C.makePieces({ palette: "gold", shapeSet: "star", count: 200, size: 2.5, seed: 3 })) {
  assert(p.x >= 0 && p.x <= C.W && p.y >= 0 && p.y <= C.H);
  assert(C.PALETTES.gold.colors.includes(p.color));
  assert.strictEqual(p.shape, "star");
  assert(p.opacity >= 0.55 && p.opacity <= 1);
}

// Transparent background emits no background rect; white does.
assert(!C.buildSvg({ background: "none", count: 0, seed: 1 }).includes("<rect"));
assert(C.buildSvg({ background: "white", count: 0, seed: 1 }).includes('fill="#ffffff"'));

// Unknown options fall back instead of crashing.
assert(C.buildSvg({ palette: "nope", shapeSet: "nope", background: "nope", count: 10, seed: 1 }).includes("<svg"));

console.log("OK: " + combos + " combos + determinism/bounds/background checks passed");
