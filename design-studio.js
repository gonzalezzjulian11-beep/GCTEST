/* =====================================================================
   Gonzo Construction — Design Studio
   Isometric 3D configurator. Vanilla JS, renders SVG.
   Paver palette: Oaks Landscape Products — Nueva® range.
   Scene: lawn → fence → retaining wall → extruded patio (border course
   + field pattern) → steps → landscape lighting (with dusk mode).
   ===================================================================== */
(function () {
  "use strict";

  var mount = document.getElementById("studioSvg");
  if (!mount) return;

  /* ---------------- state ---------------- */
  var state = {
    pattern: "straight",
    paver: { name: "Champagne", hex: "#d9c8a4" },
    border: { name: "Onyx", hex: "#3a3937" },
    steps: false,
    wall: false,
    lights: true,
    fence: "aluminum",
    fenceColors: {
      aluminum: { name: "Black", hex: "#1f1f1d" },
      pressure: { name: "Natural Pine", hex: "#c09a62" },
      vinyl: { name: "White", hex: "#f5f4ef" }
    }
  };

  /* ---------------- colour utils ---------------- */
  function clamp(v) { return Math.max(0, Math.min(255, Math.round(v))); }
  function hexRgb(hex) {
    var h = hex.replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)];
  }
  function pad2(v) { var s = v.toString(16); return s.length < 2 ? "0" + s : s; }
  function rgbHex(r, g, b) { return "#" + pad2(clamp(r)) + pad2(clamp(g)) + pad2(clamp(b)); }
  /* lighten/darken by pct (-1..1); dusk dims + cools everything a touch */
  function shade(hex, pct, noDusk) {
    var c = hexRgb(hex), t = pct < 0 ? 0 : 255, p = Math.abs(pct);
    var r = c[0] + (t - c[0]) * p, g = c[1] + (t - c[1]) * p, b = c[2] + (t - c[2]) * p;
    if (state.lights && !noDusk) { r *= 0.62; g *= 0.64; b *= 0.74; }
    return rgbHex(r, g, b);
  }
  /* deterministic per-brick variance */
  function vary(i, j) { return (((i * 73856093) ^ (j * 19349663)) % 9) / 100 - 0.04; }

  /* ---------------- isometric projection ---------------- */
  var CX = 500, CY = 205, COS = 0.866, SIN = 0.5;
  function P(x, y, z) { return [CX + (x - y) * COS, CY + (x + y) * SIN - (z || 0)]; }
  function pts(list) {
    return list.map(function (p, i) { return (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("") + "Z";
  }
  function line(a, b, stroke, w) {
    return '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" stroke="' + stroke + '" stroke-width="' + w + '"/>';
  }
  function poly(list, fill, extra) {
    return '<path d="' + pts(list) + '" fill="' + fill + '"' + (extra || "") + "/>";
  }
  /* vertical plane between two plan points, from z0 up to z1 */
  function wallQuad(x0, y0, x1, y1, z0, z1) {
    return [P(x0, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y0, z1)];
  }

  /* ---------------- scene constants ---------------- */
  var W = 340, D = 260, B = 26, T = 12;          /* patio plan size, border width, slab reveal */
  var BR_L = 48, BR_W = 23;                       /* brick module in plan units */

  /* ---------------- pieces ---------------- */
  function skyAndLawn() {
    var s = "";
    if (state.lights) {
      s += '<rect width="1000" height="800" fill="url(#skyDusk)"/>';
      s += '<circle cx="838" cy="86" r="26" fill="#f3ead2" opacity=".9"/><circle cx="826" cy="80" r="24" fill="url(#skyDusk)"/>';
      s += '<circle cx="205" cy="70" r="1.4" fill="#fff" opacity=".8"/><circle cx="330" cy="42" r="1.1" fill="#fff" opacity=".6"/><circle cx="560" cy="58" r="1.3" fill="#fff" opacity=".7"/><circle cx="700" cy="34" r="1" fill="#fff" opacity=".55"/>';
    } else {
      s += '<rect width="1000" height="800" fill="url(#skyDay)"/>';
      s += '<ellipse cx="240" cy="90" rx="130" ry="26" fill="#ffffff" opacity=".5"/><ellipse cx="330" cy="72" rx="90" ry="20" fill="#ffffff" opacity=".38"/>';
      s += '<ellipse cx="750" cy="130" rx="110" ry="22" fill="#ffffff" opacity=".32"/>';
    }
    /* lawn: huge plan quad + mow stripes */
    var g = state.lights ? "#26402a" : "#5d8a4e";
    var g2 = state.lights ? "#2c4930" : "#699a58";
    s += poly([P(-600, -600), P(900, -600), P(900, 900), P(-600, 900)], g);
    for (var k = -560; k < 880; k += 80) {
      s += poly([P(-600, k), P(900, k), P(900, k + 40), P(-600, k + 40)], g2, ' opacity=".5"');
    }
    return s;
  }

  function bush(x, y, r) {
    var c1 = shade("#3d6b34", 0.05), c2 = shade("#2f5628", 0);
    var p0 = P(x, y, 0);
    var s = '<ellipse cx="' + p0[0] + '" cy="' + (p0[1] + 3) + '" rx="' + r * 1.15 + '" ry="' + r * 0.32 + '" fill="rgba(10,14,8,.28)"/>';
    s += '<circle cx="' + (p0[0] - r * 0.42) + '" cy="' + (p0[1] - r * 0.52) + '" r="' + r * 0.62 + '" fill="' + c2 + '"/>';
    s += '<circle cx="' + (p0[0] + r * 0.4) + '" cy="' + (p0[1] - r * 0.6) + '" r="' + r * 0.7 + '" fill="' + c1 + '"/>';
    s += '<circle cx="' + p0[0] + '" cy="' + (p0[1] - r * 0.95) + '" r="' + r * 0.58 + '" fill="' + shade("#47793c", 0.08) + '"/>';
    return s;
  }

  /* ----- fence: two runs behind the patio, meeting at the back corner ----- */
  function fence() {
    if (state.fence === "none") return "";
    var col = state.fenceColors[state.fence].hex;
    var s = "";
    var FA = { y: -78, x0: -140, x1: W + 150 };   /* back run, along x */
    var FB = { x: -78, y0: -78, y1: D + 150 };    /* left run, along y */

    function run(horiz, fixed, a0, a1) {
      var out = "";
      function seg(u0, u1, z0, z1, fill, extra) {
        var q = horiz ? wallQuad(u0, fixed, u1, fixed, z0, z1) : wallQuad(fixed, u0, fixed, u1, z0, z1);
        return poly(q, fill, extra);
      }
      var joint = ' stroke="rgba(0,0,0,.22)" stroke-width=".5"';
      if (state.fence === "pressure") {
        var bw = 12, gap = 1.6, H = 82;
        for (var u = a0; u < a1; u += bw + gap) {
          var i = Math.round(u / (bw + gap));
          out += seg(u, Math.min(u + bw, a1), 0, H, shade(col, vary(i, horiz ? 3 : 7)), joint);
        }
        for (var p = a0 + 10; p <= a1; p += 74) {
          out += seg(p - 2.6, p + 2.6, 0, H + 8, shade(col, -0.22), joint);
          out += seg(p - 3.6, p + 3.6, H + 8, H + 11, shade(col, -0.34), joint);
        }
      } else if (state.fence === "vinyl") {
        var H2 = 76;
        out += seg(a0, a1, 8, H2 - 9, shade(col, -0.03), joint);
        for (var vSeam = a0 + 19; vSeam < a1; vSeam += 19) {
          out += seg(vSeam, vSeam + 0.7, 8, H2 - 9, shade(col, -0.16));
        }
        out += seg(a0, a1, 0, 9, shade(col, -0.1), joint);
        out += seg(a0, a1, H2 - 9, H2, shade(col, -0.08), joint);
        for (var pv = a0 + 10; pv <= a1; pv += 88) {
          out += seg(pv - 3.4, pv + 3.4, 0, H2 + 7, shade(col, -0.14), joint);
          out += seg(pv - 4.4, pv + 4.4, H2 + 7, H2 + 10.5, shade(col, -0.24), joint);
        }
      } else { /* aluminum — black, white or beige */
        var H3 = 66;
        var lt = hexRgb(col)[0] > 180;
        var edge = lt ? ' stroke="rgba(0,0,0,.28)" stroke-width=".6"' : ' stroke="rgba(255,255,255,.06)" stroke-width=".4"';
        for (var pk = a0 + 5; pk < a1; pk += 10.5) {
          out += seg(pk, pk + 2.1, 14, H3 - 8, shade(col, 0.04), edge);
        }
        out += seg(a0, a1, H3 - 8, H3, shade(col, -0.06), edge);
        out += seg(a0, a1, 8, 14, shade(col, -0.06), edge);
        for (var pa = a0 + 8; pa <= a1; pa += 96) {
          out += seg(pa - 2.8, pa + 2.8, 0, H3 + 6, shade(col, -0.1), edge);
          out += seg(pa - 3.8, pa + 3.8, H3 + 6, H3 + 9, shade(col, -0.2), edge);
        }
      }
      return out;
    }
    s += run(false, FB.x, FB.y0, FB.y1);
    s += run(true, FA.y, FA.x0, FA.x1);
    return s;
  }

  /* ----- Nueva-150-style retaining wall with cap course ----- */
  function retainingWall() {
    if (!state.wall) return "";
    var base = state.paver.hex, cap = state.border.hex;
    var x0 = -14, x1 = W + 14, yF = -12, yB = -34, Hc = 12, courses = 3;
    var s = "";
    var joint = ' stroke="rgba(0,0,0,.28)" stroke-width=".6"';
    /* left end face */
    s += poly(wallQuad(x0, yB, x0, yF, 0, courses * Hc), shade(base, -0.3), joint);
    /* front face: staggered block courses */
    for (var c = 0; c < courses; c++) {
      var off = (c % 2) * 26, z0 = c * Hc, z1 = z0 + Hc;
      for (var x = x0 - off; x < x1; x += 52) {
        var bx0 = Math.max(x, x0), bx1 = Math.min(x + 52, x1);
        if (bx1 <= bx0) continue;
        s += poly(wallQuad(bx0, yF, bx1, yF, z0, z1), shade(base, vary(c, Math.round(x / 52)) - 0.06), joint);
      }
    }
    /* cap: overhanging slab like the Nueva 150 reference */
    var zT = courses * Hc;
    s += poly(wallQuad(x0 - 3, yF + 3, x1 + 3, yF + 3, zT, zT + 4), shade(cap, -0.18), joint);
    s += poly([P(x0 - 3, yB - 3, zT + 4), P(x1 + 3, yB - 3, zT + 4), P(x1 + 3, yF + 3, zT + 4), P(x0 - 3, yF + 3, zT + 4)], shade(cap, 0.12), joint);
    for (var cx = x0 + 40; cx < x1; cx += 44) {
      s += line(P(cx, yB - 3, zT + 4), P(cx, yF + 3, zT + 4), "rgba(0,0,0,.25)", 0.7);
    }
    return s;
  }

  /* ----- patio: shadow, slab sides ----- */
  function patioBase() {
    var s = "";
    s += '<path d="' + pts([P(6, 10, 0), P(W + 16, 10, 0), P(W + 16, D + 16, 0), P(6, D + 16, 0)]) + '" fill="rgba(12,14,10,.30)" filter="url(#soft)"/>';
    s += poly(wallQuad(W, 0, W, D, 0, T), shade(state.border.hex, -0.24));
    s += poly(wallQuad(0, D, W, D, 0, T), shade(state.border.hex, -0.38));
    return s;
  }

  /* ----- soldier-course border ring ----- */
  function borderCourse() {
    var bc = state.border.hex, s = "";
    function strip(corners, tickFrom, tickTo, step, horiz) {
      var q = corners.map(function (c) { return P(c[0], c[1], T); });
      s += poly(q, shade(bc, 0.02), ' stroke="rgba(0,0,0,.34)" stroke-width=".8"');
      for (var u = tickFrom + step; u < tickTo; u += step) {
        var a = horiz ? P(u, corners[0][1], T) : P(corners[0][0], u, T);
        var b = horiz ? P(u, corners[2][1], T) : P(corners[2][0], u, T);
        s += line(a, b, "rgba(0,0,0,.30)", 0.7);
      }
    }
    strip([[0, 0], [W, 0], [W, B], [0, B]], 0, W, 13, true);
    strip([[0, D - B], [W, D - B], [W, D], [0, D]], 0, W, 13, true);
    strip([[0, B], [B, B], [B, D - B], [0, D - B]], B, D - B, 13, false);
    strip([[W - B, B], [W, B], [W, D - B], [W - B, D - B]], B, D - B, 13, false);
    return s;
  }

  /* ----- field pattern (clipped to the inner rectangle) ----- */
  function fieldBricks() {
    var pv = state.paver.hex, s = "", joint = ' stroke="rgba(20,16,10,.20)" stroke-width=".55"';
    var x0 = B, y0 = B, x1 = W - B, y1 = D - B;

    function brick(ax, ay, bx, by, cx2, cy2, dx, dy, i, j) {
      s += poly([P(ax, ay, T), P(bx, by, T), P(cx2, cy2, T), P(dx, dy, T)], shade(pv, vary(i, j)), joint);
    }

    if (state.pattern === "straight") {
      for (var r = 0, y = y0 - BR_W; y < y1 + BR_W; y += BR_W, r++) {
        var off = (r % 2) * (BR_L / 2);
        for (var c = 0, x = x0 - BR_L - off; x < x1 + BR_L; x += BR_L, c++) {
          brick(x, y, x + BR_L - 1.2, y, x + BR_L - 1.2, y + BR_W - 1.2, x, y + BR_W - 1.2, r, c);
        }
      }
    } else if (state.pattern === "diagonal") {
      var cxm = W / 2, cym = D / 2, K = 0.7071;
      function rot(u, v) { return [cxm + (u - v) * K, cym + (u + v) * K]; }
      for (var rr = 0, vv = -W; vv < W; vv += BR_W, rr++) {
        var off2 = (rr % 2) * (BR_L / 2);
        for (var cc = 0, uu = -W - off2; uu < W; uu += BR_L, cc++) {
          var A = rot(uu, vv), Bp = rot(uu + BR_L - 1.2, vv), C = rot(uu + BR_L - 1.2, vv + BR_W - 1.2), Dp = rot(uu, vv + BR_W - 1.2);
          brick(A[0], A[1], Bp[0], Bp[1], C[0], C[1], Dp[0], Dp[1], rr, cc);
        }
      }
    } else { /* curved — fanned arc courses radiating from beyond the front edge */
      var fx = W / 2, fy = D + 66;
      for (var ring = 0, rad = 54; rad < 460; rad += BR_W, ring++) {
        var arc = BR_L / rad, start = Math.PI + 0.04, end = 2 * Math.PI - 0.04;
        var offA = (ring % 2) * arc / 2;
        for (var t2 = start - offA, cidx = 0; t2 < end; t2 += arc, cidx++) {
          var t3 = Math.min(t2 + arc - 0.018, end);
          if (t3 <= t2) continue;
          var r0 = rad, r1 = rad + BR_W - 1.2;
          brick(
            fx + r0 * Math.cos(t2), fy + r0 * Math.sin(t2),
            fx + r1 * Math.cos(t2), fy + r1 * Math.sin(t2),
            fx + r1 * Math.cos(t3), fy + r1 * Math.sin(t3),
            fx + r0 * Math.cos(t3), fy + r0 * Math.sin(t3),
            ring, cidx);
        }
      }
    }
    var clip = pts([P(x0, y0, T), P(x1, y0, T), P(x1, y1, T), P(x0, y1, T)]);
    var sheen = poly([P(x0, y0, T), P(x1, y0, T), P(x1, y1, T), P(x0, y1, T)], "url(#sheen)");
    return '<clipPath id="fieldClip"><path d="' + clip + '"/></clipPath><g clip-path="url(#fieldClip)">' + s + sheen + "</g>";
  }

  /* ----- steps descending from the front edge ----- */
  function steps() {
    if (!state.steps) return "";
    var pv = state.paver.hex, bc = state.border.hex, s = "";
    var sx0 = W * 0.28, sx1 = W * 0.72, joint = ' stroke="rgba(0,0,0,.26)" stroke-width=".6"';
    var defs = [{ y0: D, y1: D + 26, z: 8 }, { y0: D + 26, y1: D + 52, z: 4 }];
    s += '<path d="' + pts([P(sx0 + 4, D, 0), P(sx1 + 10, D, 0), P(sx1 + 10, D + 60, 0), P(sx0 + 4, D + 60, 0)]) + '" fill="rgba(12,14,10,.28)" filter="url(#soft)"/>';
    defs.forEach(function (st, i) {
      s += poly([P(sx1, st.y0, st.z), P(sx1, st.y1, st.z), P(sx1, st.y1, 0), P(sx1, st.y0, 0)], shade(pv, -0.3), joint);
      s += poly(wallQuad(sx0, st.y1, sx1, st.y1, 0, st.z), shade(bc, -0.16), joint);
      s += poly([P(sx0, st.y0, st.z), P(sx1, st.y0, st.z), P(sx1, st.y1, st.z), P(sx0, st.y1, st.z)], shade(pv, 0.05 + i * 0.02), joint);
      for (var x = sx0 + 40; x < sx1; x += 44) {
        s += line(P(x, st.y0, st.z), P(x, st.y1, st.z), "rgba(0,0,0,.22)", 0.7);
      }
      s += line(P(sx0, st.y1, st.z), P(sx1, st.y1, st.z), "rgba(255,255,255," + (state.lights ? ".14" : ".38") + ")", 1.1);
    });
    return s;
  }

  /* ----- landscape lighting ----- */
  function lights() {
    if (!state.lights) return "";
    var s = "", spots = [];
    for (var i = 0; i < 4; i++) spots.push([B + 24 + i * ((W - 2 * B - 48) / 3), D - B / 2]);
    spots.push([W - B / 2, B + 30]);
    spots.push([W - B / 2, D - B - 40]);
    spots.forEach(function (pt) {
      var g = P(pt[0], pt[1], T);
      s += '<ellipse cx="' + g[0] + '" cy="' + g[1] + '" rx="46" ry="20" fill="url(#glow)"/>';
    });
    spots.forEach(function (pt) {
      var bpos = P(pt[0], pt[1], T), top = P(pt[0], pt[1], T + 13);
      s += line(bpos, top, "#15130f", 2.6);
      s += '<circle cx="' + top[0] + '" cy="' + (top[1] - 1.5) + '" r="6.5" fill="#ffca66" opacity=".28"/>';
      s += '<circle cx="' + top[0] + '" cy="' + (top[1] - 1.5) + '" r="3.1" fill="#ffd98f"/>';
    });
    return s;
  }

  /* ---------------- defs ---------------- */
  function defs() {
    return "<defs>" +
      '<linearGradient id="skyDay" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#a8c8e0"/><stop offset=".55" stop-color="#cfe0ea"/><stop offset="1" stop-color="#e6ecdf"/></linearGradient>' +
      '<linearGradient id="skyDusk" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#1b2340"/><stop offset=".5" stop-color="#3a3f63"/><stop offset=".82" stop-color="#8a6a68"/><stop offset="1" stop-color="#c98d5f"/></linearGradient>' +
      '<linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#ffffff" stop-opacity="' + (state.lights ? ".05" : ".14") + '"/>' +
      '<stop offset=".5" stop-color="#ffffff" stop-opacity="0"/>' +
      '<stop offset="1" stop-color="#000000" stop-opacity=".08"/></linearGradient>' +
      '<radialGradient id="glow"><stop offset="0" stop-color="#ffc46a" stop-opacity=".62"/>' +
      '<stop offset=".55" stop-color="#ff9d3c" stop-opacity=".22"/><stop offset="1" stop-color="#ff9d3c" stop-opacity="0"/></radialGradient>' +
      '<filter id="soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="7"/></filter>' +
      '<filter id="grain" x="0" y="0" width="100%" height="100%">' +
      '<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch" result="n"/>' +
      '<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .18 .18 .18 0 0"/>' +
      "</filter>" +
      "</defs>";
  }

  /* ---------------- render ---------------- */
  function render() {
    var svg = '<svg viewBox="0 0 1000 800" preserveAspectRatio="xMidYMid slice" role="img" aria-label="3D preview of your patio design">' + defs() +
      '<g class="scene">' +
      skyAndLawn() +
      fence() +
      bush(-118, D + 66, 26) + bush(W + 96, -24, 22) + bush(W + 130, D - 60, 30) +
      retainingWall() +
      patioBase() + borderCourse() + fieldBricks() +
      steps() + lights() +
      '<rect width="1000" height="800" filter="url(#grain)" opacity=".5" pointer-events="none"/>' +
      "</g></svg>";
    mount.innerHTML = svg;
    renderSpec();
  }

  /* ---------------- spec + quote link ---------------- */
  function renderSpec() {
    var el = document.getElementById("studioSpec");
    var quote = document.getElementById("studioQuote");
    var patternWord = { straight: "Straight-laid", diagonal: "Diagonal-laid", curved: "Curve-laid" }[state.pattern];
    var feats = [];
    if (state.steps) feats.push("front steps");
    if (state.wall) feats.push("retaining wall");
    if (state.lights) feats.push("landscape lighting");
    var fenceWord = "";
    if (state.fence !== "none") {
      var fc = state.fenceColors[state.fence];
      fenceWord = {
        aluminum: fc.name.toLowerCase() + " aluminum railing",
        pressure: "pressure-treated fence (" + fc.name.toLowerCase() + ")",
        vinyl: fc.name.toLowerCase() + " vinyl fence"
      }[state.fence];
    }
    var parts = [];
    if (feats.length) parts.push(feats.join(", "));
    if (fenceWord) parts.push(fenceWord);
    if (el) {
      el.innerHTML = "<b>" + patternWord + " Oaks Nueva® " + state.paver.name + "</b> pavers with an <b>" +
        state.border.name + "</b> border course" + (parts.length ? ", plus " + parts.join(" and ") : "") + ".";
    }
    if (quote) {
      var q = "design=" + encodeURIComponent(
        patternWord + " Nueva " + state.paver.name + " / " + state.border.name + " border" +
        (feats.length ? " / " + feats.join(", ") : "") + (fenceWord ? " / " + fenceWord : ""));
      quote.href = "contact.html?" + q;
    }
  }

  /* ---------------- controls ---------------- */
  function popValue(head) {
    head.classList.remove("is-pop");
    void head.offsetWidth; /* restart the animation */
    head.classList.add("is-pop");
  }

  function setSegThumb(seg) {
    var active = seg.querySelector('button[aria-pressed="true"]');
    var thumb = seg.querySelector(".seg__thumb");
    if (!active || !thumb) return;
    thumb.style.left = active.offsetLeft + "px";
    thumb.style.top = active.offsetTop + "px";
    thumb.style.width = active.offsetWidth + "px";
    thumb.style.height = active.offsetHeight + "px";
  }

  document.querySelectorAll(".seg").forEach(function (seg) {
    var opt = seg.getAttribute("data-opt");
    seg.querySelectorAll("button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        seg.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
        btn.setAttribute("aria-pressed", "true");
        setSegThumb(seg);
        state[opt] = btn.getAttribute("data-value");
        if (opt === "fence") syncFenceFinish();
        render();
      });
    });
    requestAnimationFrame(function () { setSegThumb(seg); });
    window.addEventListener("resize", function () { setSegThumb(seg); });
  });

  document.querySelectorAll(".swatches").forEach(function (group) {
    var opt = group.getAttribute("data-opt");
    group.querySelectorAll(".swatch").forEach(function (sw) {
      sw.addEventListener("click", function () {
        group.querySelectorAll(".swatch").forEach(function (s2) { s2.setAttribute("aria-pressed", "false"); });
        sw.setAttribute("aria-pressed", "true");
        var pick = { name: sw.getAttribute("data-name"), hex: sw.getAttribute("data-value") };
        if (opt === "fenceColor") {
          state.fenceColors[group.getAttribute("data-fence-for")] = pick;
        } else {
          state[opt] = pick;
        }
        var head = group.closest(".ctrl").querySelector(".ctrl__value");
        if (head) { head.textContent = pick.name; popValue(head); }
        render();
      });
    });
  });

  document.querySelectorAll("[data-toggle]").forEach(function (input) {
    state[input.getAttribute("data-toggle")] = input.checked;
    input.addEventListener("change", function () {
      state[input.getAttribute("data-toggle")] = input.checked;
      render();
    });
  });

  function syncFenceFinish() {
    var ctrl = document.querySelector("[data-fence-finish]");
    if (!ctrl) return;
    if (state.fence === "none") { ctrl.setAttribute("hidden", ""); return; }
    ctrl.removeAttribute("hidden");
    ctrl.querySelectorAll("[data-fence-for]").forEach(function (g) {
      if (g.getAttribute("data-fence-for") === state.fence) g.removeAttribute("hidden");
      else g.setAttribute("hidden", "");
    });
    var head = ctrl.querySelector(".ctrl__value");
    if (head && head.textContent !== state.fenceColors[state.fence].name) {
      head.textContent = state.fenceColors[state.fence].name;
      popValue(head);
    }
    document.querySelectorAll(".seg").forEach(setSegThumb);
  }

  syncFenceFinish();
  render();
})();
