// confetti-mu core: seeded confetti piece generation + SVG building.
// Pure functions so test-mu.js can verify them under node.
(function (global) {
  "use strict";

  var W = 1200, H = 630;

  var PALETTES = {
    party:  { label: "パーティー", colors: ["#ef476f", "#ffd166", "#06d6a0", "#118ab2", "#9b5de5"] },
    sakura: { label: "さくら",     colors: ["#f7a8b8", "#fbc4d4", "#e86a92", "#fff0f3", "#c94f7c"] },
    umi:    { label: "うみ",       colors: ["#0b7285", "#15aabf", "#66d9e8", "#a5d8ff", "#1864ab"] },
    autumn: { label: "あき",       colors: ["#d9480f", "#e8590c", "#f08c00", "#fab005", "#a61e4d"] },
    mono:   { label: "モノクロ",   colors: ["#212529", "#495057", "#868e96", "#ced4da", "#f1f3f5"] },
    gold:   { label: "ゴールド",   colors: ["#b8860b", "#d4af37", "#f1d27a", "#8c6a1d", "#fff3bf"] }
  };

  var SHAPE_SETS = {
    mix:    { label: "まぜこぜ",   shapes: ["rect", "circle", "ribbon", "triangle"] },
    rect:   { label: "しかく",     shapes: ["rect"] },
    circle: { label: "まる",       shapes: ["circle"] },
    ribbon: { label: "リボン",     shapes: ["ribbon"] },
    star:   { label: "ほし",       shapes: ["star"] }
  };

  var BACKGROUNDS = {
    none:  { label: "透明",     fill: null },
    white: { label: "しろ",     fill: "#ffffff" },
    cream: { label: "クリーム", fill: "#fff8ec" },
    dark:  { label: "くろ",     fill: "#1b1e26" }
  };

  // mulberry32: small deterministic PRNG so a seed reproduces a layout.
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  // opts: { palette, shapeSet, count, size, seed }
  function makePieces(opts) {
    var pal = PALETTES[opts.palette] || PALETTES.party;
    var set = SHAPE_SETS[opts.shapeSet] || SHAPE_SETS.mix;
    var count = clamp(Math.round(opts.count) || 0, 0, 600);
    var size = clamp(Number(opts.size) || 1, 0.4, 2.5);
    var rand = rng((opts.seed >>> 0) || 1);
    var pieces = [];
    for (var i = 0; i < count; i++) {
      pieces.push({
        shape: set.shapes[Math.floor(rand() * set.shapes.length)],
        x: Math.round(rand() * W * 10) / 10,
        y: Math.round(rand() * H * 10) / 10,
        s: Math.round((7 + rand() * 13) * size * 10) / 10,
        rot: Math.round(rand() * 360),
        color: pal.colors[Math.floor(rand() * pal.colors.length)],
        opacity: Math.round((0.55 + rand() * 0.45) * 100) / 100
      });
    }
    return pieces;
  }

  function pieceSvg(p) {
    var t = 'transform="translate(' + p.x + " " + p.y + ") rotate(" + p.rot + ')"';
    var fill = 'fill="' + p.color + '" opacity="' + p.opacity + '"';
    var s = p.s;
    switch (p.shape) {
      case "circle":
        return "<circle " + t + ' r="' + (s / 2) + '" ' + fill + "/>";
      case "ribbon":
        // Thin wavy strip: a quadratic curve stroked thick.
        return '<path ' + t + ' d="M ' + (-s) + " 0 Q " + (-s / 3) + " " + (-s * 0.9) +
          " 0 0 T " + s + ' 0" fill="none" stroke="' + p.color +
          '" stroke-width="' + (s * 0.34) + '" stroke-linecap="round" opacity="' + p.opacity + '"/>';
      case "triangle":
        return "<path " + t + ' d="M 0 ' + (-s * 0.6) + " L " + (s * 0.55) + " " + (s * 0.45) +
          " L " + (-s * 0.55) + " " + (s * 0.45) + ' Z" ' + fill + "/>";
      case "star": {
        var pts = [];
        for (var k = 0; k < 10; k++) {
          var r = k % 2 === 0 ? s * 0.62 : s * 0.26;
          var ang = (Math.PI / 5) * k - Math.PI / 2;
          pts.push((Math.cos(ang) * r).toFixed(1) + "," + (Math.sin(ang) * r).toFixed(1));
        }
        return "<polygon " + t + ' points="' + pts.join(" ") + '" ' + fill + "/>";
      }
      default: // rect
        return "<rect " + t + ' x="' + (-s / 2) + '" y="' + (-s * 0.32) +
          '" width="' + s + '" height="' + (s * 0.64) + '" rx="' + (s * 0.12) + '" ' + fill + "/>";
    }
  }

  function buildSvg(opts) {
    var bg = BACKGROUNDS[opts.background] || BACKGROUNDS.none;
    var parts = ['<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H +
      '" viewBox="0 0 ' + W + " " + H + '">'];
    if (bg.fill) parts.push('<rect width="' + W + '" height="' + H + '" fill="' + bg.fill + '"/>');
    makePieces(opts).forEach(function (p) { parts.push(pieceSvg(p)); });
    parts.push("</svg>");
    return parts.join("\n");
  }

  var api = {
    W: W, H: H, PALETTES: PALETTES, SHAPE_SETS: SHAPE_SETS,
    BACKGROUNDS: BACKGROUNDS, makePieces: makePieces, buildSvg: buildSvg
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.ConfettiMu = api;
})(typeof window !== "undefined" ? window : globalThis);
