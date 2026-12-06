/**
 * Doors: a venue front on a plinth, a wall with double doors under a canopy,
 * and a roped queue lane in front with the bitten pin first in line. The
 * closer the pointer comes to the doors, the wider they swing open towards the
 * queue, each on its own spring, and the pin steps up to the threshold; far away
 * they rest a little ajar. The pin and the doors share the bright edge once they
 * stand more than half open. The slider is how far they open, in degrees.
 *
 * The pattern: a continuous answer. A falloff by distance on the ground plane,
 * springs, and a rest that already says "nearly time".
 */
const {
  Cam, clamp, facing, fit, open, poly, prism, proj, rad, rings, seg, unproj,
  spring, stepS, disposer, mk, pointer, put, register, solid,
} = HL;

const EXT = 104, CX = EXT / 2, OW = 40, DH = 32, WH = 44, WT = 6, PB = 5;
const REST = 12, NEAR = 8, FAR = 70, POSTS = [26, 40, 54, 68], LANE = 15, PIN_Y = [23, 12];
const PR = 6.5, PH = 16, BITES = [28, 52, 76], BR = 1.8, HOVER = 2;

/** The bitten pin in its own upright plane, tip at the origin, as in the city. */
function pinShape() {
  const beta = Math.asin(PR / PH), pts = [];
  const gam = Math.atan2(PR * Math.cos(beta), PH - PR * Math.sin(beta)), rt = 1, d = rt / Math.sin(gam);
  for (let k = 0; k <= 8; k++) {
    const ph = Math.PI + gam + (k / 8) * (Math.PI - 2 * gam);
    pts.push([rt * Math.cos(ph), d + rt * Math.sin(ph)]);
  }
  for (let k = 0; k <= 72; k++) {
    const th = -beta + (k / 72) * (Math.PI + 2 * beta);
    pts.push([PR * Math.cos(th), PH + PR * Math.sin(th)]);
  }
  const bites = BITES.map((a) => [(PR + 0.5) * Math.cos(rad(a)), PH + (PR + 0.5) * Math.sin(rad(a))]);
  return pts.map(([u, v]) => {
    for (const [bu, bv] of bites) {
      const r = Math.hypot(u - bu, v - bv);
      if (r < BR) return [bu + ((u - bu) / r) * BR, bv + ((v - bv) / r) * BR];
    }
    return [u, v];
  });
}

/** A door's outline in its own plane: s along from the hinge, z up; corners rounded by small arcs. */
function doorShape(w) {
  const r = 1.4, pts = [];
  const corner = (cx, cz, a0) => { for (let k = 0; k <= 3; k++) { const a = rad(a0 + k * 30); pts.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]); } };
  corner(r, r, 180); corner(w - r, r, 270); corner(w - r, DH - r, 0); corner(r, DH - r, 90);
  return pts;
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let MAXA = value;
  const C = Cam(45, 0.5, 1.95);
  fit(C, [[-6, -WT - 6, -PB], [EXT + 6, POSTS[3] + 8, -PB], [EXT + 6, -WT - 6, -PB], [-6, POSTS[3] + 8, -PB], [-6, -WT, WH], [EXT, -WT, WH]], 200, 168);
  const P = proj(C), front = facing(C), S2 = Math.SQRT1_2;
  const x0 = CX - OW / 2, x1 = CX + OW / 2, half = OW / 2;

  const g = mk("g", {}, svg);
  const [pr, pi] = rings(-6, -WT - 6, EXT + 6, POSTS[3] + 8, 8, 2);
  put(solid(g), prism(P, front, pr, pi, -PB, 0));

  // The wall, in three solids: left of the doorway, right of it, and the lintel over it.
  for (const [a, b, z0, z1] of [[0, x0, 0, WH], [x0, x1, DH, WH], [x1, EXT, 0, WH]]) {
    const [ring, inner] = rings(a, -WT, b, 0, 1.6, 0.9);
    put(solid(g), prism(P, front, ring, inner, z0, z1));
  }
  // The dark of the doorway, a plate set back in the opening.
  mk("path", { d: poly([P(x0, -WT + 1, 0), P(x1, -WT + 1, 0), P(x1, -WT + 1, DH), P(x0, -WT + 1, DH)]), class: "lo" }, g);

  const shape = doorShape(half - 0.4);
  const doors = [-1, 1].map((side) => {
    const grp = mk("g", {}, g);
    return {
      side, hinge: side < 0 ? x0 : x1, sp: spring(REST, { eps: 0.05 }), drawn: NaN,
      back: mk("path", { class: "lo" }, grp), face: mk("path", { class: "sil" }, grp), bar: mk("path", { class: "nf" }, grp),
    };
  });

  // The canopy over the doors, reaching out over the head of the queue.
  const [cr, ci] = rings(x0 - 6, -WT, x1 + 6, 7, 1.6, 0.9);
  const canopy = solid(g);
  put(canopy, prism(P, front, cr, ci, WH - 6, WH - 4));
  const doorsEnd = canopy.g;

  // The queue lane: two rows of posts with a rope sagging between each pair, and the pin first in line.
  const items = [];
  for (const px of [CX - LANE, CX + LANE]) {
    POSTS.forEach((py, i) => {
      items.push({ key: px + py, draw: (parent) => { const [r, n] = rings(px - 1.6, py - 1.6, px + 1.6, py + 1.6, 1.6, 0.5); put(solid(parent), prism(P, front, r, n, 0, 13)); } });
      if (i) {
        const qy = POSTS[i - 1], pts = [];
        for (let k = 0; k <= 10; k++) { const t = k / 10; pts.push(P(px, qy + (py - qy) * t, 12 - 3.2 * Math.sin(Math.PI * t))); }
        items.push({ key: px + py - 0.5, draw: (parent) => mk("path", { d: open(pts), class: "nf" }, parent) });
      }
    });
  }
  items.sort((a, b) => a.key - b.key).forEach((it) => { it.g = mk("g", {}, g); it.draw(it.g); });

  // The pin: first in line, it steps up to the threshold as the doors open. Its path stays clear of both doors
  // at every angle, and it is always nearer than they and the canopy are, so it paints after them.
  const pinPts = pinShape(), pinG = mk("g", {}, g);
  const pinBack = mk("path", { class: "lo" }, pinG), pinFace = mk("path", { class: "hi" }, pinG);
  let pinDrawn = NaN, anchor;
  function drawPin(y) {
    if (y === pinDrawn) return;
    pinDrawn = y;
    const w = (u, v) => P(CX + u * S2, y - u * S2, HOVER + v), b = (u, v) => P(CX + u * S2 - 1.4 * S2, y - u * S2 - 1.4 * S2, HOVER + v);
    pinBack.setAttribute("d", poly(pinPts.map(([u, v]) => b(u, v))));
    pinFace.setAttribute("d", poly(pinPts.map(([u, v]) => w(u, v))));
    let after = null;
    for (const it of items) if (it.key <= CX + y) after = it;
    if (after !== anchor) { anchor = after; (after ? after.g : doorsEnd).after(pinG); }
  }

  function drawDoor(d) {
    const a = d.sp.x;
    if (a === d.drawn) return;
    d.drawn = a;
    // along the door from its hinge, and its normal towards the wall it closes into
    const dx = -d.side * Math.cos(rad(a)), dy = Math.sin(rad(a)), nx = -d.side * dy, ny = d.side * dx;
    const W = (s, z) => P(d.hinge + dx * s, dy * s, z);
    const Bk = (s, z) => P(d.hinge + dx * s + nx * 1.2, dy * s + ny * 1.2, z);
    d.back.setAttribute("d", poly(shape.map(([s, z]) => Bk(s, z))));
    d.face.setAttribute("d", poly(shape.map(([s, z]) => W(s, z))));
    d.bar.setAttribute("d", seg(W(half * 0.45, 11), W(half - 2.5, 11)));
  }

  const B = register(stage, (dt) => {
    let m = false;
    for (const d of doors) { if (stepS(d.sp, dt)) m = true; drawDoor(d); }
    const t = clamp((doors[0].sp.x - REST) / Math.max(1, MAXA - REST), 0, 1);
    drawPin(PIN_Y[0] + (PIN_Y[1] - PIN_Y[0]) * t);
    const lit = doors[0].sp.x > (REST + MAXA) / 2;
    doors.forEach((d) => d.face.classList.toggle("hi", lit));
    return m;
  });
  bag.add(B.unregister);

  /** How far open, 0 to 1, for a pointer on the ground: full within NEAR of the doorway, nothing past FAR. */
  function aim(p) {
    if (!p) { doors.forEach((d) => { d.sp.t = REST; }); read.textContent = "rest"; B.wake(); return; }
    const dist = Math.hypot(p[0] - CX, Math.max(0, p[1]));
    const t = clamp(1 - (dist - NEAR) / (FAR - NEAR), 0, 1);
    const a = REST + (MAXA - REST) * t * t * (3 - 2 * t);
    doors.forEach((d) => { d.sp.t = a; });
    read.textContent = `${Math.round(a)}°`;
    B.wake();
  }

  bag.add(pointer(stage, { move: (pt) => aim(unproj(C, pt[0], pt[1], 0)), leave: () => aim(null) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { MAXA = v; },
    destroy: bag.dispose,
  };
}

hairline({
  name: "doors",
  means: "Venue doors with the bitten pin first in the queue: the nearer the pointer, the wider they open and the closer the pin steps.",
  rules: [3, 4, 5, 8, 9],
  range: [60, 90, 110],
  tour: [[200, 250], [200, 190], [150, 150], null],
  mount,
});
