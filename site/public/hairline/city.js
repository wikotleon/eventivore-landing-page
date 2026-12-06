/**
 * City: a plinth of nine blocks, one venue on each, and the bitten map pin.
 * The venue nearest the pointer lifts off its block on the 700ms curve, its
 * edge goes bright, and the pin hops over the streets and settles on its roof.
 * At rest the pin hovers over the arena. The slider is the lift, in units.
 *
 * The pattern: one of many. Tweens for the choice, a hit test on each venue's
 * resting roof (parts stand at different heights), identity carried by each
 * venue's features: a fly tower, a canopy, a bowl, a stage.
 */
const {
  Cam, clamp, extremes, facing, fit, lerp, open, poly, prism, proj, rad, ringAt, rings, rrect, seg, unproj,
  tween, tset, tval, tdone, disposer, mk, pointer, put, register, solid,
} = HL;

const BL = 30, ST = 10, EXT = 3 * BL + 2 * ST, PB = 5, HOVER = 9, ARC = 16;
const PR = 9, PH = 22, PT = 2.2, BITES = [28, 52, 76], BR = 2.6, NEAR = 0.25, STAG = 45;

/** Each venue: its block, its parts in block units [x0, y0, x1, y1, r, z0, z1], and a bowl ring on its roof if it has one. */
const VENUES = [
  { name: "rooftop", i: 0, j: 0, parts: [[9, 9, 21, 21, 2, 0, 34], [11, 11, 19, 19, 1.5, 34, 36]] },
  { name: "theatre", i: 1, j: 0, parts: [[3, 5, 27, 25, 2, 0, 16], [9, 9, 21, 19, 1.5, 16, 27]] },
  { name: "club", i: 2, j: 0, parts: [[6, 5, 24, 25, 2, 0, 9], [15, 9, 21, 15, 1, 9, 13]] },
  { name: "hall", i: 0, j: 1, parts: [[7, 2, 23, 28, 2, 0, 15]] },
  { name: "arena", i: 1, j: 1, parts: [[2, 2, 28, 28, 13, 0, 11]], bowl: 5 },
  { name: "cinema", i: 2, j: 1, parts: [[4, 3, 26, 23, 2, 0, 13], [5, 23, 25, 27, 1, 8, 9.6]] },
  { name: "park", i: 0, j: 2, parts: [[2, 2, 28, 28, 3, 0, 1.4], [5, 4, 17, 10, 1.5, 1.4, 8]] },
  { name: "stadium", i: 1, j: 2, parts: [[1, 4, 29, 26, 10, 0, 8]], bowl: 5 },
  { name: "gallery", i: 2, j: 2, parts: [[5, 5, 25, 25, 2, 0, 6], [10, 10, 20, 20, 1, 6, 8.5]] },
];
const REST_AT = 4;

/** A footprint and its crease; a big round takes more steps so its curve stays smooth. */
function ringsFor(x0, y0, x1, y1, r, b) {
  if (r < 6) return rings(x0, y0, x1, y1, r, b);
  return [rrect(x0, y0, x1, y1, r, 14), rrect(x0 + b, y0 + b, x1 - b, y1 - b, r - b, 14)];
}

/** The bitten pin in its own upright plane, tip at the origin: a teardrop whose upper right edge is scalloped by three bites. */
function pinShape() {
  const beta = Math.asin(PR / PH), pts = [];
  // the tip, rounded by a small arc tangent to both flanks
  const gam = Math.atan2(PR * Math.cos(beta), PH - PR * Math.sin(beta)), rt = 1.6, d = rt / Math.sin(gam);
  for (let k = 0; k <= 8; k++) {
    const ph = Math.PI + gam + (k / 8) * (Math.PI - 2 * gam);
    pts.push([rt * Math.cos(ph), d + rt * Math.sin(ph)]);
  }
  for (let k = 0; k <= 72; k++) {
    const th = -beta + (k / 72) * (Math.PI + 2 * beta);
    pts.push([PR * Math.cos(th), PH + PR * Math.sin(th)]);
  }
  const bites = BITES.map((a) => [(PR + 0.8) * Math.cos(rad(a)), PH + (PR + 0.8) * Math.sin(rad(a))]);
  return pts.map(([u, v]) => {
    for (const [bu, bv] of bites) {
      const r = Math.hypot(u - bu, v - bv);
      if (r < BR) return [bu + ((u - bu) / r) * BR, bv + ((v - bv) / r) * BR];
    }
    return [u, v];
  });
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let LIFT = value;

  const C = Cam(45, 0.5, 1.5);
  fit(C, [[-6, -6, -PB], [EXT + 6, EXT + 6, -PB], [EXT + 6, -6, -PB], [-6, EXT + 6, -PB], [15, 15, 36 + 18 + PH + PR]], 200, 170);
  const P = proj(C), front = facing(C);
  const S2 = Math.SQRT1_2;
  const onPin = (x, y, z) => (u, v) => P(x + u * S2, y - u * S2, z + v);
  const shape = pinShape();

  const g = mk("g", {}, svg);
  const [pr, pi] = rings(-6, -6, EXT + 6, EXT + 6, 8, 2);
  put(solid(g), prism(P, front, pr, pi, -PB, 0));

  // Venues, back to front by block diagonal; each group holds its drop guides, then its parts, then its bowl.
  const vs = VENUES.map((v) => {
    const bx = v.i * (BL + ST), by = v.j * (BL + ST);
    const parts = v.parts.map(([x0, y0, x1, y1, r, z0, z1]) => {
      const [ring, inner] = ringsFor(bx + x0, by + y0, bx + x1, by + y1, r, 1.2);
      return { ring, inner, z0, z1 };
    });
    const top = Math.max(...v.parts.map((p) => p[6]));
    const base = v.parts[0], bowlRing = v.bowl
      ? rrect(bx + base[0] + v.bowl, by + base[1] + v.bowl, bx + base[2] - v.bowl, by + base[3] - v.bowl, base[4] - v.bowl, 14)
      : null;
    return { ...v, bx, by, cx: bx + BL / 2, cy: by + BL / 2, top, parts, bowlRing, z: tween(0), drawn: NaN };
  }).sort((a, b) => a.i + a.j - (b.i + b.j));

  for (const v of vs) {
    v.g = mk("g", {}, g);
    v.guide = mk("path", { class: "dash nf" }, v.g);
    v.els = v.parts.map(() => solid(v.g));
    if (v.bowlRing) v.bowl = mk("path", { class: "nf lo" }, v.g);
  }

  // The pin: a back plate and its face, a few units apart, in the plane that faces the camera.
  // The pin and the venue under it are one place, so they share the one bright edge.
  const pinG = mk("g", {}, g), pinBack = mk("path", { class: "lo" }, pinG), pinFace = mk("path", { class: "hi" }, pinG);

  function drawVenue(v, lift) {
    if (lift === v.drawn) return;
    v.drawn = lift;
    v.parts.forEach((p, k) => put(v.els[k], prism(P, front, p.ring, p.inner, p.z0 + lift, p.z1 + lift)));
    if (v.bowl) v.bowl.setAttribute("d", poly(ringAt(P, v.bowlRing, v.parts[0].z1 + lift)));
    const drops = lift > 0.5 ? extremes(P, v.parts[0].ring).map((q) => seg(P(q.u, q.v, lift), P(q.u, q.v, 0))).join("") : "";
    v.guide.setAttribute("d", drops);
  }

  let anchor = undefined;
  function drawPin([x, y, z]) {
    const w = onPin(x, y, z), b = onPin(x - PT * S2, y - PT * S2, z);
    pinBack.setAttribute("d", poly(shape.map(([u, v]) => b(u, v))));
    pinFace.setAttribute("d", poly(shape.map(([u, v]) => w(u, v))));
    // paint order: after the last venue whose diagonal is not in front of the pin
    let after = null;
    for (const v of vs) if (v.cx + v.cy <= x + y + 0.5) after = v;
    if (after !== anchor) { anchor = after; (after ? after.g : g.firstChild).after(pinG); }
  }

  const restV = vs.find((v) => v.name === VENUES[REST_AT].name);
  const restPos = () => [restV.cx, restV.cy, restV.top + HOVER];
  let from = restPos(), to = restPos(), hop = tween(1), pos = restPos();
  const pinAt = (now) => {
    const h = clamp(tval(hop, now), 0, 1);
    return [lerp(from[0], to[0], h), lerp(from[1], to[1], h), lerp(from[2], to[2], h) + Math.sin(Math.PI * h) * ARC];
  };

  const B = register(stage, (_dt, now) => {
    let moving = !tdone(hop, now);
    for (const v of vs) { drawVenue(v, tval(v.z, now)); if (!tdone(v.z, now)) moving = true; }
    pos = pinAt(now);
    drawPin(pos);
    return moving;
  });
  bag.add(B.unregister);

  /** The venue under the pointer: each tested on its own resting roof, the nearest centre in block units. */
  function hit([sx, sy]) {
    let best = -1, bd = 1.25;
    vs.forEach((v, k) => {
      const [x, y] = unproj(C, sx, sy, v.top);
      const d = Math.max(Math.abs(x - v.cx), Math.abs(y - v.cy)) / (BL / 2);
      if (d < bd) { bd = d; best = k; }
    });
    return best;
  }

  let act = -1;
  function setActive(a, force) {
    if (a === act && !force) return;
    const now = performance.now();
    const src = a >= 0 ? vs[a] : act >= 0 ? vs[act] : restV;
    act = a;
    vs.forEach((v, k) => {
      const d = Math.max(Math.abs(v.i - src.i), Math.abs(v.j - src.j));
      tset(v.z, a < 0 ? 0 : k === a ? LIFT : d === 1 ? LIFT * NEAR : 0, now, (Math.abs(v.i - src.i) + Math.abs(v.j - src.j)) * STAG);
      v.els.forEach((el) => el.sil.classList.toggle("hi", a < 0 ? v === restV : k === a));
    });
    const t = a < 0 ? restPos() : [vs[a].cx, vs[a].cy, vs[a].top + LIFT];
    if (t.some((n, k) => n !== to[k])) { from = pinAt(now); to = t; hop = tween(0); tset(hop, 1, now, 0); }
    read.textContent = a < 0 ? "rest" : vs[a].name;
    B.wake();
  }
  setActive(-1, true);

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { LIFT = v; setActive(act, true); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "city",
  means: "Nine venues on a city block: the one nearest the pointer lifts, and the bitten pin hops over and settles on its roof.",
  rules: [1, 2, 4, 5, 8, 9],
  range: [4, 10, 18],
  tour: [[290, 150], [130, 205], [215, 245], null],
  mount,
});
