function makeIllustrator(canvas, newCanvas) {
  let seed = 503;
  function makePaper(canvas, seed = 503) {
    const ctx = canvas.getContext("2d");
    const { width: w, height: h } = canvas;
    const sheet = ctx.createImageData(w, h);
    const pulp = new Float32Array(w * h);
    const tannin = new Float32Array(w * h);
    const tooth = new Float32Array(w * h);
    let state = 0x811c9dc5;
    for (const ch of String(seed))
      state = Math.imul(state ^ ch.charCodeAt(0), 0x1000193);
    function rand() {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      return (state >>> 0) / 4294967296;
    }

    function cloud(layer, sizeX, sizeY, gain) {
      const nx = Math.ceil(w / sizeX) + 2;
      const knots = new Float32Array(nx * (Math.ceil(h / sizeY) + 2));
      for (let i = 0; i < knots.length; i++)
        knots[i] = gain * (rand() + rand() - 1);
      const phaseX = rand(),
        phaseY = rand();
      const ix = new Int32Array(w),
        fx = new Float32Array(w);
      for (let x = 0; x < w; x++) {
        const u = x / sizeX + phaseX;
        ix[x] = u | 0;
        const f = u - ix[x];
        fx[x] = f * f * (3 - 2 * f);
      }
      for (let y = 0; y < h; y++) {
        const v = y / sizeY + phaseY,
          j = v | 0;
        const f = v - j,
          b = f * f * (3 - 2 * f);
        let pixel = y * w;
        for (let x = 0; x < w; x++, pixel++) {
          const k = ix[x] + j * nx,
            a = fx[x];
          const p = knots[k] + a * (knots[k + 1] - knots[k]);
          const q = knots[k + nx] + a * (knots[k + nx + 1] - knots[k + nx]);
          layer[pixel] += p + b * (q - p);
        }
      }
    }
    cloud(pulp, 294, 235, 4.5);
    cloud(pulp, 126, 95, 3.6);
    cloud(pulp, 54, 58, 3.2);
    cloud(pulp, 22, 16, 3.4);
    cloud(pulp, 8, 6, 3.9);
    cloud(pulp, 2.8, 2.3, 4.0);
    cloud(tannin, 50, 67, 2.2);
    cloud(tannin, 11, 7, 1.6);
    cloud(tooth, 2.4, 1.9, 4.6);

    for (let i = 0; i < (w * h) / 85; i++) {
      let x = rand() * w,
        y = rand() * h;
      let a = rand() * 6.283;
      const bend = (rand() - 0.5) * 0.093;
      const steps = Math.floor(4 + 25 * rand() ** 2);
      const lift = (rand() - 0.3) * 19;
      for (let s = 0; s < steps; s++) {
        x += 0.76 * Math.cos(a);
        y += 0.76 * Math.sin(a);
        a += bend + (rand() - 0.5) * 0.19;
        if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1) break;
        const j = (x | 0) + (y | 0) * w,
          dx = x % 1,
          dy = y % 1;
        const z =
          lift * (0.35 + rand() * 0.65) * (1 - ((2 * s) / steps - 1) ** 2);
        tooth[j] += z * (1 - dx) * (1 - dy);
        tooth[j + 1] += z * dx * (1 - dy);
        tooth[j + w] += z * (1 - dx) * dy;
        tooth[j + w + 1] += z * dx * dy;
      }
    }

    for (let i = 0; i < (w * h) / 415; i++) {
      const x = 8 + rand() * (w - 16),
        y = 8 + rand() * (h - 16);
      const size = 0.49 + rand() ** 4 * 1.42,
        aspect = 0.45 + 0.55 * rand();
      const a = 6.28 * rand(),
        ca = Math.cos(a),
        sa = Math.sin(a);
      const strength = 12 + 79 * rand() ** 2,
        colour = rand() ** 2;
      for (let py = Math.floor(y - 4); py <= y + 4; py++) {
        for (let px = Math.floor(x - 4); px <= x + 4; px++) {
          if (px < 0 || py < 0 || px >= w || py >= h) continue;
          const u = ((px - x) * ca + (py - y) * sa) / size;
          const v = ((py - y) * ca - (px - x) * sa) / (size * aspect);
          const d = u * u + v * v;
          if (d > 6) continue;
          const z =
            strength *
            (0.62 + rand() * 0.55) *
            (0.74 * Math.exp(-d) + 0.26 * Math.exp(-d * 0.35));
          const j = py * w + px;
          pulp[j] -= z;
          tannin[j] += z * colour * 0.48;
        }
      }
    }

    for (let i = 0; i < w * h; i++) {
      const relief = tooth[i] - (i > w ? tooth[i - w - 1] : 0);
      const fleck = (rand() + rand() - 1) * 6;
      const g = pulp[i] + fleck + 0.86 * relief;
      const amber = tannin[i];
      sheet.data[4 * i] = 242 + g * 0.93 + 0.66 * amber;
      sheet.data[4 * i + 1] = 235 + g;
      sheet.data[4 * i + 2] = 217 + g * 1.06 - amber;
      sheet.data[4 * i + 3] = 255;
    }
    ctx.putImageData(sheet, 0, 0);
    return canvas;
  }

  const W = canvas.width,
    H = canvas.height,
    c = canvas.getContext("2d");
  const { PI, cos, sin, abs, min, max, hypot, sqrt, floor, atan2 } = Math,
    T = 2 * PI;
  const ink = "#282530",
    lead = "#4b4243",
    red = "#c53c2d",
    blue = "#314e85",
    gold = "#e7a630",
    sage = "#46776a",
    paper = "#f4eddc",
    skin = "#f1dcbb",
    pale = "#f9f4e6",
    pink = "#e89377";
  const sat = (x) => min(1, max(0, x)),
    mix = (a, b, u) => a + (b - a) * u;
  function rng(a) {
    let s = a | 0;
    return () => {
      s |= 0;
      s = (s + 0x6d2b79f5) | 0;
      let m = Math.imul(s ^ (s >>> 15), 1 | s);
      m = (m + Math.imul(m ^ (m >>> 7), 61 | m)) ^ m;
      return ((m ^ (m >>> 14)) >>> 0) / 4294967296;
    };
  }
  let t = 0,
    pass = 0,
    r = rng(seed),
    q = rng(seed);
  function key(num) {
    r = rng(num * 8191 + seed * 739);
    q = rng(num * 9049 + pass * 1919 + seed * 971);
  }
  function push(x = 0, y = 0, s = 1, a = 0, h = s) {
    c.save();
    c.translate(x, y);
    if (a) c.rotate(a);
    c.scale(s, h);
  }
  function end() {
    c.restore();
  }
  function fade(a) {
    c.globalAlpha *= sat(a);
  }
  function stroke(pts, col, w, close = false) {
    if (pts.length < 2) return;
    c.beginPath();
    c.moveTo(...pts[0]);
    for (let i = 1; i < pts.length; i++) c.lineTo(...pts[i]);
    if (close) c.closePath();
    c.lineWidth = w;
    c.strokeStyle = col;
    c.lineJoin = "round";
    c.lineCap = "round";
    c.stroke();
  }
  function spline(p, closed) {
    let l = p.length,
      res = [],
      at = (i) => p[closed ? (i + l) % l : max(0, min(l - 1, i))];
    for (let j = 0; j < l - (closed ? 0 : 1); j++) {
      let a = at(j - 1),
        b = at(j),
        d = at(j + 1),
        e = at(j + 2),
        n = max(2, Math.ceil(hypot(d[0] - b[0], d[1] - b[1]) / 7));
      for (let i = 0; i < n; i++) {
        let f = i / n,
          v = f * f,
          u = v * f,
          aa = (2 * v - f - u) * 0.5,
          bb = (2 - 5 * v + 3 * u) * 0.5,
          dd = (f + 4 * v - 3 * u) * 0.5,
          ee = (u - v) * 0.5;
        res.push([
          aa * a[0] + bb * b[0] + dd * d[0] + ee * e[0],
          aa * a[1] + bb * b[1] + dd * d[1] + ee * e[1],
        ]);
      }
    }
    res.push(at(closed ? 0 : l - 1));
    return res;
  }
  function pencil(p, col = ink, w = 3, rough = 1) {
    if (p.length < 2) return;
    let a = 0,
      b = 0;
    const pts = p.map(([x, y]) => {
      a = 0.77 * a + (r() - 0.5) * 1.72;
      b = 0.77 * b + (r() - 0.5) * 1.72;
      return [
        x + rough * (a + (q() - 0.5) * 1.17),
        y + rough * (b + (q() - 0.5) * 1.17),
      ];
    });
    const alpha = c.globalAlpha;
    c.globalAlpha = alpha * 0.87;
    stroke(pts, col, w * 0.77);
    c.globalAlpha = alpha * 0.57;
    for (let j = 0; j < 2; j++) {
      let u = (r() - 0.5) * w * 0.82,
        v = (r() - 0.5) * w * 0.82;
      stroke(
        pts.map(([x, y], k) => [
          x + u + rough * (q() - 0.5) * 1.4 + sin(0.45 * k + j) * w * 0.13,
          y + v + rough * (q() - 0.5) * 1.4 + cos(0.43 * k + j) * w * 0.15,
        ]),
        col,
        w * (0.2 + r() * 0.24),
      );
    }
    c.globalAlpha = alpha;
  }
  function curve(p, col = ink, w = 3, rough = 1) {
    pencil(spline(p, false), col, w, rough);
  }
  function line(x, y, u, v, col = ink, w = 3, h = 0.93) {
    curve(
      [
        [x, y],
        [u, v],
      ],
      col,
      w,
      h,
    );
  }
  function shape(p, fill = paper, col = ink, w = 3, rough = 1, smooth = true) {
    const pts = smooth ? spline(p, true) : p.concat([p[0]]);
    if (fill) {
      c.beginPath();
      c.moveTo(...pts[0]);
      for (let i = 1; i < pts.length; i++) c.lineTo(...pts[i]);
      c.closePath();
      c.fillStyle = fill;
      c.fill();
    }
    if (col && w) pencil(pts, col, w, rough);
    return pts;
  }
  function oval(
    x,
    y,
    w,
    h = w,
    fill = null,
    col = ink,
    sw = 3,
    a = 0,
    rough = 0.66,
  ) {
    let pts = [];
    let m = abs(w) + abs(h) > 60 ? 19 : 12;
    for (let j = 0; j < m; j++) {
      let u = (T * j) / m,
        dx = (w + rough * 2.7 * (r() - 0.5)) * cos(u),
        dy = (h + rough * 2.7 * (r() - 0.5)) * sin(u);
      pts.push([x + dx * cos(a) - dy * sin(a), y + dy * cos(a) + dx * sin(a)]);
    }
    return shape(pts, fill, col, sw, rough);
  }
  function mark(x, y, w = 3, col = ink, h = w) {
    c.beginPath();
    c.ellipse(x, y, w, h, 0.15, 0, T);
    c.fillStyle = col;
    c.fill();
  }
  function clip(p) {
    c.beginPath();
    c.moveTo(...p[0]);
    for (let a of p) c.lineTo(...a);
    c.closePath();
    c.clip();
  }
  function hatch(
    pts,
    col,
    space = 4,
    angle = -0.85,
    width = 2,
    opacity = 0.65,
    scatter = 1,
  ) {
    const ca = cos(angle),
      sa = sin(angle);
    const p = pts.map(([x, y]) => [x * ca + y * sa, y * ca - x * sa]);
    let y = p.reduce((a, v) => min(a, v[1]), 1e5),
      mx = p.reduce((a, v) => max(a, v[1]), -1e5);
    c.save();
    fade(opacity);
    c.rotate(angle);
    for (y += r() * space; y < mx; y += space * (0.62 + 0.77 * r())) {
      let a = [];
      for (let i = 1; i <= p.length; i++) {
        let b = p[i - 1],
          e = p[i % p.length];
        if (b[1] > y != e[1] > y)
          a.push(b[0] + ((e[0] - b[0]) * (y - b[1])) / (e[1] - b[1]));
      }
      a.sort((a, b) => a - b);
      for (let i = 1; i < a.length; i += 2) {
        let x = a[i - 1] - r() * scatter * 4,
          v = a[i] + r() * scatter * 5;
        if (v <= x) continue;
        let list = [],
          n = 2 + floor((v - x) / 9);
        const bend = (r() - 0.5) * 3.2,
          tilt = (r() - 0.5) * 3;
        for (let k = 0; k <= n; k++) {
          let f = k / n;
          list.push([
            mix(x, v, f),
            y + bend * sin(f * PI) + tilt * f + (q() - 0.5) * 1.05,
          ]);
        }
        stroke(list, col, width * (0.56 + 0.86 * r()));
      }
    }
    c.restore();
  }
  function wash(x, y, w, h, col, k = 44, a = 0.26) {
    key(k);
    let p = [];
    for (let i = 0; i < 27; i++) {
      let z = (i * T) / 27,
        u = 0.94 + r() * 0.1;
      p.push([x + w * u * cos(z), y + h * (0.95 + r() * 0.08) * sin(z)]);
    }
    c.save();
    fade(a);
    let pts = shape(p, col, null);
    hatch(pts, col, 6.6, -0.46, 6.1, 0.68, 2);
    hatch(pts, col, 4.8, 1.76, 1.7, 0.38, 4);
    c.restore();
  }
  const sheet = newCanvas(W, H);
  if (typeof makePaper != "undefined") makePaper(sheet, seed);
  else {
    let p = sheet.getContext("2d");
    p.fillStyle = paper;
    p.fillRect(0, 0, W, H);
  }
  function base(now) {
    t = now;
    pass = [0, 1, 2, 1, 3, 2][floor(t * 6) % 6];
    key(400);
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
    c.drawImage(sheet, 0, 0);
  }
  function grain() {
    c.save();
    c.globalCompositeOperation = "multiply";
    c.globalAlpha = 0.26;
    c.drawImage(sheet, 0, 0);
    c.restore();
  }

  function rays(x, y, w = 55, dir = 0, col = red, s = 1) {
    if (s < 0.01) return;
    push(x, y, s, dir);
    for (let i = -1; i < 2; i++) {
      let a = i * 0.62,
        dist = w * (i === 0 ? 1.5 : 1.1);
      line(
        17 * cos(a),
        17 * sin(a),
        dist * cos(a),
        dist * sin(a),
        col,
        5,
        1.18,
      );
    }
    end();
  }

  const brown = "#713f25",
    toast = "#b76729",
    oat = "#f7d589",
    honey = "#e8a548",
    leafGreen = "#346d49",
    cream = "#fff6da",
    night = "#253350";
  function textured(
    points,
    fill,
    colour,
    pen = ink,
    width = 4.2,
    angle = -0.78,
    opacity = 0.51,
    gap = 5.4,
    rough = 1.13,
  ) {
    const p = shape(points, fill, pen, width, rough);
    hatch(p, colour, gap, angle, 2, opacity);
    return p;
  }
  function stripes(p, col, opacity = 0.55, angle = -0.85, gap = 5, size = 2) {
    hatch(p, col, gap, angle, size, opacity, 1.14);
  }
  function shade(x, y, w = 212, h = 13) {
    let under = oval(x, y, w, h, "#9c79592c", null, 0, -0.03);
    stripes(under, lead, 0.6, -0.13, 3.3, 1.67);
    push();
    fade(0.62);
    curve(
      [
        [x - w - 74, y - 5],
        [x - w + 8, y - 2],
        [x - 20, y - 3],
        [x + w + 76, y - 7],
      ],
      lead,
      1.46,
      1,
    );
    line(x - 78, y + 12, x + 100, y + 9, lead, 1.5);
    end();
  }
  function arcBand(x, y, w, h, a, b, col, thick = 2.6, rough = 1) {
    const pts = [];
    for (let j = 0; j <= 26; j++) {
      let u = mix(a, b, j / 26);
      pts.push([x + w * cos(u), y + h * sin(u)]);
    }
    curve(pts, col, thick, rough);
  }
  function dish(x, y, w, h, col, design = 0) {
    push(x, y, 1, -0.018);
    let side = shape(
      [
        [-w, -4],
        [-w * 0.87, h * 0.73],
        [-w * 0.53, h * 1.17],
        [10, h * 1.36],
        [w * 0.65, h * 1.01],
        [w * 0.92, h * 0.52],
        [w, 0],
        [w * 0.6, 5],
        [-w * 0.51, -7],
      ],
      "#e1d4bb",
      ink,
      4.5,
      1.2,
    );
    stripes(side, lead, 0.52, -0.97, 5.2, 2);
    arcBand(1, 23, w - 6, h, 0.48, 2.59, col, 5);
    oval(0, 0, w, h, pale, ink, 4.5, -0.009, 1.32);
    oval(0, 0, w - 14, h - 9, null, col, 4.2, -0.005, 1.1);
    oval(1, 0, w - 40, h - 23, "#f8efd9", "#8f755e", 2.15, -0.008, 1.4);
    if (design === 0) arcBand(0, 0, w - 22, h - 14, 0, 6.26, col, 1.8);
    if (design === 1)
      for (let j = 0; j < 38; j++) {
        let a = (T * j) / 38;
        line(
          (w - 31) * cos(a),
          (h - 18) * sin(a),
          (w - 15) * cos(a + 0.012),
          (h - 8) * sin(a + 0.011),
          col,
          3,
          0.8,
        );
      }
    let p = oval(0, 6, w - 48, h - 32, "#c8a67555", null, 0, -0.012);
    stripes(p, brown, 0.64, 0.47, 5.3, 1.68);
    end();
  }
  function steamCurl(x, y, h, dir = 1) {
    push(x, y, 1);
    let path = [
      [0, 0],
      [dir * 14, -h * 0.26],
      [-dir * 4, -h * 0.52],
      [-dir * 9, -h * 0.75],
      [dir * 9, -h],
    ];
    push();
    fade(0.76);
    curve(path, lead, 2.85, 1.23);
    end();
    push();
    fade(0.35);
    curve(
      [
        [dir * 7, -h * 0.09],
        [dir * 21, -h * 0.31],
        [dir * 10, -h * 0.49],
      ],
      lead,
      1.65,
    );
    end();
    end();
  }
  function bits(x, y, n, spread, seedNum) {
    key(seedNum);
    for (let j = 0; j < n; j++) {
      const a = x + spread * (r() - 0.5),
        b = y + 22 * (r() - 0.5),
        s = 1.4 + r() * 3.6;
      if (j % 3 === 0) mark(a, b, s * 0.56, brown);
      else oval(a, b, s, s * 0.73, honey, brown, 1.4, 2 * r(), 0.49);
    }
  }
  function crepe(x, y, a, s, seedNum) {
    key(seedNum);
    push(x, y, s, a);
    const edge = [
      [-133, 46],
      [-117, 27],
      [-53, -22],
      [3, -71],
      [24, -80],
      [76, -66],
      [114, -42],
      [140, -7],
      [151, 31],
      [142, 63],
      [128, 77],
      [48, 73],
      [-15, 68],
      [-96, 57],
    ];
    const top = [
      [-140, 47],
      [-118, 24],
      [-53, -30],
      [12, -81],
      [36, -81],
      [77, -70],
      [117, -41],
      [141, -2],
      [147, 32],
      [136, 56],
      [123, 70],
      [92, 64],
      [49, 67],
      [15, 59],
      [-11, 60],
      [-43, 54],
      [-83, 52],
    ];
    push(0, 12);
    textured(edge, "#d08134", brown, brown, 3, 0.58, 0.56);
    end();
    push(-3, 6);
    shape(edge, "#ffdc8d", ink, 3.7);
    end();
    curve(
      [
        [-134, 53],
        [-72, 62],
        [30, 71],
        [91, 79],
        [127, 79],
        [144, 57],
      ],
      brown,
      3,
      1.1,
    );
    let topP = shape(top, "#f7ca72", ink, 4.3, 1.3);
    push();
    clip(topP);
    const blotches = [
      [-115, 36, 21, 9],
      [7, -49, 27, 13],
      [45, -9, 28, 12],
      [17, 33, 22, 8],
      [106, 15, 17, 12],
      [-42, 7, 15, 11],
      [66, 53, 26, 12],
      [96, -40, 32, 12],
      [-71, 42, 13, 5],
    ];
    for (let [a, b, u, v] of blotches) {
      let x = a + r() * 21 - 10,
        y = b + r() * 10 - 6;
      let p = oval(
        x,
        y,
        u * 0.81,
        v * 0.78,
        "#d8833777",
        null,
        0,
        -0.36 + r() * 0.7,
        2.83,
      );
      hatch(p, toast, 3.5, -0.36, 2.8, 0.82, 1);
    }
    for (let i = 0; i < 88; i++) {
      let a = r() * 284 - 138,
        b = r() * 151 - 81,
        m = 1.2 + r() * 3.3;
      mark(a, b, m, i % 5 ? toast : cream, m * (0.31 + r() * 0.43));
    }
    stripes(topP, "#d58739", 0.35, -0.56, 6, 1.6);
    let lip = shape(
      [
        [-137, 45],
        [-99, 11],
        [9, -80],
        [44, -80],
        [78, -68],
        [110, -45],
        [85, -52],
        [55, -61],
        [28, -59],
        [4, -46],
        [-56, -1],
      ],
      "#ffdf8e",
      null,
    );
    hatch(lip, "#cf7828", 5, 1, 1.7, 0.65);
    curve(
      [
        [-126, 37],
        [-55, -5],
        [7, -48],
        [31, -63],
        [68, -59],
      ],
      brown,
      2.5,
      1.12,
    );
    curve(
      [
        [65, -63],
        [105, -39],
        [131, -1],
        [137, 22],
        [129, 52],
      ],
      "#fff2b9",
      5.7,
      1.72,
    );
    let fall = shape(
      [
        [-135, 47],
        [-49, 40],
        [109, 49],
        [140, 36],
        [120, 73],
        [19, 66],
      ],
      "#b762213d",
      null,
    );
    stripes(fall, toast, 0.68, -0.99);
    curve(
      [
        [-139, 47],
        [-66, 44],
        [-29, 46],
        [14, 54],
        [49, 50],
        [91, 56],
        [127, 51],
      ],
      "#ffeda9",
      4.3,
      1.33,
    );
    end();
    pencil(topP, ink, 3.7, 1.07);
    curve(
      [
        [-128, 55],
        [-91, 59],
        [-30, 65],
        [13, 68],
        [38, 73],
        [66, 75],
        [97, 70],
        [122, 78],
        [140, 57],
      ],
      "#ffdc84",
      3.4,
      1.28,
    );
    end();
  }
  function crepes() {
    shade(313, 402, 195, 15);
    dish(317, 287, 248, 101, red, 0);
    crepe(253, 212, -0.41, 0.93, 301);
    crepe(364, 219, 0.29, 1.02, 32);
    crepe(305, 274, -0.088, 1.12, 88);
    bits(474, 347, 5, 45, 46);
    bits(143, 339, 4, 42, 9);
    steamCurl(243, 139, 63, -1);
    steamCurl(286, 115, 70, 1);
    steamCurl(333, 107, 45, 1);
    rays(489, 140, 36, -0.68, red, 0.93);
  }
  function pastaEar(x, y, s, a) {
    push(x, y, s, a);
    shape(
      [
        [-36, 3],
        [-29, -14],
        [-7, -24],
        [14, -19],
        [34, -6],
        [29, 14],
        [10, 24],
        [-11, 21],
        [-29, 17],
      ],
      "#ffe099",
      ink,
      3.65,
      1.25,
    );
    let well = shape(
      [
        [-24, 0],
        [-14, -11],
        [7, -14],
        [20, -7],
        [15, 3],
        [-5, 9],
        [-17, 7],
      ],
      "#d99036",
      null,
    );
    hatch(well, brown, 3.84, -0.87, 1.87, 0.69);
    curve(
      [
        [-23, 4],
        [-15, -10],
        [3, -15],
        [17, -12],
        [23, -5],
      ],
      brown,
      3.1,
    );
    curve(
      [
        [-19, 11],
        [-1, 15],
        [10, 12],
        [22, 2],
      ],
      "#fff6be",
      4.8,
      0.87,
    );
    for (let j = 0; j < 6; j++) {
      let a = j * 0.28 + 0.32;
      line(
        cos(a) * 30,
        sin(a) * 21,
        cos(a) * 27,
        sin(a) * 17,
        toast,
        1.6,
        0.66,
      );
    }
    end();
  }
  function spinach(x, y, a, s = 1) {
    push(x, y, s, a);
    let p = shape(
      [
        [-5, 34],
        [-24, 12],
        [-21, -16],
        [-6, -23],
        [3, -41],
        [22, -16],
        [25, 4],
        [15, 19],
      ],
      "#579157",
      ink,
      3.47,
      1.37,
    );
    hatch(p, "#335e3f", 4.07, -0.88, 2.44, 0.92);
    let side = shape(
      [
        [-5, 34],
        [2, -17],
        [2, -37],
        [18, -15],
        [21, -4],
        [17, 17],
      ],
      "#144c39a0",
      null,
    );
    hatch(side, "#153b2b", 4.3, 1.6, 2.14, 0.74);
    curve(
      [
        [-5, 35],
        [0, -1],
        [0, -23],
      ],
      "#c0c86e",
      2.61,
      1.25,
    );
    line(0, 11, -12, -4, "#c0c86e", 2.1);
    line(0, 0, 12, -11, "#c0c86e", 1.84);
    end();
  }
  function friedPea(x, y, s = 1) {
    push(x, y, s, r() * 2);
    shape(
      [
        [-16, 2],
        [-11, -10],
        [-2, -15],
        [6, -19],
        [8, -13],
        [15, -3],
        [11, 11],
        [3, 17],
        [-8, 13],
      ],
      "#e99535",
      ink,
      3.4,
      1.13,
    );
    let edge = shape(
      [
        [-11, 6],
        [-3, 9],
        [10, 3],
        [12, -4],
        [12, 8],
        [2, 15],
      ],
      "#b55921",
      null,
    );
    hatch(edge, brown, 3.5, 0.71, 1.83, 0.76);
    curve(
      [
        [-9, 0],
        [-7, -6],
        [1, -10],
      ],
      "#ffe296",
      4.93,
      0.96,
    );
    end();
  }
  function lemon(x, y, angle, s = 1) {
    push(x, y, s, angle);
    let outer = shape(
      [
        [-82, 15],
        [-56, -35],
        [-12, -57],
        [28, -54],
        [66, -28],
        [83, 17],
        [56, 26],
        [-58, 26],
      ],
      "#fed141",
      ink,
      4.56,
      1.18,
    );
    hatch(outer, "#cc801e", 5, 1.23, 2.4, 0.56);
    shape(
      [
        [-75, 9],
        [-49, -31],
        [-13, -49],
        [26, -46],
        [54, -26],
        [76, 11],
        [31, 15],
        [-36, 14],
      ],
      "#fff1be",
      brown,
      2.1,
    );
    for (let i = 0; i < 5; i++) {
      let a = PI + 0.07 + i * PI * 0.2,
        b = a + PI * 0.17;
      let p = shape(
        [
          [2 + cos(a) * 9, 7 + sin(a) * 6],
          [cos(a) * 63, 9 + sin(a) * 48],
          [cos((a + b) / 2) * 67, 9 + sin((a + b) / 2) * 49],
          [cos(b) * 65, 9 + sin(b) * 47],
        ],
        "#ffcf28",
        null,
        0,
        1,
        false,
      );
      stripes(p, "#d6991d", 0.65, a, 4.2, 2.1);
    }
    curve(
      [
        [-80, 14],
        [-33, 20],
        [29, 20],
        [80, 13],
      ],
      brown,
      1.74,
    );
    end();
  }
  function orecchiette() {
    shade(313, 411, 143, 11);
    push(320, 236, 1, -0.057);
    let foot = shape(
      [
        [-81, 110],
        [-77, 166],
        [-47, 174],
        [53, 174],
        [80, 165],
        [77, 108],
      ],
      "#90aec7",
      ink,
      4.5,
      1.38,
    );
    stripes(foot, blue, 0.91, -0.67, 4.47, 3.05);
    let body = shape(
      [
        [-229, -9],
        [-170, 96],
        [-82, 153],
        [9, 166],
        [111, 139],
        [193, 66],
        [220, 12],
        [224, -18],
        [141, -13],
        [-45, -15],
      ],
      "#f8f3df",
      ink,
      4.02,
      1.4,
    );
    c.save();
    clip(body);
    for (let i = -7; i <= 7; i++) {
      let x = i * 35;
      curve(
        [
          [x, 0],
          [x * 0.96, 53],
          [x * 0.81, 106],
          [x * 0.56, 173],
        ],
        blue,
        12.5,
        2.25,
      );
    }
    curve(
      [
        [-232, 9],
        [-145, 72],
        [-2, 96],
        [156, 68],
        [223, 12],
      ],
      blue,
      14,
      2.36,
    );
    curve(
      [
        [-229, 18],
        [-146, 87],
        [-2, 111],
        [147, 88],
        [222, 18],
      ],
      blue,
      3.2,
      1.48,
    );
    hatch(
      [
        [-245, 0],
        [-154, 65],
        [-56, 113],
        [12, 179],
        [-166, 157],
      ],
      ink,
      5.62,
      0.98,
      1.91,
      0.57,
    );
    end();
    pencil(body, ink, 4.1, 1.13);
    oval(-3, -6, 226, 73, "#fdf2d2", ink, 5, 0.009, 1.2);
    oval(-3, -7, 215, 64, "#dbab56", blue, 4, 0.009, 1.16);
    for (let i = 0; i < 11; i++) {
      let a = 3.31 + i * 0.28;
      spinach(170 * cos(a), 59 * sin(a), a + 1.4, 0.97);
    }
    for (let p of [
      [-165, -36, 1.02, -0.4],
      [-109, -66, 1.1, 0.2],
      [-49, -72, 1, -0.1],
      [28, -71, 1.05, 0.41],
      [94, -44, 0.98, -0.32],
      [152, -42, 0.93, 0.44],
    ])
      pastaEar(...p);
    spinach(-130, -66, -0.92, 1.1);
    spinach(-32, -85, 0.42);
    spinach(69, -80, 0.44);
    lemon(136, -85, 0.59, 0.95);
    for (let p of [
      [-183, -6, 0.8, 0.32],
      [-113, -26, 1.15, 0.65],
      [-52, -17, 1.15, -0.44],
      [1, -47, 0.95, 0.2],
      [70, -34, 1.16, -0.66],
      [155, -10, 1.04, 0.28],
      [-86, 13, 0.97, -0.62],
      [-4, 20, 1.22, 0.25],
      [111, 10, 0.84, -0.28],
    ])
      pastaEar(...p);
    spinach(-133, 0, -0.75, 0.9);
    spinach(-74, -58, -0.94, 0.8);
    spinach(113, -26, 0.45, 1.01);
    spinach(37, 1, 0.69, 1.08);
    for (let p of [
      [-165, -33, 0.86],
      [-94, -62, 1],
      [-72, -72, 0.8],
      [-42, 25, 0.86],
      [-14, -19, 1.03],
      [39, -53, 1.12],
      [64, 22, 0.85],
      [80, -6, 0.7],
      [161, -30, 0.85],
      [187, -9, 0.6],
      [-132, 22, 0.66],
    ])
      friedPea(...p);
    for (let p of [
      [-115, -11],
      [-27, 13],
      [141, -13],
      [-68, -38],
      [61, -31],
      [82, 17],
      [6, -68],
    ]) {
      push(...p, 1, r() * 3);
      line(-2, -2, 3, 4, "#b72e1a", 6);
      mark(-6, 4, 2.68, red);
      end();
    }
    for (let p of [
      [-172, 6],
      [-117, 2],
      [-42, -33],
      [13, -25],
      [88, -54],
      [143, 4],
      [100, -20],
      [-79, 12],
    ]) {
      push(...p, 1, r() * 2);
      line(-9, 0, 8, 0, leafGreen, 3.66);
      line(-6, -2, 0, -10, leafGreen, 3.15);
      end();
    }
    arcBand(-3, -6, 226, 73, 0.05, 3.09, ink, 4.4, 1.21);
    steamCurl(-111, -105, 56, -1);
    steamCurl(-67, -117, 71, 1);
    steamCurl(3, -105, 54, -1);
    rays(208, -127, 33, -0.54, ink, 1);
    end();
  }
  function bagel(x, y, ang, s, depth, num) {
    key(num);
    push(x, y, s, ang);
    const points = [
      [-111, 8],
      [-105, -32],
      [-72, -67],
      [-23, -81],
      [23, -79],
      [64, -70],
      [98, -44],
      [111, -5],
      [102, 35],
      [65, 63],
      [28, 75],
      [-8, 79],
      [-56, 70],
      [-92, 48],
    ];
    push(0, depth);
    let wall = shape(points, "#b7682a", ink, 5.27, 1.43);
    stripes(wall, brown, 0.85, -1.12, 4.35, 2.15);
    end();
    let top = shape(points, "#e5a049", ink, 4.14, 1.26);
    push();
    clip(top);
    stripes(top, "#b55c23", 0.5, -1.08, 5.3, 1.8);
    let glazed = shape(
      [
        [-111, -16],
        [-53, -64],
        [23, -75],
        [70, -52],
        [98, -25],
        [67, -38],
        [10, -44],
        [-47, -32],
        [-91, 11],
      ],
      "#f8bd61",
      null,
    );
    stripes(glazed, "#ffda7f", 0.74, -1.11, 3.65, 2.26);
    let crust = shape(
      [
        [-116, -12],
        [-86, 24],
        [-32, 52],
        [28, 52],
        [93, 25],
        [110, -21],
        [100, 45],
        [42, 81],
        [-19, 92],
        [-84, 69],
      ],
      "#b86926",
      null,
    );
    hatch(crust, "#894221", 4.77, -0.62, 2.46, 0.78);
    curve(
      [
        [-107, 13],
        [-84, 45],
        [-25, 69],
        [36, 65],
        [82, 43],
        [101, 24],
      ],
      "#f1b653",
      5.2,
      1.64,
    );
    const crustH = oval(2, -7, 43, 32, "#cd732b", null, 0, -0.09, 1.35);
    stripes(crustH, brown, 0.49, -0.94, 4.91, 2.04);
    let hole = oval(-2, -5, 30, 21, "#8c4919", ink, 4.3, 0.017, 1.7);
    hatch(hole, ink, 4.51, -0.72, 2.37, 0.8);
    shape(
      [
        [-29, -3],
        [-14, -7],
        [6, -8],
        [26, -3],
        [16, 7],
        [-2, 13],
        [-18, 11],
      ],
      num === 122 ? "#eac799" : "#efe2c5",
      ink,
      2.85,
      1.1,
    );
    curve(
      [
        [-32, -10],
        [-18, -24],
        [7, -27],
        [21, -18],
        [28, -11],
      ],
      "#ffdf87",
      4.05,
    );
    arcBand(0, -9, 45, 36, 0.63, 2.58, "#ffd57d", 3, 1.53);

    curve(
      [
        [-87, -19],
        [-65, -38],
        [-39, -49],
        [-21, -51],
      ],
      "#ffdf8d",
      8.1,
      2.56,
    );
    curve(
      [
        [-83, -31],
        [-67, -44],
        [-27, -59],
        [-13, -57],
      ],
      cream,
      4.44,
      1.81,
    );
    line(-74, -17, -52, -35, "#ffde96", 3.7, 1.4);
    line(-8, -52, 4, -54, cream, 4.51);
    for (let i = 0; i < 4; i++) {
      let x = 49 + i * 9;
      curve(
        [
          [x, -52 + i * 6],
          [x + 5, -42 + i * 6],
          [x + 7, -33 + i * 7],
        ],
        toast,
        2.98,
        1.66,
      );
    }
    for (let i = 0; i < 31; i++) {
      let a = r() * T,
        coeff = r() * 0.43 + 0.47;
      let x = 109 * coeff * cos(a),
        y = 80 * coeff * sin(a);
      mark(x, y, r() * 1.78 + 0.65, i % 4 ? brown : "#ffc75c", 1 + r());
    }
    if (num !== 122) {
      curve(
        [
          [28, -68],
          [36, -63],
          [37, -60],
          [51, -55],
          [55, -50],
        ],
        brown,
        2.57,
      );
      curve(
        [
          [25, -70],
          [37, -67],
          [46, -59],
        ],
        "#f4cf8d",
        3.65,
      );
    }
    end();
    curve(
      [
        [-110, 4],
        [-98, 36],
        [-66, 62],
        [-29, 76],
        [20, 78],
        [64, 64],
        [101, 38],
        [111, 4],
      ],
      brown,
      3.5,
      1.69,
    );
    end();
  }
  function bagels() {
    shade(309, 396, 204, 9);
    push(319, 324, 1, 0.024);
    let tea = shape(
      [
        [-247, -34],
        [-105, -114],
        [144, -90],
        [263, -36],
        [226, 37],
        [82, 95],
        [-119, 75],
        [-253, 20],
      ],
      "#fdf3dc",
      ink,
      4.1,
      0.91,
      false,
    );
    push();
    clip(tea);
    for (let i = -9; i < 10; i++) {
      let u = i * 39;
      curve(
        [
          [u - 48, -105],
          [u - 9, 3],
          [u + 52, 95],
        ],
        sage,
        8.4,
        1.1,
      );
      line(u - 45, -101, u + 56, 97, "#639e86", 3, 1.51);
    }
    for (let i = -3; i < 4; i++) {
      let u = i * 30;
      curve(
        [
          [-263, u + 63],
          [-22, u + 5],
          [254, u - 54],
        ],
        sage,
        7.2,
        1.3,
      );
      line(-265, u + 70, 265, u - 49, sage, 1.87, 1.42);
    }
    let p = oval(0, -18, 205, 71, "#60361640", null);
    stripes(p, lead, 0.73, -1.05, 4.34, 1.85);
    end();
    pencil(tea, ink, 3.24, 1.17);
    end();
    bagel(244, 168, -0.38, 1.26, 14, 77);
    bagel(412, 224, 0.34, 1.11, 24, 124);
    bagel(264, 290, 0.115, 1.14, 23, 122);
    bits(443, 367, 8, 64, 188);
    bits(110, 334, 4, 44, 683);
    rays(437, 101, 31, -1.11, red, 1.24);
  }
  function blueberry(x, y, radius, tilt) {
    push(x, y, radius / 17, tilt);
    let d = shape(
      [
        [-17, -2],
        [-12, -14],
        [0, -17],
        [11, -14],
        [17, -4],
        [15, 8],
        [4, 16],
        [-10, 14],
      ],
      "#545f9d",
      night,
      3.4,
      1.65,
    );
    stripes(d, night, 0.67, -0.81, 3.21, 2.05);
    curve(
      [
        [-10, 0],
        [-8, -8],
        [1, -11],
      ],
      "#b9c4de",
      4.75,
      1.08,
    );
    mark(4, 4, 4, night, 3.35);
    end();
  }
  function cake() {
    shade(324, 403, 213, 13);
    dish(319, 300, 249, 89, blue, 1);
    key(235);
    let loaf = shape(
      [
        [141, 290],
        [125, 166],
        [143, 110],
        [206, 95],
        [373, 100],
        [420, 139],
        [434, 217],
        [428, 276],
        [350, 335],
        [218, 326],
      ],
      "#c18138",
      ink,
      4.55,
      1,
      false,
    );
    hatch(loaf, brown, 5, -1.11, 2.72, 0.78);
    const side = shape(
      [
        [158, 310],
        [130, 178],
        [137, 136],
        [169, 120],
        [245, 140],
        [271, 212],
        [255, 310],
      ],
      "#b96026",
      ink,
      3.44,
      1.3,
    );
    hatch(side, brown, 4.25, -0.65, 2.16, 0.8);
    shape(
      [
        [267, 332],
        [253, 191],
        [262, 154],
        [299, 130],
        [377, 122],
        [411, 152],
        [422, 181],
        [423, 308],
        [413, 333],
      ],
      "#edaa47",
      ink,
      4.65,
      1.25,
    );
    let crumb = shape(
      [
        [278, 322],
        [268, 193],
        [283, 163],
        [320, 158],
        [380, 148],
        [411, 178],
        [411, 318],
      ],
      "#f8d88c",
      brown,
      2.14,
      1.19,
    );
    hatch(crumb, "#db963a", 5.75, 0.98, 1.88, 0.43);
    for (let a of [
      [307, 225, 14],
      [387, 216, 17],
      [363, 262, 15],
      [289, 291, 12],
      [320, 278, 11],
      [333, 182, 12],
      [388, 303, 13],
    ])
      blueberry(...a, r() * 4);
    const crust = shape(
      [
        [125, 165],
        [143, 109],
        [168, 84],
        [212, 69],
        [246, 70],
        [366, 98],
        [401, 112],
        [419, 153],
        [364, 135],
        [319, 144],
        [272, 180],
        [252, 193],
        [212, 182],
      ],
      "#e2a43e",
      brown,
      3.9,
    );
    hatch(crust, "#a95720", 4.1, -0.65, 2.51, 0.72, 1.2);
    let sugar = shape(
      [
        [130, 138],
        [144, 107],
        [166, 83],
        [206, 65],
        [245, 65],
        [313, 81],
        [367, 95],
        [405, 115],
        [416, 148],
        [398, 142],
        [383, 161],
        [365, 137],
        [335, 139],
        [294, 157],
        [268, 184],
        [258, 233],
        [246, 235],
        [240, 191],
        [223, 183],
        [216, 207],
        [206, 215],
        [202, 178],
        [173, 166],
        [168, 173],
        [166, 209],
        [155, 211],
        [151, 170],
        [137, 153],
        [129, 179],
      ],
      "#fff5ce",
      ink,
      3.91,
      1.27,
    );
    hatch(sugar, "#e9b641", 8.14, -0.42, 1.57, 0.53, 0.8);
    curve(
      [
        [172, 108],
        [201, 94],
        [233, 87],
        [276, 103],
        [303, 99],
        [347, 113],
      ],
      "#e7a527",
      4.68,
      1.51,
    );
    curve(
      [
        [171, 129],
        [204, 104],
        [249, 101],
      ],
      cream,
      6,
      1.28,
    );
    curve(
      [
        [249, 135],
        [294, 122],
        [319, 115],
      ],
      cream,
      6,
      1.47,
    );
    curve(
      [
        [271, 157],
        [289, 135],
        [328, 124],
        [356, 121],
      ],
      cream,
      8,
      1.55,
    );
    for (let i = 0; i < 14; i++) {
      let x = 165 + r() * 73,
        y = 231 + r() * 76;
      line(x, y, x + 3, y - 8, "#ffba5e", 2.43);
    }
    push(412, 257, 0.949, 0.1);
    let back = shape(
      [
        [-84, 99],
        [-111, 66],
        [-116, -51],
        [-106, -78],
        [-67, -106],
        [10, -110],
        [61, -98],
        [86, -65],
        [86, 87],
      ],
      "#b9642b",
      ink,
      4.66,
      1.37,
    );
    hatch(back, brown, 4.38, -0.84, 2.5, 0.82);
    shape(
      [
        [-77, 95],
        [-91, -37],
        [-78, -74],
        [-39, -91],
        [16, -93],
        [70, -80],
        [94, -50],
        [91, 94],
        [83, 103],
        [-64, 104],
      ],
      "#d3892d",
      ink,
      4.67,
      1.22,
    );
    let middle = shape(
      [
        [-66, 85],
        [-79, -37],
        [-54, -70],
        [-18, -78],
        [29, -77],
        [68, -58],
        [80, -30],
        [77, 84],
        [11, 89],
      ],
      "#ffdc87",
      brown,
      2.4,
      1.21,
    );
    stripes(middle, "#dc962f", 0.56, 0.91, 6.3, 2.03);
    for (let i = 0; i < 72; i++) {
      let x = -56 + r() * 123,
        y = -51 + 125 * r();
      mark(x, y, 1 + r() * 2, i % 3 ? "#cb8335" : cream, 0.98 + r() * 1.77);
    }
    for (let a of [
      [-41, -27, 12],
      [22, -45, 15],
      [1, -4, 16],
      [-43, 51, 15],
      [62, -7, 12],
      [31, 53, 17],
      [-5, 65, 8.5],
      [-52, 24, 7],
    ])
      blueberry(...a, r() * 4);
    let cap = shape(
      [
        [-115, -51],
        [-109, -81],
        [-82, -101],
        [-44, -111],
        [23, -111],
        [61, -99],
        [86, -79],
        [92, -51],
        [71, -59],
        [63, -73],
        [47, -76],
        [39, -69],
        [30, -82],
        [-20, -85],
        [-57, -76],
        [-85, -42],
        [-99, -45],
        [-103, -59],
      ],
      "#fff5d0",
      ink,
      3.66,
      1.06,
    );
    hatch(cap, "#e8bb4f", 5.5, -0.55, 2.12, 0.6);
    end();
    bits(235, 353, 9, 69, 228);
    bits(305, 365, 6, 39, 279);
    rays(450, 114, 35, -0.55, blue, 1.05);
  }

  function sprig(x, y, a, s, col = "#306738") {
    push(x, y, s, a);
    for (const [u, v, al] of [
      [-15, -5, -0.81],
      [-5, -20, -0.3],
      [11, -16, 0.61],
      [17, 0, 1.26],
    ]) {
      push(u, v, 0.86, al);
      let p = shape(
        [
          [1, 12],
          [-14, 3],
          [-12, -9],
          [-5, -9],
          [0, -18],
          [9, -12],
          [11, 1],
        ],
        col,
        "#203e29",
        2.2,
        1.1,
      );
      stripes(p, "#153b27", 0.88, -1.15, 4, 1.5);
      line(0, 12, -1, -8, "#a1be70", 1.8);
      end();
    }
    curve(
      [
        [8, 29],
        [1, 11],
        [-3, -12],
      ],
      "#235832",
      3.7,
    );
    end();
  }
  function tidbit(x, y, w, h, a, f, shade, edge = brown) {
    push(x, y, 1, a);
    const pts = [
      [-w * 0.51, -h * 0.39],
      [w * 0.32, -h * 0.54],
      [w * 0.51, -h * 0.32],
      [w * 0.48, h * 0.29],
      [w * 0.23, h * 0.48],
      [-w * 0.4, h * 0.48],
      [-w * 0.53, h * 0.27],
    ];
    push(-1, 5);
    shape(pts, shade, edge, 2.36, 0.94);
    end();
    textured(pts, f, shade, edge, 2.14, -0.85, 0.65, 4, 0.7);
    line(-w * 0.32, -h * 0.29, w * 0.15, -h * 0.36, "#fff0bb", 2.2, 0.92);
    end();
  }
  function crock(x, y, width, depth, height, paint, accent, type) {
    push(x, y, 1, -0.037);
    const u = width,
      d = depth,
      h = height;
    const foot = shape(
      [
        [-85, h - 12],
        [-79, h + 10],
        [3, h + 14],
        [83, h + 10],
        [85, h - 18],
      ],
      "#cec0a4",
      ink,
      3.65,
      1.22,
    );
    stripes(foot, accent, 0.83, -1, 4.6, 2.31);
    const side = shape(
      [
        [-u, -2],
        [-u * 0.83, h * 0.61],
        [-u * 0.39, h * 0.96],
        [7, h],
        [u * 0.49, h * 0.89],
        [u * 0.85, h * 0.57],
        [u, -3],
        [u * 0.4, -9],
        [-u * 0.56, -10],
      ],
      paint,
      ink,
      4.74,
      1.21,
    );
    c.save();
    clip(side);
    if (type === 0) {
      for (let j = -10; j <= 10; j++) {
        let x = j * 26;
        curve(
          [
            [x, 0],
            [x * 0.95, 69],
            [x * 0.62, h + 2],
          ],
          accent,
          j % 2 ? 5 : 12,
          1.43,
        );
      }
    } else if (type === 1) {
      for (let j = -8; j <= 8; j++) {
        let x = j * 37,
          y = d + 45 - 42 * (x / u) ** 2;
        push(x, y, 1, -x / 430);
        shape(
          [
            [-12, 0],
            [0, -13],
            [12, 0],
            [0, 13],
          ],
          accent,
          accent,
          1.5,
          1,
          false,
        );
        mark(0, 0, 4, paint);
        end();
      }
    } else if (type === 2) {
      for (let j = -8; j <= 8; j++) {
        let x = j * 35,
          y = d + 46 - 55 * (x / u) ** 2;
        curve(
          [
            [x - 19, y - 6],
            [x - 9, y + 7],
            [x + 1, y + 11],
            [x + 17, y - 14],
          ],
          accent,
          6.91,
          1.16,
        );
        mark(x, y - 4, 4.1, accent);
      }
    } else {
      hatch(side, accent, 5.6, -0.9, 2.4, 0.57);
      arcBand(0, 22, u, d, 0, PI, accent, 6);
      arcBand(0, 36, u, d, 0, PI, accent, 3);
    }
    hatch(
      [
        [-u - 9, 0],
        [-u * 0.39, d + 15],
        [15, h + 7],
        [-u, h + 3],
      ],
      lead,
      5.1,
      1,
      1.88,
      0.63,
    );
    end();
    pencil(side, ink, 4.1, 1.17);
    arcBand(0, 18, u, d, 0, PI, accent, 5.34);
    oval(0, 0, u, d, pale, ink, 4.65, 0, 1.25);
    oval(0, 0, u - 10, d - 7, "#f6eccd", accent, 3.85, 0.003, 1);
  }
  function cornChip(x, y, s, a) {
    push(x, y, s, a);
    const crisp = textured(
      [
        [-91, 36],
        [-16, -72],
        [4, -79],
        [91, 35],
        [41, 48],
        [-35, 48],
      ],
      "#f5ca69",
      "#c9762c",
      ink,
      3.61,
      -1,
      0.64,
      5.5,
    );
    push();
    clip(crisp);
    for (let j = 0; j < 43; j++)
      mark(r() * 163 - 80, r() * 123 - 74, 1 + r() * 2, brown, 1.37);
    curve(
      [
        [-93, 31],
        [-27, -17],
        [-3, -72],
      ],
      "#ffefaa",
      7.5,
      1.7,
    );
    end();
    end();
  }
  function diced(x, y, spec, fruit, a, size) {
    const melon = spec.tone === "watermelon";
    const group = [
      melon
        ? ["#e74d49", "#b32932", "#732437"]
        : ["#ffbc2e", "#dd7216", "#883716"],
    ];
    const t = spec.traits;
    if (t.cucumber) group.push(["#d2df8b", "#7fa847", "#385e36"]);
    if (t.onion && !t.scallion) group.push(["#ebbdca", "#ad6c96", "#764467"]);
    if (t.bell) group.push(["#e84d28", "#b42616", "#792419"]);
    if (t.jalapeno || t.scallion) group.push(["#93b24c", "#437738", "#435338"]);
    const index = fruit ? 0 : Math.floor(r() * (group.length - 1)) + 1;
    const fill = group[index] || group[0];
    if (index !== 0) size *= 0.65;
    tidbit(x, y, size, size * (0.69 + r() * 0.21), a, ...fill);
  }
  function drawSalsa(spec) {
    const melon = spec.tone === "watermelon",
      t = spec.traits;
    shade(310, 394, 184, 13);
    if (t.chips) {
      cornChip(477, 317, 0.95, 0.4);
      cornChip(506, 332, 0.97, 0.93);
    }
    const w = melon ? 201 : 218;
    crock(
      melon ? 286 : 317,
      232,
      w,
      80,
      155,
      melon ? "#e4efdd" : "#f4ebdb",
      melon ? "#326c68" : "#24537a",
      melon ? 1 : 0,
    );
    oval(0, 1, w - 17, 66, melon ? "#d35b44" : "#eba42a", brown, 2.83, 0.02);
    if (t.chips) {
      cornChip(-99, -85, 0.92, -0.49);
      cornChip(-30, -101, 0.97, 0.19);
    }
    const layers = [
      [4, -100, 41],
      [6, -76, 46],
      [8, -46, 43],
      [9, -13, 42],
      [8, 18, 42],
      [4, 43, 44],
    ];
    for (let i = 0; i < layers.length; i++) {
      let [n, y, step] = layers[i];
      for (let j = 0; j < n; j++) {
        let x = (j - (n - 1) / 2) * step + (r() - 0.5) * 16;
        diced(
          x,
          y + r() * 15,
          spec,
          (j + 2 * i) % 3 !== 0,
          (r() - 0.5) * 1.35,
          42 + r() * 11,
        );
      }
    }
    for (let i = 0; i < 24; i++) {
      let a = r() * T,
        l = sqrt(r()),
        x = l * 157 * cos(a),
        y = -20 + l * 75 * sin(a);
      if (i % 3 === 0 && t.scallion) {
        oval(x, y, 10, 7, "#ecf2ad", "#3a733e", 4, a, 1);
        continue;
      }
      if (i % 3 === 0 && t.onion) {
        tidbit(x, y, 20, 11, a, "#efc9e4", "#a05c7f", "#6f3564");
        continue;
      }
      if (t.greens || t.jalapeno) {
        line(x, y, x + 10 * cos(a), y + 11 * sin(a), "#265535", 6.84);
        line(x - 4, y, x + 2, y + 3, "#539130", 5);
      }
    }
    if (t.greens) {
      sprig(23, -85, 0.45, 1.04);
      sprig(-66, -21, -0.63, 0.72);
      sprig(132, 6, 0.68, 0.62);
    }
    if (t.lime && !t.chips) {
      push(139, -64, 0.83, 0.61);
      let p = shape(
        [
          [-83, 8],
          [-61, -32],
          [-10, -52],
          [35, -45],
          [71, -18],
          [81, 16],
          [24, 23],
          [-61, 21],
        ],
        "#6f993b",
        ink,
        4.63,
      );
      hatch(p, "#2f6e37", 3.6, 1.39, 2.2, 0.69);
      shape(
        [
          [-78, 7],
          [-54, -31],
          [-12, -50],
          [30, -46],
          [65, -17],
          [75, 10],
        ],
        "#e4ec91",
        "#eff2c3",
        4.3,
      );
      for (let i = 0; i < 5; i++) {
        let a = PI + i * 0.63;
        line(0, 10, cos(a) * 67, sin(a) * 48 + 8, cream, 4.3, 0.84);
      }
      end();
    }
    arcBand(0, 0, w, 80, 0.029, PI - 0.04, ink, 3.56);
    end();
    rays(
      melon ? 422 : 114,
      melon ? 103 : 112,
      34,
      melon ? -0.71 : -2.3,
      melon ? red : ink,
      0.92,
    );
  }
  function bean(x, y, a, shade, base, w = 1) {
    push(x, y, w, a);
    let p = shape(
      [
        [-18, -7],
        [-7, -14],
        [12, -11],
        [20, -2],
        [14, 10],
        [3, 8],
        [-9, 12],
        [-19, 4],
      ],
      base,
      ink,
      2.58,
      1.2,
    );
    hatch(p, shade, 4.1, 0.64, 1.84, 0.65);
    curve(
      [
        [-12, -6],
        [-5, -9],
        [4, -8],
      ],
      cream,
      2.8,
      0.73,
    );
    end();
  }
  function drawHotBowl(spec) {
    const t = spec.traits,
      puree = spec.kind === "soup",
      white = spec.tone === "white";
    const peppers = spec.kind === "chili" && spec.tone === "four-bean",
      beef = spec.kind === "chili" && spec.tone === "beef-chili";
    const base = peppers
      ? "#872a18"
      : beef
        ? "#db4b29"
        : puree
          ? "#9db649"
          : white
            ? "#f3cd87"
            : "#b6381d";
    const accent = peppers
      ? "#346652"
      : beef
        ? "#324b75"
        : puree
          ? "#2b704c"
          : white
            ? "#375584"
            : "#eee1aa";
    shade(321, 407, 169, 14);
    if (peppers) {
      for (const d of [-1, 1]) {
        oval(320 + 226 * d, 240, 46, 20, "#e5d69a", ink, 4);
        oval(320 + 226 * d, 240, 29, 9, accent, ink, 3);
      }
    }
    crock(
      320,
      232,
      216,
      96,
      166,
      peppers
        ? "#ffe6b0"
        : beef
          ? "#ffefdd"
          : puree
            ? "#dadfc1"
            : white
              ? "#eff1f0"
              : "#9a3726",
      accent,
      peppers ? 0 : beef ? 2 : puree ? 2 : white ? 1 : 3,
    );
    let pot = oval(1, 0, 199, 84, base, white ? toast : ink, 3.87, 0.002, 1.26);
    hatch(
      pot,
      puree ? "#427437" : white ? "#d99741" : "#631b12",
      5.81,
      0.32,
      1.9,
      0.56,
    );
    push();
    clip(pot);
    if (puree) {
      for (let i = 0; i < 320; i++) {
        let x = r() * 386 - 193,
          y = r() * 165 - 83;
        mark(x, y, r() * 2.65 + 0.8, i % 4 ? "#52762d" : cream, 1.46);
      }
      for (let j = 0; j < 2; j++) {
        let points = [];
        for (let i = 0; i < 84; i++) {
          let a = i * 0.12 + j * 0.6,
            l = i * 2.26;
          points.push([cos(a) * l, sin(a) * l * 0.39]);
        }
        curve(points, j ? "#48722a" : "#f1e99c", j ? 5.4 : 8.1, 1.68);
      }
      for (let j = 0; j < 9; j++)
        oval(
          136 * cos(j * 2.4),
          62 * sin(j * 2.4),
          3 + 5 * r(),
          3.35,
          "#d4d66f",
          "#47783e",
          1.56,
          -0.21,
        );
    } else {
      for (let i = 0; i < 145; i++) {
        let a = i * 2.4,
          l = sqrt(r()),
          x = 184 * cos(a) * l,
          y = 83 * sin(a) * l;
        mark(x, y, 3 + r() * 7, white ? "#d49651" : "#7b261d", 2.94 + r() * 3);
      }
      for (let i = 0; i < 50; i++) {
        const a = i * 2.4,
          l = sqrt((i + 0.5) / 50),
          x = 189 * cos(a) * l,
          y = 78 * sin(a) * l;
        if (i % 3 === 0 && t.meat)
          tidbit(
            x,
            y,
            white ? 29 : 21,
            white ? 19 : 14,
            a,
            white ? "#f6e0b4" : "#c0673e",
            white ? "#bc8051" : "#762a22",
          );
        else if (i % 4 === 1 && (t.bell || t.jalapeno))
          tidbit(
            x,
            y,
            21,
            15,
            a,
            white ? "#84a044" : "#ec532e",
            white ? "#547139" : "#a62616",
          );
        else if (beef && i % 3 === 1)
          bean(x, y, a, "#b27437", cream, 0.72 + r() * 0.31);
        else if (peppers && i % 3 === 1)
          bean(x, y, a, "#582522", "#db925a", 0.93 + r() * 0.29);
        else if (t.beans)
          bean(
            x,
            y,
            a,
            white ? "#ad7547" : "#593238",
            white ? "#fff1d3" : t.darkBean && i % 2 ? "#3d2940" : "#a64730",
            0.71 + r() * 0.3,
          );
      }
    }
    end();
    if (puree) {
      push(121, -34, 1, -0.79);
      textured(
        [
          [23, -7],
          [187, -10],
          [195, -3],
          [187, 7],
          [14, 6],
        ],
        "#e6d0aa",
        brown,
        ink,
        3.58,
        0.83,
        0.73,
        4,
      );
      shape(
        [
          [-36, 6],
          [-35, -23],
          [-9, -28],
          [32, -14],
          [36, 8],
          [9, 19],
          [-25, 20],
        ],
        "#ddd6bd",
        ink,
        3.42,
      );
      curve(
        [
          [-27, 13],
          [-19, -10],
          [-6, -15],
          [17, -9],
        ],
        lead,
        3.21,
      );
      shape(
        [
          [-42, 1],
          [-8, -2],
          [34, 12],
          [19, 29],
          [-27, 26],
        ],
        base,
        null,
      );
      curve(
        [
          [-48, 2],
          [-16, -2],
          [32, 14],
          [40, 20],
        ],
        "#47662a",
        3.36,
      );
      end();
    } else {
      if (peppers)
        for (let j = 0; j < 9; j++) {
          let x = 145 * cos(2.4 * j),
            y = 51 * sin(2.4 * j);
          oval(x, y, 19, 13, "#9cb23f", "#25412c", 2.56, 0.26);
          oval(x, y, 13, 7, "#ae4426", "#4c662c", 2.76, 0.26);
          mark(x - 8, y, 2.5, cream);
        }
      if (t.cheese) {
        for (let i = 0; i < 15; i++) {
          let x = r() * 165 - 82,
            y = r() * 64 - 32,
            a = r() * 4;
          line(x, y, x + 32 * cos(a), y + 22 * sin(a), "#fff2ac", 6.4);
        }
      }
      if (t.sourCream) {
        const dollop = shape(
          [
            [-58, -13],
            [-33, -31],
            [-20, -44],
            [8, -29],
            [54, -24],
            [62, 3],
            [18, 23],
            [-11, 20],
            [-52, 11],
          ],
          "#fff9df",
          "#9f683c",
          3,
          1.3,
        );
        hatch(dollop, "#dab786", 6, -0.71, 1.4, 0.52);
        curve(
          [
            [-43, 0],
            [-21, 7],
            [8, 5],
            [26, -7],
            [17, -17],
            [-2, -15],
          ],
          "#d6a771",
          3.28,
        );
      }
      if (t.greens) {
        sprig(-24, -32, -0.61, 1.18);
        sprig(14, -26, 0.53, 1.18);
        sprig(37, 3, 1.5, 0.75);
      }
    }
    steamCurl(-80, -110, 55, -1);
    steamCurl(-23, -107, 89);
    steamCurl(33, -114, 57, -1);
    end();
  }

  function thigh(x, y, angle, s) {
    push(x, y, s, angle);
    const meat = shape(
      [
        [-107, 10],
        [-90, -43],
        [-55, -68],
        [-10, -75],
        [27, -60],
        [75, -53],
        [102, -16],
        [97, 22],
        [75, 56],
        [32, 65],
        [-9, 52],
        [-63, 54],
      ],
      "#7d3720",
      ink,
      5.32,
      1.32,
    );
    hatch(meat, "#421f1c", 4.4, -1.23, 3, 0.81);
    const skin = shape(
      [
        [-103, 2],
        [-79, -55],
        [-27, -77],
        [18, -69],
        [65, -55],
        [90, -22],
        [81, 18],
        [45, 17],
        [14, 35],
        [-25, 16],
        [-68, 23],
      ],
      "#c86d28",
      ink,
      3.49,
      1.55,
    );
    hatch(skin, "#943719", 4.37, -0.86, 2.91, 0.94);
    let fat = shape(
      [
        [-91, -14],
        [-56, -56],
        [0, -65],
        [48, -53],
        [19, -45],
        [-19, -38],
        [-55, -23],
      ],
      "#e8a647",
      null,
    );
    hatch(fat, "#ce6c21", 5.4, -0.76, 2.2, 0.88);
    for (let j = 0; j < 6; j++) {
      let a = -64 + j * 23;
      curve(
        [
          [a + 20, -40 + 6 * r()],
          [a + 10, -20],
          [a - 7, 3 + r() * 13],
        ],
        "#72331b",
        2 + r() * 5,
        2.5,
      );
    }
    for (let j = 0; j < 45; j++) {
      let a = r() * T,
        l = sqrt(r());
      mark(
        l * cos(a) * 85,
        53 * l * sin(a) - 7,
        r() * 4.3,
        j % 3 ? "#562617" : "#f1a748",
        2.13,
      );
    }
    curve(
      [
        [-76, -30],
        [-59, -47],
        [-34, -55],
      ],
      cream,
      5.66,
      1.5,
    );
    curve(
      [
        [-5, -55],
        [18, -53],
        [41, -44],
      ],
      "#ffd985",
      5.91,
      2.36,
    );
    end();
  }
  function bayLeaf(x, y, a, s) {
    push(x, y, s, a);
    textured(
      [
        [-65, 2],
        [-30, -23],
        [8, -23],
        [70, 3],
        [11, 21],
        [-30, 21],
      ],
      "#93a046",
      "#445623",
      ink,
      3,
      1.24,
      0.78,
    );
    curve(
      [
        [-76, -1],
        [-32, -5],
        [1, -3],
        [65, 2],
      ],
      "#334828",
      3.61,
    );
    for (let j = -3; j < 4; j++) {
      line(13 * j, -3, 13 * j + 11, -17, "#395228", 2.1);
      line(13 * j, -2, 13 * j + 14, 14, "#395228", 2.11);
    }
    end();
  }
  function drawAdobo(spec) {
    const t = spec.traits;
    shade(326, 399, 186, 15);
    dish(320, 288, 259, 97, "#296c73", 1);
    if (t.rice) {
      const rice = shape(
        [
          [113, 257],
          [138, 191],
          [196, 144],
          [247, 121],
          [317, 133],
          [367, 191],
          [392, 263],
          [358, 312],
          [225, 327],
          [145, 303],
        ],
        "#fff7de",
        ink,
        4.38,
        1.56,
      );
      push();
      clip(rice);
      for (let j = 0; j < 304; j++) {
        let x = 116 + r() * 253,
          y = 134 + r() * 170,
          a = r() * 4;
        line(
          x,
          y,
          x + cos(a) * 11,
          y + sin(a) * 9,
          r() > 0.3 ? "#ba9d77" : "#5e5143",
          1.26 + r() * 1.21,
          1.01,
        );
      }
      end();
    }
    const sauce = shape(
      [
        [160, 284],
        [232, 203],
        [419, 236],
        [505, 269],
        [513, 309],
        [378, 345],
        [183, 333],
      ],
      "#6b301c",
      brown,
      2.5,
      1.6,
    );
    stripes(sauce, ink, 0.4, 0.53);
    thigh(385, 194, 0.39, 1.03);
    thigh(295, 248, -0.13, 1.16);
    if (t.bay) {
      bayLeaf(385, 122, -0.25, 0.95);
      bayLeaf(444, 256, -0.52, 1.02);
    }
    if (t.onion) {
      arcBand(251, 247, 59, 29, 0.04, 3.67, "#f6c37c", 7);
      arcBand(371, 171, 49, 19, 2.13, 6.3, "#d7a160", 6.44);
    }
    if (t.garlic) {
      for (let j = 0; j < 13; j++) {
        let x = 237 + r() * 189,
          y = 193 + 94 * r();
        tidbit(x, y, 6 + r() * 6, 6, r() * 3, "#ffd976", "#dda03e");
      }
    }
    if (t.pepper)
      for (let j = 0; j < 12; j++)
        mark(205 + r() * 251, 207 + r() * 104, 2 + r() * 2.4, ink);
    steamCurl(217, 107, 47, -1);
    steamCurl(272, 99, 63);
    rays(495, 143, 31, -0.36, red, 1.11);
  }
  function drawGlassNoodles(spec) {
    let t = spec.traits;
    shade(305, 405, 213, 11);
    dish(316, 292, 251, 98, blue, 0);
    let body = shape(
      [
        [119, 286],
        [152, 197],
        [211, 143],
        [304, 118],
        [406, 151],
        [459, 196],
        [513, 283],
        [416, 322],
        [275, 341],
        [178, 315],
      ],
      "#ac7951",
      ink,
      4.66,
      1.69,
    );
    stripes(body, brown, 0.86, -0.79, 4.6, 3.5);
    const strand = (pts, col, width = 7.6) => {
      const v = spline(pts, false);
      pencil(v, "#452b28", width + 3.32, 1.13);
      pencil(v, col, width, 1.02);
      pencil(
        v.map(([x, y]) => [x, y - 2]),
        "#f5d89a",
        1.78,
        1.21,
      );
    };
    for (let i = 0; i < 24; i++) {
      const x = 177 + 250 * r(),
        y = 179 + 91 * r();
      let pts = [];
      for (let j = 0; j <= 11; j++)
        pts.push([
          x + 62 * cos(j * 0.71 + i) + r() * 21,
          y + 39 * sin(j * 0.54 + i) + r() * 35,
        ]);
      strand(pts, i % 3 ? "#d2a864" : "#b99876", 6.73);
    }
    for (let i = 0; i < 4; i++) {
      const y = 300 + i * 8;
      strand(
        [
          [146, 289 - i * 15],
          [193, 282 + i * 8],
          [281, y],
          [410, 289 + i * 10],
          [473, 258 - i * 13],
        ],
        "#d3aa74",
        6,
      );
    }
    if (t.spinach)
      for (let p of [
        [170, 211, -0.7, 1.08],
        [210, 272, 0.9, 0.81],
        [415, 247, 0.91, 0.88],
        [338, 168, 1.04, 0.82],
        [314, 317, -1.33, 0.59],
      ])
        spinach(...p);
    if (t.meat)
      for (let p of [
        [213, 227, -0.3],
        [264, 165, 0.21],
        [334, 267, 0.33],
        [460, 256, -0.88],
      ])
        tidbit(p[0], p[1], 66, 14, p[2], "#864229", "#4f2d25", ink);
    if (t.mushroom)
      for (let [x, y, a] of [
        [380, 189, 0.84],
        [258, 294, -0.41],
        [263, 218, 0.25],
      ]) {
        push(x, y, 1, a);
        shape(
          [
            [-36, 6],
            [-18, -14],
            [4, -22],
            [34, 1],
            [16, 7],
            [-8, 2],
          ],
          "#613b29",
          ink,
          3.31,
        );
        curve(
          [
            [-31, 6],
            [-12, -3],
            [21, 4],
          ],
          oat,
          4,
        );
        end();
      }
    for (let i = 0; i < 17; i++) {
      let x = 182 + r() * 232,
        y = 150 + r() * 147,
        a = r() * 4 - 2;
      const col =
        i % 2 && t.carrot ? "#ec6823" : t.scallion ? "#528743" : "#dac390";
      line(x, y, x + 55 * cos(a), y + 36 * sin(a), ink, 9.13);
      line(x, y, x + 55 * cos(a), y + 36 * sin(a), col, 6.78);
    }
    if (t.egg)
      for (let j = 0; j < 7; j++)
        tidbit(
          295 + r() * 53,
          183 + r() * 51,
          84,
          8.5,
          -0.76 + r() * 0.55,
          "#ffe26b",
          "#d78c28",
        );
    if (t.sesame)
      for (let j = 0; j < 72; j++) {
        let a = r() * T,
          l = r();
        mark(315 + l * 164 * cos(a), 239 + l * 89 * sin(a), 3.64, cream, 1.84);
      }
    steamCurl(241, 125, 56, -1);
    steamCurl(291, 105, 78);
    steamCurl(359, 119, 64);
    rays(495, 159, 33, -0.52, red, 0.99);
  }

  function drawPie(spec) {
    key(spec.seed);
    const crust = "#e5a24e",
      deep = "#743417";
    const swing = (r() - 0.5) * 0.11;
    shade(323, 399, 200, 14);
    push(321, 230, 1, -0.036);
    const pan = shape(
      [
        [-234, -16],
        [-190, 112],
        [-104, 159],
        [6, 170],
        [118, 149],
        [192, 106],
        [233, -9],
        [8, -41],
      ],
      "#f9ecd7",
      ink,
      4.4,
      1.3,
    );
    push();
    clip(pan);
    for (let i = -9; i <= 9; i++) {
      let x = i * 25.5;
      curve(
        [
          [x, 18],
          [x * 0.94, 92],
          [x * 0.79, 168],
        ],
        blue,
        6,
        1.27,
      );
    }
    hatch(
      [
        [-210, -30],
        [227, 10],
        [220, 76],
        [-65, 148],
        [-193, 126],
      ],
      lead,
      5,
      -1.03,
      2,
      0.57,
    );
    arcBand(-1, 24, 220, 130, 0.13, 3.04, blue, 8);
    end();
    const lip = oval(0, 14, 236, 119, "#da8432", ink, 4.3);
    stripes(lip, "#a85021", 0.7, -1.28, 4.8, 2.24);
    const fluting = [];
    for (let j = 0; j < 76; j++) {
      const a = (T * j) / 76,
        rad = 1 - (j % 2) * 0.044;
      fluting.push([239 * rad * cos(a), 125 * rad * sin(a)]);
    }
    const crimp = shape(fluting, crust, ink, 4.65, 1.23);
    stripes(crimp, "#a95522", 0.69, -0.83, 4.4, 2.28);
    for (let j = 0; j < 38; j++) {
      const a = (T * (j + 0.5)) / 38;
      curve(
        [
          [197 * cos(a), 91 * sin(a)],
          [211 * cos(a + 0.01), 105 * sin(a)],
          [228 * cos(a), 120 * sin(a)],
        ],
        brown,
        3.34,
        1,
      );
      line(
        201 * cos(a + 0.042),
        98 * sin(a + 0.042),
        230 * cos(a + 0.042),
        118 * sin(a + 0.042),
        oat,
        4.75,
        1.22,
      );
    }
    const fill = oval(0, 0, 203, 99, "#984320", ink, 4.38, 0.004, 1.43);
    stripes(fill, "#612b16", 0.9, 0.63, 4, 2.69);
    for (let i = 0; i < 115; i++) {
      const ra = sqrt(r()),
        a = r() * T;
      mark(
        196 * ra * cos(a),
        93 * ra * sin(a),
        1.5 + r() * 2.8,
        i % 3 ? "#e28437" : "#ffd977",
        1.2 + r() * 1.61,
      );
    }
    function half(x, y, a, s) {
      push(x, y, s, a);
      const nut = shape(
        [
          [-31, -2],
          [-26, -11],
          [-13, -15],
          [2, -14],
          [15, -12],
          [26, -7],
          [31, 2],
          [24, 10],
          [8, 14],
          [-6, 13],
          [-19, 11],
        ],
        "#d57430",
        ink,
        3.5,
        1.07,
      );
      hatch(nut, deep, 5, 1.27, 1.6, 0.71);
      curve(
        [
          [-28, 2],
          [-17, 1],
          [-9, -3],
          [0, 1],
          [11, -2],
          [25, 2],
        ],
        deep,
        5.27,
        0.83,
      );
      curve(
        [
          [-22, -6],
          [-12, -10],
          [3, -8],
          [16, -9],
        ],
        "#ffd081",
        3.45,
        0.87,
      );
      curve(
        [
          [-17, 6],
          [-2, 5],
          [5, 8],
          [17, 6],
        ],
        "#f0a54e",
        3.13,
        0.9,
      );
      end();
    }
    for (const [count, dist, sz, offset] of [
      [16, 157, 1.02, swing],
      [8, 77, 0.94, swing + 0.36],
    ]) {
      for (let i = 0; i < count; i++) {
        const a = (T * i) / count + offset;
        half(
          dist * cos(a),
          dist * 0.498 * sin(a),
          atan2(0.54 * sin(a), cos(a)) + (r() - 0.5) * 0.14,
          sz * (1 - 0.32 * sin(a) ** 2),
        );
      }
    }
    half(0, 0, swing, 1.06);
    end();
    rays(536, 124, 32, -0.62, red, 1.08);
  }
  function drawCocktail(spec) {
    key(spec.seed);
    const dark = "#4a291d",
      espresso = "#623622",
      milk = "#f9d9a1";
    const tilt = (r() - 0.5) * 0.07 - 0.018;
    shade(321, 420, 132, 9);
    push(322, 407, 1, tilt);
    const foot = oval(0, 0, 121, 23, "#d8dfdb", ink, 4.1, -0.018, 1.07);
    hatch(foot, "#57818a", 5, -0.74, 2.11, 0.5);
    shape(
      [
        [-107, -4],
        [-55, -12],
        [-19, -22],
        [-11, -45],
        [-11, -147],
        [-28, -168],
        [31, -171],
        [12, -143],
        [10, -37],
        [22, -17],
        [102, -6],
        [84, 5],
        [5, 13],
        [-63, 10],
      ],
      "#e2ebdf",
      ink,
      3.5,
      0.95,
    );
    curve(
      [
        [-3, -140],
        [-5, -97],
        [-3, -48],
        [-12, -23],
        [-43, -9],
        [-87, -4],
      ],
      "#fffcef",
      5.1,
    );
    curve(
      [
        [6, -150],
        [5, -49],
        [11, -22],
        [34, -9],
        [65, -3],
      ],
      "#547887",
      4.15,
    );
    line(12, 6, 58, 2, "#fffdf4", 5);
    const bowl = shape(
      [
        [-202, -287],
        [-23, -118],
        [-2, -106],
        [22, -118],
        [200, -287],
        [136, -274],
        [-112, -272],
      ],
      "#e7f0ea",
      ink,
      4.61,
      1.26,
      false,
    );
    hatch(bowl, "#638b92", 6, -0.92, 2.27, 0.49);
    oval(-1, -287, 202, 43, "#f2f1db", ink, 4, -0.015, 1.22);
    const drink = shape(
      [
        [-173, -266],
        [-10, -124],
        [4, -121],
        [176, -269],
        [43, -246],
        [-58, -246],
      ],
      espresso,
      ink,
      3.59,
      1.06,
      false,
    );
    hatch(drink, dark, 4.62, 0.56, 2.7, 0.95);
    hatch(drink, "#ba683a", 7.5, -0.83, 1.87, 0.61);
    let cap = shape(
      [
        [-179, -273],
        [-149, -243],
        [-52, -224],
        [59, -225],
        [149, -244],
        [178, -275],
        [71, -275],
        [-132, -274],
      ],
      "#ca8c56",
      dark,
      3.83,
      1.17,
    );
    hatch(cap, "#824429", 4.43, 1.08, 1.63, 0.63);
    const top = oval(0, -273, 178, 34, milk, dark, 3.3, -0.015, 1.3);
    hatch(top, "#c98944", 6.4, -0.47, 1.9, 0.51);
    arcBand(0, -273, 159, 25, 2.54, 5.52, cream, 6);
    for (let i = 0; i < 42; i++) {
      let a = T * r(),
        ra = 0.67 + 0.26 * r(),
        x = ra * 167 * cos(a),
        y = ra * 29 * sin(a) - 272;
      if (i % 5 === 0) oval(x, y, 4.2, 2.38, "#fff6dc", toast, 1.6, 0.12, 0.42);
      else mark(x, y, 1.8 + r() * 1.2, i % 2 ? cream : toast, 1.5);
    }
    arcBand(0, -289, 201, 44, 0.01, 3.11, ink, 4.08, 0.91);
    arcBand(0, -288, 197, 47, 0.17, 2.93, "#fffaf0", 3.35, 0.65);
    curve(
      [
        [-139, -237],
        [-98, -199],
        [-62, -175],
      ],
      "#ffe8c3",
      6.81,
      1.65,
    );
    line(-55, -168, -45, -158, "#fff1d1", 4.54);
    line(11, -124, 30, -144, "#e1f4ed", 3.17);
    curve(
      [
        [146, -240],
        [107, -202],
        [81, -180],
      ],
      "#c98554",
      3.1,
    );
    line(-112, -307, -81, -315, "#fffdf3", 5.35, 1.74);
    arcBand(0, -287, 194, 39, 4.31, 5.01, "#fffdf3", 4.84, 1.4);
    arcBand(0, 0, 107, 16, 0.22, 1.43, "#6e8a97", 3.71);
    end();
    rays(529, 83, 32, -0.62, red, 1.05);
  }
  function drawBoule(spec) {
    key(spec.seed);
    const turn = (r() - 0.5) * 0.11;
    shade(321, 401, 216, 12);
    push(319, 298, 1, turn - 0.05);
    const cloth = shape(
      [
        [-236, -18],
        [-195, -42],
        [127, -70],
        [263, -10],
        [201, 71],
        [-115, 119],
        [-264, 45],
      ],
      pale,
      ink,
      3.81,
      1.12,
      false,
    );
    push();
    clip(cloth);
    for (let k = -4; k < 7; k++) {
      let d = k * 39;
      line(-292, 36 + d, 289, -49 + d, blue, 8, 1.58);
      line(-288, 44 + d, 284, -41 + d, blue, 1.91, 1.35);
    }
    for (let k = 0; k < 2; k++)
      line(-187 + 18 * k, -58, -100 + 18 * k, 143, red, 6.2, 1.19);
    hatch(
      [
        [-240, -30],
        [193, -34],
        [208, 33],
        [0, 100],
        [-226, 62],
      ],
      lead,
      5,
      1.11,
      2,
      0.67,
    );
    end();
    pencil(cloth, ink, 3.71, 1.1);
    const outline = shape(
      [
        [-216, -41],
        [-200, -123],
        [-151, -184],
        [-77, -215],
        [17, -224],
        [106, -201],
        [172, -157],
        [206, -89],
        [211, -14],
        [172, 37],
        [88, 70],
        [-43, 79],
        [-147, 54],
        [-202, 18],
      ],
      "#bd6329",
      ink,
      5.63,
      1.8,
    );
    push();
    clip(outline);
    stripes(outline, brown, 0.84, 1.11, 4.47, 2.72);
    const high = shape(
      [
        [-213, -55],
        [-200, -119],
        [-122, -205],
        [8, -227],
        [150, -186],
        [190, -94],
        [166, -63],
        [86, -28],
        [-31, -5],
        [-135, -17],
      ],
      "#dc8f3e",
      null,
    );
    hatch(high, "#975024", 5.1, -0.91, 2.12, 0.61);
    const dark = shape(
      [
        [-221, -67],
        [-130, 10],
        [12, 33],
        [137, -5],
        [215, -70],
        [228, 77],
        [28, 116],
        [-220, 47],
      ],
      "#92421c",
      null,
    );
    hatch(dark, "#542814", 5.37, -0.84, 2.52, 0.91);
    arcBand(-9, -72, 220, 127, 0.36, 2.64, "#db8232", 5.5, 1.96);
    arcBand(-9, -70, 220, 133, 0.69, 2.54, "#522a19", 2.88, 1.66);
    for (let i = 0; i < 326; i++) {
      const x = r() * 440 - 220,
        y = r() * 265 - 229;
      mark(
        x,
        y,
        r() * 2.94 + 0.55,
        i % 4 ? "#f6d49b" : "#653218",
        r() * 1.52 + 0.77,
      );
    }
    for (let i = 0; i < 5; i++)
      arcBand(
        -15,
        -57,
        199 - i * 10,
        154 - i * 10,
        3.16 + i * 0.12,
        5.88 - i * 0.12,
        oat,
        2.7,
        2.83,
      );
    function score(x, y, a, s) {
      push(x, y, s, a);
      const lip = shape(
        [
          [-123, 3],
          [-72, -19],
          [-9, -25],
          [67, -17],
          [122, 5],
          [71, 17],
          [22, 28],
          [-18, 27],
          [-68, 18],
        ],
        "#e9b65f",
        brown,
        3.34,
        1.6,
      );
      hatch(lip, "#9c5224", 5.49, 1.07, 2.6, 0.73);
      let cut = shape(
        [
          [-108, 3],
          [-53, -11],
          [0, -15],
          [53, -8],
          [107, 6],
          [62, 4],
          [0, 8],
          [-61, 10],
        ],
        "#74371c",
        brown,
        2.42,
        1.18,
      );
      hatch(cut, "#502518", 4.5, -1.33, 2.06, 0.9);
      curve(
        [
          [-99, -2],
          [-49, -17],
          [14, -19],
          [62, -11],
          [94, 0],
        ],
        cream,
        7.72,
        2.91,
      );
      curve(
        [
          [-105, 7],
          [-49, 14],
          [22, 11],
          [72, 7],
        ],
        "#9f4b21",
        3.45,
        1.8,
      );
      end();
    }
    score(-91, -127, -0.75, 0.8);
    score(4, -105, -0.83, 1.05);
    score(103, -88, -0.95, 0.81);
    end();
    pencil(outline, ink, 4.2, 1.32);
    end();
    bits(437, 376, 7, 50, 71);
    bits(137, 356, 4, 42, 125);
    rays(516, 117, 34, -0.57, red, 1.05);
  }

  function drawGarden(spec) {
    const { tone: k, style, color, pieces } = spec;
    const theme = [
      blue,
      "#327268",
      "#b1472c",
      "#b67520",
      "#485f72",
      "#235c46",
      "#814764",
    ];
    const accent = theme[spec.seed % theme.length],
      design = spec.seed % 4;
    const pick = (arr) => arr[floor(r() * arr.length)];
    const green = "#35733f",
      light = "#98ba4f",
      dark = "#27432f",
      tomato = "#e44726",
      ochre = "#e08b21",
      sand = "#f8e0a2",
      coffee = "#602f22";
    const drop = (x, y, w, h, a, b, rot = 0, lw = 2.65) => {
      const p = oval(x, y, w, h, a, ink, lw, rot, 1.11);
      stripes(p, b, 0.53, -0.82, 4.5, 1.6);
      return p;
    };
    function cluster(n, w, h, cy = 0) {
      return Array.from({ length: n }, (_, i) => {
        let a = i * 2.4 + r() * 0.35,
          s = sqrt((i + 0.2) / n);
        return [s * w * cos(a), cy + s * h * sin(a), i];
      }).sort((u, v) => u[1] - v[1]);
    }
    function leaf(x, y, s, a, col = green) {
      push(x, y, s, a);
      textured(
        [
          [-40, 0],
          [-29, -21],
          [-8, -26],
          [19, -18],
          [41, 3],
          [7, 23],
          [-23, 17],
        ],
        col,
        dark,
        dark,
        2.98,
        -1.05,
        0.57,
        4,
      );
      curve(
        [
          [-43, 3],
          [-9, -3],
          [30, 0],
        ],
        "#dce481",
        2.87,
      );
      for (let n = -23; n <= 8; n += 14)
        line(n, 0, n + 13, -16, "#b7cf65", 1.8);
      end();
    }
    function ring(x, y, w, h, f, b) {
      oval(x, y, w, h, f, ink, 2.3);
      oval(x, y, w * 0.54, h * 0.6, b, ink, 1.7);
    }
    function spiral(x, y, w, h, col, stroke, nb = 2) {
      const line = [];
      for (let i = 0; i < 46; i++) {
        let a = (i * T * nb) / 45;
        line.push([
          x + w * (1 - i / 48) * cos(a),
          y + h * (1 - i / 48) * sin(a),
        ]);
      }
      curve(line, col, stroke, 1.26);
    }
    const dicedFood = {
      tomato: [tomato, "#ae221a"],
      pepper: ["#ef4e1e", "#a71f0f"],
      potato: [sand, toast],
      redpotato: ["#ffe6ab", "#a42a29"],
      cheddar: ["#ffb227", "#ce6219"],
      chicken: ["#ffe2b1", "#b4753c"],
      beef: ["#a25231", coffee],
      bacon: ["#ac3526", "#651f19"],
      onion: ["#e9b8df", "#9f548a"],
      pineapple: ["#ffe85e", honey],
      melon: ["#ff9b4a", "#db591e"],
      marshmallow: [pale, "#cfb486"],
      feta: [cream, "#c8bba7"],
      carrotbit: ["#fb8325", "#cc4112"],
      coconut: [cream, toast],
      crumbs: [honey, toast],
      celery: ["#c4d868", "#699741"],
      cheese: [cream, toast],
      clam: ["#e0aa8a", "#99654d"],
      sausage: ["#be794a", coffee],
      artichoke: ["#aeae50", "#758343"],
    };
    function bite(food, x, y, s = 1, angle = 0) {
      push(x, y, s, angle);
      const d = dicedFood[food];
      if (d) {
        const size = ["beef", "potato", "redpotato", "melon"].includes(food)
          ? 54
          : [
                "cheese",
                "bacon",
                "coconut",
                "onion",
                "pepper",
                "crumbs",
              ].includes(food)
            ? 24
            : 37;
        tidbit(0, 0, size, size * 0.68, 0, ...d);
        if (food === "bacon" || food === "chicken")
          line(-12, -1, 11, 2, cream, 4);
        if (food === "beef")
          for (let i = 0; i < 5; i++)
            line(-17 + i * 7, -14, -22 + i * 7, 10, "#e4a061", 1.57);
      } else if (["spinach", "lettuce", "cilantro"].includes(food))
        leaf(
          0,
          0,
          food === "cilantro" ? 0.46 : 1,
          0,
          food === "lettuce" ? light : green,
        );
      else if (
        [
          "peas",
          "raisin",
          "grape",
          "blueberry",
          "chickpea",
          "corn",
          "meatball",
          "oats",
        ].includes(food)
      ) {
        const [sz, col, edge] = {
          peas: [12, "#94b942", dark],
          raisin: [12, "#673b43", ink],
          grape: [22, "#bdcf56", green],
          blueberry: [17, blue, ink],
          chickpea: [16, "#f4bf4e", toast],
          corn: [12, "#ffcd37", ochre],
          meatball: [37, "#ab633b", coffee],
          oats: [10, "#f1c477", toast],
        }[food];
        drop(0, 0, sz, sz * (food === "oats" ? 0.5 : 0.87), col, edge);
        arcBand(-2, -1, sz * 0.61, sz * 0.58, 3.54, 4.7, cream, 3);
        if (food === "meatball")
          for (const [u, v] of cluster(16, 30, 25))
            mark(u, v, r() * 3 + 1, coffee);
      } else if (
        food === "macaroni" ||
        food === "cashew" ||
        food === "shrimp"
      ) {
        const col = food === "shrimp" ? "#ff9270" : sand;
        for (const [w, paint] of [
          [24, brown],
          [19, col],
          [6, cream],
        ])
          arcBand(0, -3, 21, 18, -0.25, 3.04, paint, w);
        if (food === "shrimp") {
          for (let i = 0; i < 6; i++)
            line(
              13 * cos(0.5 * i),
              -3 + 11 * sin(0.5 * i),
              30 * cos(0.5 * i),
              -3 + 25 * sin(0.5 * i),
              tomato,
              3,
            );
          shape(
            [
              [-24, 4],
              [-30, -27],
              [-14, -17],
              [-19, 5],
            ],
            tomato,
            brown,
            2.2,
          );
        }
      } else if (food === "cannellini" || food === "lima")
        bean(0, 0, 0, "#c68f52", food === "lima" ? "#dce388" : cream);
      else if (food === "asparagus" || food === "greenbean") {
        for (const [col, w] of [
          [dark, 18],
          [green, 13],
          [light, 5],
        ])
          curve(
            [
              [-36, 0],
              [-8, 3],
              [33, -3],
            ],
            col,
            w,
          );
        if (food === "asparagus")
          for (let i = 0; i < 4; i++)
            shape(
              [
                [17 + 5 * i, -5],
                [22 + 5 * i, -16],
                [43 + 3 * i, -7],
                [26 + 5 * i, 6],
                [16 + 5 * i, 5],
              ],
              green,
              dark,
              2,
            );
      } else if (food === "rotini" || food === "lasagna") {
        const shade =
          food === "lasagna" ? sand : pick([sand, light, "#ffa454"]);
        for (let i = 0; i < 5; i++)
          tidbit(
            -24 + i * 12,
            0,
            20,
            food === "lasagna" ? 49 : 29,
            -0.52,
            shade,
            toast,
          );
      } else if (food === "almond" || food === "nut") {
        textured(
          [
            [-29, 1],
            [-9, -15],
            [19, -12],
            [27, 3],
            [14, 15],
            [-16, 11],
          ],
          food === "almond" ? toast : honey,
          coffee,
          brown,
          2.76,
          0.25,
          0.68,
          4,
        );
        curve(
          [
            [-18, 1],
            [2, -6],
            [18, -6],
          ],
          sand,
          2,
        );
      } else if (food === "strawberry") {
        textured(
          [
            [-30, -14],
            [-20, -29],
            [2, -22],
            [20, -26],
            [29, -6],
            [13, 20],
            [-4, 33],
            [-25, 11],
          ],
          "#ed3631",
          "#ad1028",
          coffee,
          2.78,
        );
        for (const [a, b] of cluster(10, 18, 21)) mark(a, b, 1.84, sand, 3.1);
        sprig(0, -21, 0, 0.51);
      } else if (food === "avocado" || food === "orange") {
        const av = food === "avocado";
        for (const [col, th] of [
          [av ? dark : toast, 36],
          [av ? light : "#ff8e16", 30],
          [av ? "#ddea7a" : "#ffb226", 20],
        ])
          arcBand(0, -13, 32, 27, 0.1, 3, col, th);
        if (!av)
          for (let i = 0; i < 6; i++)
            line(
              cos(i * 0.6) * 19,
              -13 + sin(i * 0.6) * 16,
              cos(i * 0.6) * 44,
              -13 + sin(i * 0.6) * 40,
              cream,
              3,
            );
      } else if (food === "broccoli" || food === "cauliflower") {
        const greenish = food === "broccoli";
        tidbit(
          -4,
          13,
          18,
          37,
          0.2,
          greenish ? "#b3cf56" : sand,
          greenish ? green : toast,
        );
        for (let i = 0; i < 6; i++)
          drop(
            19 * cos(i * 2.4),
            -10 + 11 * sin(i * 2.4),
            14,
            13,
            greenish ? pick([green, "#579933", "#8db042"]) : cream,
            greenish ? dark : toast,
            0,
            2,
          );
      } else if (food === "carrot" || food === "noodle" || food === "cabbage") {
        const col =
          food === "carrot" ? "#ff9220" : food === "noodle" ? oat : "#d8e68c";
        for (let i = -1; i <= 1; i++) {
          const strip = [
            [-47, i * 11],
            [0, i * 9 - 12],
            [41, i * 10 + 2],
          ];
          curve(strip, food === "cabbage" ? green : brown, 10);
          curve(strip, col, 7);
        }
      } else if (food === "scallion" || food === "leek")
        ring(0, 0, 16, 10, "#82ae48", "#e6edac");
      else if (food === "ditalini" || food === "olive")
        ring(
          0,
          0,
          19,
          13,
          food === "olive" ? "#443344" : sand,
          food === "olive" ? cream : brown,
        );
      else if (food === "cucumber") {
        drop(0, 0, 30, 23, "#d8ea96", green);
        oval(0, 0, 27, 20, null, green, 4);
        for (let i = 0; i < 6; i++) mark(11 * cos(i), 9 * sin(i), 3, cream, 5);
      } else if (food === "cracker") {
        textured(
          Array.from({ length: 6 }, (_, j) => [
            24 * cos(j * 1.047),
            22 * sin(j * 1.047),
          ]),
          oat,
          toast,
          coffee,
          2.44,
        );
        for (let i = 0; i < 4; i++)
          mark(9 * cos(i * 1.57), 9 * sin(i * 1.57), 2.2, coffee);
        line(-14, -14, 6, -16, cream, 3);
      } else if (food === "mushroom") {
        tidbit(0, 11, 23, 36, 0.1, sand, brown);
        textured(
          [
            [-39, 4],
            [-24, -25],
            [2, -31],
            [24, -23],
            [35, 4],
            [6, 7],
          ],
          "#bd8653",
          coffee,
          coffee,
          3.18,
        );
        curve(
          [
            [-27, -6],
            [-18, -18],
            [-7, -22],
          ],
          cream,
          3,
        );
      }
      end();
    }
    function platter() {
      shade(320, 393, 201, 14);
      dish(320, 286, 253, 87, accent, design % 2);
      if (k === "brie" || k === "ball" || k === "cranberry") {
        if (k === "cranberry") {
          const p = textured(
            [
              [135, 220],
              [173, 133],
              [316, 96],
              [467, 139],
              [511, 260],
              [468, 305],
              [320, 331],
              [163, 304],
            ],
            "#a51a42",
            "#66112f",
            ink,
            4.2,
          );
          push();
          clip(p);
          for (let i = 0; i < 11; i++) {
            const x = 121 + 39 * i;
            curve(
              [
                [x, 352],
                [x + 10, 207],
                [320 + (x - 320) * 0.55, 108],
              ],
              i % 2 ? "#ed5470" : "#6a1734",
              12,
            );
          }
          for (const [x, y] of cluster(98, 196, 135, 228))
            mark(
              320 + x,
              y,
              2 + 6 * r(),
              pick(["#ffb346", "#ffa59f", "#e83844"]),
              3 + 4 * r(),
            );
          end();
          drop(320, 152, 138, 51, "#d73e58", "#a0123a");
          oval(320, 145, 62, 26, "#70102c", ink, 3);
          arcBand(320, 151, 130, 43, 0.4, 2.6, "#ffa992", 6);
        } else {
          const brie = k === "brie";
          const p = textured(
            [
              [149, 248],
              [174, 169],
              [244, 110],
              [357, 92],
              [459, 152],
              [486, 267],
              [410, 311],
              [306, 324],
              [198, 303],
            ],
            brie ? honey : "#b57639",
            coffee,
            ink,
            4.83,
          );
          push();
          clip(p);
          if (brie) {
            for (let i = 0; i < 12; i++) {
              const a = (i * T) / 12;
              curve(
                [
                  [318 + 192 * cos(a), 234 + 131 * sin(a)],
                  [310 + 129 * cos(a + 0.21), 159 + 75 * sin(a + 0.21)],
                  [324, 139],
                ],
                brown,
                7,
              );
              curve(
                [
                  [324 + 192 * cos(a), 227 + 131 * sin(a)],
                  [322 + 121 * cos(a + 0.21), 152 + 75 * sin(a + 0.21)],
                  [325, 138],
                ],
                sand,
                6,
              );
            }
            drop(320, 141, 68, 32, "#ab2239", "#711722");
            for (let j = 0; j < 8; j++)
              oval(
                320 + 59 * cos(j),
                144 + 21 * sin(j),
                18,
                6,
                oat,
                brown,
                2,
                j,
              );
          } else {
            for (const [x, y] of cluster(157, 181, 125, 217))
              tidbit(
                320 + x,
                y,
                24,
                16,
                r() * 3,
                pick([oat, "#cc8243", honey]),
                coffee,
              );
          }
          end();
          for (let n = 0; n < 3; n++) {
            push(426 + n * 32, 302 - n * 18, 0.89, -0.29 + n * 0.11);
            textured(
              [
                [-46, -29],
                [34, -26],
                [42, 26],
                [-36, 30],
              ],
              oat,
              toast,
              ink,
              3.62,
            );
            for (let i = 0; i < 6; i++)
              mark(((i % 3) - 1) * 19, floor(i / 3) * 16 - 9, 2.9, brown);
            end();
          }
        }
      } else {
        const coords =
          k === "wraps"
            ? [
                [240, 174, 0.88],
                [411, 201, 0.89],
                [298, 282, 1.13],
              ]
            : [
                [235, 156, 0.88],
                [390, 155, 0.91],
                [174, 249, 0.89],
                [454, 251, 0.9],
                [316, 283, 1.07],
              ];
        for (const [x, y, s] of coords) {
          push(x, y, s, r() * 0.47 - 0.235);
          if (k === "rolls") {
            textured(
              [
                [-84, -31],
                [22, -48],
                [77, -25],
                [74, 26],
                [10, 43],
                [-81, 48],
              ],
              "#b84729",
              coffee,
              ink,
            );
            for (let i = -68; i <= 0; i += 35) {
              curve(
                [
                  [i, -32],
                  [i + 15, 4],
                  [i + 9, 43],
                ],
                "#ffd793",
                14,
              );
              line(i - 5, -25, i + 5, 26, "#f07647", 7);
            }
            drop(43, -4, 47, 47, oat, toast);
            spiral(40, -4, 39, 36, brown, 8);
            line(-8, -44, 9, -116, brown, 5);
            line(-6, -45, 11, -116, honey, 2.5);
          } else if (k === "broccoli") {
            const p = drop(0, 0, 92, 55, "#bc812f", coffee);
            push();
            clip(p);
            for (const [a, b] of cluster(34, 89, 55))
              bite(
                pick(["broccoli", "cheddar", "crumbs"]),
                a,
                b,
                0.55,
                r() * 3,
              );
            end();
            if (pieces.includes("hot")) mark(9, -4, 9, tomato, 6);
          } else if (k === "wraps") {
            for (let j = -2; j <= 2; j++)
              leaf(
                j * 41,
                -18 - 42 * cos(j * 0.68),
                1.46,
                -1.5 + j * 0.51,
                light,
              );
            for (const [a, b] of cluster(28, 100, 50, -28))
              tidbit(
                a,
                b,
                27,
                23,
                r() * 2,
                pick([toast, brown, "#ebaa58", green]),
                coffee,
              );
            for (let i = 0; i < 5; i++)
              bite("scallion", r() * 100 - 50, -50 + r() * 40, 0.91, r() * 2);
            textured(
              [
                [-119, -13],
                [-54, 8],
                [-13, 0],
                [39, 13],
                [112, -25],
                [81, 41],
                [3, 57],
                [-82, 40],
              ],
              "#93bc47",
              green,
              ink,
              4,
            );
            curve(
              [
                [-98, -4],
                [-14, 37],
                [97, -5],
              ],
              "#e5ec93",
              5,
            );
          } else {
            drop(0, 0, 77, 63, "#f0a43c", toast, 0, 4);
            arcBand(-2, 1, 64, 53, 3.56, 4.47, cream, 5);
            if (x === 316) {
              drop(4, 7, 62, 49, sand, ochre);
              drop(5, 6, 44, 33, "#8e9b38", green);
              drop(6, 7, 19, 13, tomato, red);
            } else
              for (let i = 0; i < 18; i++)
                mark(r() * 100 - 50, r() * 63 - 29, 2.34, toast);
          }
          end();
        }
      }
      rays(514, 117, 42, -0.64, accent, 0.83);
    }
    function drink() {
      const hot = k === "toddy",
        fill = hot ? "#b86519" : "#efd595";
      shade(321, 404, 163, 10);
      if (hot) {
        for (const [w, col] of [
          [41, ink],
          [32, "#ebe3cd"],
          [18, "#c6c5b0"],
        ])
          curve(
            [
              [408, 177],
              [488, 151],
              [526, 198],
              [509, 274],
              [418, 316],
            ],
            col,
            w,
          );
      } else {
        drop(319, 380, 97, 22, "#d5e0d5", lead);
        textured(
          [
            [291, 233],
            [349, 233],
            [335, 349],
            [374, 377],
            [263, 375],
            [303, 348],
          ],
          "#c7dfd9",
          lead,
        );
      }
      const shell = hot
        ? [
            [124, 129],
            [441, 130],
            [421, 343],
            [390, 371],
            [255, 389],
            [150, 355],
          ]
        : [
            [138, 115],
            [499, 114],
            [475, 210],
            [414, 278],
            [318, 302],
            [219, 281],
            [159, 224],
          ];
      const glass = textured(
        shell,
        "#e6ecdd",
        "#9dafa5",
        ink,
        4.66,
        0.76,
        0.44,
        6,
      );
      push();
      clip(glass);
      push(hot ? 282 : 318, hot ? 235 : 177, 0.92);
      push(hot ? -282 : -318, hot ? -235 : -177);
      textured(shell, fill, hot ? coffee : toast, brown, 3.47);
      end();
      end();
      for (let i = 0; i < 5; i++)
        arcBand(
          hot ? 283 : 317,
          (hot ? 275 : 157) + i * 17,
          hot ? 134 : 137 - i * 9,
          61,
          0.4,
          2.67,
          hot ? ochre : sand,
          3,
        );
      end();
      let x = hot ? 282 : 318,
        y = hot ? 131 : 110;
      drop(x, y, hot ? 159 : 181, 51, "#f8faed", lead, 0, 4.2);
      drop(
        x,
        y + 4,
        hot ? 146 : 169,
        40,
        hot ? "#d58e22" : "#fff0bc",
        hot ? toast : oat,
      );
      spiral(x, y + 5, 112, 31, hot ? sand : "#e6b365", 4, 1.65);
      for (const [a, b] of cluster(hot ? 10 : 52, 116, 31))
        mark(x + a, y + b, 1 + 3 * r(), hot ? oat : brown, 1.85);
      curve(
        hot
          ? [
              [165, 157],
              [175, 260],
              [187, 337],
            ]
          : [
              [176, 142],
              [203, 206],
              [227, 234],
            ],
        "#ffffef",
        13,
      );
      if (hot) {
        steamCurl(x + 44, 96, 70);
        steamCurl(x - 6, 79, 58, -1);
      }
      rays(
        hot ? 98 : 514,
        hot ? 85 : 81,
        38,
        hot ? -2.54 : -0.62,
        accent,
        0.84,
      );
    }
    function bowl() {
      const sauce = style === "sauce",
        dip = style === "dip",
        soup = style === "soup",
        spice = style === "spice",
        salad = style === "salad";
      const deep =
        k === "summer" ||
        k === "pasta-fruit" ||
        k === "granola" ||
        k === "nuts" ||
        k === "overnight";
      const hasChips = ["corn", "artichoke", "beans"].includes(k);
      const w = deep ? 191 : sauce ? 184 : spice ? 177 : salad ? 232 : 211,
        depth = sauce || soup ? 104 : dip ? 94 : 79;
      const h = sauce || spice ? 131 : deep ? 185 : salad ? 135 : 158,
        cx = hasChips ? 296 : 317,
        cy = 389 - h;
      const skin =
        design === 3
          ? accent
          : pick(["#ffedca", "#f2efda", "#e2ebd9", "#d8e8eb"]);
      const wash = design === 3 ? "#f6e7b0" : accent;
      shade(318, 402, 188, 11);
      if (hasChips) {
        cornChip(498, 305, 0.99, 0.63);
        cornChip(522, 335, 0.88, 0.98);
      }
      if ((dip && k !== "clam") || (soup && design === 1)) {
        for (const dx of [-1, 1]) {
          const x = cx + dx * (w + 7);
          oval(x, cy + 7, 41, 18, skin, ink, 4);
          oval(x, cy + 6, 27, 9, wash, ink, 3);
        }
      }
      if (sauce || spice) {
        push(325, 265, 1, 0.2);
        textured(
          [
            [-215, -64],
            [176, -95],
            [238, 92],
            [-178, 130],
          ],
          "#f9f1d7",
          accent,
          ink,
          3.5,
          1.3,
          0.42,
          9,
        );
        line(-183, 109, 221, 73, accent, 7);
        end();
      }
      crock(cx, cy, w, depth, h, skin, wash, design);
      const broth =
        k === "soy"
          ? "#522424"
          : k === "leek"
            ? "#eeeba7"
            : k === "cranberry"
              ? "#bd1548"
              : color;
      const surface = oval(0, 0, w - 14, depth - 10, broth, ink, 3.43);
      stripes(surface, sauce ? "#461628" : brown, 0.48, -0.67, 5);
      if (sauce || soup || dip) {
        push();
        clip(surface);
        for (let i = 0; i < 122; i++) {
          const x = r() * 2 * w - w,
            y = r() * depth * 2 - depth;
          mark(x, y, r() * 5 + 1, pick([brown, sand, hotColor()]), 1.82);
        }
        function hotColor() {
          return k === "herb" || k === "leek" ? green : toast;
        }
        if (!soup || k === "leek") {
          spiral(
            -3,
            2,
            w - 30,
            depth - 24,
            sauce ? "#ffc581" : "#fff6d3",
            6.3,
            2.2,
          );
          spiral(
            -12,
            12,
            w - 43,
            depth - 24,
            sauce ? coffee : toast,
            2.96,
            1.6,
          );
        }
        end();
      }
      if (k === "soy" || k === "barbecue") {
        for (const [x, y] of cluster(12, 128, 63))
          bite("scallion", x, y, 0.73 + r() * 0.39, r() * 3);
      } else if (sauce || k === "herb" || k === "clam" || k === "leek") {
        if (k === "herb" || k === "leek") {
          for (const [x, y] of cluster(64, 166, 74))
            line(x, y, x + 4, y - 5, green, 3.52);
          if (k === "herb") {
            sprig(0, -9, 0.7, 1.31);
            sprig(-30, -12, -0.57, 1.16);
            sprig(38, 6, 1.48, 1.03);
          } else
            for (let j = 0; j < 4; j++)
              bite("leek", -54 + j * 28, -15 + 18 * sin(j * 3), 0.9, j * 0.3);
        }
        if (k === "clam")
          for (const [x, y] of cluster(11, 125, 62))
            bite("clam", x, y, 0.6, r() * 2);
        if (k === "sweet")
          for (const [x, y] of cluster(11, 117, 53))
            bite("pineapple", x, y, 0.54, r());
        if (k === "marinade") {
          push(-100, -69, 1.12, -0.55);
          drop(0, 0, 65, 48, ochre, brown);
          oval(0, 0, 58, 42, "#ffbc26", cream, 4);
          for (let j = 0; j < 9; j++)
            line(
              0,
              0,
              56 * cos((j * T) / 9),
              41 * sin((j * T) / 9),
              cream,
              3.7,
            );
          end();
        }
      } else if (spice) {
        const p = textured(
          [
            [-156, -4],
            [-89, -62],
            [-18, -119],
            [18, -110],
            [151, 1],
            [80, 43],
            [-36, 56],
          ],
          "#cf4920",
          coffee,
          ink,
          3.4,
        );
        push();
        clip(p);
        for (const [x, y] of cluster(421, 167, 92, -26))
          mark(x, y, 0.92 + r() * 3, pick([honey, brown, "#8e2420", green]));
        end();
      } else {
        if (hasChips) {
          cornChip(-112, -84, 0.73, -0.34);
          cornChip(-50, -87, 0.87, 0.29);
        }
        if (k === "potato")
          for (const [a, b] of cluster(90, 189, 84, -10))
            mark(a, b, 7, toast, 4);
        const loose = [
          "carrot",
          "granola",
          "nuts",
          "crackers",
          "pico",
          "mushrooms",
        ].includes(k);
        const n = loose ? 78 : salad ? 59 : soup ? 41 : dip ? 56 : 54;
        const scale =
          k === "granola"
            ? 0.86
            : k === "mushrooms"
              ? 0.81
              : k === "carrot"
                ? 0.76
                : k === "pico"
                  ? 1.13
                  : k === "crackers"
                    ? 1.14
                    : salad
                      ? 1.17
                      : soup
                        ? 0.99
                        : dip
                          ? 0.93
                          : 1.07;
        const center = soup || dip ? -6 : deep ? -41 : -29,
          extent = soup || dip ? depth - 33 : depth + 17;
        for (const [x, y, i] of cluster(n, w - 38, extent, center)) {
          const food = pieces[i % pieces.length];
          const direction =
            k === "carrot"
              ? -0.9 + r() * 1.34
              : food === "mushroom" ||
                  food === "strawberry" ||
                  food === "broccoli"
                ? r() * 1.66 - 0.83
                : r() * 3;
          bite(food, x, y, scale * (0.85 + 0.38 * r()), direction);
        }
        if (
          k === "corn" ||
          k === "artichoke" ||
          k === "beans" ||
          k === "baked" ||
          k === "lasagna-soup"
        ) {
          for (const [x, y] of cluster(22, w - 58, 56)) {
            const a = T * r();
            line(
              x,
              y,
              x + 34 * cos(a),
              y + 21 * sin(a),
              pick([cream, "#ffd34c"]),
              5.6,
            );
          }
        }
        if (k === "potato") {
          for (const [a, b] of cluster(65, 165, 75, -32))
            mark(a, b, 2.5, coffee);
          for (const [a, b] of cluster(17, 166, 78, -45))
            bite("bacon", a, b, 1.23, r() * 3);
        }
        if (k === "kelaguen") {
          for (const [x, y] of cluster(46, 160, 61, -31))
            line(x, y, x + 14, y - 3, cream, 4);
          for (let j = 0; j < 6; j++)
            bite("scallion", j * 46 - 116, -38 + 22 * cos(3 * j), 0.93, j);
        }
        if (k === "kelaguen")
          for (const [x, y] of cluster(14, 156, 70, -39)) {
            bite("scallion", x, y, 0.78, r());
            line(x + 2, y + 2, x + 14, y + 7, "#f5381f", 5);
          }
        if (k === "carrot")
          for (const [x, y] of cluster(24, 168, 77, -39))
            mark(x, y, 2.8, coffee);
        if (k === "summer" || k === "pico" || k === "mushrooms")
          for (let j = 0; j < 3; j++)
            sprig(j * 82 - 78, -86 + 42 * sin(j * 3), -0.6 + j * 0.87, 0.98);
        if (k === "strawberry")
          for (let j = 0; j < 4; j++)
            bite(
              "strawberry",
              87 * j - 129,
              -42 + 34 * sin(j * 2),
              1.22,
              j * 0.45 - 0.7,
            );
      }
      if (
        [
          "barbecue",
          "leek",
          "clam",
          "chipotle",
          "curry",
          "fagioli",
          "granola",
          "sweet",
        ].includes(k)
      ) {
        push(w * 0.45, -14, 0.97, -0.73);
        textured(
          [
            [21, -11],
            [219, -15],
            [234, 0],
            [220, 14],
            [28, 8],
          ],
          "#e5d1ae",
          lead,
          ink,
          3.73,
        );
        line(41, -3, 222, -5, cream, 4);
        drop(0, 0, 62, 36, "#ebe1d1", lead, 0, 3.6);
        oval(-3, 1, 48, 27, broth, brown, 3);
        if (k === "granola")
          for (const [a, b] of cluster(12, 38, 20))
            bite(pick(pieces), a, b, 0.73, r() * 3);
        arcBand(-3, 4, 41, 19, 3.23, 5.3, cream, 4);
        end();
      }
      if (soup || ["beans", "corn", "artichoke", "baked"].includes(k)) {
        steamCurl(-71, -depth - 11, 56, -1);
        steamCurl(-17, -depth - 4, 78, 1);
        steamCurl(23, -depth - 15, 48, -1);
      }
      arcBand(0, 0, w, depth, 0.13, 3, ink, 3.3);
      end();
      if (!soup) rays(107, 114, 42, -2.31, accent, 0.84);
    }
    if (style === "tray") platter();
    else if (style === "cup") drink();
    else bowl();
  }

  function drawTable(spec) {
    const f = spec.tone,
      is = (...keys) => keys.includes(f);
    const butter = "#ffe58f",
      nut = "#963e20",
      black = "#50251a",
      crust = "#db7628",
      milk = "#fff9dd",
      go = "#387442",
      pea = "#94af34",
      lime = "#c6cf54",
      dark = "#204632",
      sea = "#247577";
    const choose = (a) => a[floor(r() * a.length)];
    const drift = (n) => (r() - 0.5) * n * 2;
    function scatter(x, y, w, h, n, fn) {
      for (let i = 0; i < n; i++) {
        let a = 2.4 * i + r() * 0.35,
          d = sqrt((i + 0.7) / n);
        fn(x + w * d * cos(a), y + h * d * sin(a), i);
      }
    }
    function spots(x, y, w, h, n, col = brown, size = 3) {
      scatter(x, y, w, h, n, (a, b, i) =>
        mark(a, b, 1 + r() * size, i % 4 ? col : milk, 0.6 + r() * size * 0.55),
      );
    }
    function patch(
      x,
      y,
      w,
      h,
      fill,
      shade,
      theta = 0,
      bump = 0.04,
      pen = ink,
      width = 3.8,
    ) {
      const pts = [];
      for (let i = 0; i < 29; i++) {
        let a = (i * T) / 29,
          k = 1 + drift(bump),
          u = w * cos(a) * k,
          v = h * sin(a) * k;
        pts.push([
          x + u * cos(theta) - v * sin(theta),
          y + u * sin(theta) + v * cos(theta),
        ]);
      }
      return textured(pts, fill, shade, pen, width, -0.84, 0.56, 5.3, 1.31);
    }
    function crisp(x, y, w, h) {
      const p = patch(
        x,
        y,
        w,
        h,
        choose(["#ba6022", "#9d4823", "#e48933"]),
        brown,
        drift(0.8),
        0.22,
        null,
        0,
      );
      stripes(p, black, 0.3);
    }
    function plate(col = blue, pattern = 0) {
      shade(319, 405, 201);
      dish(320, 271, 256, 107, col, pattern);
    }
    function piping(x = 270, y = 127) {
      steamCurl(x, y, 64, -1);
      steamCurl(x + 53, y - 12, 76);
      steamCurl(x + 94, y + 4, 45, -1);
    }
    function glint(x = 500, y = 123, angle = -0.63, col = red) {
      rays(x, y, 35, angle, col, 1);
    }
    function cloth(col) {
      shade(314, 402, 193);
      push(320, 289, 1, -0.09);
      let mat = shape(
        [
          [-252, 21],
          [-77, -91],
          [259, -35],
          [244, 74],
          [53, 130],
          [-227, 75],
        ],
        pale,
        ink,
        3.4,
        1,
        false,
      );
      push();
      clip(mat);
      for (let i = -3; i < 7; i++) {
        line(-270, i * 33 - 25, 265, i * 33 + 55, col, 5);
        line(-270, i * 33 - 17, 265, i * 33 + 63, col, 1.5);
      }
      for (let i = 0; i < 8; i++) {
        let x = -260 + i * 71;
        line(x, -90, x + 73, 147, col, 6);
      }
      stripes(mat, lead, 0.29, -0.6, 5.4, 1.7);
      end();
      end();
    }
    function bread() {
      let berry = is("berry-banana"),
        mango = is("mango-bread"),
        chip = is("chocolate-banana"),
        nutty = is("banana-walnut");
      function slice(x, y, scale, angle, depth) {
        push(x, y, scale, angle);
        let front = [
          [-101, 101],
          [-105, -32],
          [-114, -64],
          [-98, -96],
          [-61, -110],
          [-26, -116],
          [4, -107],
          [52, -110],
          [94, -90],
          [112, -66],
          [105, -29],
          [96, 99],
          [9, 105],
        ];
        let back = [
          [-106, 103],
          [-112 - depth, 89 - depth * 0.24],
          [-111 - depth, -64 - depth * 0.24],
          [-81 - depth, -104 - depth * 0.24],
          [-22 - depth, -115 - depth * 0.24],
          [40 - depth, -114 - depth * 0.24],
          [88, -99],
          [107, -61],
        ];
        textured(
          back,
          chip ? "#85401e" : "#b85c24",
          black,
          ink,
          4.8,
          -1.05,
          0.8,
        );
        curve(
          [
            [-103 - depth, -45 - depth * 0.24],
            [-62 - depth, -96 - depth * 0.24],
            [-14 - depth, -109 - depth * 0.24],
            [31, -106],
          ],
          honey,
          5,
          1.3,
        );
        if (depth > 55) {
          const seam = [
            [-106 - depth, -47 - depth * 0.24],
            [-57 - depth, -53 - depth * 0.24],
            [-54, -43],
          ];
          const glimmer = shape(
            [
              [-104 - depth, -47 - depth * 0.24],
              [-98 - depth, -78 - depth * 0.24],
              [-55 - depth, -100 - depth * 0.24],
              [-70, -81],
              [-102, -44],
            ],
            chip ? "#ba6329" : "#de9036",
            null,
          );
          stripes(glimmer, chip ? brown : toast, 0.77, -0.87, 4.3, 2.8);
          curve(seam, chip ? black : brown, 4.3, 2.3);
          for (let i = 0; i < 40; i++) {
            let u = drift(depth * 0.39) - 99 - depth * 0.52;
            mark(
              u,
              drift(45) + 27 + (u + 100) * 0.21,
              r() * 2.5 + 1,
              i % 3 ? black : oat,
              1.4,
            );
          }
          curve(
            [
              [-35 - depth, -90 - depth * 0.24],
              [-1 - depth, -87 - depth * 0.24],
              [-25, -98],
              [48, -92],
            ],
            black,
            6,
          );
          curve(
            [
              [-90 - depth, -12 - depth * 0.24],
              [-depth, -10 - depth * 0.24],
              [-61, -12],
            ],
            honey,
            3,
          );
        }
        textured(front, chip ? brown : crust, brown, ink, 4.5);
        let face = textured(
          front.map(([a, b]) => [a * 0.88, b * 0.87 + 1]),
          chip ? "#bf7937" : mango ? "#ffcc67" : "#edb562",
          chip ? brown : toast,
          brown,
          2.5,
          0.95,
          0.37,
        );
        push();
        clip(face);
        spots(0, 0, 115, 123, 145, chip ? black : toast, 3.1);
        scatter(0, 1, 89, 97, mango || chip ? 26 : 14, (a, b, i) => {
          if (berry) blueberry(a, b, 9 + 5 * r(), r() * T);
          else if (chip || nutty || mango) {
            let shade =
              chip && i % 3
                ? "#42232a"
                : mango && i % 3
                  ? "#ff9315"
                  : mango
                    ? "#78391e"
                    : "#af5825";
            tidbit(
              a,
              b,
              11 + r() * 13,
              9 + r() * 8,
              r() * 3,
              shade,
              chip ? black : toast,
              brown,
            );
          } else line(a, b, a + 6, b - 4, brown, 3.5);
        });
        if (mango)
          scatter(0, 0, 95, 105, 31, (a, b) =>
            line(a, b, a + 9, b - 6, cream, 2.61),
          );
        end();
        end();
      }
      if (berry) {
        plate(blue, 1);
        slice(271, 198, 0.99, -0.23, 41);
        slice(392, 251, 0.98, 0.11, 39);
        for (let i = 0; i < 5; i++)
          blueberry(182 + i * 26, 338 + drift(17), 13 + r() * 5, r() * 2);
      } else if (chip) {
        cloth(red);
        slice(269, 229, 0.95, -0.06, 109);
        slice(405, 261, 0.99, 0.13, 54);
        bits(390, 372, 11, 129, 99);
      } else if (nutty) {
        cloth(sage);
        slice(356, 226, 1.03, 0.035, 145);
        slice(434, 299, 0.82, 0.21, 35);
        bits(227, 354, 18, 136, 142);
      } else if (mango) {
        plate(sea);
        slice(315, 207, 1, -0.08, 109);
        slice(394, 264, 0.95, 0.05, 36);
        for (let i = 0; i < 5; i++)
          tidbit(
            165 + i * 23,
            320 + drift(18),
            36,
            32,
            drift(1),
            "#ffae22",
            toast,
          );
      } else {
        plate(red);
        slice(231, 202, 0.93, -0.24, 32);
        slice(316, 225, 1, -0.07, 29);
        slice(405, 258, 1.02, 0.11, 35);
        bits(225, 333, 10, 144, 93);
      }
      glint(491, 124, -0.72, berry ? blue : red);
    }
    function rosemary() {
      cloth(red);
      const loaf = patch(
        320,
        223,
        212,
        133,
        "#b66726",
        brown,
        -0.14,
        0.027,
        ink,
        5,
      );
      push();
      clip(loaf);
      patch(282, 173, 223, 128, "#dd8a37", "#a5511e", -0.12, 0.06, null, 0);
      spots(321, 220, 211, 136, 213, cream, 2.4);
      for (let i = 0; i < 3; i++) {
        push(203 + i * 101, 205 - i * 13, i === 1 ? 1.18 : 0.9, -1.06);
        textured(
          [
            [-81, 4],
            [-33, -18],
            [11, -26],
            [61, -21],
            [91, 1],
            [49, 15],
            [-14, 13],
          ],
          "#ffd081",
          toast,
          brown,
          3.2,
        );
        curve(
          [
            [-77, 2],
            [-27, -9],
            [24, -13],
            [71, -7],
          ],
          brown,
          8,
          2.4,
        );
        curve(
          [
            [-63, 11],
            [-22, 10],
            [30, 11],
            [65, 5],
          ],
          milk,
          4,
          1.6,
        );
        end();
      }
      scatter(324, 210, 188, 116, 62, (x, y) =>
        line(x, y, x + drift(17), y + 8, choose([dark, leafGreen, brown]), 3),
      );
      end();
      for (let j = 0; j < 2; j++) {
        push(370 + j * 16, 354 + j * 17, 1, -0.34 - j * 0.28);
        line(-52, 0, 127, 0, brown, 4);
        for (let i = 0; i < 12; i++)
          for (let k of [-1, 1]) {
            let x = i * 12 - 42;
            curve(
              [
                [x, 0],
                [x + 23, k * 14],
                [x + 42, k * 18],
              ],
              i % 2 ? go : dark,
              5,
            );
          }
        end();
      }
      glint(124, 125, -2.37, go);
    }
    function muffin(x, y, s, a) {
      push(x, y, s, a);
      textured(
        [
          [-100, -20],
          [-78, 103],
          [0, 119],
          [74, 103],
          [99, -20],
        ],
        oat,
        toast,
        ink,
        4.9,
        -1.2,
      );
      for (let i = -7; i <= 7; i++) {
        let u = i * 13;
        line(u, -14, u * 0.8, 108 - u * u * 0.001, i % 2 ? brown : toast, 3.76);
        line(u + 5, -13, u * 0.8 + 4, 107 - u * u * 0.001, cream, 3.1);
      }
      let cap = textured(
        [
          [-116, -4],
          [-114, -37],
          [-92, -83],
          [-42, -105],
          [11, -113],
          [84, -91],
          [107, -53],
          [117, -11],
          [88, 9],
          [34, 8],
          [6, 22],
          [-76, 17],
        ],
        honey,
        toast,
        ink,
        4.7,
      );
      push();
      clip(cap);
      spots(0, -37, 125, 83, 106, milk, 3.25);
      scatter(0, -42, 102, 62, 8, (u, v) =>
        blueberry(u, v, 9 + r() * 6, r() * T),
      );
      curve(
        [
          [-88, -56],
          [-64, -83],
          [-42, -82],
        ],
        cream,
        5.2,
      );
      end();
      end();
    }
    function dumplings() {
      shade(324, 392, 195);
      for (let i = 0; i < 2; i++) {
        let y = 323 - i * 53;
        textured(
          [
            [107, y - 88],
            [124, y + 30],
            [207, y + 66],
            [384, y + 72],
            [507, y + 38],
            [530, y - 83],
          ],
          "#edbb75",
          toast,
          ink,
          4,
        );
        arcBand(319, y - 28, 202, 86, 0.12, 3.07, brown, 3);
        for (let j = 0; j < 9; j++)
          line(
            140 + j * 44,
            y + 8 + 24 * sin(j * 0.39),
            141 + j * 44,
            y + 31 + 28 * sin(j * 0.39),
            brown,
            3.2,
          );
      }
      oval(319, 197, 213, 86, honey, ink, 5);
      oval(319, 197, 196, 74, brown, ink, 3.4);
      function bun(x, y, s, cut = false) {
        push(x, y, s);
        let p = textured(
          [
            [-105, 35],
            [-95, -25],
            [-67, -68],
            [-30, -83],
            [-3, -96],
            [33, -84],
            [78, -56],
            [103, 27],
            [60, 65],
            [-9, 74],
            [-75, 61],
          ],
          milk,
          "#c7a681",
          ink,
          4.7,
          -1,
          0.28,
        );
        push();
        clip(p);
        arcBand(3, -8, 102, 64, 0.04, 3.08, "#d7c0a6", 18, 2);
        end();
        if (cut) {
          patch(1, 3, 93, 65, cream, skin, 0, 0.06, brown, 2.3);
          patch(0, 6, 67, 41, "#7b3223", black, 0.02, 0.08, brown, 2.9);
          scatter(0, 5, 58, 34, 16, (a, b) =>
            tidbit(
              a,
              b,
              22,
              15,
              r() * 3,
              choose([nut, toast, "#833820"]),
              black,
            ),
          );
        } else {
          for (let i = -3; i <= 3; i++)
            curve(
              [
                [i * 5, -86],
                [i * 17, -69],
                [i * 24, -42 + drift(14)],
              ],
              "#ab8a67",
              3.3,
            );
          oval(0, -81, 19, 6, oat, brown, 2.2);
        }
        end();
      }
      bun(239, 159, 0.95);
      bun(404, 166, 0.93);
      bun(275, 210, 1.05);
      arcBand(319, 196, 214, 89, 0.08, 3.07, ink, 5);
      bun(455, 331, 0.96, true);
      piping(303, 81);
    }
    function cakes() {
      let cheddar = is("cheddar-biscuit"),
        shrimp = is("shrimp-patties"),
        fritter = is("zucchini-fritters"),
        flaky = is("flaky-biscuit"),
        veggie = is("veggie-burger"),
        dairy = is("cream-biscuit");
      function patty(x, y, s, a) {
        push(x, y, s, a);
        let base = fritter
          ? "#adb948"
          : shrimp
            ? "#df7a25"
            : veggie
              ? "#d18334"
              : cheddar
                ? "#f1ad40"
                : "#f4bf6a";
        let tall = flaky || dairy,
          h = tall ? 86 : cheddar ? 30 : shrimp ? 23 : 21;
        let rad = tall ? 54 : fritter || veggie ? 56 : 69;
        patch(0, h, 99, rad, tall ? "#db9750" : toast, brown, 0, 0.06, ink, 4);
        if (tall) {
          textured(
            [
              [-103, 0],
              [-98, h + 11],
              [-64, h + 37],
              [6, h + 49],
              [88, h + 28],
              [103, 1],
            ],
            oat,
            toast,
            ink,
            4.2,
          );
          for (let i = 0; i < (flaky ? 6 : 3); i++) {
            let y = 18 + i * (flaky ? 13 : 25);
            curve(
              [
                [-95, y],
                [-63, y + 26],
                [-21, y + 32],
                [17, y + 39],
                [70, y + 28],
                [97, y],
              ],
              i % 2 ? milk : toast,
              5,
              2.6,
            );
          }
        }
        const p = patch(
          0,
          0,
          105,
          rad,
          base,
          tall ? toast : brown,
          0,
          tall ? 0.05 : 0.122,
          ink,
          4.4,
        );
        push();
        clip(p);
        spots(0, 0, 109, rad, 68, brown, 3.2);
        scatter(0, 0, 94, rad * 0.93, tall ? 10 : 27, (a, b, i) => {
          if (tall || i % 3 === 0) crisp(a, b, 8 + 9 * r(), 4 + 4 * r());
          else if (cheddar || fritter) {
            line(a, b, a + drift(19), b - 13, fritter || i % 2 ? go : crust, 6);
            line(a + 3, b - 4, a + 9, b - 7, fritter ? lime : butter, 3.7);
          } else if (shrimp || veggie)
            tidbit(
              a,
              b,
              12,
              10,
              r() * 3,
              choose([go, cream, crust, shrimp ? pink : oat]),
              brown,
            );
        });
        if (shrimp)
          scatter(0, 0, 82, 49, 11, (u, v, i) => {
            if (i % 2) tidbit(u, v, 18, 13, drift(1.3), pink, nut);
            else oval(u, v, 7, 6.5, lime, go, 2);
          });
        if (cheddar || fritter)
          for (let j = 0; j < 12; j++) {
            let u = drift(73),
              v = drift(37);
            line(u, v, u + 8, v - 14, cheddar ? butter : lime, 4.7);
            curve(
              [
                [u - 6, v + 8],
                [u - 10, v + 1],
                [u - 4, v - 9],
              ],
              cheddar ? brown : dark,
              2.7,
            );
          }
        arcBand(1, 2, 83, rad - 9, 3.5, 4.94, cream, 4.1, 1.8);
        end();
        end();
      }
      if (veggie) {
        plate(sea, 1);
        patch(320, 283, 206, 82, toast, brown, 0, 0.045, ink, 5);
        patch(320, 258, 208, 84, oat, toast);
        for (let i = 0; i < 18; i++) {
          let a = (i * T) / 18;
          spinach(319 + 149 * cos(a), 234 + 57 * sin(a), a + 1.51, 1.2);
        }
        patty(322, 198, 1.61, 0.03);
        patch(323, 164, 108, 55, red, nut, 0, 0.18, brown);
        scatter(315, 161, 91, 41, 23, (x, y) =>
          tidbit(x, y, 28, 17, drift(0.5), "#e64626", nut),
        );
        sprig(330, 125, 0.44, 1.42);
      } else if (flaky) {
        cloth(blue);
        patty(213, 233, 1.02, 0.05);
        patty(224, 140, 1, -0.04);
        patty(416, 242, 1.02, -0.11);
      } else if (dairy) {
        plate(red, 1);
        patty(260, 149, 1.02, -0.17);
        patty(419, 203, 1.04, 0.1);
        patty(228, 233, 0.96, 0.09);
      } else if (shrimp) {
        cloth(sea);
        for (let p of [
          [199, 204, 0.92, -0.44],
          [357, 151, 0.95, 0.14],
          [445, 248, 0.94, 0.42],
          [305, 226, 0.97, -0.11],
          [235, 318, 0.82, 0.08],
          [394, 318, 0.93, -0.14],
        ])
          patty(...p);
      } else if (fritter) {
        plate(blue);
        for (let p of [
          [266, 276, 1.17, 0.17],
          [265, 236, 1.16, 0.09],
          [391, 276, 1.15, -0.18],
          [277, 192, 1.11, -0.25],
        ])
          patty(...p);
        piping(238, 132);
      } else {
        plate(sage, 1);
        patty(213, 196, 0.91, -0.21);
        patty(402, 193, 0.92, 0.33);
        patty(320, 249, 1.09, 0.08);
      }
      glint(507, 114, -0.67, veggie ? go : red);
    }
    function griddle() {
      let coco = is("coconut-flat"),
        pizza = is("pizza-crust");
      if (coco) cloth(sea);
      else if (pizza) cloth(red);
      else plate(blue, 1);
      for (let i = 0; i < (coco ? 4 : pizza ? 1 : 5); i++) {
        let x = 320 + drift(13),
          y = coco ? 299 - i * 31 : pizza ? 244 : 295 - i * 22,
          w = pizza ? 235 : coco ? 178 : 199,
          h = pizza ? 139 : 92;
        patch(
          x,
          y + 14,
          w,
          h,
          coco ? oat : toast,
          brown,
          -0.03,
          0.025,
          ink,
          3.6,
        );
        let p = patch(
          x,
          y,
          w,
          h,
          coco ? cream : pizza ? honey : "#f6d795",
          toast,
          -0.03,
          0.029,
          ink,
          3.3,
        );
        push();
        clip(p);
        spots(x, y, w, h, 110, toast, 2.3);
        scatter(x, y, w, h, coco ? 15 : 26, (a, b) =>
          crisp(a, b, 4 + r() * 17, 2 + r() * 8),
        );
        if (coco)
          scatter(x, y, w, h, 55, (a, b) =>
            curve(
              [
                [a, b],
                [a + 14, b - 6],
                [a + 22, b - 5],
              ],
              milk,
              3.5,
            ),
          );
        if (pizza) {
          scatter(x, y, w, h, 64, (a, b) =>
            patch(
              a,
              b,
              8 + r() * 20,
              6 + r() * 11,
              choose([butter, honey, cream]),
              toast,
              drift(0.6),
              0.16,
              brown,
              1.7,
            ),
          );
          patch(x, y, 196, 104, "#f7c679", toast, 0, 0.05, brown, 3.6);
          spots(x, y, 189, 97, 96, toast, 5);
          for (let i = 0; i < 4; i++)
            arcBand(
              x + drift(6),
              y + drift(4),
              170 - i * 9,
              91 - i * 6,
              0.04,
              3.74,
              toast,
              1.7,
              1.8,
            );
          arcBand(x, y, 212, 121, 3.27, 4.79, cream, 7.3, 2.4);
        }
        end();
      }
      if (coco) {
        patch(471, 327, 83, 63, brown, black, -0.42);
        oval(469, 314, 79, 46, milk, ink, 3.4, -0.38);
        oval(470, 311, 55, 26, skin, toast, 2.1, -0.38);
        arcBand(475, 325, 58, 43, 0.36, 2.02, black, 4.4);
        for (let j = 0; j < 6; j++)
          line(
            411 + j * 14,
            359 - j * 3,
            415 + j * 15,
            375 - j * 3,
            black,
            3.1,
          );
      } else piping(251, 117);
      glint(513, 112);
    }
    function pie() {
      plate(sea, 1);
      textured(
        [
          [110, 211],
          [154, 304],
          [231, 340],
          [390, 343],
          [502, 313],
          [528, 213],
        ],
        "#c8c6be",
        blue,
        ink,
        4.56,
      );
      for (let i = 0; i < 16; i++) {
        let a = 0.28 + i * 0.17;
        line(
          322 + 201 * cos(a),
          219 + 71 * sin(a),
          320 + 179 * cos(a),
          250 + 90 * sin(a),
          lead,
          2.8,
        );
      }
      patch(320, 201, 215, 95, honey, brown);
      for (let i = 0; i < 36; i++) {
        let a = (i * T) / 36;
        patch(
          321 + 201 * cos(a),
          203 + 88 * sin(a),
          23,
          14,
          honey,
          brown,
          cos(a) * 0.4,
          0.11,
          brown,
          2.7,
        );
      }
      patch(321, 188, 191, 83, "#eaaa42", toast, -0.04, 0.036, brown, 3.3);
      spots(322, 185, 176, 74, 103, toast);
      for (let i = 0; i < 23; i++) {
        let x = 166 + i * 13,
          y = 180 + drift(41);
        patch(
          x,
          y,
          8 + r() * 11,
          4 + r() * 6,
          choose(["#d97725", "#f3bf68", "#dd8727"]),
          toast,
          drift(0.8),
          0.2,
          null,
          0,
        );
      }
      arcBand(320, 193, 164, 70, 3.63, 4.9, cream, 6.1, 2.8);
      for (let i = 0; i < 5; i++) {
        let x = 216 + i * 52;
        curve(
          [
            [x + 18, 146],
            [x, 173],
            [x - 14, 213],
          ],
          brown,
          8,
        );
        curve(
          [
            [x + 23, 145],
            [x + 7, 173],
            [x - 7, 213],
          ],
          cream,
          4,
        );
      }
      piping(250, 113);
      glint();
    }
    function fried() {
      let emp = is("empanada");
      if (emp) plate(sea, 1);
      else cloth(red);
      for (const p of emp
        ? [
            [226, 199, 0.9, -0.68],
            [386, 174, 1, 0.44],
            [336, 296, 1.08, -0.16],
          ]
        : [
            [197, 198, 1, -0.48],
            [338, 161, 1, 0.13],
            [432, 269, 1, 0.56],
            [258, 299, 1.05, -0.23],
          ]) {
        push(...p);
        let outline = emp
          ? [
              [-141, 20],
              [-129, -17],
              [-65, -68],
              [13, -81],
              [78, -58],
              [141, 18],
              [122, 42],
              [8, 52],
              [-97, 42],
            ]
          : [
              [-98, -57],
              [-28, -64],
              [14, -72],
              [108, -57],
              [94, -17],
              [103, 69],
              [17, 60],
              [-97, 78],
              [-86, 3],
            ];
        push(0, 17);
        textured(outline, emp ? nut : toast, black, ink, 4);
        end();
        let top = textured(
          outline,
          emp ? "#df561e" : "#edaa45",
          emp ? nut : toast,
          ink,
          4.37,
        );
        push();
        clip(top);
        spots(0, -4, 138, 86, 116, emp ? nut : brown, 3.8);
        if (emp) {
          for (let j = 0; j < 18; j++) {
            let a = PI + 0.07 + j * 0.175;
            line(
              141 * cos(a),
              20 + 93 * sin(a),
              123 * cos(a + 0.06),
              20 + 81 * sin(a + 0.06),
              black,
              3.3,
            );
          }
          arcBand(1, 25, 117, 73, 3.39, 6.08, nut, 5.2);
          arcBand(0, 17, 126, 87, 3.88, 5.6, "#e99039", 4.7, 1.82);
          for (let j = 0; j < 19; j++)
            oval(
              drift(86),
              drift(25) - 9,
              4 + r() * 4,
              3,
              "#f77824",
              nut,
              1.58,
              drift(1),
            );
          arcBand(1, 26, 104, 67, 3.61, 4.88, "#ffbc65", 6.8);
        } else {
          scatter(0, 0, 91, 67, 96, (x, y) =>
            mark(x, y, 1 + r() * 3, milk, 1.9),
          );
          curve(
            [
              [-71, 6],
              [-50, -33],
              [3, -46],
              [42, -41],
            ],
            butter,
            7,
            2,
          );
        }
        end();
        end();
      }
      glint(501, 105);
    }
    function floret(x, y, a, s = 1, white = false) {
      push(x, y, s, a);
      textured(
        [
          [-6, 27],
          [-10, 12],
          [-26, -2],
          [9, -12],
          [23, -5],
          [7, 11],
          [6, 26],
        ],
        white ? milk : lime,
        white ? toast : go,
        dark,
        2.8,
      );
      for (let i = 0; i < 3; i++) {
        let u = i * 17 - 17,
          v = i === 1 ? -21 : -9;
        patch(
          u,
          v,
          15,
          14,
          white ? cream : choose([go, leafGreen, "#6e9726"]),
          white ? toast : dark,
          0,
          0.15,
          white ? brown : dark,
          2.6,
        );
        scatter(u - 3, v - 3, 11, 9, 8, (x, y) =>
          mark(x, y, 2.2, white ? oat : pea),
        );
      }
      end();
    }
    function mushroom(x, y, a, s = 1) {
      push(x, y, s, a);
      textured(
        [
          [-11, 6],
          [-21, 21],
          [0, 24],
          [9, 7],
          [31, 6],
          [23, -14],
          [2, -25],
          [-21, -19],
          [-32, 5],
        ],
        "#d8995c",
        brown,
        ink,
        3.2,
      );
      curve(
        [
          [-24, 1],
          [-4, -5],
          [16, -4],
          [27, 1],
        ],
        black,
        4.5,
      );
      curve(
        [
          [-20, -10],
          [-7, -17],
          [12, -15],
        ],
        butter,
        3.7,
      );
      end();
    }
    function crumble(x, y) {
      let tone = choose([toast, honey, oat, cream, crust]);
      tidbit(x, y, 9 + r() * 11, 6 + r() * 6, drift(0.8), tone, brown, brown);
      mark(x - 8, y - 9, 2.5, brown);
    }
    function rice(x, y) {
      const length = r() * 8 + 10,
        angle = r() * PI;
      oval(
        x,
        y,
        length * 0.5,
        3.7,
        choose([milk, butter, oat, "#d8a563"]),
        brown,
        1.33,
        angle,
        0.46,
      );
    }
    function broccoli(x, y) {
      floret(x, y, drift(1.9), 0.62 + r() * 0.38);
    }
    function meat(x, y) {
      patch(
        x,
        y,
        12 + r() * 8,
        9 + r() * 3,
        choose([brown, nut, toast]),
        black,
        drift(0.9),
        0.24,
        black,
        2.5,
      );
    }
    function gnocchi(x, y) {
      push(x, y, 0.8 + r() * 0.4, drift(0.8));
      patch(0, 0, 31, 18, "#ffd47a", toast, 0, 0.1, brown, 3);
      for (let i = -2; i <= 2; i++)
        curve(
          [
            [i * 8, -12],
            [i * 8 - 5, 0],
            [i * 8, 12],
          ],
          toast,
          2.6,
        );
      curve(
        [
          [-24, -7],
          [-15, -11],
          [11, -11],
        ],
        cream,
        3.1,
      );
      end();
    }
    function squash(x, y) {
      push(x, y, 0.75 + r() * 0.37, drift(0.54));
      oval(0, 0, 35, 21, "#ffc92d", brown, 3.1);
      oval(0, 0, 29, 16, butter, toast, 1.8);
      for (let j = 0; j < 7; j++)
        mark(cos((T * j) / 7) * 15, sin((T * j) / 7) * 8, 2.7, toast, 1.4);
      end();
    }
    function kernels(x, y) {
      tidbit(
        x,
        y,
        14 + r() * 8,
        12 + r() * 6,
        drift(0.5),
        choose(["#ffc123", "#ffd32f", butter]),
        toast,
      );
    }
    function veg(x, y) {
      tidbit(x, y, 19, 17, r() * 2, choose([go, leafGreen, pea]), dark, dark);
    }
    function nutPiece(x, y) {
      push(x, y, 0.8 + r() * 0.6, drift(1.67));
      patch(0, 0, 17, 9, toast, nut, 0, 0.21, brown, 2.4);
      curve(
        [
          [-14, 0],
          [-8, -3],
          [0, 1],
          [7, -2],
          [13, 0],
        ],
        black,
        2.5,
      );
      line(-11, -5, -1, -6, butter, 2);
      end();
    }
    function top(x, y, w, h, limit) {
      let [n, feature, m, detail] = {
        reuben: [
          32,
          (x, y) => crisp(x, y, 13, 7),
          11,
          (x, y) => oval(x, y, 10, 6, toast, brown, 1.5),
        ],
        cordon: [
          95,
          crumble,
          28,
          (x, y) => tidbit(x, y, 26, 17, r() * 2, oat, brown),
        ],
        "egg-sausage": [33, meat, 31, (x, y) => crisp(x, y, 17, 9)],
        "sweet-potato": [59, crumble, 36, nutPiece],
        squash: [38, squash, 35, crumble],
        "broccoli-egg": [17, (x, y) => crisp(x, y, 11, 6), 12, broccoli],
        corn: [111, kernels, 36, (x, y) => crisp(x, y, 9, 5)],
        pineapple: [
          24,
          (x, y) => tidbit(x, y, 38, 26, drift(1.24), butter, toast),
          66,
          crumble,
        ],
        "rice-bake": [
          197,
          rice,
          37,
          (x, y, i) => (i % 4 ? veg(x, y) : mushroom(x, y, drift(1), 0.7)),
        ],
        "broccoli-mac": [
          32,
          (x, y) => pastaEar(x, y, 0.81, drift(1.2)),
          16,
          broccoli,
        ],
        gnocchi: [20, (x, y) => crisp(x, y, 18, 7), 36, gnocchi],
        gratin: [
          180,
          (x, y) =>
            line(
              x,
              y,
              x + drift(26),
              y - 7,
              choose([pea, go, cream, toast]),
              4.6,
            ),
          51,
          (x, y) => crisp(x, y, 9, 5),
        ],
      }[f];
      push();
      clip(limit);
      scatter(x, y, w, h, n, feature);
      scatter(x, y, w * 0.95, h * 0.92, m, detail);
      spots(x, y, w, h, 88, brown, 2.45);
      if (
        is("broccoli-mac", "gnocchi", "egg-sausage", "broccoli-egg", "reuben")
      )
        scatter(x, y, w, h, 48, (x, y) =>
          line(x, y, x + drift(28), y - 5, butter, 3.85),
        );
      end();
    }
    function slab(x, y, s, a) {
      let layers = {
        reuben: ["#965324", cream, "#b65e41", "#e1bd78", butter],
        "broccoli-egg": [butter, honey, cream, butter],
        "egg-sausage": [toast, butter, "#dfa134", cream],
        "sweet-potato": ["#bf581d", "#e78821", "#db6416", "#cf6c23"],
      }[f];
      push(x, y, s, a);
      let side = [
        [-178, -57],
        [62, -24],
        [171, -105],
        [174, 11],
        [69, 112],
        [-162, 80],
      ];
      let p = shape(side, layers[0], ink, 5, 1.2, false);
      push();
      clip(p);
      let fillA = is("sweet-potato")
        ? ["#dc661c", "#ed7921", "#de6421", "#fc9326"]
        : layers;
      for (let i = 0; i < fillA.length; i++) {
        let h = 77 - i * (135 / fillA.length);
        let points = [
          [-191, -146],
          [187, -141],
          [186, h - 74],
          [66, h + 31],
          [-39, h + 18],
          [-97, h + 6],
          [-196, h - 6],
        ];
        let band = shape(
          points,
          fillA[i],
          is("sweet-potato") ? null : brown,
          2.2,
          2.3,
          false,
        );
        stripes(band, brown, 0.5, -1.07);
        if (is("reuben") && i === 3)
          for (let j = 0; j < 18; j++) {
            let x = -160 + j * 12;
            curve(
              [
                [x, h + x * 0.1 - 9],
                [x + 9, h + x * 0.1 + 2],
                [x + 16, h + x * 0.1 - 7],
                [x + 33, h + x * 0.1 + 4],
              ],
              cream,
              3.8,
              1.88,
            );
          }
      }
      if (is("reuben")) {
        for (let j = 0; j < 29; j++) {
          let x = -149 + j * 7,
            y = 3 + x * 0.16;
          line(
            x,
            y + drift(5),
            x + 15,
            y + drift(6),
            j % 2 ? nut : "#e4835f",
            4.51,
          );
          curve(
            [
              [x + 2, y - 25],
              [x + 9, y - 16],
              [x + 13, y - 25],
              [x + 21, y - 15],
            ],
            cream,
            2.83,
          );
        }
      }
      if (is("sweet-potato")) {
        scatter(-43, 18, 132, 61, 91, (x, y, i) =>
          curve(
            [
              [x, y],
              [x - 9, y + 5],
              [x - 24, y + 2],
            ],
            i % 2 ? "#ffb94f" : "#ca4e17",
            2.3,
            2.17,
          ),
        );
      }
      if (is("broccoli-egg")) scatter(-12, 12, 166, 76, 14, broccoli);
      if (is("egg-sausage")) scatter(-26, 18, 172, 67, 29, meat);
      spots(0, 4, 194, 114, 135, brown, 3.7);
      let darkface = shape(
        [
          [61, -33],
          [190, -107],
          [178, 84],
          [67, 147],
        ],
        "#62341150",
        brown,
        2.4,
      );
      stripes(darkface, brown, 0.57, -1.14);
      end();
      let topFace = shape(
        [
          [-178, -57],
          [-79, -137],
          [173, -105],
          [62, -24],
        ],
        is("sweet-potato") ? honey : butter,
        toast,
        4.2,
        1.5,
        false,
      );
      stripes(topFace, toast, 0.61, 0.54);
      top(0, -78, 212, 74, topFace);
      pencil(topFace, brown, 3.5, 1.5);
      pencil(p, ink, 4.3, 1.21);
      end();
    }
    function portion() {
      const colors = {
        reuben: red,
        "broccoli-egg": blue,
        "sweet-potato": sea,
        "egg-sausage": sage,
      };
      plate(colors[f], is("sweet-potato", "broccoli-egg") ? 1 : 0);
      if (is("broccoli-egg", "egg-sausage")) {
        let dx = is("broccoli-egg") ? 1 : -1;
        slab(318 - 81 * dx, 209, 0.74, -0.14 * dx);
        slab(321 + 63 * dx, 268, 0.84, 0.035 * dx);
      } else slab(331, 249, 1.08, is("reuben") ? 0.07 : -0.087);
      bits(201, 334, 11, 85, 1241);
      piping(246, 97);
      if (is("sweet-potato")) {
        push(393, 161, 0.94, -0.63);
        textured(
          [
            [7, -22],
            [42, -17],
            [63, -9],
            [188, -11],
            [197, -2],
            [189, 11],
            [57, 8],
            [29, 19],
            [6, 21],
          ],
          "#b5c7c7",
          lead,
          ink,
          3.54,
        );
        line(57, -4, 182, -6, milk, 4);
        for (let j = 0; j < 4; j++) {
          let y = j * 12 - 18;
          line(17, y, -34, y + 2, ink, 7.4);
          line(15, y, -34, y + 2, "#d2d6ce", 3.5);
        }
        end();
      } else glint(516, 108);
    }
    function bake() {
      const [col, fill, angle, round] = {
        cordon: [blue, honey, -0.081, 1],
        squash: [sea, "#fdcc4c", 0.108, 0],
        corn: [night, "#ffb72e", -0.063, 1],
        pineapple: ["#387175", honey, -0.12, 0],
        "rice-bake": ["#355684", "#ffcb71", 0.053, 0],
        "broccoli-mac": ["#b64828", "#e7a334", -0.078, 1],
        gnocchi: ["#397695", "#f0a22e", 0.072, 1],
        gratin: ["#b44833", "#c7b14d", -0.086, 0],
      }[f];
      const side = round
        ? [
            [-212, 0],
            [-194, 93],
            [-141, 134],
            [-53, 151],
            [48, 151],
            [133, 133],
            [195, 94],
            [212, -5],
          ]
        : [
            [-236, 67],
            [-211, 149],
            [-190, 158],
            [115, 163],
            [207, 32],
            [196, -67],
          ];
      shade(319, 385, 187, 16);
      push(319, 222, 1, angle);
      let shell = textured(side, col, ink, ink, 5, -0.84, 0.48);
      push();
      clip(shell);
      if (round) {
        arcBand(0, 27, 207, 89, 0.05, 3.05, cream, 3.4);
        for (let i = 0; i < 19; i++) {
          let a = (i * PI) / 18;
          oval(205 * cos(a), 43 + 87 * sin(a), 6.3, 5.6, cream, null);
        }
      } else {
        line(-214, 106, 126, 109, cream, 3.4);
        line(-225, 135, 122, 139, cream, 4.5);
        for (let j = -8; j <= 4; j++) {
          let x = j * 25;
          line(x, 110, x + 11, 132, cream, 3.6);
          line(x + 11, 132, x + 23, 110, cream, 3.6);
        }
        textured(
          [
            [123, 82],
            [229, -81],
            [198, 31],
            [112, 162],
          ],
          "#18233055",
          ink,
          ink,
          3,
        );
      }
      end();
      if (is("corn")) {
        push(141, -41, 1, -0.89);
        textured(
          [
            [-37, -33],
            [144, -21],
            [149, 12],
            [14, 24],
          ],
          night,
          ink,
          ink,
          4.7,
        );
        oval(123, -5, 11, 7, pale, ink, 2.7);
        end();
      }
      for (let sign of is("corn") ? [-1] : [-1, 1]) {
        push(sign * 200, round ? 0 : -42 * sign, sign, 0, 1);
        textured(
          [
            [-22, -36],
            [37, -28],
            [72, -41],
            [83, -9],
            [56, 28],
            [9, 36],
            [-15, 27],
          ],
          col,
          ink,
          ink,
          4,
        );
        oval(51, -1, 15, 8, skin, ink, 3, -0.45);
        end();
      }
      let rim = [
        [-235, 67],
        [-158, -92],
        [-126, -102],
        [210, -81],
        [218, -53],
        [137, 68],
        [119, 83],
        [-202, 86],
      ];
      if (round) oval(0, 0, 218, 102, is("corn") ? night : milk, ink, 5);
      else shape(rim, milk, ink, 5);
      let p = round
        ? patch(0, -4, 198, 90, fill, toast, 0, 0.017, brown, 3.6)
        : textured(
            rim.map(([x, y]) => [x * 0.89, y * 0.83]),
            fill,
            toast,
            brown,
            3.6,
          );
      top(0, -9, round ? 203 : 238, round ? 95 : 111, p);
      pencil(p, brown, 2.9);
      if (round) arcBand(0, 0, 210, 98, 0.01, 3.11, col, 3.9);
      end();
      if (is("gnocchi")) {
        push(390, 157, 1, -0.54);
        textured(
          [
            [10, -6],
            [170, -13],
            [201, -5],
            [190, 10],
            [18, 11],
          ],
          "#b1c5c5",
          lead,
          ink,
          3.7,
        );
        line(46, -3, 171, -5, milk, 4.2);
        patch(-23, 0, 78, 41, "#cfd7cc", lead, 0, 0.032, ink, 4.5);
        for (let p of [
          [-55, -17],
          [-5, -21],
          [-28, 6],
        ])
          gnocchi(...p);
        end();
      }
      piping(round ? 231 : 255, 118);
      if (!is("gnocchi", "corn")) glint(508, 97, -0.71, col);
    }
    function carrotSlice(x, y) {
      push(x, y, 0.85 + r() * 0.31, drift(0.85));
      patch(0, 0, 28, 14, "#ed6922", nut, 0, 0.04, brown, 2.6);
      oval(0, 0, 13, 7, "#ff9346", nut, 1.4);
      arcBand(-1, 0, 22, 10, 3.37, 4.97, oat, 2.8);
      end();
    }
    function vegetables() {
      let wok = is("garden"),
        cabbage = is("cabbage"),
        sprouts = is("sprouts"),
        spears = is("asparagus"),
        nuts = is("almondine");
      if (wok) {
        shade(311, 391, 155);
        push(477, 188, 1, -0.68);
        textured(
          [
            [0, -17],
            [143, -22],
            [160, -10],
            [150, 10],
            [0, 16],
          ],
          brown,
          ink,
          ink,
          4,
        );
        line(35, -9, 126, -10, oat, 4);
        end();
        crock(306, 215, 225, 99, 166, night, sage, 3);
        end();
        oval(306, 208, 212, 89, "#3e2b20", ink, 4);
        scatter(309, 185, 186, 97, 84, (x, y, i) => {
          if (i % 4 === 0) floret(x, y, drift(2), 0.71, true);
          else if (i % 4 === 1) carrotSlice(x, y);
          else if (i % 4 === 2) {
            push(x, y, 0.87 + r() * 0.29, drift(0.9));
            oval(0, 0, 33, 19, go, dark, 3.1);
            patch(0, -3, 29, 14, lime, go, 0, 0.046, dark, 2.2);
            for (let k = 0; k < 5; k++)
              mark(cos(k * 1.26) * 14, sin(k * 1.26) * 6 - 3, 3.1, cream, 1.8);
            end();
          } else {
            let a = drift(25);
            line(x, y, x - 36, y + a, dark, 18);
            line(x, y, x - 36, y + a, pea, 10);
            line(x - 4, y - 4, x - 22, y + a * 0.5 - 3, butter, 2);
          }
        });
        piping(245, 102);
      } else if (sprouts || cabbage) {
        plate(cabbage ? blue : red, 1);
        if (sprouts) {
          for (let j = 0; j < 4; j++)
            for (let i = 0; i < (j % 2 ? 3 : 4); i++) {
              let x = 182 + 88 * i + (j % 2 ? 41 : 0) + drift(16),
                y = 182 + 44 * j + drift(15),
                a = drift(2.13);
              push(x, y, 0.88 + r() * 0.23, a);
              patch(0, 0, 51, 44, go, dark);
              arcBand(1, 2, 42, 39, 3.86, 5.95, lime, 4.74, 1.84);
              if ((j + i) % 2) {
                patch(-3, -5, 39, 32, lime, toast, 0, 0.06, brown, 2.6);
                for (let j = 0; j < 3; j++)
                  arcBand(-4, -5, 29 - j * 8, 23 - j * 7, 0.16, 5.7, go, 2.4);
                spots(0, 0, 30, 22, 21, black);
                curve(
                  [
                    [-13, 28],
                    [-9, 7],
                    [-2, 0],
                    [8, 27],
                  ],
                  butter,
                  5,
                );
              } else {
                curve(
                  [
                    [-37, -18],
                    [-6, 7],
                    [22, 11],
                    [42, 3],
                  ],
                  pea,
                  5,
                );
                curve(
                  [
                    [-32, -25],
                    [-17, 8],
                    [-19, 27],
                  ],
                  lime,
                  4.3,
                );
              }
              for (let j = 0; j < 6; j++) {
                let a = r() * T;
                mark(32 * cos(a), 27 * sin(a), 7, black, 3.5);
              }
              end();
            }
        } else {
          for (let p of [
            [238, 239, 1.07, -0.36],
            [397, 247, 0.98, 0.36],
            [325, 313, 1.02, 0.07],
          ]) {
            push(...p);
            textured(
              [
                [-122, -80],
                [-90, -119],
                [22, -153],
                [121, -76],
                [12, 35],
              ],
              pea,
              dark,
              ink,
              4.6,
            );
            for (let j = 0; j < 10; j++) {
              let y = -132 + j * 14,
                w = 107 - j * 8;
              curve(
                [
                  [-w, y + 33],
                  [drift(36), y - 4],
                  [w, y + 31],
                ],
                j % 2 ? go : butter,
                7,
                2.4,
              );
            }
            shape(
              [
                [-14, 17],
                [-20, -39],
                [0, -72],
                [15, -29],
                [22, 20],
              ],
              cream,
              brown,
              2.9,
            );
            arcBand(0, -57, 110, 80, 3.4, 6.02, brown, 12, 2.1);
            spots(2, -84, 86, 39, 41, brown);
            end();
          }
          lemon(173, 293, -0.41, 0.8);
        }
        glint();
      } else {
        plate(spears ? sea : blue, spears ? 1 : 0);
        for (let i = 0; i < (nuts ? 28 : 12); i++) {
          let u = i % 12;
          push(
            302 + drift(30),
            169 + 12 * u,
            0.84 + r() * 0.22,
            (nuts ? 0.07 : -0.17) + drift(nuts ? 0.23 : 0.075),
          );
          let bend = drift(nuts ? 50 : 24),
            d = nuts ? 134 + r() * 50 : 161;
          let stalk = [
            [-d, 0],
            [-82, bend],
            [43, bend * 0.68],
            [d - 8, 0],
          ];
          curve(stalk, dark, 23);
          curve(stalk, go, 17);
          curve(
            stalk.map(([a, b]) => [a, b - 5]),
            lime,
            4,
          );
          if (spears) {
            for (let j = 0; j < 5; j++) {
              let x = j * 53 - 129,
                y = bend * sin((PI * (x + d)) / (2 * d));
              curve(
                [
                  [x - 9, y - 9],
                  [x, y],
                  [x - 3, y + 8],
                ],
                dark,
                2.7,
              );
            }
            textured(
              [
                [143, -13],
                [175, -19],
                [211, -2],
                [178, 19],
                [143, 10],
              ],
              pea,
              dark,
              dark,
              3.4,
            );
            for (let j = 0; j < 4; j++) {
              let x = 138 + j * 11;
              curve(
                [
                  [x, -14],
                  [x + 13, 1],
                  [x + 2, 14],
                ],
                dark,
                3.6,
              );
            }
          }
          end();
        }
        if (nuts)
          scatter(320, 241, 176, 96, 49, (x, y) =>
            oval(x, y, 12 + r() * 7, 6, cream, toast, 2.4, drift(2.4)),
          );
        else lemon(195, 167, -0.42, 0.83);
        spots(316, 234, 156, 82, 91, nuts ? go : milk, 3);
        glint(458, 111, -0.92, red);
      }
    }
    function fry() {
      let fried = is("fried-rice"),
        dirty = is("dirty-rice"),
        base = dirty ? "#955927" : "#ebbb6e";
      if (fried || dirty) {
        shade(318, 412, 145);
        crock(320, 236, 222, 81, 154, milk, fried ? red : sea, dirty ? 2 : 0);
        end();
        if (fried)
          for (let i = 0; i < 2; i++) {
            push(363 + i * 21, 228, 1, -0.71 + i * 0.085);
            textured(
              [
                [-41, -5],
                [222, -9],
                [227, 8],
                [-42, 5],
              ],
              nut,
              black,
              black,
              3.7,
            );
            line(173, -7, 173, 6, butter, 4);
            line(180, -7, 180, 6, butter, 4);
            end();
          }
      } else plate(blue, 1);
      let p = textured(
        [
          [118, 235],
          [153, 184],
          [218, 129],
          [313, 104],
          [383, 115],
          [448, 154],
          [521, 217],
          [489, 274],
          [377, 304],
          [246, 303],
          [160, 281],
        ],
        base,
        brown,
        ink,
        4.4,
      );
      push();
      clip(p);
      scatter(324, 215, 224, 123, 398, rice);
      end();
      if (fried)
        scatter(320, 210, 181, 91, 47, (x, y, i) => {
          if (i % 4 === 0) veg(x, y);
          else if (i % 3 === 0) tidbit(x, y, 20, 15, drift(1), pink, nut);
          else
            patch(
              x,
              y,
              12 + r() * 10,
              10,
              "#ffcc25",
              toast,
              drift(1),
              0.25,
              brown,
              2.3,
            );
        });
      else if (dirty) {
        scatter(312, 211, 175, 90, 51, (x, y, i) =>
          i % 2
            ? meat(x, y)
            : i % 3
              ? veg(x, y)
              : tidbit(x, y, 19, 17, r() * 2, red, black),
        );
        scatter(314, 203, 174, 85, 37, (x, y) =>
          oval(x, y, 8, 6, lime, go, 3.2, r() * 3),
        );
        sprig(290, 105, 0.21, 1.24);
      } else
        scatter(321, 203, 156, 85, 13, (x, y) =>
          mushroom(x, y, drift(1.4), 0.76 + r() * 0.43),
        );
      glint(124, 129, -2.37, dirty ? go : red);
      piping(256, 112);
    }
    function beanDish() {
      let pinto = is("pinto");
      shade(317, 402, 137);
      crock(
        319,
        218,
        227,
        98,
        173,
        pinto ? milk : "#b76536",
        pinto ? sage : brown,
        pinto ? 1 : 3,
      );
      end();
      patch(
        320,
        208,
        209,
        89,
        pinto ? toast : nut,
        brown,
        -0.04,
        0.02,
        brown,
        3.2,
      );
      scatter(320, 201, 193, 83, 102, (x, y, i) => {
        if (!pinto && i % 5 === 0) meat(x, y);
        else
          bean(
            x,
            y,
            drift(1.7),
            brown,
            pinto
              ? choose(["#be7339", "#e5985a"])
              : choose(["#9f3021", "#ffcd94", "#e68d37"]),
            0.8 + r() * 0.46,
          );
      });
      if (pinto)
        scatter(317, 203, 178, 74, 29, (x, y, i) =>
          i % 2 ? veg(x, y) : tidbit(x, y, 26, 13, drift(1.2), pink, nut),
        );
      piping(pinto ? 244 : 315, 106);
      glint(513, 122, -0.65, pinto ? red : sage);
    }
    function hibachi() {
      plate(red, 1);
      patch(320, 249, 191, 79, toast, brown);
      function strand(points) {
        curve(points, black, 18, 1.3);
        curve(points, "#d98531", 12);
        curve(
          points.map(([x, y]) => [x, y - 3]),
          butter,
          2.93,
        );
      }
      for (let n = 0; n < 31; n++) {
        let p = [],
          x = 318 + drift(119),
          y = 232 + drift(51);
        for (let i = 0; i < 15; i++)
          p.push([
            x + 70 * cos(i * 0.6 + n) + drift(19),
            y + 33 * sin(i * 0.58 + n) + drift(13),
          ]);
        strand(p);
      }
      for (let i = 0; i < 2; i++) {
        push(119, 74 + i * 26, 1, 0.09 + i * 0.031);
        shape(
          [
            [-33, -9],
            [313, -4],
            [313, 4],
            [-33, 8],
          ],
          red,
          ink,
          3.6,
          0.8,
          false,
        );
        for (let j = 0; j < 3; j++)
          line(2 + j * 10, -7, 2 + j * 10, 7, butter, 3);
        end();
      }
      for (let n = 0; n < 7; n++) {
        let x = 258 + n * 16;
        strand([
          [x - 12, 152],
          [x - 16, 99 + n * 2],
          [x - 6, 89 + n * 1.5],
          [x + 2, 98 + n * 1.5],
          [x + 11, 145],
          [x - 1, 201],
          [x + 18, 235],
          [x + 41, 256],
        ]);
      }
      scatter(317, 241, 157, 76, 64, (x, y) =>
        oval(x, y, 6, 2.75, cream, brown, 1.31, drift(2)),
      );
      glint(469, 125, -0.56, red);
    }
    function burritos() {
      plate(blue);
      for (let [x, y, a] of [
        [278, 190, -0.51],
        [362, 258, -0.57],
      ]) {
        push(x, y, 1, a);
        let p = textured(
          [
            [-181, -27],
            [-143, -75],
            [138, -74],
            [174, -37],
            [161, 57],
            [-128, 76],
            [-174, 34],
          ],
          "#f9d390",
          toast,
          ink,
          4.52,
          -0.91,
          0.41,
        );
        push();
        clip(p);
        scatter(0, 3, 174, 83, 28, (x, y) => crisp(x, y, 12 + r() * 9, 5));
        curve(
          [
            [153, -52],
            [64, 3],
            [-37, 34],
            [-153, 43],
          ],
          brown,
          3.75,
        );
        curve(
          [
            [133, -55],
            [67, -5],
            [-39, 28],
            [-152, 41],
          ],
          cream,
          5.31,
        );
        end();
        patch(-126, 2, 62, 77, cream, toast, 0.09, 0.03, brown, 3.3);
        patch(-125, 2, 51, 64, honey, toast, 0.1, 0.06, brown, 2.7);
        scatter(-125, 0, 41, 52, 18, (x, y, i) => {
          if (i % 4 === 1) tidbit(x, y, 22, 18, drift(1), red, nut);
          else bean(x, y, drift(1.4), ink, "#473339", 0.78);
        });
        scatter(-128, -3, 45, 49, 14, (x, y, i) =>
          line(x, y, x + 14, y - 6, i % 3 === 0 ? go : gold, 4),
        );
        end();
      }
      for (let i = 0; i < 7; i++)
        tidbit(397 + r() * 78, 309 + drift(22), 27, 20, drift(2), red, nut);
      sprig(418, 310, 0.8, 1.04);
      glint(483, 93, -0.83, go);
    }
    function cheesyBread() {
      plate(sea, 1);
      for (let i = 0; i < 5; i++) {
        let y = 310 - i * 32;
        push(285 + drift(37), y, 1, (i % 2 ? 0.18 : -0.17) + drift(0.08));
        textured(
          [
            [-154, -3],
            [-139, 36],
            [137, 39],
            [175, -14],
          ],
          "#9e9639",
          go,
          ink,
          4,
        );
        scatter(2, 22, 134, 14, 36, (x, y) =>
          line(x, y, x + 9, y - 3, choose([pea, dark, cream]), 3),
        );
        let top = textured(
          [
            [-157, -6],
            [-102, -43],
            [164, -38],
            [132, 11],
            [-123, 11],
          ],
          butter,
          toast,
          ink,
          4.1,
        );
        push();
        clip(top);
        for (let k = 0; k < 17; k++) crisp(drift(156), drift(22) - 11, 14, 7);
        for (let j = 0; j < 21; j++) {
          let x = drift(131);
          line(
            x,
            drift(25) - 8,
            x + 13,
            drift(13) - 15,
            choose([go, red, milk]),
            3.7,
          );
        }
        end();
        end();
      }
      push(462, 274, 0.42);
      crock(0, 0, 199, 87, 143, milk, red, 2);
      end();
      oval(0, -4, 179, 74, red, nut, 4);
      sprig(12, 6, 0.43, 1.62);
      end();
      glint(453, 114);
    }
    const renderers = [
      [
        [
          "berry-banana",
          "banana-loaf",
          "banana-walnut",
          "chocolate-banana",
          "mango-bread",
        ],
        bread,
      ],
      [["rosemary"], rosemary],
      [
        ["berry-muffin"],
        () => {
          plate(blue);
          muffin(237, 178, 0.84, -0.22);
          muffin(422, 218, 0.97, 0.17);
          muffin(256, 266, 0.93, -0.11);
          glint(478, 97, -0.88, blue);
        },
      ],
      [["siopao"], dumplings],
      [
        [
          "cheddar-biscuit",
          "cream-biscuit",
          "flaky-biscuit",
          "shrimp-patties",
          "zucchini-fritters",
          "veggie-burger",
        ],
        cakes,
      ],
      [["flour-stack", "coconut-flat", "pizza-crust"], griddle],
      [["potpie"], pie],
      [["sopaipilla", "empanada"], fried],
      [["reuben", "broccoli-egg", "egg-sausage", "sweet-potato"], portion],
      [
        [
          "cordon",
          "squash",
          "corn",
          "pineapple",
          "rice-bake",
          "broccoli-mac",
          "gnocchi",
          "gratin",
        ],
        bake,
      ],
      [["garden", "cabbage", "sprouts", "almondine", "asparagus"], vegetables],
      [["fried-rice", "dirty-rice", "mushroom-rice"], fry],
      [["pinto", "baked-beans"], beanDish],
      [["hibachi"], hibachi],
      [["burritos"], burritos],
      [["cheesy-bread"], cheesyBread],
    ];
    const match = renderers.find(([tones]) => tones.includes(f));
    if (!match) throw Error("Unknown table drawing");
    match[1]();
  }

  function drawPan(spec) {
    const k = spec.tone,
      is = (...choices) => choices.includes(k),
      dark = "#542718",
      brick = "#9a3921",
      pine = "#236035",
      kelp = "#80a842",
      orange = "#e66b24",
      rose = "#bd6f55",
      choc = "#894226",
      rye = "#ca8740",
      tomato = "#db3d24";
    const every = (n, fn) => {
      for (let i = 0; i < n; i++) fn(i);
    };
    const scatter = (x, y, a, b, n, fn) =>
      every(n, (i) => {
        let u = T * r(),
          d = sqrt(r());
        fn(x + a * d * cos(u), y + b * d * sin(u), i);
      });
    const freckle = (x, y, a, b, n, col = dark) =>
      scatter(x, y, a, b, n, (u, v, i) =>
        mark(u, v, 1 + r() * 2.9, i % 4 ? col : cream, 1 + r() * 2),
      );
    const chips = (x, y, a, b, n, palette, l = 12) =>
      scatter(x, y, a, b, n, (u, v, i) =>
        tidbit(
          u,
          v,
          (0.7 + r() / 2) * l,
          l * 0.66,
          2 * r(),
          palette[i % palette.length],
          toast,
          dark,
        ),
      );
    function tile(x, y, w, h, f, sh, ang = -0.8, thick = 3) {
      const p = oval(x, y, w, h, f, ink, thick, 0, 1.19);
      stripes(p, sh, 0.61, ang, 4.84, 1.92);
      return p;
    }
    function bulb(x, y, s, f, sh = choc) {
      push(x, y, s);
      tile(0, 0, 37, 33, sh, dark);
      oval(-5, -6, 29, 24, f, null);
      freckle(0, 0, 29, 26, 14, sh);
      curve(
        [
          [-23, -12],
          [-17, -19],
          [-8, -21],
        ],
        cream,
        3.91,
      );
      end();
    }
    function cap(x, y, a, s = 1) {
      push(x, y, s, a);
      textured(
        [
          [-12, -6],
          [-14, 23],
          [12, 24],
          [8, -2],
        ],
        skin,
        brown,
        ink,
        3,
      );
      textured(
        [
          [-37, 3],
          [-25, -20],
          [0, -29],
          [26, -22],
          [36, 3],
          [20, 9],
          [-3, 5],
        ],
        "#a36c45",
        dark,
        ink,
        3,
      );
      oval(0, 3, 29, 5, dark, ink, 2.4);
      curve(
        [
          [-26, -8],
          [-17, -16],
          [-3, -19],
        ],
        oat,
        3,
      );
      end();
    }
    function veg(x, y, i) {
      push(x, y, 0.78 + r() * 0.15, r() - 0.5);
      if (i === 0) {
        line(0, 30, 0, -5, pine, 18);
        line(-3, 29, 0, -3, "#b0c34f", 8);
        for (const [u, v] of [
          [-16, 1],
          [18, 3],
          [0, -13],
        ])
          bulb(u, v, 0.54, "#7fa335", "#29562a");
      } else if (i === 1) {
        tile(0, 0, 28, 21, "#f7e48b", gold);
        oval(0, 0, 23, 17, "#f8e9a8", gold, 3);
      } else if (i === 2) bulb(0, 0, 0.64, tomato, "#a32516");
      else if (i === 3) tidbit(0, 0, 40, 35, -0.5, "#e29aa1", "#942855");
      else if (i === 4) {
        tile(0, 0, 31, 22, pine, pine);
        oval(0, -4, 26, 16, "#e7e6aa", pine, 2);
      }
      end();
    }
    function scallions(x, y, w, h, n = 15) {
      scatter(x, y, w, h, n, (u, v) =>
        oval(u, v, 9, 4.7, "#d5e993", pine, 3.5, r() * T),
      );
    }
    function hot(x = 275, y = 118) {
      steamCurl(x, y, 46, -1);
      steamCurl(x + 59, y - 7, 61);
      steamCurl(x + 112, y + 4, 37, -1);
    }
    function plate(color = blue, style = 0) {
      shade(315, 404, 190);
      dish(319, 280, 251, 93, color, style);
    }
    function board() {
      shade(327, 391, 208);
      const pts = [
        [69, 210],
        [103, 171],
        [456, 131],
        [531, 185],
        [581, 317],
        [545, 349],
        [172, 387],
        [115, 353],
      ];
      push(0, 14);
      textured(pts, "#b36935", brown);
      end();
      const p = textured(pts, "#e6b676", "#b06434", ink, 4.2, -0.09, 0.52, 8);
      push();
      clip(p);
      every(17, () => {
        let x = 65 + r() * 396,
          y = 152 + r() * 226;
        curve(
          [
            [x, y],
            [x + 75, y - 10],
            [x + 99, y - 10],
          ],
          "#a96832",
          1.73,
        );
      });
      end();
    }
    function skillet(col = "#263043", f = "#af5a22") {
      shade(302, 386, 174);
      push(401, 225, 1, -0.57);
      textured(
        [
          [18, -26],
          [73, -17],
          [190, -25],
          [211, -3],
          [202, 17],
          [165, 19],
          [41, 11],
        ],
        col,
        lead,
      );
      oval(179, -3, 15, 7, paper, ink, 3);
      end();
      textured(
        [
          [68, 251],
          [113, 336],
          [206, 375],
          [355, 379],
          [476, 341],
          [510, 246],
        ],
        col,
        ink,
      );
      oval(288, 238, 221, 108, col, ink, 5);
      oval(288, 239, 205, 97, f, "#dcaf77", 3);
      arcBand(288, 268, 215, 92, 0.4, 2.75, "#c9b598", 2.41);
    }
    function rice(x, y, w = 127, h = 75, f = cream) {
      tile(x, y, w, h, f, oat);
      scatter(x, y, w * 0.97, h * 0.95, 190, (a, b) => {
        let t = r() * T;
        line(
          a,
          b,
          a + cos(t) * 11,
          b + sin(t) * 8,
          r() < 0.2 ? brown : "#c59457",
          1.75,
        );
      });
    }
    function ganache(x, y, w, h, f, sh = brown) {
      const pts = [];
      every(28, (j) => {
        let a = (j * T) / 28;
        pts.push([
          x + cos(a) * w * (0.89 + 0.19 * r()),
          y + sin(a) * h * (0.91 + 0.18 * r()),
        ]);
      });
      const p = textured(pts, f, sh, sh, 2.23, -0.93, 0.51, 5.51);
      push();
      clip(p);
      every(7, () => {
        let v = y + (r() - 0.5) * h * 1.76,
          u = x + (r() - 0.5) * w * 2;
        line(u, v, u + r() * 45, v - 6, cream, 2.89);
      });
      end();
    }
    function scatterMeat(x, y, w, h, f = choc, sh = dark, n = 42) {
      ganache(x, y, w, h, sh);
      for (let j = 0; j < n; j++) {
        let u = j * 2.4,
          d = sqrt(1 - j / n);
        push(
          x + w * 0.94 * d * cos(u),
          y + h * 0.94 * d * sin(u),
          0.73 + r() * 0.48,
          (r() - 0.5) * 1.5,
        );
        let pts = [
          [-44, -6],
          [-26, -6],
          [-6, -14],
          [37, -8],
          [50, -13],
          [27, 1],
          [0, 3],
          [-17, 13],
          [-38, 8],
        ];
        textured(pts, j % 4 ? f : sh, dark, ink, 2.21, -0.43, 0.7, 3);
        curve(
          [
            [-35, 1],
            [-6, -9],
            [20, -6],
          ],
          j % 3 ? rye : oat,
          2.82,
        );
        end();
      }
    }
    function sliver(x, y, a, s, f = choc) {
      push(x, y, s, a);
      textured(
        [
          [-79, 4],
          [-68, -9],
          [0, 13],
          [69, -8],
          [60, 14],
          [13, 36],
          [-46, 32],
        ],
        f,
        brown,
        ink,
        3.42,
      );
      end();
    }
    function seaSteak(x, y, h, s) {
      const fish = is("rockfish"),
        darkFish = is("pineapple");
      push(x, y, s, h);
      textured(
        [
          [-144, -36],
          [-127, 37],
          [-31, 66],
          [74, 62],
          [145, 23],
          [142, -38],
        ],
        fish ? "#eabd75" : "#ed884c",
        brown,
      );
      for (let i = -5; i <= 5; i++) {
        let u = i * 21;
        curve(
          [
            [u - 19, 5],
            [u, 31],
            [u + 10, 53 - u * u * 0.0011],
          ],
          fish ? cream : "#ffc27c",
          5.1,
        );
      }
      const p = textured(
        [
          [-145, -34],
          [-99, -67],
          [39, -79],
          [144, -37],
          [128, 5],
          [28, 28],
          [-69, 17],
        ],
        darkFish ? "#b9491e" : fish ? "#edb35b" : "#ff8542",
        brick,
        ink,
        4.58,
        -1.01,
        0.8,
        5.4,
      );
      push();
      clip(p);
      for (let i = -5; i <= 5; i++) {
        let u = i * 29;
        curve(
          [
            [u - 21, -81],
            [u + 7, -33],
            [u - 2, -21],
            [u + 26, 27],
          ],
          i % 3 ? "#9e3f24" : oat,
          3.57,
          1.36,
        );
      }
      freckle(-3, -19, 137, 55, 84);
      end();
      curve(
        [
          [-139, -20],
          [-103, 2],
          [-63, 8],
        ],
        "#ffe9ae",
        5.1,
      );
      end();
    }
    function pasta() {
      const shell = is("shells"),
        beef = is("stroganoff"),
        chick = is("chickspag"),
        aglio = is("aglio");
      if (chick || beef) skillet(chick ? "#b43e2b" : "#2f415b", oat);
      else plate(shell ? "#c34224" : aglio ? sage : blue, 1);
      const cx = chick || beef ? 290 : 315;
      push(cx, 225);
      tile(0, 14, 180, 77, shell ? brick : "#e9a148", brown);
      if (shell) {
        chips(0, -8, 153, 98, 88, [dark, brick, tomato], 22);
        every(36, (i) => {
          let a = 2.4 * i,
            d = sqrt(1 - i / 36),
            x = 162 * d * cos(a),
            y = -5 + 98 * d * sin(a);
          push(x, y, 0.81 + r() * 0.27, r() * 4);
          textured(
            [
              [-32, -6],
              [-15, -25],
              [8, -25],
              [31, -8],
              [30, 21],
              [17, 21],
              [5, 26],
              [-7, 24],
              [-19, 27],
              [-34, 16],
            ],
            "#ffb54b",
            brick,
            ink,
            3,
          );
          for (let j = -2; j <= 2; j++)
            curve(
              [
                [j * 3, -21],
                [j * 11, -9],
                [j * 14, 16],
              ],
              brown,
              2.8,
            );
          curve(
            [
              [-32, 11],
              [0, 5],
              [29, 13],
            ],
            cream,
            5,
          );
          curve(
            [
              [-26, 17],
              [-8, 9],
              [22, 15],
            ],
            brick,
            7,
          );
          end();
          if (i % 3 === 0) chips(x, y + 11, 29, 14, 5, [brick, choc], 14);
        });
      } else if (aglio) {
        every(32, (i) => {
          let a = 2.4 * i,
            d = sqrt(1 - i / 32);
          push(
            150 * d * cos(a),
            91 * d * sin(a) - 12,
            0.86 + r() * 0.4,
            r() * 3,
          );
          let pts = [];
          every(24, (i) => pts.push([i * 3 - 35, sin(i * 0.71) * 9.3]));
          curve(pts, brown, 15);
          curve(pts, "#fed267", 10);
          curve(pts, cream, 2);
          end();
        });
        chips(0, -8, 178, 88, 15, [rose, "#982d1f"], 23);
        scatter(0, -5, 173, 85, 35, (u, v) => bulb(u, v, 0.26, kelp, pine));
      } else {
        every(27, (i) => {
          let x = r() * 202 - 101,
            y = r() * 111 - 62;
          const pts = [];
          every(20, (j) =>
            pts.push([
              x + 70 * cos(j * 0.59 + i * 0.23) + 14 * r(),
              y + 41 * sin(j * 0.64) + r() * 13,
            ]),
          );
          curve(pts, brown, beef ? 21 : 10);
          curve(pts, chick ? "#f4ad36" : "#ffd575", beef ? 17 : 7);
          curve(pts, cream, 2.2);
        });
        if (beef) {
          ganache(0, -24, 139, 66, "#c58a4e");
          chips(0, -26, 134, 56, 49, [brown, rye, "#b46328"], 19);
          ganache(-24, -38, 72, 35, skin, rye);
        } else if (chick) {
          chips(0, -14, 164, 91, 42, [tomato, tomato, brick, "#ffbe78"], 20);
          every(8, () =>
            tidbit(
              r() * 255 - 118,
              r() * 110 - 68,
              55,
              12,
              r() * 2,
              oat,
              toast,
            ),
          );
        } else if (is("marsala")) {
          thigh(0, -22, 0.15, 1.15);
          for (const [x, y] of [
            [-99, -28],
            [60, -56],
            [101, 18],
            [-32, 13],
            [-86, 44],
          ])
            cap(x, y, r() - 0.5);
          sprig(22, -51, 0.6, 0.9);
        } else chips(0, -14, 164, 90, 35, [brick, rose, "#9f3722"], 24);
      }
      if (is("carbonara", "chickspag", "marsala"))
        for (let j = 0; j < 6; j++) {
          const x = 140 + r() * 46,
            w = j % 2 === 1 ? 1 : -1;
          r(); // Preserve the original paper-1 random sequence.
          const pts = [
            [x * w, -8],
            [w * (x + 12), 33],
            [w * (x - 27), 81],
            [w * (x - 84), 96 + 4 * j],
            [w * (x - 110), 102 + 3 * j],
            [27 * w, 83 + 6 * j],
          ];
          curve(pts, brown, 9.3);
          curve(pts, chick ? "#fdbe4a" : "#ffe49d", 6.7);
        }
      freckle(0, -17, 177, 84, 50);
      if (is("carbonara")) {
        scatter(0, -24, 128, 81, 72, (x, y) => mark(x, y, 2.8, ink, 2.5));
        for (let i = 0; i < 7; i++) {
          let t = i * 9 - 26;
          const p = [
            [t - 47, 56],
            [t - 5, -7],
            [t + 7, -83],
            [t + 3, -116],
            [t + 6, -140],
          ];
          curve(p, brown, 13);
          curve(p, "#fac343", 9);
          curve(
            p.map(([x, y]) => [x - 1, y]),
            cream,
            2.2,
          );
        }
        push(21, -125, 1, -0.22);
        textured(
          [
            [-83, -23],
            [-18, -28],
            [23, -19],
            [48, -8],
            [179, -14],
            [194, 1],
            [170, 15],
            [41, 8],
            [5, 21],
            [-60, 21],
            [-82, 14],
            [-25, 13],
            [-15, 5],
            [-78, 4],
            [-79, -3],
            [-16, -4],
            [-24, -13],
            [-81, -15],
          ],
          "#c5c8be",
          blue,
          ink,
          2.91,
        );
        line(41, -1, 174, -4, cream, 3.94);
        for (let i = 0; i < 9; i++) {
          let x = -59 + i * 9;
          const p = [
            [x, -20],
            [x + 11, -28 - 6 * r()],
            [x + 13, 12],
            [x + 3, 25 + 5 * r()],
            [x, 19],
          ];
          curve(p, brown, 14);
          curve(p, "#fac651", 10);
          line(x + 7, -17, x + 9, 8, cream, 2.57);
        }
        end();
      }
      if (aglio || is("carbonara"))
        scatter(0, -26, 137, 71, 64, (x, y) =>
          line(x, y, x + 9, y - 6, cream, 3.7),
        );
      end();
      if (is("carbonara")) rays(211, 111, 35, -2.38, red);
      else hot(196, 94);
    }
    function balls() {
      const stew = is("gravy"),
        vegball = is("lowcarb"),
        sweet = is("sweetball");
      if (stew || sweet) {
        shade(317, 406, 189);
        crock(
          316,
          231,
          229,
          91,
          159,
          stew ? "#f7eed2" : "#e2ad60",
          stew ? blue : brick,
          stew ? 2 : 1,
        );
        end();
      } else if (vegball) skillet();
      else plate("#355478", 1);
      push(vegball ? 285 : 315, stew || sweet ? 204 : 236);
      tile(
        0,
        25,
        191,
        76,
        sweet ? "#bb431d" : vegball ? rye : "#e9b979",
        toast,
      );
      for (const [x, y] of [
        [-96, -47],
        [0, -66],
        [95, -54],
        [-134, 7],
        [-45, -11],
        [51, -7],
        [136, 5],
        [-84, 42],
        [7, 48],
        [92, 40],
      ]) {
        const u = x + r() * 14 - 7,
          v = y + r() * 12 - 6;
        bulb(u, v, 1.22 + r() * 0.15, sweet ? "#c45121" : "#ab5824", dark);
        if (!sweet && !vegball && r() > 0.3) {
          push(u, v, 0.94, r() - 0.46);
          textured(
            [
              [-43, -14],
              [-29, -38],
              [8, -39],
              [39, -24],
              [38, 19],
              [18, 10],
              [7, 23],
              [-3, -4],
              [-29, -8],
              [-39, 18],
            ],
            stew ? "#f0c88e" : "#e2af6e",
            toast,
            brown,
            2.11,
          );
          curve(
            [
              [-29, -23],
              [-8, -32],
              [14, -27],
            ],
            cream,
            4.3,
          );
          end();
        }
      }
      if (stew) {
        cap(-80, -32, -0.37, 0.91);
        cap(93, 41, 0.64, 0.92);
        cap(107, -39, 0.17, 0.75);
      }
      if (sweet)
        chips(0, -3, 177, 77, 28, [tomato, "#6ba22f", "#ffd04f", orange], 30);
      if (vegball) {
        for (const [x, y, i] of [
          [-130, -52, 0],
          [117, 14, 0],
          [-16, -23, 4],
          [108, -43, 4],
          [-119, 43, 4],
          [12, 48, 0],
        ])
          veg(x, y, i);
        cap(-52, 11, -0.7);
        cap(29, -62, 0.5);
      }
      if (is("swedish")) {
        sprig(23, -57, 0.5, 1.1);
        scatter(0, 2, 153, 58, 22, (x, y) => line(x, y, x + 6, y - 5, pine, 4));
      }
      end();
      hot(222, 98);
    }
    function ribs() {
      const guam = is("island"),
        country = is("country"),
        kalbi = is("kalbi");
      if (guam || kalbi) plate(guam ? "#267e89" : "#86311d", guam ? 1 : 0);
      else board();
      const rack = (x, y, a, s, n) => {
        push(x, y, s, a);
        for (let j = 0; j < n; j++) {
          push((j - (n - 1) / 2) * 52, 10 * sin(j * 1.9), 1, (r() - 0.5) * 0.1);
          if (!country) {
            textured(
              [
                [-15, 25],
                [-17, 107],
                [5, 112],
                [19, 102],
                [13, 33],
              ],
              skin,
              toast,
              ink,
              3,
            );
            oval(1, 106, 14, 6, "#eed1a0", dark, 2.31);
          }
          textured(
            [
              [-27, -78],
              [-31, 24],
              [-20, 75],
              [22, 66],
              [36, 33],
              [31, -76],
            ],
            "#682413",
            ink,
            ink,
            4,
          );
          const p = textured(
            [
              [-31, -81],
              [-17, -93],
              [20, -85],
              [32, -56],
              [23, 23],
              [-4, 47],
              [-26, 36],
            ],
            guam ? "#ac4321" : country ? "#bb4a22" : "#8f2812",
            dark,
            ink,
            3.85,
            -1.1,
            0.92,
            4.21,
          );
          push();
          clip(p);
          freckle(0, -23, 27, 71, 38, guam ? "#2c201f" : "#551a13");
          for (let i = 0; i < 4; i++) {
            let v = -73 + i * 37;
            line(-30, v + 9, 22, v - 15, "#44251b", r() * 3 + 2);
          }
          end();
          curve(
            [
              [-17, -67],
              [-8, -76],
              [13, -67],
            ],
            honey,
            4.31,
          );
          curve(
            [
              [-17, -46],
              [-16, -27],
              [-19, -10],
            ],
            "#ffba69",
            4.5,
            1.65,
          );
          end();
        }
        end();
      };
      if (kalbi) {
        rice(183, 214, 79, 71);
        for (let i = 0; i < 3; i++) {
          push(316 + i * 15, 185 + i * 53, 0.94, 0.21 - i * 0.18);
          textured(
            [
              [-162, -31],
              [-26, -41],
              [49, -29],
              [142, -39],
              [148, 23],
              [86, 44],
              [-50, 35],
              [-154, 43],
            ],
            "#85351b",
            dark,
          );
          for (let j = 0; j < 3; j++) {
            let x = -112 + j * 102;
            oval(x, 3, 28, 20, oat, dark, 3);
            oval(x + 3, 3, 14, 11, rose, brown, 2.5);
            curve(
              [
                [x + 25, -18],
                [x + 38, -7],
                [x + 60, 27],
              ],
              dark,
              7.41,
            );
          }
          scatter(0, 0, 160, 36, 27, (u, v) => mark(u, v, 4, cream, 2));
          end();
        }
        scallions(321, 230, 118, 54);
      } else if (guam) {
        rack(278, 188, -0.24, 0.94, 6);
        rack(363, 231, 0.35, 0.78, 5);
        scatter(309, 240, 164, 86, 44, (x, y) => mark(x, y, 3, tomato));
      } else if (country) {
        rack(281, 188, 0.22, 0.93, 5);
        rack(305, 245, -0.4, 1.02, 4);
        oval(469, 276, 64, 36, pale, ink, 3.5);
        oval(469, 274, 52, 28, brick, dark, 3);
        arcBand(465, 270, 44, 21, 3.1, 4.78, orange, 4.37);
      } else rack(319, 221, -0.19, 1.04, 7);
      if (guam || country || kalbi) rays(104, 108, 33, -2.44, brick);
      else hot(151, 116);
    }
    function shredded() {
      if (is("carnitas")) {
        plate("#ac3f22", 1);
        for (let j = 0; j < 3; j++) {
          push(255 + j * 68, 163 + j * 55, 0.86, -0.28 + 0.22 * j);
          tile(0, 0, 159, 97, "#f5cc7a", toast);
          freckle(0, 0, 139, 87, 71, toast);
          scatterMeat(0, -19, 132, 51, toast, choc, 29);
          textured(
            [
              [-152, 20],
              [-45, 15],
              [119, 2],
              [154, 18],
              [105, 68],
              [16, 98],
              [-114, 73],
            ],
            "#f4c668",
            rye,
            ink,
            3.51,
          );
          freckle(0, 44, 114, 28, 38, brown);
          end();
        }
        lemon(467, 221, 0.55, 0.58);
        sliver(185, 275, 0.71, 0.72, "#8db327");
        return;
      }
      if (is("mississippi")) {
        skillet("#293349", "#662913");
        scatterMeat(291, 208, 145, 96, "#9e502a", dark);
        for (const [x, y, a] of [
          [184, 173, -0.35],
          [371, 198, 0.36],
          [238, 260, 0.38],
          [295, 129, -0.73],
        ]) {
          push(x, y, 1, a);
          textured(
            [
              [-56, -7],
              [-33, -24],
              [13, 0],
              [51, 4],
              [29, 18],
              [-21, 21],
            ],
            "#b7b02d",
            "#6b7023",
            ink,
            3.1,
          );
          curve(
            [
              [-39, -3],
              [-16, -8],
              [6, 5],
            ],
            "#f2df60",
            4.9,
          );
          curve(
            [
              [-51, -5],
              [-65, -7],
              [-76, -20],
            ],
            pine,
            6.2,
          );
          end();
        }
        hot();
        return;
      }
      if (is("pulled")) {
        board();
        push(208, 189, 1.1, -0.21);
        textured(
          [
            [-107, -35],
            [-47, -85],
            [39, -73],
            [96, -34],
            [101, 58],
            [13, 80],
            [-94, 64],
          ],
          "#63291d",
          ink,
        );
        const p = textured(
          [
            [-85, -47],
            [-31, -68],
            [64, -45],
            [83, 38],
            [11, 68],
            [-64, 45],
          ],
          "#d68957",
          choc,
          ink,
          3.4,
          -0.28,
          0.86,
          4,
        );
        hatch(p, "#ffba85", 6, -0.1, 3, 0.65);
        end();
        scatterMeat(378, 245, 136, 80, "#c87844", "#7f361a", 68);
        rays(448, 105, 35, -0.45, brick);
        return;
      }
      const hawaii = is("kalua"),
        pepper = is("peppersteak");
      if (hawaii || pepper) plate(hawaii ? pine : blue, 1);
      else {
        shade(321, 401);
        crock(321, 238, 218, 91, 152, "#ebf3e1", "#2c5065", 0);
        end();
      }
      rice(309, hawaii ? 216 : pepper ? 218 : 205, 194, 104);
      if (hawaii) {
        for (let j = 0; j < 8; j++) {
          let a = (j * T) / 8;
          push(300 + cos(a) * 142, 223 + sin(a) * 62, 0.91, a);
          textured(
            [
              [-66, -7],
              [-45, -42],
              [-9, -30],
              [32, -52],
              [69, -44],
              [60, -20],
              [78, 7],
              [35, 43],
              [-24, 34],
            ],
            "#b2c852",
            pine,
          );
          curve(
            [
              [-67, -17],
              [-3, 5],
              [54, 11],
            ],
            "#f1f0aa",
            7,
          );
          end();
        }
      }
      scatterMeat(
        314,
        hawaii ? 212 : 191,
        144,
        81,
        hawaii ? "#ce8358" : "#91401d",
        hawaii ? "#8c4524" : dark,
      );
      if (pepper) {
        for (let j = 0; j < 7; j++)
          sliver(192 + j * 40, 149 + 119 * r(), j * 0.71, 0.83, "#639732");
        sliver(256, 214, -0.5, 0.74, tomato);
        sliver(414, 258, -0.2, 0.77, tomato);
      } else if (!hawaii)
        scatter(320, 191, 137, 72, 63, (x, y) => mark(x, y, 4, cream, 2));
      if (!hawaii) scallions(319, 181, 148, 67, 22);
      hot(202, 98);
    }
    function layers() {
      const loaf = is("loafpan"),
        beef = is("brisket"),
        steak = is("steak"),
        taco = is("taco");
      if (loaf || steak) board();
      else if (taco) skillet("#a33323", "#bf4c21");
      else plate(beef ? sage : "#992f23", 1);
      if (steak || loaf || beef) {
        push(308, 211, 1, -0.15);
        for (let i = 0; i < 6; i++) {
          push(-82 + i * 35, -35 + i * 20, 1, 0.36);
          if (loaf) {
            textured(
              [
                [-118, -52],
                [-65, -96],
                [90, -103],
                [131, -59],
                [129, 29],
                [67, 79],
                [-96, 87],
                [-117, 38],
              ],
              "#8a3620",
              dark,
            );
            textured(
              [
                [-105, -48],
                [-85, -71],
                [47, -73],
                [83, -56],
                [88, 61],
                [-78, 73],
                [-102, 55],
              ],
              "#c47543",
              choc,
              ink,
              3.3,
            );
            freckle(-8, 0, 88, 63, 64, brown);
            textured(
              [
                [-117, -51],
                [-76, -102],
                [89, -106],
                [108, -74],
                [79, -49],
                [59, -67],
                [8, -52],
                [-21, -27],
                [-50, -64],
              ],
              "#bf3020",
              brick,
              ink,
              3.18,
            );
            curve(
              [
                [-83, -78],
                [-49, -91],
                [-6, -81],
                [27, -89],
                [77, -84],
              ],
              "#ffa26d",
              4.7,
            );
          } else {
            push(0, 0, steak ? 0.9 : 1, 0, steak ? 0.83 : 1.17);
            textured(
              [
                [-119, -27],
                [-55, -50],
                [67, -44],
                [126, -21],
                [119, 22],
                [50, 44],
                [-59, 44],
                [-122, 26],
              ],
              beef ? "#bc5d50" : "#a9573d",
              dark,
            );
            textured(
              [
                [-115, -18],
                [-50, -38],
                [104, -22],
                [120, 2],
                [59, 29],
                [7, 19],
                [-87, 28],
              ],
              beef ? "#eb9982" : "#d57b56",
              beef ? "#9f4333" : "#983a21",
              brown,
              2.5,
              0.9,
              0.85,
              4.44,
            );
            curve(
              [
                [-116, -19],
                [-77, -30],
                [-36, -29],
                [14, -38],
                [75, -32],
                [112, -18],
              ],
              beef ? "#ffd6ac" : "#47251c",
              7.51,
            );
            freckle(0, 0, 101, 18, 29, brown);
            end();
          }
          end();
        }
        end();
        if (steak) {
          for (let [x, y] of [
            [399, 140],
            [433, 185],
            [483, 154],
            [196, 265],
            [157, 302],
            [223, 300],
          ])
            cap(x, y, r() * 2 - 1, 1.16);
          sprig(344, 219, 0.48, 0.92);
        }
        if (beef) {
          for (let [x, y] of [
            [178, 242],
            [446, 231],
            [156, 283],
            [202, 287],
            [387, 203],
          ]) {
            tidbit(x, y, 53, 42, r(), oat, rye);
            tile(x + 21, y + 8, 23, 13, orange, toast, -0.76, 2.74);
          }
        }
        if (loaf) rays(486, 105, 29, -0.5, brick);
        else hot(170, 98);
        return;
      }
      push(
        taco ? 286 : 322,
        taco ? 210 : 225,
        taco ? 0.91 : 1.05,
        taco ? -0.097 : 0.039,
      );
      const block = (x, dy, j) => {
        push(x, dy);
        const edge = [
          [-161, -50],
          [-155, -68],
          [57, -66],
          [68, -54],
          [75, 16],
          [68, 52],
          [41, 54],
          [-151, 54],
          [-161, 43],
        ];
        shape(
          [
            [-161, 5],
            [62, 12],
            [152, -32],
            [152, -10],
            [63, 50],
            [-161, 41],
          ],
          "#853014",
          dark,
          3.6,
          1,
          false,
        );
        shape(
          [
            [67, 13],
            [153, -36],
            [154, 4],
            [67, 55],
          ],
          "#971f0e",
          dark,
          3,
          1,
          false,
        );
        push(0, 42, 1, 0, 0.21);
        shape(edge, "#bc4720", dark, 2, 1, false);
        end();
        scatter(-50, 35, 113, 13, 46, (x, y, i) => {
          if (taco && i % 5 === 0) {
            oval(x, y, 8, 5, dark, ink, 2, r());
            return;
          }
          let f = taco
            ? [tomato, "#ffc935", choc, red, dark]
            : [choc, cream, brick, red];
          tidbit(
            x,
            y,
            12 + r() * 5,
            12,
            r() - 0.7,
            f[i % f.length],
            brown,
            brown,
          );
        });
        for (let m = 0; m < 20; m++) {
          let x = 79 + 62 * r(),
            y = 40 - (x - 65) * 0.58 - r() * 23;
          mark(x, y, 5, m % 3 ? dark : oat, r() * 4 + 3);
        }
        const rim = (u, v, len, w, a) => {
          const path = [];
          every(20, (i) =>
            path.push([u + (len * i) / 19, v + i * a + sin(i * 2.7 + j) * 3.8]),
          );
          curve(path, dark, w + 4);
          curve(path, taco ? honey : oat, w);
          curve(
            path.map(([x, y]) => [x, y - 3.7]),
            cream,
            3.6,
          );
        };
        rim(-161, 18, 224, 12, 0);
        rim(63, 19, 89, 11, -2.72);
        if (j === 0) {
          rim(-161, 52, 224, 10, 0.03);
          rim(63, 52, 90, 9, -2.64);
        }
        end();
      };
      const layers = taco ? 3 : 4;
      for (let i = 0; i < layers; i++) block((r() - 0.5) * 4, 53 - i * 42, i);
      push(0, 74 - (layers - 1) * 42);
      const top = shape(
        [
          [-158, -4],
          [-83, -99],
          [148, -97],
          [151, -57],
          [72, -4],
          [61, -2],
        ],
        taco ? "#f0a51c" : "#ffda77",
        brown,
        4.1,
        0.89,
        false,
      );
      push();
      clip(top);
      stripes(top, orange, 0.74, -0.64, 5, 3.2);
      every(91, (i) => {
        let x = r() * 311 - 160,
          y = r() * 98 - 97;
        if (i % 4 === 0)
          oval(
            x,
            y,
            19,
            11,
            taco ? tomato : "#f58b28",
            brick,
            2.29,
            r() - 0.61,
          );
        else line(x - 14, y + 4, x + 18, y - 3, cream, 2.5 + r() * 6);
      });
      if (taco) {
        scatter(0, -47, 125, 51, 32, (x, y, i) => {
          if (i % 3) tidbit(x, y, 17, 12, r() * 0.8, tomato, brick);
          else oval(x, y, 12, 7, dark, ink, 2, r());
        });
        scatter(0, -45, 129, 42, 26, (x, y) =>
          tidbit(x, y, 11, 9, r(), "#ffd342", toast),
        );
      } else
        scatter(-10, -48, 144, 47, 56, (x, y, i) => {
          mark(x, y, 2 + r() * 4, i % 2 ? pine : brick, 3);
        });
      end();
      for (let x of taco ? [-121, 0, 33] : [-99, -69, -55, 15]) {
        let h = r() * 47 + 15;
        shape(
          [
            [x - 13, -7],
            [x - 8, 12],
            [x + 3, h],
            [x + 8, 13],
            [x + 19, -9],
          ],
          taco ? "#ffbd33" : "#ffecaa",
          brown,
          2.1,
        );
        line(x - 6, -3, x + 1, h - 7, cream, 4.1);
      }
      end();
      end();
      if (taco) hot(182, 106);
      else rays(142, 108, 34, -2.9, blue);
    }
    function fried() {
      if (is("grits")) {
        shade(317, 401);
        crock(318, 226, 224, 95, 162, "#e5edf2", "#2d758f", 1);
        end();
        tile(317, 227, 204, 78, "#ffdc86", rye, -0.44, 2.7);
        freckle(317, 225, 195, 72, 170, toast);
        ganache(326, 216, 172, 71, "#dc6525");
        for (let [x, y, a] of [
          [206, 181, -0.55],
          [318, 141, 0.45],
          [422, 180, 1.8],
          [269, 224, 2.81],
          [380, 232, 0.42],
        ]) {
          push(x, y, 1, a);
          let pts = [];
          every(24, (i) => {
            let t = 1 + i * 0.204;
            pts.push([41 * cos(t), 39 * sin(t)]);
          });
          curve(pts, dark, 44);
          curve(pts, "#ed6e33", 39);
          curve(pts, "#ffb679", 24);
          every(7, (i) => {
            let t = 1.15 + i * 0.68;
            line(
              22 * cos(t),
              20 * sin(t),
              58 * cos(t + 0.11),
              55 * sin(t + 0.15),
              brick,
              3.7,
            );
          });
          end();
        }
        chips(319, 205, 137, 74, 21, [dark, brick], 16);
        scallions(319, 201, 144, 76, 18);
        hot(184, 102);
        return;
      }
      if (is("fishcake", "crab")) {
        const crab = is("crab");
        plate(crab ? sage : blue, 1);
        if (!crab) {
          lemon(444, 191, 0.56, 0.87);
          sprig(159, 261, -1.04, 1.55);
        }
        const rows = crab
          ? [
              [217, 211],
              [413, 206],
              [320, 269],
            ]
          : [
              [246, 211],
              [363, 263],
            ];
        rows.forEach(([x, y]) => {
          push(x, y, crab ? 0.97 : 1.17, r() * 0.17 - 0.12);
          tile(0, 10, 104, 59, "#8c3917", dark, -0.88, 4);
          tile(0, -9, 105, 61, "#d8852b", brick, -1.07, 4);
          freckle(0, -8, 97, 55, 142, brown);
          chips(
            0,
            -7,
            83,
            46,
            28,
            crab ? [oat, cream, honey] : [rose, honey, "#e99751"],
            11,
          );
          if (crab) {
            const pts = [];
            every(9, (i) =>
              pts.push([i * 17 - 71, (-1) ** i * (i % 3 === 0 ? 29 : 42) - 11]),
            );
            curve(pts, toast, 13);
            curve(pts, "#f9ca49", 9);
          }
          end();
        });
        rays(428, 101, 34, -0.7, brick);
        return;
      }
      if (is("rainbow")) {
        plate(leafGreen, 1);
        every(25, (i) => {
          let a = (T * i) / 25;
          veg(
            316 + 180 * cos(a) + r() * 6,
            243 + 77 * sin(a) + r() * 11,
            i % 4,
          );
        });
        seaSteak(305, 183, 0.22, 0.91);
        seaSteak(309, 239, -0.21, 0.95);
        lemon(450, 153, 0.26, 0.73);
      } else if (is("pineapple")) {
        plate(red, 0);
        seaSteak(313, 211, 0.14, 1.33);
        ganache(318, 168, 132, 42, "#ed9c1c");
        chips(
          325,
          152,
          112,
          45,
          39,
          ["#ffbf27", "#f09a28", red, "#ffe26f"],
          25,
        );
        sprig(289, 109, -0.52, 1.18);
      } else {
        const rock = is("rockfish");
        if (rock) plate(blue, 1);
        else skillet("#293047", "#a6773a");
        seaSteak(rock ? 311 : 290, 221, -0.17, 1.18);
        lemon(rock ? 363 : 278, 166, 0.09, 0.93);
        if (rock) {
          lemon(248, 186, -0.21, 0.85);
          for (let i = -4; i <= 4; i++)
            bayLeaf(314 + i * 16, 202 - i * 7, i % 2 ? -0.88 : 0.14, 0.61);
        }
      }
      if (is("pineapple")) rays(486, 116, 28, -0.51, red);
      else hot(180, 98);
    }
    function feast() {
      if (is("wrap")) {
        plate(sage, 1);
        for (let [x, y, a, s] of [
          [219, 188, -0.18, 0.95],
          [402, 205, 0.24, 0.88],
          [303, 274, 0.18, 1.02],
        ]) {
          push(x, y, s, a);
          textured(
            [
              [-118, 8],
              [-127, -55],
              [-109, -63],
              [-124, -87],
              [-76, -111],
              [-53, -102],
              [-18, -128],
              [14, -99],
              [45, -104],
              [63, -83],
              [104, -90],
              [92, -67],
              [119, -41],
              [101, 27],
              [18, 46],
            ],
            "#a2cb44",
            pine,
          );
          for (let i = -3; i <= 3; i++)
            curve(
              [
                [9, 30],
                [i * 22, -34],
                [i * 32, -91 + abs(i) * 10],
              ],
              "#e2f4a5",
              4.62,
            );
          ganache(0, -24, 94, 46, toast);
          chips(0, -26, 95, 48, 52, ["#d79649", oat, choc, orange], 19);
          scallions(-3, -41, 79, 33, 12);
          textured(
            [
              [-122, -7],
              [-84, -26],
              [-52, -9],
              [-12, -21],
              [13, -9],
              [56, -24],
              [91, -1],
              [108, -11],
              [92, 18],
              [24, 52],
              [-45, 49],
              [-95, 27],
            ],
            "#cae965",
            "#55893b",
          );
          for (let i = -3; i <= 3; i++)
            curve(
              [
                [4, 44],
                [i * 14, 22],
                [i * 30, -8],
              ],
              "#619833",
              2.77,
            );
          end();
        }
        rays(512, 136, 33, -0.1, pine);
        return;
      }
      if (is("joe")) {
        plate(red, 1);
        tile(322, 279, 165, 60, "#c16b25", brown);
        tile(322, 249, 176, 54, "#f7bc6a", toast);
        ganache(319, 216, 173, 71, "#72331c");
        chips(
          322,
          224,
          169,
          61,
          129,
          [choc, "#a0471a", "#8c471c", "#bd6723"],
          26,
        );
        chips(230, 284, 67, 24, 19, [choc, toast], 22);
        push(317, 165, 1, -0.11);
        textured(
          [
            [-167, 11],
            [-135, -57],
            [-74, -92],
            [20, -102],
            [110, -81],
            [166, -28],
            [175, 16],
            [126, 48],
            [39, 58],
            [-78, 53],
            [-156, 37],
          ],
          "#db882f",
          "#8f4313",
          ink,
          4.45,
          -0.78,
          0.69,
          5.42,
        );
        ganache(-21, -34, 114, 46, "#f5af42", rye);
        curve(
          [
            [-150, 23],
            [-89, 41],
            [23, 45],
            [97, 37],
            [159, 16],
          ],
          "#ffdd8e",
          12.4,
          2.2,
        );
        curve(
          [
            [-106, -34],
            [-82, -56],
            [-36, -70],
          ],
          cream,
          6.6,
        );
        end();
        rays(503, 111, 38, -0.56, brick);
        return;
      }
      if (is("maki")) {
        board();
        function roll(x, y, a, s) {
          push(x, y, s, a);
          textured(
            [
              [-61, -19],
              [-54, 41],
              [1, 54],
              [57, 37],
              [60, -28],
            ],
            "#1c4439",
            ink,
            ink,
            4.3,
            -1.3,
            0.84,
            4.2,
          );
          oval(0, -21, 61, 43, ink, ink, 4.33);
          rice(0, -23, 53, 36);
          tidbit(-12, -26, 31, 23, -0.19, "#ef8351", brick);
          tidbit(10, -18, 25, 23, 0.2, "#9bbf54", pine);
          tidbit(12, -30, 19, 14, -0.41, "#ffce44", toast);
          arcBand(0, -12, 56, 45, 0.31, 2.71, sage, 2.21);
          end();
        }
        for (let [x, y, a] of [
          [198, 190, -0.18],
          [323, 170, 0.01],
          [445, 151, 0.11],
          [237, 280, 0.12],
          [366, 263, -0.08],
          [490, 238, 0.14],
        ])
          roll(x, y, a, 0.94);
        for (let j = 0; j < 2; j++) {
          let y = 371 + j * 18;
          const pts = [
            [209, y],
            [563, y - 36],
            [567, y - 24],
            [207, y + 5],
          ];
          shape(pts, brick, ink, 2.41, 1.1, false);
          line(211, y, 496, y - 25, rye, 2.62);
        }
        rays(133, 99, 31, -2.3, pine);
        return;
      }
      if (is("peppers")) {
        plate(blue, 1);
        function pepper(x, y, s, f, sh) {
          push(x, y, s);
          textured(
            [
              [-89, -43],
              [-74, -81],
              [-11, -95],
              [72, -84],
              [90, -31],
              [68, 74],
              [19, 85],
              [-21, 83],
              [-68, 78],
            ],
            f,
            sh,
            ink,
            4.7,
            -1.29,
            0.83,
          );
          for (let j of [-39, 30])
            curve(
              [
                [j, -49],
                [j + 8, 22],
                [j + 4, 72],
              ],
              sh,
              7.41,
            );
          curve(
            [
              [-67, -28],
              [-62, 9],
              [-56, 23],
            ],
            "#ffd697",
            6.71,
          );
          curve(
            [
              [-19, -13],
              [-16, 24],
              [-15, 44],
            ],
            "#ffd697",
            4.7,
          );
          tile(0, -66, 85, 46, f, sh);
          ganache(0, -69, 72, 39, brick);
          chips(0, -71, 71, 41, 42, [choc, cream, tomato, skin], 15);
          scatter(0, -82, 55, 27, 24, (x, y, i) =>
            line(x, y, x + 18, y - 9, i % 5 ? "#fff3aa" : pine, 5.13),
          );
          end();
        }
        pepper(216, 214, 0.94, kelp, pine);
        pepper(419, 219, 0.95, gold, brick);
        pepper(319, 269, 1.01, tomato, "#a12114");
        hot(218, 96);
        return;
      }
      if (is("kebab")) {
        plate("#166571", 1);
        for (let j = 0; j < 4; j++) {
          push(265 + j * 20, 177 + j * 41, 0.87, -0.03 - j * 0.074);
          line(-206, 0, 235, 0, ink, 15);
          line(-209, 0, 233, 0, honey, 9);
          oval(-212, 0, 19, 11, null, dark, 5.4);
          line(162, -3, 236, -3, cream, 3.2);
          for (let h = -2; h <= 2; h++) {
            push(h * 66, 0, 0.87 + r() * 0.13, r() - 0.46);
            tidbit(0, 0, 63, 65, 0, h === 0 ? "#ed9c43" : "#e48f41", choc, ink);
            for (let i = -1; i <= 1; i++)
              curve(
                [
                  [i * 15 + 11, -21],
                  [i * 15 - 2, 1],
                  [i * 15 - 9, 22],
                ],
                "#56251a",
                6.1,
              );
            freckle(0, 0, 26, 25, 15, dark);
            end();
          }
          end();
        }
        push(459, 264, 0.45);
        crock(0, 0, 182, 81, 132, cream, blue, 0);
        tile(0, 0, 158, 69, pale, skin);
        arcBand(17, 5, 75, 32, 0.3, 5.4, "#b89052", 5);
        freckle(0, 0, 119, 56, 23, pine);
        end();
        end();
        rays(134, 96, 31, -2.3, red);
        return;
      }
      if (is("chop")) {
        skillet("#37394b", "#b86723");
        thigh(222, 186, 0.24, 1.05);
        thigh(367, 249, -0.16, 1.19);
        for (let [x, y, a] of [
          [160, 228, 0.47],
          [368, 142, -0.23],
          [276, 250, -0.52],
          [397, 186, -0.19],
          [221, 291, 0.35],
        ]) {
          sliver(x, y, a, 0.85, "#f9ca5e");
          push(x, y, 0.85, a);
          curve(
            [
              [-76, 1],
              [-46, 32],
              [14, 35],
              [61, 16],
            ],
            "#9f2415",
            7,
          );
          end();
        }
        for (let j = 0; j < 5; j++)
          bayLeaf(297 + j * 14, 175 - j * 6, j % 2 ? 0.24 : -1, 0.5);
        hot(197, 98);
        return;
      }
      if (is("piepan")) {
        skillet("#29343b", "#ba6a22");
        tile(285, 220, 193, 108, "#eca346", "#bc4b1d", -0.83, 3.5);
        every(32, (i) => {
          let a = (i * T) / 32;
          tidbit(
            285 + 176 * cos(a),
            223 + 94 * sin(a),
            34,
            17,
            a + 1.41,
            oat,
            toast,
          );
        });
        tile(285, 204, 161, 88, "#f5b644", toast, -0.88, 3.3);
        freckle(285, 201, 136, 70, 93, toast);
        for (let j = 0; j < 5; j++) {
          push(285, 205, 1, 0, 0.63);
          push(0, 0, 1, (T * j) / 5);
          textured(
            [
              [17, 1],
              [40, -8],
              [96, 2],
              [53, 9],
            ],
            dark,
            brick,
            ink,
            3.1,
          );
          line(36, -9, 79, -8, cream, 4);
          end();
          end();
        }
        for (let i = -3; i < 4; i++)
          bayLeaf(248 + i * 14, 247 - i * 7, i % 2 ? -0.97 : 0.04, 0.53);
        hot(193, 102);
        return;
      }
      if (is("mamita")) {
        plate("#137377", 1);
        rice(216, 214, 97, 87, "#e8bd73");
        scatter(192, 275, 67, 38, 34, (x, y) =>
          bulb(x, y, 0.29, "#c15a41", "#682624"),
        );
        thigh(412, 213, 0.22, 0.96);
        thigh(348, 267, -0.02, 0.94);
        every(12, () => {
          push(279 + r() * 176, 163 + r() * 59, 0.73, r() - 0.66);
          curve(
            [
              [-46, 5],
              [4, 10],
              [58, -9],
            ],
            "#20542c",
            15,
          );
          curve(
            [
              [-46, 3],
              [4, 8],
              [58, -11],
            ],
            "#78a535",
            7,
          );
          end();
        });
        hot(248, 97);
        return;
      }
      if (is("baked", "swiss")) {
        const baked = is("baked");
        if (baked) skillet("#9c3224", "#f9d89c");
        else plate(blue, 1);
        for (let [x, y, a] of baked
          ? [
              [208, 195, -0.22],
              [364, 210, 0.53],
              [249, 273, 0.32],
            ]
          : [
              [241, 203, -0.19],
              [374, 257, 0.29],
            ]) {
          push(x, y, baked ? 0.79 : 1.1, a);
          thigh(0, 0, 0.01, 1.05);
          ganache(-4, -26, 108, 49, baked ? "#efbf71" : oat, rye);
          if (baked) {
            freckle(-5, -30, 84, 36, 96, brick);
            scatter(-8, -32, 61, 22, 30, (x, y) =>
              mark(x, y, 2 + r() * 4, brick, 2.7),
            );
            curve(
              [
                [-78, -48],
                [-56, -58],
                [-33, -56],
              ],
              cream,
              5.11,
            );
          } else chips(-6, -36, 91, 41, 31, [toast, "#f5b354", rye], 26);
          end();
        }
        hot(196, 114);
        return;
      }
      throw Error("Missing pan art for " + k);
    }
    if (is("gravy", "swedish", "sweetball", "lowcarb")) balls();
    else if (
      is("stroganoff", "aglio", "shells", "marsala", "chickspag", "carbonara")
    )
      pasta();
    else if (is("kalbi", "country", "rack", "island")) ribs();
    else if (
      is("carnitas", "pulled", "mississippi", "kalua", "peppersteak", "bulgogi")
    )
      shredded();
    else if (is("taco", "lasagna", "loafpan", "brisket", "steak")) layers();
    else if (
      is(
        "rainbow",
        "salmon",
        "pineapple",
        "rockfish",
        "fishcake",
        "crab",
        "grits",
      )
    )
      fried();
    else feast();
  }

  function drawOven(spec) {
    const k = spec.tone,
      dark = "#442325",
      coffee = "#723720",
      chocolate = "#5b2b22",
      crust = "#af5928",
      custard = "#ffda83",
      whipped = "#fff9e7",
      jam = "#ac2235",
      ruby = "#e9423c",
      pine = "#ffbc22",
      mint = "#9adbb0",
      ice = "#e3eee8";
    const pick = (arr) => arr[floor(r() * arr.length)],
      jitter = (n) => (r() - 0.5) * n;
    const accent = pick([blue, red, sage, "#2e656c", "#aa4342"]);
    const plate = (y = 282, w = 242, h = 102, color = accent) => {
      shade(320, y + h * 1.29, w - 39, 13);
      dish(320, y, w, h, color, floor(r() * 2));
    };
    const crumbs = () => {
      bits(447, 370, 8, 67, 733);
      bits(186, 354, 5, 51, 806);
    };
    function scatter(w, h, n, fn, off = 0) {
      for (let i = 0; i < n; i++) {
        const d = sqrt((i + r()) / n),
          a = i * 2.39996 + off + jitter(0.36);
        fn(w * d * cos(a), h * d * sin(a), i);
      }
    }
    function powder(w, h, n = 90, f = whipped) {
      scatter(
        w,
        h,
        n,
        (x, y) => mark(x, y, 0.8 + r() * 2.6, f, 0.8 + r() * 1.85),
        r() * T,
      );
    }
    function trace(p, col, width = 3.4) {
      curve(p, ink, width + 2, 0.81);
      curve(p, col, width, 0.89);
    }
    function food(
      points,
      fill,
      shadeColor = coffee,
      weight = 3.8,
      angle = -0.83,
      opacity = 0.46,
    ) {
      return textured(
        points,
        fill,
        shadeColor,
        ink,
        weight,
        angle,
        opacity,
        5.2,
        1.35,
      );
    }
    function wavy(x, y, w, h, fill, shadeColor, rough = 1) {
      const edge = Array.from({ length: 32 }, (_, i) => {
        const a = (i * T) / 32;
        return [
          x + (w + jitter(6) * rough) * cos(a),
          y + (h + jitter(5) * rough) * sin(a),
        ];
      });
      return food(edge, fill, shadeColor, 4.1, -0.82, 0.38);
    }
    function berry(x, y, rad = 12, color = jam) {
      oval(x, y, rad, rad * 0.87, color, ink, 2.6, 0.16);
      arcBand(x, y, rad * 0.79, rad * 0.64, 0.24, 2.34, dark, 2.6);
      mark(x - rad * 0.22, y - rad * 0.36, rad * 0.26, whipped, rad * 0.13);
    }
    function pecan(x, y, s, a) {
      push(x, y, s, a);
      const p = oval(0, 0, 21, 11, "#cc7035", coffee, 3.4);
      hatch(p, coffee, 4, 1.19, 2, 0.7);
      curve(
        [
          [-17, 2],
          [-9, -2],
          [0, 1],
          [9, -2],
          [17, 0],
        ],
        dark,
        3.7,
      );
      curve(
        [
          [-14, -6],
          [-5, -8],
          [8, -6],
        ],
        custard,
        3.3,
      );
      end();
    }
    function creamPeak(x, y, s = 1) {
      push(x, y, s);
      food(
        [
          [-51, 17],
          [-52, 1],
          [-40, -13],
          [-33, -26],
          [-14, -39],
          [1, -63],
          [20, -43],
          [23, -29],
          [40, -18],
          [41, -10],
          [54, 8],
          [43, 21],
          [5, 27],
          [-30, 25],
        ],
        whipped,
        "#c89d68",
        3.2,
        0.85,
        0.3,
      );
      curve(
        [
          [-47, -5],
          [-6, 4],
          [22, -2],
          [32, -16],
        ],
        "#b2764b",
        3.1,
      );
      curve(
        [
          [-28, -26],
          [-5, -21],
          [17, -30],
        ],
        "#b2764b",
        2.4,
      );
      curve(
        [
          [-35, 14],
          [-4, 18],
          [33, 10],
        ],
        "#fbda9f",
        5.3,
      );
      end();
    }
    function mandarin(x, y, s, a, f = "#f48a25") {
      push(x, y, s, a);
      food(
        [
          [-37, -9],
          [-13, -7],
          [35, -13],
          [36, -1],
          [27, 13],
          [13, 21],
          [-9, 21],
          [-26, 14],
        ],
        f,
        "#cc5223",
        2.6,
      );
      curve(
        [
          [-32, -8],
          [-19, 9],
          [0, 16],
          [21, 10],
          [32, -7],
        ],
        "#ffc662",
        4.1,
      );
      for (let j = -2; j <= 2; j++)
        line(j * 9, -4, j * 12, 13 - 1.6 * j * j, "#ffe59c", 2.65);
      end();
    }
    function banana(x, y, s = 1) {
      push(x, y, s, jitter(1));
      oval(0, 4, 22, 16, honey, coffee, 2);
      oval(0, 0, 22, 15, "#ffeba7", coffee, 2.6);
      for (let a = 0; a < T; a += T / 3)
        line(2 * cos(a), 2 * sin(a), 9 * cos(a), 7 * sin(a), toast, 2.8);
      end();
    }
    function strawberry(x, y, s = 1) {
      push(x, y, s, jitter(1.2));
      food(
        [
          [-19, -6],
          [-16, -18],
          [-5, -20],
          [3, -16],
          [13, -18],
          [21, -7],
          [15, 9],
          [1, 25],
          [-13, 11],
        ],
        ruby,
        jam,
        2.7,
      );
      for (let i = 0; i < 10; i++)
        mark(jitter(23), jitter(22), 1.55, custard, 2.6);
      curve(
        [
          [-13, -10],
          [-7, -14],
          [0, -10],
          [6, -12],
        ],
        "#ffb193",
        3.5,
      );
      end();
    }
    function corkscrew(cx, cy, w, h, col, width) {
      const a = Array.from({ length: 88 }, (_, i) => {
        let f = (i + 1) / 95;
        return [cx + f * w * cos(T * f * 3), cy + f * h * sin(T * f * 3)];
      });
      curve(a, col, width, 1.29);
    }
    function biscuit(x, y, s, a, fy) {
      push(x + jitter(8), y, s, a + jitter(0.052), s * fy);
      const star = k === "star",
        rough = k === "pumpkin" ? 2.2 : 0.87;
      const outline = Array.from({ length: star ? 10 : 30 }, (_, i) => {
        const angle = (i * T) / (star ? 10 : 30) - PI / 2;
        let v = star ? (i % 2 ? 65 : 116) : 100 + jitter(8) * rough;
        return [v * cos(angle), v * sin(angle)];
      });
      const drop = k === "thin" ? 14 : 25;
      push(0, drop);
      food(outline, "#c6762c", coffee, 4.6, -0.9, 0.82);
      end();
      const top = food(
        outline,
        {
          oreo: "#fbe4c5",
          orange: "#ffe193",
          lattice: "#c56425",
          pumpkin: "#d8832e",
          chip: "#df9438",
          gem: "#df9948",
        }[k] || "#f9d37e",
        toast,
        4.7,
        -0.57,
        0.46,
      );
      push();
      clip(top);
      arcBand(0, 0, 91, 92, 0.03, 3.05, toast, 5.4, 2.5);
      arcBand(-3, -2, 89, 88, 3.45, 5.43, "#fff1b6", 5.4, 2.7);
      powder(93, 96, 108, toast);
      powder(90, 90, 86);
      if (k === "lattice") {
        push(0, 0, 1, -0.54);
        for (let rep = 0; rep < 2; rep++) {
          for (let i = -2; i <= 2; i++) {
            const X = i * 45;
            line(X, -111, X, 111, brown, 26);
            line(X, -111, X, 111, custard, 20);
            line(X + 5, -111, X + 5, 111, honey, 6);
          }
          c.rotate(PI / 2);
        }
        for (let i = -2; i <= 2; i++)
          for (let j = -2; j <= 2; j++)
            if ((i + j) % 2) {
              const X = i * 45,
                Y = j * 45;
              line(X - 11, Y - 12, X - 11, Y + 12, brown, 3);
              line(X + 11, Y - 12, X + 11, Y + 12, brown, 3);
              line(X, Y - 12, X, Y + 12, custard, 18);
            }
        powder(105, 105, 90, coffee);
        end();
      } else if (k === "orange") {
        wavy(-1, -1, 89, 85, "#fff3c3", "#ed9d4d", 1.8);
        scatter(78, 76, 30, (u, v) =>
          line(u, v, u + jitter(16), v - r() * 10, "#e57a23", 3.6),
        );
        arcBand(0, 0, 76, 72, 3.32, 5.48, whipped, 6.4);
      } else if (["chip", "oreo", "gem", "pumpkin"].includes(k)) {
        if (k === "pumpkin")
          scatter(95, 93, 58, (u, v) =>
            oval(u, v, 8, 4, oat, brown, 1.5, r() * PI),
          );
        scatter(
          83,
          87,
          k === "pumpkin" ? 22 : 14,
          (u, v, i) => {
            if (k === "oreo") {
              push(u, v, 0.56 + r() * 0.72, r() * PI);
              tidbit(0, 0, 27, 21, 0, "#412d29", ink, ink);
              if (i % 2) line(-9, 5, 10, 6, whipped, 3.8);
              end();
            } else if (k === "gem") {
              const palette = [
                "#317eb1",
                "#308751",
                "#c03639",
                "#f9c414",
                "#d65720",
                "#7f3b78",
              ];
              berry(u, v, 11 + r() * 3, palette[i % palette.length]);
            } else if (i % 4 === 1) pecan(u, v, 0.65, r() * PI);
            else {
              const f = k === "pumpkin" && i % 3 === 1 ? jam : dark;
              push(u, v, 0.6 + r() * 0.6, r() * PI);
              food(
                [
                  [-12, 4],
                  [-6, -7],
                  [4, -15],
                  [12, 0],
                  [10, 10],
                  [-4, 12],
                ],
                f,
                ink,
                2.6,
              );
              line(-6, -2, -5, 5, "#b97953", 3.4);
              end();
            }
          },
          r() * T,
        );
      } else powder(94, 95, 118);
      end();
      pencil(top, ink, 4.3, 1.05);
      end();
    }
    function gingham(color) {
      shade(320, 382, 189, 11);
      push(324, 267, 1, -0.069);
      const cloth = shape(
        [
          [-242, -88],
          [73, -127],
          [216, -114],
          [246, 31],
          [232, 125],
          [110, 126],
          [-136, 117],
          [-253, 95],
        ],
        pale,
        ink,
        4.11,
      );
      push();
      clip(cloth);
      for (let j = -9; j <= 9; j++) {
        line(j * 33, -179, j * 33 + 48, 177, color, 4.22);
        line(j * 33 + 8, -179, j * 33 + 56, 177, color, 1.52);
        line(-285, j * 27 + 21, 277, j * 27 - 19, color, 5.17);
      }
      hatch(
        [
          [-210, -82],
          [169, -65],
          [209, 36],
          [61, 104],
          [-167, 83],
        ],
        lead,
        4.93,
        -0.66,
        2.9,
        0.54,
      );
      end();
      pencil(cloth, ink, 3.96, 0.91);
      end();
    }
    function coolingRack() {
      shade(313, 383, 209, 12);
      push(315, 257, 1, -0.068);
      const frame = shape(
        [
          [-241, -118],
          [217, -125],
          [253, 115],
          [-208, 122],
        ],
        "#3334361b",
        lead,
        6.3,
        1.03,
        false,
      );
      for (let i = 0; i < 22; i++)
        line(
          -233 + i * 21.2,
          -119 - i * 0.28,
          -202 + i * 21.2,
          121 - i * 0.25,
          lead,
          2.48,
        );
      for (let i = 0; i < 7; i++)
        line(
          -237 + i * 4.7,
          -106 + i * 36,
          219 + i * 5,
          -113 + i * 36,
          lead,
          2.45,
        );
      pencil(frame, "#af9682", 2.8);
      end();
    }
    function cookies() {
      if (k === "thin" || k === "star") coolingRack();
      else if (k === "gem" || k === "orange")
        gingham(k === "gem" ? blue : "#c87632");
      else plate(285, 245, 106);
      if (k === "thin") {
        for (let i = 0; i < 3; i++)
          biscuit(179 + i * 127, 184, 0.95, -0.21, 0.8);
        for (let i = 0; i < 3; i++)
          biscuit(197 + i * 128, 295, 0.95, -0.19, 0.79);
      } else if (k === "sugar") {
        const n = 6,
          g = 30;
        for (let i = 0; i < n; i++)
          biscuit(265 + jitter(15), 291 - i * g, 1.1, jitter(0.06), 0.5);
        biscuit(408, 267, 1.12, -0.32, 0.89);
      } else if (k === "chip" || k === "pumpkin") {
        for (let i = 0; i < 3; i++)
          biscuit(370 + i * 6, 245 - i * 46, 1.35, 0.04, 0.56);
        biscuit(227, 247, 1.29, -0.35, 0.86);
      } else if (k === "orange") {
        biscuit(210, 221, 1.19, 0.06, 0.81);
        biscuit(341, 149, 1.13, 0.17, 0.72);
        biscuit(431, 245, 1.18, -0.19, 0.85);
        biscuit(274, 287, 1.12, 0.09, 0.74);
      } else if (k === "star") {
        biscuit(226, 196, 1.04, -0.18, 0.82);
        biscuit(401, 167, 1.14, 0.39, 0.77);
        biscuit(320, 286, 1.27, -0.22, 0.74);
      } else {
        biscuit(279, 158, 1.09, 0.07, 0.69);
        biscuit(420, 213, 1.12, 0.3, 0.77);
        biscuit(214, 253, 1.13, -0.24, 0.77);
        biscuit(345, 311, 1, 0.11, 0.62);
      }
      if (k === "lattice") {
        creamPeak(205, 263, 0.97);
        creamPeak(420, 222, 0.85);
      }
      crumbs();
    }
    const fills = {
      pecan: [custard],
      buckle: [honey, "#ffe3a1", "#d58633"],
      fudge: [chocolate, "#6d3329", dark],
      german: [dark, "#ae5725", "#d9813e"],
      hermit: ["#934423", "#803521"],
      poppy: ["#be7428", custard, custard, "#ffdf8b"],
      scotch: ["#cd8336", "#edac47", "#f0ab48", chocolate],
      seven: ["#c77c3c", "#ffe3ac", chocolate, honey, custard],
      pretzel: ["#b77133", whipped, whipped, "#cd263d", ruby],
      texas: ["#72351f", "#713422", chocolate],
      pear: ["#85ad44", "#80b642", "#daeeb3", "#e4f2c7"],
      rainbow: [
        "#cf2a39",
        whipped,
        "#e67e27",
        whipped,
        "#ffcf19",
        whipped,
        "#49b05c",
      ],
      oatbars: ["#cd7929", "#e79c45"],
      cassava: ["#b26a28", "#ffe699", "#ffe996", "#ffcd45"],
      mint: [dark, "#562724", mint, mint, chocolate],
      mochi: ["#c9782d", "#ffe7a8", "#ffe7a8", "#dc9134"],
      swede: ["#c17328", "#e2973e", "#e59b3f", whipped],
    };
    function portion(x, y, z, angle, w, d, h, a = 0.28) {
      push(x, y, z, angle);
      const layers = fills[k],
        height = h / layers.length,
        ln = layers.length;
      const lb = [-w, -d * a],
        lt = [-w + d * 0.61, -d],
        rt = [w, -d * 0.48],
        rb = [w - d * 0.61, d * 0.59];
      const jelly = k === "rainbow" || k === "pear",
        coarse = [
          "oatbars",
          "hermit",
          "seven",
          "buckle",
          "fudge",
          "scotch",
          "german",
        ].includes(k);
      function uneven(vertices) {
        const pts = [];
        for (let i = 1; i < vertices.length; i++) {
          const [x, y] = vertices[i - 1],
            [u, v] = vertices[i];
          const count = Math.ceil(hypot(x - u, y - v) / 15);
          for (let j = 0; j < count; j++)
            pts.push([
              mix(x, u, j / count) + jitter(4),
              mix(y, v, j / count) + jitter(7),
            ]);
        }
        return pts.concat([vertices.at(-1)]);
      }
      const front = coarse ? uneven([lb, rb, rt]) : [lb, rb, rt],
        right = [rb, rt];
      const move = (p, y) => p.map(([x, v]) => [x, v + y]);
      function face(p, y, dy, f, g, alpha) {
        const pts = move(p, y).concat(move(p, y + dy).reverse());
        const sh = shape(pts, f, null, 0, 0.86, false);
        hatch(
          sh,
          g,
          jelly ? 7.5 : 4.9,
          1.04,
          2.1,
          jelly ? alpha * 0.49 : alpha,
        );
        return sh;
      }
      const left = [lb, rb];
      for (let i = 0; i < ln; i++) {
        let j = (ln - i - 1) * height;
        face(front, j, height, layers[i], brown, 0.28);
        face(right, j, height, layers[i], dark, 0.56);
        if (i === 0 || layers[i - 1] !== layers[i])
          pencil(move(front, j + height), i ? coffee : ink, i ? 2 : 4);
        if (jelly && i % 2 === 0) {
          for (let n = 0; n < 3; n++) {
            const f = 0.18 + n * 0.025;
            const px = mix(lb[0], rb[0], f),
              py = mix(lb[1], rb[1], f) + j;
            line(px, py + 1, px - 4, py + height - 2, cream, n ? 1.87 : 4.71);
          }
        }
        if (["rainbow", "pear", "mint", "pretzel"].includes(k)) {
          pencil(move(left, j + 4), whipped, 2.1, 1.16);
          line(
            rb[0] + 7,
            rb[1] + j + 2,
            rb[0] + 7,
            rb[1] + j + height - 2,
            whipped,
            3.4,
          );
        }
      }
      const shell = [lb, lt, rt, ...move([rt, rb, lb], h), lb];
      pencil(shell, ink, 4, 0.98);
      line(rb[0], rb[1], rb[0], rb[1] + h, ink, 3.36);
      push();
      const edge = move(left, 0).concat(move(left, h).reverse());
      clip(edge);
      for (let i = 0; i < (h * w) / 140; i++) {
        let u = jitter(2 * w),
          v = jitter(h + d) + h * 0.51;
        if (/rainbow|pretzel|mint|pear/.test(k)) {
          if (k === "pear" && v > h * 0.45 && i % 6 === 0)
            tidbit(u, v, 21, 12, jitter(0.6), "#eaf280", "#81934b");
          continue;
        }
        if (k === "poppy") mark(u, v, 1 + r() * 1.62, night, 1 + r() * 1.74);
        else if (k === "buckle" && i % 8 === 0)
          berry(u, v, 10 + r() * 5, "#41497a");
        else if ((k === "oatbars" || k === "scotch") && v > h * 0.32)
          oval(u, v, 5.5, 2.95, custard, brown, 1.6, jitter(1.25));
        else if (k === "hermit" || k === "oatbars")
          mark(u, v, 1 + r() * 3, dark, 3.4);
        else
          mark(u, v, 1 + r() * 2.45, i % 2 === 0 ? brown : oat, 1 + r() * 1.5);
      }
      end();
      if (k === "pretzel") {
        for (let j = 0; j < 15; j++) {
          const f = (j + 0.5) / 15;
          oval(
            mix(lb[0], rb[0], f),
            mix(lb[1], rb[1], f) + h - height * 0.5,
            8,
            5,
            oat,
            brown,
            2.16,
            jitter(0.48),
          );
        }
      }
      const contour = coarse
        ? uneven([lb, lt, rt]).concat(front.slice().reverse())
        : [lb, lt, rt, rb];
      const top = shape(contour, layers.at(-1), ink, 4, 0.94, false);
      hatch(top, coffee, jelly ? 7.55 : 4.72, -0.62, 2, jelly ? 0.16 : 0.4);
      if (["texas", "fudge", "scotch", "mint", "pretzel"].includes(k)) {
        pencil([lb, rb, rt], k === "pretzel" ? "#ffafb2" : "#aa5d40", 3.9);
        const wisp = (u, v, g, f) =>
          curve(
            [
              [u, v],
              [u + g * 0.16, v + 4],
              [u + g * 0.67, v + 1],
              [u + g, v + g * 0.15],
            ],
            f,
            3.6,
            1.86,
          );
        for (let i = 0; i < 4; i++)
          wisp(
            -w * 0.58 + jitter(w * 0.54),
            d * (-0.67 + 0.21 * i),
            w * (0.73 + r() * 0.37),
            k === "pretzel" ? "#ffb1a7" : "#b47155",
          );
        if (k === "texas") {
          for (let i = 0; i < 4; i++)
            curve(
              [
                [-w * 0.66, -d * 0.62 + i * d * 0.22],
                [-w * 0.31, -d * 0.63 + i * d * 0.22],
                [w * 0.15, -d * 0.55 + i * d * 0.22],
                [w * 0.49, -d * 0.44 + i * d * 0.22],
              ],
              dark,
              5,
            );
        }
      }
      push();
      clip(top);
      if (k === "poppy") {
        scatter(w, d, 240, (u, v) => mark(u, v, 1.6, night, 2));
      } else if (k === "hermit" || k === "oatbars" || k === "scotch") {
        scatter(w, d, 110, (u, v, i) => {
          if (i % 5 === 2 && k !== "scotch")
            oval(u, v, 7, 5, dark, ink, 1.92, r() * PI);
          else
            oval(
              u,
              v,
              6,
              3,
              k === "hermit" ? honey : custard,
              brown,
              1.2,
              r() * PI,
            );
        });
      } else if (k === "cassava" || k === "mochi") {
        scatter(w, d, 54, (u, v, i) => {
          if (i % 4 === 0) {
            let bubble = oval(
              u,
              v,
              6 + r() * 14,
              4 + r() * 5,
              "#bb572d",
              toast,
              2,
              jitter(0.5),
              2.1,
            );
            stripes(bubble, coffee, 0.76);
          } else
            line(
              u,
              v,
              u + 1 + r() * 13,
              v + jitter(13),
              k === "cassava" ? "#f5b639" : whipped,
              3,
            );
        });
      } else if (k === "swede") {
        for (let i = -4; i <= 3; i++)
          arcBand(
            w * i * 0.25,
            0,
            42,
            d * 0.92,
            PI * 0.6,
            PI * 1.33,
            "#d9aa75",
            3.9,
          );
      } else if (k === "rainbow" || k === "pear") {
        for (let i = 0; i < 3; i++)
          line(
            -w * 0.69 + i * 10,
            -d * 0.11,
            -w * 0.35 + i * 10,
            -d * 0.79,
            "#f6ffb8",
            i === 0 ? 6 : 2,
          );
        pencil([lb, rb, rt], whipped, 5);
      } else if (k === "pecan") {
        powder(w, d, 80);
        scatter(w, d, 40, (u, v) =>
          tidbit(u, v, 10, 9, jitter(3), toast, coffee),
        );
      }
      if (["seven", "german"].includes(k)) {
        powder(w, d, 89);
        scatter(w, d, 125, (u, v, i) =>
          line(
            u,
            v,
            u + jitter(32),
            v + jitter(11),
            i % 2 ? whipped : toast,
            2.2,
          ),
        );
      }
      end();
      if (k === "mochi" || k === "german") {
        scatter(w * 0.71, d * 0.53, 65, (u, v, i) => {
          v += u * 0.14 - d * 0.2;
          curve(
            [
              [u - 4, v],
              [u, v - 3],
              [u + 6, v + 1],
            ],
            i % 4 === 0 ? custard : whipped,
            2.42,
          );
        });
      }
      if (
        [
          "swede",
          "german",
          "buckle",
          "seven",
          "fudge",
          "pretzel",
          "oatbars",
        ].includes(k)
      ) {
        const n = {
          pretzel: 12,
          german: 11,
          swede: 14,
          fudge: 16,
          buckle: 82,
          seven: 48,
          oatbars: 21,
        }[k];
        scatter(
          w * 0.75,
          d * 0.56,
          n,
          (u, v, i) => {
            u -= v * 0.49;
            v += u * 0.13 - d * 0.23;
            if (k === "pretzel") strawberry(u, v, 0.84 + r() * 0.39);
            else if (
              k === "swede" ||
              k === "german" ||
              (k === "oatbars" && i % 3 !== 0)
            )
              pecan(u, v, 0.56 + r() * 0.63, PI * r());
            else if (k === "buckle" && i % 5 === 0) berry(u, v, 11, "#394678");
            else if (k === "buckle")
              tidbit(
                u,
                v,
                11 + r() * 18,
                8 + r() * 7,
                jitter(2),
                pick([custard, oat, honey]),
                toast,
              );
            else if (k === "seven" && i % 3 === 0)
              line(u, v, u + 12, v + 4, whipped, 5);
            else
              tidbit(
                u,
                v,
                9 + r() * 10,
                11,
                jitter(2),
                k === "seven" && i % 2 ? honey : dark,
                brown,
              );
          },
          r() * T,
        );
      }
      if (k === "poppy" || k === "cassava" || k === "swede") {
        pencil([lb, rb], k === "cassava" ? honey : whipped, 7.47, 2.1);
        for (let i = 0; i < 7; i++) {
          const v = r(),
            X = mix(lb[0], rb[0], v),
            Y = mix(lb[1], rb[1], v);
          curve(
            [
              [X - 5, Y - 3],
              [X, Y + 5],
              [X + 2, Y + 6 + r() * 11],
            ],
            k === "cassava" ? honey : whipped,
            5.76,
          );
        }
      }
      end();
    }
    function bars() {
      if (["oatbars", "fudge", "pear"].includes(k))
        gingham(k === "pear" ? sage : accent);
      else if (k === "pecan") coolingRack();
      else plate(292, 246, 95, k === "rainbow" ? blue : accent);
      if (
        ["rainbow", "mint", "mochi", "fudge", "pecan", "scotch"].includes(k)
      ) {
        const H = {
          rainbow: 94,
          mint: 78,
          mochi: 75,
          fudge: 72,
          pecan: 31,
          scotch: 69,
        }[k];
        const layout = {
          rainbow: [
            [270, 128],
            [421, 194],
            [213, 248],
            [366, 269],
          ],
          pecan: [
            [256, 178],
            [414, 196],
            [214, 304],
            [395, 305],
          ],
          mochi: [
            [342, 159],
            [173, 213],
            [442, 217],
            [312, 262],
          ],
          scotch: [
            [256, 265],
            [398, 232],
            [340, 187],
            [296, 131],
          ],
          mint: [
            [318, 276],
            [238, 185],
            [397, 194],
            [324, 129],
          ],
        }[k] || [
          [260, 166],
          [410, 212],
          [217, 256],
          [343, 151],
        ];
        for (let [i, [x, y]] of layout.entries()) {
          portion(x, y, 1, (i % 2 ? -0.19 : 0.018) + jitter(0.17), 96, 67, H);
          if (k === "pecan")
            portion(x - 9, y - H, 0.96, 0.12 + jitter(0.38), 101, 76, H);
        }
      } else if (k === "oatbars" || k === "hermit") {
        for (let i = 0; i < 3; i++)
          portion(
            330 + jitter(37),
            277 - 59 * i,
            1,
            (-1) ** i * 0.21,
            159,
            63,
            52,
          );
      } else if (k === "poppy") {
        portion(269, 154, 1, 0.03, 168, 94, 143);
        for (let i = 0; i < 2; i++) {
          push(320 + i * 78, 256 + 18 * i, 0.88, 0.15);
          food(
            [
              [-105, -43],
              [-56, -86],
              [55, -80],
              [104, -43],
              [111, 62],
              [85, 81],
              [-92, 83],
              [-109, 63],
            ],
            honey,
            brown,
            3.5,
          );
          const cut = food(
            [
              [-94, -35],
              [-68, -69],
              [12, -78],
              [90, -59],
              [102, -21],
              [97, 57],
              [51, 62],
              [-87, 69],
            ],
            "#ffe5a2",
            honey,
            3.5,
          );
          push();
          clip(cut);
          powder(120, 95, 210, dark);
          end();
          curve(
            [
              [-91, -46],
              [-63, -68],
              [-17, -76],
              [63, -71],
              [99, -53],
            ],
            whipped,
            6.66,
            1.74,
          );
          end();
        }
      } else {
        const single =
          k === "buckle" || k === "pretzel" || k === "texas" || k === "swede";
        if (k === "texas") {
          portion(310, 236, 0.98, -0.012, 181, 105, 94);
          portion(320, 146, 0.92, -0.12, 175, 105, 96);
        } else if (k === "cassava") {
          portion(285, 145, 0.96, 0.17, 158, 103, 84);
          portion(321, 245, 1.1, -0.17, 156, 94, 85);
        } else if (k === "pear") {
          portion(228, 201, 0.92, 0.18, 115, 81, 93);
          portion(396, 245, 0.98, -0.21, 126, 92, 88);
          portion(328, 128, 0.81, -0.13, 121, 87, 94);
        } else if (single) {
          portion(320, 190, 1.02, -0.071, 176, 107, 116);
        } else {
          portion(254, 175, 1.04, 0.045, 133, 79, 89);
          portion(386, 245, 1.06, -0.18, 134, 89, 93);
        }
      }
      if (k === "buckle")
        for (let j = 0; j < 4; j++)
          berry(188 + j * 19, 323 + j * 12 + jitter(12), 10, "#38477b");
      if (k === "pretzel") strawberry(182, 339, 1);
      if (!["pear", "rainbow", "mint"].includes(k)) crumbs();
    }
    function round() {
      const tall = k === "cocoa",
        pizza = k === "pizza",
        pie = k === "pinepie";
      const y = tall ? 186 : pizza ? 237 : 215,
        h = tall ? 107 : pizza ? 31 : 69,
        w = pie ? 203 : 209,
        d = pizza ? 122 : 99;
      plate(287, 258, 107);
      push(320, y, 1, -0.035);
      const edge = food(
        [
          [-w, 0],
          [-w + 3, h],
          [-w * 0.77, h + d * 0.66],
          [-w * 0.33, h + d * 0.95],
          [w * 0.22, h + d * 0.98],
          [w * 0.75, h + d * 0.69],
          [w - 3, h],
          [w, 0],
        ],
        tall ? chocolate : honey,
        tall ? ink : toast,
        4.3,
        1.17,
        0.86,
      );
      push();
      clip(edge);
      arcBand(0, h - 9, w - 2, d, 0, PI, tall ? dark : coffee, 12, 3.2);
      for (let i = 0; i < 187; i++)
        mark(
          jitter(w * 2),
          r() * (h + d),
          r() * 2.5 + 0.92,
          tall ? "#b76a47" : brown,
          1.6,
        );
      if (k === "rings") {
        for (let i = 0; i < 11; i++) {
          let a = (PI * (i + 0.5)) / 11;
          line(
            w * 0.99 * cos(a),
            d * sin(a),
            w * 0.98 * cos(a),
            d * sin(a) + r() * 45,
            toast,
            5 + r() * 11,
            1.41,
          );
        }
      }
      end();
      const top = wavy(
        0,
        0,
        w,
        d,
        tall ? "#723723" : pie ? honey : pizza ? custard : crust,
        dark,
        0.81,
      );
      if (tall) {
        oval(0, -2, w - 15, d - 8, "#5d271d", dark, 3.7);
        arcBand(-1, -4, w - 5, d - 5, 3.16, 5.7, "#ad5634", 5.6, 2.35);
        powder(w - 9, d - 7, 531);
        push();
        clip(top);
        c.rotate(0.31);
        for (let i = 0; i < 7; i++) {
          const x = i * 24 - 73;
          curve(
            [
              [x, -121],
              [x + 6, -34],
              [x + 16, 44],
              [x + 12, 111],
            ],
            dark,
            7.6,
          );
          line(x + 4, -73, x + 13, 41, "#b26042", 2.7);
        }
        end();
        for (let i = 0; i < 3; i++)
          curve(
            [
              [i * 19 + 33, d - 3],
              [i * 19 + 32, d + 12],
              [i * 19 + 33, d + r() * 41 + 11],
            ],
            dark,
            7,
          );
      } else if (pizza) {
        oval(0, 0, w - 18, d - 11, whipped, toast, 3.3);
        for (let i = 0; i < 15; i++) {
          const a = (T * i) / 15;
          mandarin(
            156 * cos(a),
            89 * sin(a),
            0.94,
            atan2(0.58 * cos(a), -sin(a)),
          );
          berry(178 * cos(a + 0.21), 98 * sin(a + 0.21), 11, ruby);
        }
        for (let i = 0; i < 10; i++) {
          const a = (T * i) / 10;
          banana(104 * cos(a), 54 * sin(a), 0.95);
          pecan(80 * cos(a + 0.3), 38 * sin(a + 0.3), 0.77, a);
        }
        scatter(48, 24, 9, (x, y) => berry(x, y, 12, jam));
      } else if (pie) {
        for (let i = 0; i < 42; i++) {
          const a = (T * i) / 42;
          line(
            204 * cos(a),
            96 * sin(a),
            181 * cos(a),
            84 * sin(a),
            brown,
            2.8,
          );
        }
        wavy(0, -8, w - 24, d - 10, "#fbe59b", honey);
        scatter(166, 76, 69, (u, v) =>
          tidbit(
            u,
            v - 9,
            11 + r() * 8,
            9 + r() * 4,
            jitter(2),
            pick(["#ffd24b", custard, oat]),
            honey,
            toast,
          ),
        );
        corkscrew(0, -13, 177, 76, whipped, 8.5);
      } else {
        function ring(u, v) {
          push(u, v);
          oval(0, 3, 56, 27, "#c46b1c", coffee, 3.2);
          oval(0, 0, 58, 26, "#ffc128", brown, 2.7);
          for (let j = 0; j < 17; j++) {
            let a = (j * T) / 17;
            line(
              50 * cos(a),
              23 * sin(a),
              24 * cos(a + 0.12),
              11 * sin(a + 0.12),
              j % 2 ? toast : "#ffe06e",
              3.41,
            );
          }
          oval(0, 0, 20, 9, "#983a19", coffee, 2.7);
          arcBand(0, 0, 51, 24, 3, 5.74, "#fff093", 3.4);
          end();
        }
        ring(0, 0);
        for (let i = 0; i < 7; i++)
          ring(137 * cos((T * i) / 7), 61 * sin((T * i) / 7));
      }
      end();
      crumbs();
    }
    function balls() {
      const sugar = k === "tea",
        fries = k === "fritters";
      if (fries) {
        shade(315, 398, 194, 14);
        crock(316, 240, 217, 89, 151, "#edd4a2", brown, 3);
        end();
        food(
          [
            [100, 206],
            [99, 123],
            [160, 154],
            [216, 104],
            [276, 134],
            [474, 117],
            [541, 170],
            [509, 257],
            [421, 304],
            [320, 325],
            [163, 278],
          ],
          whipped,
          "#ae8e6b",
          3.65,
        );
        curve(
          [
            [101, 129],
            [142, 183],
            [181, 196],
          ],
          "#bb9a76",
          3,
        );
        curve(
          [
            [540, 168],
            [476, 201],
            [471, 232],
          ],
          "#bb9a76",
          3,
        );
      } else plate(291, 242, 97);
      const positions =
        k === "sesame"
          ? [
              [284, 131],
              [389, 172],
              [198, 194],
              [304, 225],
              [452, 278],
              [188, 298],
              [315, 314],
            ]
          : fries
            ? [
                [261, 142],
                [378, 154],
                [171, 203],
                [307, 213],
                [455, 207],
                [238, 243],
                [384, 255],
              ]
            : [
                [244, 157],
                [365, 149],
                [445, 238],
                [181, 241],
                [313, 221],
                [386, 292],
                [246, 299],
              ];
      for (const [x, y] of positions) {
        const sz = pick([0.9, 0.95, 0.97, 1, 1.02]);
        push(x, y, sz, jitter(0.31));
        const p = wavy(
          0,
          0,
          71,
          64,
          sugar ? "#ffeac1" : "#d58023",
          sugar ? "#c69f6a" : coffee,
          fries ? 3.85 : 1.1,
        );
        push();
        clip(p);
        const low = shape(
          [
            [-74, -15],
            [-38, 23],
            [22, 39],
            [77, 6],
            [85, 76],
            [-91, 80],
          ],
          sugar ? "#d9b983" : "#a74d17",
          null,
        );
        stripes(low, sugar ? "#8e5d38" : dark, 0.55, 0.9);
        arcBand(
          -3,
          1,
          59,
          56,
          3.74,
          5.26,
          sugar ? whipped : custard,
          6.6,
          1.75,
        );
        if (sugar) {
          const cap = shape(
            [
              [-70, -16],
              [-49, -82],
              [45, -67],
              [73, -32],
              [61, 16],
              [35, 34],
              [-12, 21],
              [-36, 24],
            ],
            "#fffdf7",
            null,
          );
          hatch(cap, "#e6d0a4", 4, 0.72, 2.5, 0.44);
          powder(76, 71, 248);
        } else if (fries) {
          scatter(67, 69, 22, (u, v) =>
            oval(
              u,
              v,
              6 + r() * 4,
              r() * 5 + 2,
              "#ab451d",
              brown,
              1.2,
              jitter(3),
              2.62,
            ),
          );
          powder(70, 65, 65, custard);
        } else {
          scatter(69, 60, 63, (u, v) =>
            oval(u, v, 6.5, 2.8, whipped, brown, 1.4, r() * PI, 0.36),
          );
          powder(65, 61, 66);
        }
        end();
        end();
      }
      if (fries) steamCurl(315, 97, 46);
      else crumbs();
    }
    function pastries() {
      plate(296, 246, 94);
      if (k === "canele") {
        for (let [x, y, rot] of [
          [328, 117, 0.04],
          [203, 187, -0.091],
          [427, 192, 0.067],
        ]) {
          push(x, y, 1, rot);
          const p = food(
            [
              [-77, -1],
              [-84, 69],
              [-91, 131],
              [-81, 149],
              [-54, 165],
              [0, 173],
              [56, 163],
              [83, 146],
              [88, 135],
              [75, 0],
            ],
            "#a4431b",
            dark,
            4.17,
            1.32,
            0.9,
          );
          push();
          clip(p);
          for (let i = -3; i <= 3; i++) {
            const x = i * 23;
            const stripe = shape(
              [
                [x - 7, 0],
                [x * 1.06 - 10, 104],
                [x * 1.17 - 9, 145 + x * 0.02],
                [x * 1.17 + 5, 169],
                [x * 1.09 + 11, 128],
                [x + 8, 0],
              ],
              i % 2 === 0 ? "#ba5621" : "#853015",
              dark,
              3.72,
              1.01,
            );
            stripes(stripe, dark, 0.76, 1.05, 4);
            curve(
              [
                [x + 4, 20],
                [x * 1.05 + 2, 75],
                [x * 1.16, 149],
              ],
              i % 3 === 0 ? honey : "#f18a33",
              4.11,
              1.52,
            );
          }
          end();
          const crest = Array.from({ length: 40 }, (_, i) => [
            cos((T * i) / 40) * (73 + 8 * (i % 2)),
            sin((T * i) / 40) * (31 + 6 * (i % 2)),
          ]);
          food(crest, "#d1752c", coffee, 4.1, 0.66, 0.88);
          oval(0, 0, 35, 16, coffee, dark, 3.45);
          arcBand(0, 0, 38, 19, 0, PI, custard, 4);
          for (let i = 0; i < 20; i++)
            line(
              71 * cos((T * i) / 20),
              32 * sin((T * i) / 20),
              49 * cos((T * i) / 20),
              22 * sin((T * i) / 20),
              i % 2 ? honey : brown,
              3.4,
            );
          end();
        }
      } else if (k === "roll") {
        for (let [x, y, a] of [
          [323, 143, 0.044],
          [211, 237, -0.09],
          [418, 228, 0.09],
        ]) {
          push(x, y, 1, a);
          food(
            [
              [-104, 1],
              [-96, 81],
              [-74, 105],
              [-12, 120],
              [62, 111],
              [101, 85],
              [104, 0],
            ],
            "#d38a35",
            coffee,
            4.32,
            1.1,
            0.74,
          );
          arcBand(0, 52, 102, 48, 0.06, 2.91, custard, 5, 2.11);
          arcBand(0, 66, 102, 46, 0.02, 2.94, coffee, 3.5, 1.41);
          wavy(0, 0, 106, 56, custard, brown, 1.42);
          corkscrew(0, 0, 104, 58, coffee, 12);
          corkscrew(-3, -7, 101, 58, whipped, 7.62);
          for (let i = -2; i < 3; i++) {
            const x = i * 35;
            let bottom = 49 - 0.004 * x * x;
            curve(
              [
                [x - 22, -24],
                [x - 12, -2],
                [x, bottom],
                [x + 6, bottom + r() * 43],
              ],
              whipped,
              6 + r() * 8,
              1.92,
            );
          }
          end();
        }
      } else if (k === "kifli") {
        for (const [x, y, a] of [
          [218, 164, -0.07],
          [392, 183, 0.49],
          [213, 274, -0.56],
          [389, 284, -0.31],
        ]) {
          push(x, y, 1, a);
          const points = [
            [-97, 48],
            [0, -83],
            [106, 53],
            [54, 58],
            [-77, 56],
          ];
          push(0, 18);
          food(points, honey, brown);
          end();
          const p = food(points, "#ffe2a1", toast);
          for (let j = 0; j < 15; j++)
            line(j * 12 - 84, 51, j * 12 - 84, 42, toast, 3.3);
          push();
          clip(p);
          powder(100, 89, 330);
          end();
          curve(
            [
              [-77, 26],
              [-7, -59],
              [16, -45],
            ],
            whipped,
            6.4,
          );
          end();
        }
      } else {
        for (const [i, [x, y, a]] of [
          [223, 175, -0.59],
          [375, 170, 0.57],
          [197, 276, -0.76],
          [323, 272, 0.63],
          [434, 284, 0.83],
        ].entries()) {
          push(x, y, 1, a);
          food(
            [
              [-63, -8],
              [-11, -100],
              [54, -19],
              [55, 21],
              [4, 99],
              [-55, 26],
            ],
            custard,
            toast,
          );
          food(
            [
              [-38, 5],
              [-7, -69],
              [35, -2],
              [5, 78],
            ],
            i % 2 ? jam : "#ca6228",
            coffee,
          );
          curve(
            [
              [-19, -29],
              [-9, -53],
              [1, -48],
            ],
            "#ffe8b8",
            5,
          );
          food(
            [
              [-54, -28],
              [-7, -21],
              [50, 12],
              [33, 53],
              [-32, 27],
              [-56, 20],
            ],
            oat,
            toast,
          );
          food(
            [
              [45, -26],
              [20, -24],
              [-17, 2],
              [-47, 44],
              [-11, 44],
              [52, 20],
            ],
            "#ffe5ae",
            toast,
          );
          powder(51, 39, 85);
          end();
        }
      }
      crumbs();
    }
    function spoon(x, y, angle) {
      push(x, y, 1, angle);
      food(
        [
          [18, 8],
          [115, 8],
          [177, 15],
          [191, 2],
          [177, -10],
          [98, -6],
          [10, -8],
        ],
        "#d3e4e4",
        "#467280",
        3.5,
      );
      line(29, 1, 168, 0, whipped, 4);
      oval(0, 0, 51, 29, "#b6c5c3", ink, 3.9);
      arcBand(-3, 0, 40, 22, 3.47, 5.89, whipped, 5.4);
      end();
    }
    function glass(color) {
      push(320, 184);
      oval(0, 201, 111, 22, "#d0ddcf", ink, 3.9);
      arcBand(-5, 203, 90, 10, 0.32, 2.31, "#568797", 3.9);
      food(
        [
          [-91, 201],
          [-24, 177],
          [-13, 108],
          [16, 108],
          [21, 176],
          [96, 198],
          [57, 207],
          [-32, 211],
        ],
        "#ebeee2",
        "#447d8f",
        3.7,
      );
      line(-3, 141, -5, 182, whipped, 7.8);
      const glassware = food(
        [
          [-195, 2],
          [-156, 91],
          [-70, 142],
          [5, 154],
          [103, 132],
          [164, 81],
          [196, 2],
          [108, -4],
          [-155, -5],
        ],
        ice,
        "#649eab",
        4.2,
      );
      push();
      clip(glassware);
      food(
        [
          [-181, 8],
          [-129, 89],
          [-26, 139],
          [54, 133],
          [142, 81],
          [184, 3],
        ],
        color,
        toast,
        2.3,
        -0.64,
        0.35,
      );
      for (let i = -3; i <= 3; i++) {
        const u = i * 49;
        curve(
          [
            [u, 63],
            [u * 0.81, 107],
            [u * 0.57, 146],
          ],
          "#6e8c95",
          5,
          1.1,
        );
        curve(
          [
            [u + 6, 59],
            [u * 0.81 + 8, 99],
            [u * 0.57 + 6, 142],
          ],
          whipped,
          5,
        );
      }
      end();
      oval(0, 0, 195, 76, ice, ink, 4.46);
      oval(0, 0, 184, 69, color, coffee, 3.34);
      arcBand(0, 1, 187, 72, 0.21, 2.93, whipped, 4.91);
    }
    function bakeDish() {
      push(320, 241);
      for (const dir of [-1, 1]) {
        oval(209 * dir, 8, 54, 30, "#ab4231", ink, 4);
        oval(222 * dir, 5, 26, 11, skin, ink, 3.7);
      }
      const side = food(
        [
          [-214, 0],
          [-182, 115],
          [-107, 146],
          [-25, 159],
          [97, 149],
          [179, 116],
          [214, 0],
        ],
        "#b34a34",
        "#6b3129",
        4.38,
        1.36,
        0.81,
      );
      push();
      clip(side);
      arcBand(0, 64, 195, 83, 0, PI, whipped, 5);
      arcBand(0, 55, 195, 83, 0, PI, honey, 3.2);
      for (let i = -8; i <= 8; i++) {
        const x = i * 22,
          y = 111 - 54 * (x / 180) ** 2;
        line(x, y - 5, x * 0.986, y + 6, cream, 5.7);
      }
      end();
      oval(0, 0, 222, 91, "#ffe4b7", ink, 4.3);
      oval(0, 0, 210, 84, brown, ink, 3);
    }
    function cup() {
      const tall = ["mandarin", "cocktail-fruit", "almond"].includes(k),
        baked = ["crisp", "cobbler", "pudding"].includes(k);
      const color = {
        dip: whipped,
        mandarin: "#fbbe87",
        pinefruit: "#ffcf86",
        langka: "#fbecbb",
        "cocktail-fruit": whipped,
        almond: "#f4cf91",
        crisp: "#d88635",
        cobbler: "#b94728",
        pudding: toast,
      }[k];
      shade(319, 404, tall ? 146 : 179, 13);
      if (tall) glass(color);
      else if (baked) bakeDish();
      else
        crock(
          320,
          233,
          216,
          94,
          158,
          "#fff4dc",
          k === "langka" ? blue : k === "dip" ? red : sage,
          k === "langka" ? 1 : k === "dip" ? 0 : 2,
        );
      const w = tall ? 173 : 195,
        h = tall ? 62 : 82;
      if (!baked) {
        const p = oval(0, -5, w, h, color, toast, 2.61);
        hatch(p, "#d49240", 5, -0.47, 1.86, 0.42);
      }
      if (k === "dip") {
        corkscrew(0, -14, 180, 80, "#f7cf86", 7.74);
        creamPeak(-12, -21, 1.47);
        for (let i = 0; i < 4; i++) strawberry(90 + i * 24, 121 + i * 7, 1.52);
        for (let i = 0; i < 3; i++)
          tidbit(
            -186 + i * 29,
            114 + i * 12,
            44,
            42,
            0.47 + jitter(0.4),
            custard,
            honey,
          );
        spoon(-90, -62, -2.52);
        curve(
          [
            [-148, -41],
            [-121, -55],
            [-91, -50],
            [-54, -50],
          ],
          "#dfba7c",
          4.2,
        );
      } else if (k === "langka") {
        scatter(166, 73, 46, (u, v, i) => {
          if (i % 4 === 0)
            tidbit(u, v, 36, 27, jitter(1.39), "#e67b24", "#bd4420");
          else if (i % 4 === 1) banana(u, v, 0.83 + r() * 0.3);
          else if (i % 4 === 2) {
            oval(u, v, 17, 14, whipped, coffee, 2.51);
            arcBand(u, v, 14, 10, 0.58, 2.84, "#d9a458", 4.4);
          } else {
            push(u, v, 0.8 + r() * 0.38, jitter(1.65));
            food(
              [
                [-41, -11],
                [7, -3],
                [44, -10],
                [21, 10],
                [-9, 12],
              ],
              pine,
              toast,
              2.34,
            );
            curve(
              [
                [-27, -4],
                [-2, 4],
                [30, -4],
              ],
              custard,
              3.6,
            );
            end();
          }
        });
        steamCurl(-51, -93, 68);
        steamCurl(16, -109, 82, -1);
        steamCurl(61, -97, 53);
      } else if (baked) {
        if (k === "pudding") {
          oval(0, -1, 201, 81, honey, coffee, 3.14);
          scatter(174, 69, 58, (u, v, i) => {
            const bread = i % 4 !== 3;
            tidbit(
              u,
              v - 9,
              bread ? 48 + r() * 14 : 27,
              bread ? 43 : 22,
              jitter(1.8),
              bread ? pick([oat, honey, "#d88534"]) : pine,
              bread ? coffee : toast,
            );
          });
          for (let i = -2; i <= 2; i++) {
            const v = i * 26 - 11,
              l = 162 - i * i * 17;
            const points = [
              [-l, v + 6],
              [-l * 0.75, v - 18],
              [-l * 0.25, v + 9],
              [l * 0.26, v - 13],
              [l * 0.74, v + 4],
              [l, v - 7],
            ];
            curve(points, "#8a370e", 12);
            curve(points, "#db7a32", 7.7);
            curve(points, "#ffc76d", 2.81);
          }
        } else {
          scatter(179, 72, 51, (u, v, i) => {
            if (k === "cobbler" && i % 3 === 0) berry(u, v - 7, 13, jam);
            else
              mandarin(
                u,
                v - 5,
                0.75 + r() * 0.54,
                jitter(2.19),
                k === "crisp" ? custard : "#f48122",
              );
          });
          scatter(169, 67, 101, (u, v, i) => {
            if (k === "cobbler" && i % 5 === 0)
              pecan(u, v - 21, 0.87, jitter(2.9));
            else if (i % 4)
              tidbit(
                u,
                v - 16,
                14 + r() * 17,
                10 + r() * 16,
                jitter(1.71),
                pick([oat, honey, custard]),
                toast,
              );
            else oval(u, v - 11, 9, 5, oat, coffee, 2, jitter(1.6));
          });
          if (k === "crisp") {
            wavy(-21, -80, 75, 52, "#fff5d6", "#e6bf78", 1.49);
            for (let j = -2; j <= 2; j++) {
              let x = j * 22 - 23;
              curve(
                [
                  [x - 28, -119 + j * j * 6],
                  [x - 19, -74],
                  [x, -52],
                  [x + 10, -35 + r() * 33],
                ],
                "#ae5415",
                7,
              );
            }
          } else {
            for (let i = 0; i < 5; i++)
              berry(104 - 48 * i, -54 + jitter(63), 13.7, jam);
            steamCurl(-111, -75, 67);
            steamCurl(-67, -96, 84, -1);
          }
        }
      } else {
        if (k === "pinefruit" || k === "cocktail-fruit")
          spoon(89, -49, k === "pinefruit" ? -0.7 : -0.46);
        if (k === "almond") {
          scatter(152, 49, 31, (u, v, i) => {
            if (i % 4 === 0) mandarin(u, v, 0.81, jitter(1.14));
            else {
              push(u, v, 0.78 + r() * 0.59, jitter(1.63));
              const diamond = [
                [0, -23],
                [36, -1],
                [0, 19],
                [-32, 0],
              ];
              push(0, 8);
              shape(diamond, "#dfc68e", brown, 2.92, 0.94, false);
              end();
              shape(diamond, whipped, brown, 2.6, 0.78, false);
              line(1, -19, 24, -4, cream, 5.21);
              end();
            }
          });
        } else {
          scatter(w * 0.84, h * 0.86, 39, (u, v, i) => {
            if (k === "cocktail-fruit" && i % 4 === 2) banana(u, v - 18);
            else if (k === "cocktail-fruit" && i % 4 === 3)
              berry(u, v - 20, 12, jam);
            else if (k === "pinefruit" && i % 3 === 0)
              tidbit(u, v - 12, 34, 29, jitter(2), pine, honey);
            else if (k === "mandarin" && i % 4 === 2) creamPeak(u, v - 6, 0.49);
            else if (i % 2 === 0)
              oval(u, v - 20, 29, 16, whipped, toast, 1.87, jitter(0.7), 3.17);
            else mandarin(u, v - 15, 0.86 + r() * 0.45, jitter(2.78));
          });
        }
      }
      end();
    }
    function jar() {
      const caramel = k === "caramel";
      const baseColor = "#456b72";
      if (!caramel) plate(326, 236, 72);
      else shade(303, 410, 175, 13);
      push(290, 167, 1, caramel ? 0.04 : -0.033);
      if (!caramel) {
        const handle = [
          [93, 65],
          [193, 34],
          [235, 51],
          [228, 113],
          [178, 146],
          [116, 164],
        ];
        trace(handle, ink, 46);
        curve(handle, baseColor, 36);
        curve(handle, "#9bbcb3", 5);
      }
      const shell = caramel
        ? [
            [-129, -44],
            [-126, 8],
            [-152, 44],
            [-151, 171],
            [-140, 207],
            [-81, 230],
            [-6, 237],
            [81, 229],
            [141, 207],
            [152, 176],
            [151, 38],
            [127, 3],
            [127, -43],
          ]
        : [
            [-155, -13],
            [-150, 121],
            [-130, 184],
            [-35, 213],
            [90, 203],
            [137, 177],
            [149, 98],
            [151, -14],
          ];
      const body = food(
        shell,
        caramel ? ice : baseColor,
        caramel ? "#537479" : night,
        4.45,
        1.11,
        0.71,
      );
      push();
      clip(body);
      if (caramel) {
        food(
          [
            [-119, -29],
            [-113, 6],
            [-141, 45],
            [-137, 180],
            [-91, 208],
            [11, 221],
            [112, 201],
            [139, 167],
            [141, 40],
            [113, 4],
            [120, -27],
          ],
          "#bc5714",
          "#7e2e12",
          3.4,
          1.27,
          0.67,
        );
        arcBand(0, 151, 146, 63, 0.18, 3.03, "#eea144", 6.98);
        arcBand(0, 142, 142, 55, 0.24, 2.96, "#84350e", 3.51);
        curve(
          [
            [-114, 27],
            [-128, 52],
            [-130, 113],
            [-126, 171],
          ],
          whipped,
          9.72,
          1.83,
        );
        line(-113, 76, -109, 132, custard, 5.9);
        line(124, 48, 120, 162, honey, 6.9);
        for (let i = 0; i < 3; i++)
          arcBand(0, i * 12 - 31, 131, 44, 0, PI, ice, 5.11);
      } else {
        for (let i = -4; i <= 4; i++) {
          let u = i * 34;
          arcBand(u, 88 - 24 * (u / 145) ** 2, 16, 23, 0, PI, whipped, 5.2);
          mark(u, 80 - 24 * (u / 145) ** 2, 4.1, honey, 6.7);
        }
        arcBand(0, 21, 150, 43, 0, PI, whipped, 4.56);
        arcBand(0, 79, 151, 52, 0, PI, whipped, 5.2);
        arcBand(0, 149, 143, 47, 0, PI, "#94b1a4", 4.21);
      }
      end();
      if (caramel) {
        oval(0, -44, 138, 46, ice, ink, 4.07);
        oval(0, -43, 122, 38, "#cf6220", coffee, 3.65);
        corkscrew(0, -42, 111, 33, honey, 4.72);
        push(78, -97, 1, 0.04);
        spoon(0, 0, -0.19);
        food(
          [
            [-48, -10],
            [-25, -14],
            [22, -14],
            [49, -2],
            [25, 20],
            [13, 24],
            [6, 44],
            [4, 63],
            [-6, 61],
            [-12, 27],
            [-34, 13],
          ],
          "#e77724",
          "#943908",
          2.61,
        );
        curve(
          [
            [-36, -4],
            [-14, 11],
            [19, 9],
          ],
          custard,
          4.75,
        );
        end();
        scatter(58, 23, 17, (u, v) => mark(u + 173, v + 216, 2.94, pale, 3.12));
        oval(185, 206, 82, 25, whipped, ink, 3.31);
        arcBand(185, 217, 81, 20, 0.18, 2.96, blue, 4.4);
        wavy(185, 200, 52, 23, whipped, "#94aaaa");
        scatter(43, 15, 25, (u, v) => mark(u + 185, v + 197, 1.91, lead, 1.6));
      } else {
        oval(0, -15, 157, 58, whipped, ink, 4.6);
        wavy(0, -33, 143, 64, custard, toast, 2.6);
        scatter(128, 54, 36, (u, v, i) => {
          if (i % 3 === 0) tidbit(u, v - 33, 15, 12, r() * 3, chocolate, dark);
          else mark(u, v - 31, 1 + r() * 4, toast, 2.6);
        });
        arcBand(0, -14, 151, 52, 0.024, 3.11, ink, 3.5);
        arcBand(0, -11, 152, 53, 0.02, 3.12, cream, 5.7);
      }
      end();
    }
    const paint = {
      cookies,
      stack: bars,
      round,
      balls,
      pastry: pastries,
      cup,
      jar,
    };
    key(spec.seed);
    paint[spec.ovenType]();
    const left = k === "caramel" || k === "pinefruit" || k === "cocktail-fruit";
    rays(left ? 107 : 523, 121, 32, left ? -2.52 : -0.63, red, 1);
  }

  const types = {
    garden: drawGarden,
    table: drawTable,
    pan: drawPan,
    oven: drawOven,
    salsa: drawSalsa,
    chili: drawHotBowl,
    soup: drawHotBowl,
    adobo: drawAdobo,
    bagel: bagels,
    noodles: drawGlassNoodles,
    pie: drawPie,
    boule: drawBoule,
    cocktail: drawCocktail,
    loaf: cake,
    crepes,
    pasta: orecchiette,
  };
  return function render(spec) {
    if (!Object.hasOwn(types, spec.kind))
      throw Error(
        "No appropriate template. Choose a photo or send this to review.",
      );
    seed = spec.seed;
    base(1.23);
    push(0, (74 * W) / 640, W / 640);
    wash(306, 232, 226, 190, spec.color, seed, 0.196);
    key(seed);
    let angle = (r() - 0.5) * 0.084;
    push(320, 249, 1, angle);
    push(-320, -249);
    try {
      types[spec.kind](spec);
    } finally {
      end();
      end();
      end();
    }
    grain();
    return canvas;
  };
}
export { makeIllustrator };
