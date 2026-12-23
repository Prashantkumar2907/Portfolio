// The paper. One slip per day since 1 September 2024, drawn on one canvas.
// Every scene is a function that says where each slip belongs; the slips do the rest.
const desk = (() => {
  const canvas = document.getElementById('desk');
  const ctx = canvas.getContext('2d');
  // Nothing moves for a visitor who asked their device for less motion, or who pressed pause
  const less = matchMedia('(prefers-reduced-motion: reduce)');
  const still = { paused: false, get matches() { return less.matches || this.paused; } };
  const css = getComputedStyle(document.documentElement);
  const C = Object.fromEntries(['desk', 'line', 'white', 'pink', 'sky', 'canary', 'lilac', 'stamp', 'soft', 'ink']
    .map((k) => [k, css.getPropertyValue(`--${k}`).trim()]));

  // Which platform each day belongs to. Two months are shared, and those split in half.
  const day = (iso) => new Date(`${iso}T00:00`);
  const JOBS = DATA.jobs.map((j) => ({ ...j, from: day(j.start) }));
  const START = JOBS[0].from;
  const now = new Date();
  const N = Math.min(2000, Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - START) / 864e5) + 1);

  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const TAU = Math.PI * 2;

  const slips = Array.from({ length: N }, (_, i) => {
    const d = new Date(2024, 8, 1 + i);
    let job = 0;
    JOBS.forEach((j, k) => { if (d >= j.from) job = k; });
    return {
      i, job, ink: JOBS[job].ink, day: d.getDate() - 1,
      row: (d.getFullYear() - 2024) * 12 + d.getMonth() - 8,
      date: d, a: rnd(), b: rnd(), c: rnd(), k: 38 + rnd() * 46,
      x: 0, y: 0, r: 0, w: 12, h: 16, vx: 0, vy: 0, wait: 0, o: 1,
      tx: 0, ty: 0, tr: 0, tw: 12, th: 16, to: 1, mark: 0,
    };
  });
  const ROWS = slips[N - 1].row + 1;

  // Paper sprites: ruled for big slips, plain for small ones.
  const sprite = {};
  for (const ink of ['white', 'pink', 'sky', 'canary', 'lilac']) {
    for (const ruled of [0, 1]) {
      const s = document.createElement('canvas');
      s.width = 72; s.height = 96;
      const g = s.getContext('2d');
      g.fillStyle = 'rgba(3,24,20,.38)'; g.fillRect(6, 8, 64, 86);
      g.fillStyle = C[ink]; g.fillRect(2, 2, 64, 86);
      g.fillStyle = 'rgba(16,35,31,.16)'; g.fillRect(2, 82, 64, 6);
      if (ruled) {
        g.fillStyle = 'rgba(16,35,31,.62)'; g.fillRect(10, 12, 30, 7);
        g.fillStyle = 'rgba(16,35,31,.28)';
        for (let y = 32; y < 76; y += 12) g.fillRect(10, y, y > 64 ? 26 : 48, 4);
      }
      sprite[ink + ruled] = s;
    }
  }

  let W = 0, H = 0, dpr = 1;
  let stage = null, scene = '', box = { x: 0, y: 0, w: 0, h: 0 };
  let quiet = [], onDay = null, tip = null;
  let wave = -1, from = null, bob = 0;
  let focus = -1, short = false, plane = 0, screen = 0, claim = null, onClaim = null;
  let last = 0, asleep = true, resting = 0;
  const mouse = { x: -999, y: -999, vx: 0, vy: 0 };
  const font = (px, wt = 700) => `${wt} ${px}px 'Anek Latin', system-ui, sans-serif`;

  const put = (s, x, y, w, h, r = 0) => { s.tx = x; s.ty = y; s.tw = w; s.th = h; s.tr = r; s.to = 1; s.mark = 0; };

  // Fill a drawn shape with exactly n slips on an even grid.
  function fill(draw, w, h, n) {
    const m = document.createElement('canvas');
    m.width = Math.max(1, Math.ceil(w)); m.height = Math.max(1, Math.ceil(h));
    const g = m.getContext('2d', { willReadFrequently: true });
    draw(g, m.width, m.height);
    const px = g.getImageData(0, 0, m.width, m.height).data;
    // Row by row, lay slips edge to edge inside each stretch of ink, so outlines stay crisp.
    const at = (p) => {
      const spans = [];
      for (let y = p * .55; y < m.height; y += p * 1.12) {
        const row = (y | 0) * m.width;
        for (let x = 0; x < m.width; x++) {
          if (px[(row + x) * 4 + 3] < 120) continue;
          const a = x;
          while (x < m.width && px[(row + x) * 4 + 3] >= 120) x++;
          if (x - a > p * .35) spans.push({ a, y, len: x - a, k: Math.max(1, Math.round((x - a) / p)) });
        }
      }
      return { spans, count: spans.reduce((t, s) => t + s.k, 0) };
    };
    let lo = 1.5, hi = 80, best = at(lo);
    for (let k = 0; k < 13; k++) {
      const mid = (lo + hi) / 2, got = at(mid);
      if (got.count >= n) { lo = mid; best = got; } else hi = mid;
    }
    // Take any surplus from the tightest rows and spread the rest, so no gaps open up.
    for (let extra = best.count - n; extra > 0; extra--) {
      best.spans.reduce((t, s) => (s.k > 1 && (s.k - 1) / s.len > (t.k - 1) / t.len ? s : t), { k: 1, len: 1 }).k--;
    }
    // Each slip is cut to its share of the stretch, so strokes come out solid.
    const pts = best.spans.flatMap(({ a, y, len, k }) => Array.from({ length: k }, (_, j) => [a + (j + .5) * len / k, y, len / k]));
    while (pts.length && pts.length < n) pts.push(pts[pts.length * rnd() | 0]);
    return { pts, size: lo };
  }

  const scenes = {
    // The slips line the edge of the panel, in calendar order all the way round
    frame(w, h) {
      const p = 2 * (w + h), big = Math.max(11, Math.min(20, w * .016));
      slips.forEach((s) => {
        let d = (s.i / N) * p; const deep = (s.i % 3 - 1) * big * .42;
        let x, y;
        if (d < w) [x, y] = [d, deep]; else if ((d -= w) < h) [x, y] = [w - deep, d];
        else if ((d -= h) < w) [x, y] = [w - d, h - deep]; else [x, y] = [deep, h - (d - w)];
        put(s, x, y, big, big * 1.25, (s.a - .5) * 1.3);
      });
    },

    name(w, h) {
      const lines = h > w * .6 ? ['PRA', 'SHANT'] : ['PRASHANT'];
      let split = 1e9;
      const { pts, size } = fill((g, mw, mh) => {
        g.textBaseline = 'alphabetic'; g.textAlign = 'left';
        const fit = lines.map((t) => {
          g.font = font(100, 800);
          const m = g.measureText(t);
          return { t, w: m.width, a: g.measureText('H').actualBoundingBoxAscent, l: m.actualBoundingBoxLeft };
        });
        const gap = mh * .05;
        const space = (mh - gap * (lines.length - 1));
        const scale = fit.map((f) => mw / f.w);
        const total = fit.reduce((s, f, k) => s + f.a * scale[k], 0);
        const squash = space / total;
        let y = 0;
        fit.forEach((f, k) => {
          const sy = scale[k] * Math.min(3, squash);
          y += f.a * sy;
          if (k) split = y - f.a * sy - gap / 2;
          g.save(); g.beginPath(); g.rect(0, y - f.a * sy, mw, f.a * sy); g.clip(); // crop the overshoot of the S
          g.translate(f.l * scale[k], y); g.scale(scale[k], sy);
          g.font = font(100, 800); g.fillText(f.t, 0, 0); g.restore();
          y += gap;
        });
      }, w, h * .9, N);
      const line = (p) => (p[1] > split ? 1e5 : 0);
      pts.sort((p, q) => line(p) + p[0] - line(q) - q[0]);
      slips.forEach((s, k) => {
        const [x, y, sw] = pts[k] || [w / 2, h / 2, size];
        put(s, x, y + h * .04, sw * 1.04, size * 1.2, (s.a - .5) * .2);
      });
    },

    // A heap of forms around the one being checked
    pile(w, h) {
      const u = Math.min(1, w / 520);
      slips.forEach((s) => {
        const a = s.a * TAU, d = .5 + Math.sqrt(s.b) * .5;
        put(s, w / 2 + Math.cos(a) * d * w * .5, h / 2 + Math.sin(a) * d * h * .47, 27 * u, 36 * u, (s.c - .5) * 3);
      });
    },

    claims(w, h) {
      const u = Math.min(1, w / 520);
      slips.forEach((s, k) => {
        const g = k % 20;
        s.lane = null;
        if (g < 9) { // the in-tray, a mess
          const a = s.a * TAU, d = Math.sqrt(s.b) * (.72 + s.c * s.c * .6);
          put(s, w / 2 + Math.cos(a) * d * w * .4, h * .11 + Math.sin(a) * d * h * .085, 20 * u, 27 * u, (s.c - .5) * 4);
        } else if (g < 18) { // the filed stack, in order
          const cols = Math.floor((w * .84) / (24 * u));
          const n = Math.floor(k / 20) * 9 + g - 9;
          const total = Math.ceil(N * .45);
          const rows = Math.ceil(total / cols);
          put(s, w / 2 + ((n % cols) - (cols - 1) / 2) * 24 * u, h * .985 - 15 * u - (rows - 1 - Math.floor(n / cols)) * (h * .135 / rows), 21 * u, 28 * u);
        } else { // on the move
          s.lane = { t: s.a, v: .085 + s.b * .035, way: k % 7 === 1 ? 'person' : k % 3 === 0 ? 'fix' : 'ok' };
          put(s, w / 2, h * .2, 20 * u, 27 * u);
        }
      });
    },

    years(w, h) {
      const left = Math.min(150, w * .27);
      const cw = (w - left) / 31, ch = Math.min(h / ROWS, cw * 1.5);
      const top = (h - ch * ROWS) / 2;
      slips.forEach((s) => put(s, left + (s.day + .5) * cw, top + (s.row + .5) * ch, cw * .86, ch * .86));
      scenes.years.grid = { left, cw, ch, top };
    },

    brief(w, h) {
      if (!short) {
        // words on a long page
        const lh = Math.min(17, h / 46);
        const pw = Math.min(w * .92, 560), x0 = (w - pw) / 2;
        const mean = pw * (h / lh - 2) / N;
        let x = 0, y = 1;
        slips.forEach((s) => {
          const ww = mean * (.55 + s.a * .72);
          if (x + ww > pw * (s.b > .985 ? .5 : 1)) { x = 0; y++; }
          put(s, x0 + x + ww / 2, y * lh, Math.max(3, ww - 4), lh * .5);
          x += ww;
        });
      } else {
        const ph = Math.min(h * .94, 660), pw = Math.min(w * .8, ph * .5);
        const x0 = (w - pw) / 2 + pw * .2, span = pw * .66, y0 = (h - ph) / 2 + ph * .25;
        const per = Math.ceil(N / 9);
        slips.forEach((s) => {
          const l = Math.floor(s.i / per), p = (s.i % per) / per;
          put(s, x0 + p * span * [1, .93, .6][l % 3], y0 + Math.floor(l / 3) * ph * .235 + (l % 3) * ph * .052, 8, ph * .032);
        });
      }
    },

    plane(w, h) {
      const k = Math.min(w * .96, h * 1.02);
      const X = (w - k) / 2, Y = (h - k * .86) / 2;
      const parts = [
        [[1, 0], [.33, .55], [.36, .86], [.43, .6]], // the fold, in shadow
        [[1, 0], [0, .4], [.33, .55]],
        [[1, 0], [.43, .6], [.74, .82]],
      ];
      const share = [.12, .42];
      let from = 0;
      parts.forEach((poly, q) => {
        const n = q === 2 ? N - from : Math.round(N * share[q]);
        const { pts, size } = fill((g) => {
          g.beginPath(); poly.forEach(([x, y]) => g.lineTo(x * k, y * k)); g.fill();
        }, k, k, n);
        slips.slice(from, from + n).forEach((s, j) => {
          const [x, y, sw] = pts[j] || [0, 0, size];
          put(s, X + x, Y + y, sw * 1.06, size * 1.2, (s.a - .5) * .16);
          if (q === 0) s.to = .5;
        });
        from += n;
      });
    },
  };

  // The route a claim takes, in fractions of the stage
  const P = { tray: [.5, .16], check: [.5, .335], fix: [.82, .485], person: [.18, .485], submit: [.5, .635], filed: [.5, .83] };
  const WAYS = {
    ok: ['tray', 'check', 'submit', 'filed'],
    fix: ['tray', 'check', 'fix', 'submit', 'filed'],
    person: ['tray', 'check', 'person', 'submit', 'filed'],
  };
  function along(way, t) {
    const pts = WAYS[way], n = pts.length - 1;
    const f = Math.min(n - 1e-6, Math.max(0, t) * n), i = Math.floor(f), u = f - i;
    const e = u * u * (3 - 2 * u), A = P[pts[i]], B = P[pts[i + 1]];
    return { x: A[0] + (B[0] - A[0]) * e, y: A[1] + (B[1] - A[1]) * (u * .5 + e * .5), leg: i };
  }
  const marked = (way, leg) => (way === 'fix' && leg === 1 ? 1 : way === 'person' && leg === 1 ? 2 : 0);

  function machine([fx, fy], label, busy) {
    const px = Math.max(15, Math.min(22, box.w * .036));
    ctx.font = font(px);
    const w = ctx.measureText(label).width + px * 2, h = px * 2.3;
    const x = box.x + fx * box.w - w / 2, y = box.y + fy * box.h - h / 2;
    ctx.fillStyle = busy ? C.canary : C.desk; ctx.strokeStyle = busy ? C.canary : C.white; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = busy ? C.ink : C.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + h / 2 + px * .09);
  }

  function paper(ink, x, y, w, h, r, o, flip = 1, mark = 0) {
    const back = flip < 0;
    const img = sprite[ink + (w > 11 && h > 13 && !back ? 1 : 0)];
    const c = Math.cos(r) * dpr, n = Math.sin(r) * dpr, f = Math.max(.12, Math.abs(flip));
    ctx.setTransform(c * f, n * f, -n, c, x * dpr, y * dpr);
    ctx.globalAlpha = o;
    ctx.drawImage(img, -w / 2, -h / 2, w * 1.09, h * 1.09);
    if (mark) {
      ctx.strokeStyle = ctx.fillStyle = C.stamp; ctx.lineWidth = Math.max(2, w * .09);
      ctx.beginPath(); ctx.arc(w * .1, h * .1, w * .27, 0, TAU);
      if (mark === 1) ctx.stroke(); else ctx.fill();
    }
  }
  const flat = () => { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1; };

  // Who leaves first: each scene is dealt in an order that suits it
  const order = {
    name: (s) => (s.i / N) * .5,
    frame: (s) => (from ? Math.min(.45, Math.hypot(s.x - from.x, s.y - from.y) / 1900) : s.c * .2),
    years: (s) => (s.row / ROWS) * .75 + s.day * .005,
    brief: (s) => (s.i / N) * .55,
    plane: (s, w) => (1 - s.tx / w) * .55,
  };

  function layout() {
    if (!scene || !box.w) return;
    seed = 11;
    scenes[scene](box.w, box.h);
    const wait = order[scene] || ((s) => s.c * .35);
    slips.forEach((s) => { s.wait = still.matches ? 0 : wait(s, box.w); s.swoop = !still.matches; });
    if (still.matches) slips.forEach(settle);
    wake();
  }
  function settle(s) {
    if (s.lane) { const p = along(s.lane.way, s.lane.t); s.tx = p.x * box.w; s.ty = p.y * box.h; s.mark = marked(s.lane.way, p.leg); }
    s.x = s.tx + box.x; s.y = s.ty + box.y; s.r = s.tr; s.w = s.tw; s.h = s.th; s.o = s.to; s.vx = s.vy = 0;
  }

  function measure() {
    if (!stage) return;
    const r = stage.getBoundingClientRect();
    const dx = r.left - box.x, dy = r.top - box.y;
    const sized = r.width !== box.w || r.height !== box.h;
    box = { x: r.left, y: r.top, w: r.width, h: r.height };
    if (sized) layout();
    else if (dx || dy) { // paper lags a little behind a scroll
      const drag = still.matches ? 0 : Math.max(-60, Math.min(60, dy)) * 2.2;
      slips.forEach((s) => { s.x += dx; s.y += dy; s.vy -= drag * s.a; });
      wake();
    }
  }

  function frame(ms) {
    const dt = Math.min(.033, (ms - last) / 1000 || .016); last = ms;
    measure();
    const seen = box.y < H + 60 && box.y + box.h > -60;
    let busy = scene === 'brief' && Math.abs(screen - +short) > .02 ? 1 : 0;
    flat(); ctx.clearRect(0, 0, W, H);

    if (scene === 'claims' && seen) {
      ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.setLineDash([3, 7]);
      for (const way in WAYS) {
        ctx.beginPath(); WAYS[way].forEach((p) => ctx.lineTo(box.x + P[p][0] * box.w, box.y + P[p][1] * box.h)); ctx.stroke();
      }
      ctx.setLineDash([]);
    }
    if (scene === 'years' && seen) {
      const g = scenes.years.grid, px = Math.max(13, Math.min(18, box.w * .03));
      ctx.font = font(px); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      JOBS.forEach((j, k) => {
        const row = (j.from.getFullYear() - 2024) * 12 + j.from.getMonth() - 8;
        ctx.globalAlpha = focus < 0 || focus === k ? 1 : .35;
        ctx.fillStyle = C[j.ink];
        ctx.fillText(j.label, box.x, box.y + g.top + (row + .5) * g.ch + px * .08);
        ctx.fillStyle = C.soft; ctx.font = font(Math.max(12, px * .82), 400);
        ctx.fillText(j.from.toLocaleDateString('en', { month: 'short', year: 'numeric' }), box.x, box.y + g.top + (row + .5) * g.ch + px * 1.15);
        ctx.font = font(px);
      });
      ctx.globalAlpha = 1;
    }
    screen += ((scene === 'brief' && short ? 1 : 0) - screen) * (1 - Math.exp(-dt * (short ? 2.6 : 9)));
    if (scene === 'brief' && screen > .02 && seen) {
      ctx.globalAlpha = still.matches ? +short : Math.max(0, screen * 1.5 - .5);
      const ph = Math.min(box.h * .94, 660), pw = Math.min(box.w * .8, ph * .5);
      const x = box.x + (box.w - pw) / 2, y = box.y + (box.h - ph) / 2;
      ctx.fillStyle = '#082a25'; ctx.strokeStyle = C.white; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(x, y, pw, ph, pw * .11); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.white; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = font(pw * .1, 800); ctx.fillText('Bharat Briefs', x + pw * .09, y + ph * .12);
      ctx.font = font(pw * .1, 800);
      [0, 1, 2].forEach((k) => ctx.fillText(String(k + 1), x + pw * .09, y + ph * (.255 + k * .235)));
      ctx.globalAlpha = 1;
    }

    const pull = !still.matches;
    if (wave >= 0) { wave += dt * W * .75; busy++; if (wave > W + 100) wave = -1; }
    if (scene === 'plane' && seen && pull) { bob += dt; busy++; }
    const words = quiet.map((el) => el.getBoundingClientRect());
    const over = (s) => words.some((q) => s.x > q.left - 8 && s.x < q.right + 8 && s.y > q.top && s.y < q.bottom);
    for (const s of slips) {
      if (s.wait > 0) { s.wait -= dt; busy++; } else {
        if (s.lane && scene === 'claims') {
          if (pull) s.lane.t += s.lane.v * dt;
          if (s.lane.t > 1) { s.lane.t = 0; s.x = box.x + P.tray[0] * box.w; s.y = box.y + P.tray[1] * box.h; s.vx = s.vy = 0; }
          const p = along(s.lane.way, s.lane.t);
          s.tx = p.x * box.w + (s.b - .5) * 16; s.ty = p.y * box.h; s.mark = marked(s.lane.way, p.leg);
          s.tr = Math.sin(s.lane.t * 9 + s.c * 6) * .25 * (1 - s.lane.t);
          if (seen && pull) busy++;
        }
        const X = s.tx + box.x + (plane ? plane * W * 1.1 : 0), Y = s.ty + box.y - (plane ? plane * H * 1.2 : 0);
        const dx = X - s.x, dy = Y - s.y;
        if (s.swoop) { s.swoop = false; if (!s.lane) { const bend = 2.4 + s.b; s.vx -= dy * bend; s.vy += dx * bend * .55; } }
        s.vx += (dx * s.k - s.vx * 2 * Math.sqrt(s.k) * .82) * dt;
        s.vy += (dy * s.k - s.vy * 2 * Math.sqrt(s.k) * .82) * dt;
        if (pull) { // the pointer is a draught
          const mx = s.x - mouse.x, my = s.y - mouse.y, d2 = mx * mx + my * my, R = scene === 'years' ? 34 : 90;
          const speed = Math.hypot(mouse.vx, mouse.vy);
          if (d2 < R * R && speed > 1) {
            const f = (1 - Math.sqrt(d2) / R) * Math.min(speed, 40) * 46;
            const d = Math.sqrt(d2) || 1;
            s.vx += (mx / d * .7 + mouse.vx / speed * .6) * f * dt * 6;
            s.vy += (my / d * .7 + mouse.vy / speed * .6) * f * dt * 6;
          }
        }
        s.x += s.vx * dt; s.y += s.vy * dt;
        const e = 1 - Math.exp(-dt * 7);
        s.w += (s.tw - s.w) * e; s.h += (s.th - s.h) * e;
        // The others step back while one claim is followed
        const o = focus >= 0 && scene === 'years' ? (s.job === focus ? 1 : .16) : claim && s.lane && scene === 'claims' ? .3 : s.to;
        s.o += (o - s.o) * e; s.r += (s.tr - s.r) * e;
        if (Math.abs(dx) + Math.abs(dy) > .4 || Math.abs(s.vx) + Math.abs(s.vy) > 3 || Math.abs(o - s.o) > .02) busy++;
      }
      if (s.x < -60 || s.x > W + 60 || s.y < -60 || s.y > H + 60) continue;
      const v = Math.hypot(s.vx, s.vy);
      const turn = v > 60 ? Math.cos((s.x + s.y) * .014 + s.a * 6) : 1; // tumble while flying
      const calm = Math.min(1, v / 500);
      let lift = 0;
      if (wave >= 0 && scene === 'name') { const near = 1 - Math.abs(s.x - wave) / 90; if (near > 0) lift = near * near * (3 - 2 * near) * 15; }
      if (scene === 'plane') lift = Math.sin(bob * 1.5) * 7;
      paper(s.ink, s.x, s.y - lift, s.w * (scene === 'name' ? 1 + lift * .018 : 1), s.h, s.r + calm * (s.b - .5) * 5, over(s) ? s.o * .16 : s.o, 1 - calm + calm * turn, scene === 'claims' ? s.mark : 0);
    }
    flat();

    if (scene === 'claims' && seen) {
      if (claim) {
        claim.t += dt * (less.matches || claim.asked ? 1 : still.paused ? 0 : .19);
        const p = along(claim.way, claim.t), leg = claim.t >= 1 ? 9 : p.leg;
        if (leg !== claim.leg) { claim.leg = leg; onClaim?.(claim.way, leg); }
        const u = Math.min(1, box.w / 520); // the same small paper as every other claim
        if (claim.t < 1) paper('white', box.x + p.x * box.w, box.y + p.y * box.h, 20 * u, 27 * u, Math.sin(claim.t * 9) * .25 * (1 - claim.t), 1, 1, marked(claim.way, p.leg));
        else { // the stack takes the weight
          if (pull) slips.forEach((s) => { const far = Math.abs(s.x - box.x - box.w / 2); if (!s.lane && s.ty > box.h * .7 && far < 150) s.vy += (1 - far / 150) * (260 + s.a * 160); });
          claim = null;
        }
        flat(); if (!claim || claim.asked || !still.paused) busy++;
      }
      const now = claim && along(claim.way, claim.t);
      [['check', 'Check'], ['fix', 'Fix'], ['person', 'Ask a person'], ['submit', 'Submit']].forEach(([k, label]) => (
        machine(P[k], label, now && Math.hypot(now.x - P[k][0], now.y - P[k][1]) < .075)));
    }

    if (scene === 'years' && seen) {
      const g = scenes.years.grid, col = Math.floor((mouse.x - box.x - g.left) / g.cw), row = Math.floor((mouse.y - box.y - g.top) / g.ch);
      const s = col >= 0 && col < 31 && row >= 0 && slips.find((d) => d.row === row && d.day === col);
      if (s !== tip) { tip = s; onDay?.(s ? s.job : -1); }
      if (s) {
        const text = `${s.date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}, ${JOBS[s.job].label}`;
        ctx.strokeStyle = C.stamp; ctx.lineWidth = 3; ctx.strokeRect(s.x - s.w / 2 - 2, s.y - s.h / 2 - 2, s.w + 4, s.h + 4);
        ctx.font = font(16);
        const w = ctx.measureText(text).width + 22, x = Math.min(mouse.x + 14, W - w - 8), y = Math.max(64, mouse.y - 52);
        ctx.fillStyle = C[s.ink]; ctx.fillRect(x, y, w, 32);
        ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(text, x + 11, y + 17.500);
      }
    }

    mouse.vx *= .82; mouse.vy *= .82;
    resting = busy ? 0 : resting + 1;
    if (resting > 6 || (!seen && resting > 1)) { asleep = true; return; }
    requestAnimationFrame(frame);
  }
  function wake() { resting = 0; if (asleep) { asleep = false; last = performance.now(); requestAnimationFrame(frame); } }

  function resize() {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    if (canvas.width !== (W * dpr | 0) || canvas.height !== (H * dpr | 0)) { canvas.width = W * dpr; canvas.height = H * dpr; }
    measure(); wake();
  }

  return {
    N, ROWS,
    show(name, el, words) {
      quiet = words;
      if (scene === name) return;
      const first = !scene;
      scene = name; stage = el; focus = -1;
      const r = el.getBoundingClientRect();
      box = { x: r.left, y: r.top, w: r.width, h: r.height };
      if (first) slips.forEach((s) => { s.x = s.a * W; s.y = box.y + (s.b * 1.15 - .1) * box.h; s.r = s.c * TAU; s.w = 20; s.h = 26; });
      layout();
      if (first && !still.matches) slips.forEach((s) => { s.wait += .2; });
    },
    // Slips peel away from the pointer, nearest first
    peel(x, y) { from = x === undefined ? null : { x, y }; },
    ripple() { if (!still.matches && scene === 'name') { wave = 0; wake(); } },
    pause(v) { still.paused = v; wave = -1; if (v) layout(); wake(); },
    set ondayhover(fn) { onDay = fn; },
    point(k) { focus = k; wake(); },
    shorten(v) { short = v; if (scene === 'brief') layout(); },
    send(way, cb) { claim = { t: 0, way, leg: -1, asked: still.paused }; onClaim = cb; wake(); },
    fly() {
      if (still.matches) return;
      const t0 = performance.now();
      const go = (t) => { const u = (t - t0) / 900; plane = Math.min(1, u * u); wake(); if (u < 1) requestAnimationFrame(go); else setTimeout(() => { plane = 0; wake(); }, 700); };
      requestAnimationFrame(go);
    },
    move(x, y) { mouse.vx = x - mouse.x; mouse.vy = y - mouse.y; if (mouse.x < -900) mouse.vx = mouse.vy = 0; mouse.x = x; mouse.y = y; wake(); },
    // A still finger: a date to read, no draught
    tap(x, y) { mouse.x = x; mouse.y = y; mouse.vx = mouse.vy = 0; wake(); },
    leave() { this.tap(-999, -999); },
    resize, wake,
  };
})();
