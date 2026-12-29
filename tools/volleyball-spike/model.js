// Pure maths: body pose over time, contact point, ball flight. No graphics here.
// Axes: x forward to the net (net at x=0), y up, z to the hitter's right. Metres, seconds.
// t = 0 is the moment of contact.
export const G = 9.81, BALL_R = 0.105, CONTACT_X = -1.0, RUN = 1.05, BEST_OFF = 0.32;
export const DEFAULTS = { height: 1.75, jump: 0.5, net: 2.43, off: 0.32, dt: 0, ds: 0, spin: 6, power: 17, T: 1.6 };
// off: ball centre ahead of the hitting shoulder. dt > 0: jumped too early. ds > 0: swing started too late.

const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const mul = (a, k) => a.map(v => v * k);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = a => Math.hypot(...a);
const norm = a => mul(a, 1 / (len(a) || 1));
const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Monotone cubic (PCHIP) through [time, value...] keys: smooth, never overshoots.
function kf(keys, t) {
  const k = [];
  for (const q of keys) { if (!k.length || q[0] > k[k.length - 1][0] + 1e-4) k.push(q); }
  const n = k.length, dim = k[0].length - 1;
  if (t <= k[0][0]) return k[0].slice(1);
  if (t >= k[n - 1][0]) return k[n - 1].slice(1);
  let i = 0; while (t > k[i + 1][0]) i++;
  const slope = (j, d) => (k[j + 1][d] - k[j][d]) / (k[j + 1][0] - k[j][0]);
  const tan = (j, d) => {
    if (j === 0 || j === n - 1) return 0;
    const a = slope(j - 1, d), b = slope(j, d);
    return a * b <= 0 ? 0 : 2 * a * b / (a + b);
  };
  const h = k[i + 1][0] - k[i][0], s = (t - k[i][0]) / h, out = [];
  for (let d = 1; d <= dim; d++) out.push(herm(k[i][d], k[i + 1][d], tan(i, d) * h, tan(i + 1, d) * h, s));
  return out;
}
const herm = (a, b, ma, mb, s) =>
  a * (2 * s ** 3 - 3 * s * s + 1) + ma * (s ** 3 - 2 * s * s + s) + b * (3 * s * s - 2 * s ** 3) + mb * (s ** 3 - s * s);

// Two-bone IK: returns the middle joint and the (possibly clamped) end.
function ik(root, target, l1, l2, pole) {
  let v = add(target, root, -1), d = len(v);
  const max = (l1 + l2) * 0.9995, dir = norm(v);
  d = clamp(d, Math.abs(l1 - l2) + 0.01, max);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const p = norm(add(pole, dir, -dot(pole, dir)));
  return [add(add(root, dir, a), p, h), add(root, dir, d)];
}

export const riseTime = p => Math.sqrt(2 * Math.max(0.05, p.jump - 0.05) / G);
export const takeoff = p => -p.dt - riseTime(p);

// Arm angle from vertical that puts the ball `off` ahead of the shoulder.
export function armAngle(p) {
  const r = reach(p) + 0.06 * p.height;
  return Math.asin(clamp(p.off / Math.hypot(r, BALL_R), -0.95, 0.95)) - Math.atan2(BALL_R, r);
}
const reach = p => 0.332 * p.height * (1 - 4.2 * Math.max(0, p.ds));

function rawPose(p, t) {
  const H = p.height, u = H / 1.75, tu = riseTime(p), t0 = takeoff(p), tk = t - t0;
  const s = 0.53 * H, ank = 0.045 * H, v = G * tu, land = 2 * tu;
  // cocked moment; a late swing shortens it, an early one stretches it
  let Tc = clamp(-0.14 + p.ds, -0.4, -0.05); Tc = Math.max(Tc, t0 + 0.09);
  if (Tc > -0.04) Tc = -0.04;
  const mid = Math.max(t0 + 0.03, Math.min(t0 + 0.12, (t0 + Tc) / 2));

  const px = kf([[-RUN, -2.35], [-0.75, -1.95], [-0.30, -0.62], [-0.15, -0.28], [0, 0], [land, land], [land + 0.35, land + 0.1]], tk)[0];
  let py;
  if (tk < -0.22) py = kf([[-1.6, s - 0.02], [-RUN, s - 0.04], [-0.75, s - 0.05], [-0.45, s - 0.07], [-0.22, s - 0.2 * u]], tk)[0];
  else if (tk < 0) py = herm(s - 0.2 * u, s + 0.05, 0, v * 0.22, (tk + 0.22) / 0.22);
  else if (tk < land) py = s + 0.05 + v * tk - G * tk * tk / 2;
  else if (tk < land + 0.18) py = herm(s + 0.05, s - 0.2 * u, -v * 0.18, 0, (tk - land) / 0.18);
  else py = kf([[0.18, s - 0.2 * u], [0.6, s - 0.02]], tk - land)[0];
  const pelvis = [px, py, 0];

  const K = (rows, x) => kf(rows.sort((a, b) => a[0] - b[0]), x);
  const [lean] = K([[t0 - RUN - 0.3, 0.12], [t0 - 0.8, 0.25], [t0 - 0.25, 0.42], [t0, 0.02], [Tc, -0.24], [0, 0.08], [0.14, 0.42], [t0 + land + 0.2, 0.35], [t0 + land + 0.6, 0.08]], t);
  const [yaw] = K([[t0 - 0.6, 0], [t0 - 0.15, 0.45], [Tc, 1.0], [0, -0.12], [0.13, -0.6], [0.6, 0]], t);
  const [hyaw] = K([[t0 - 0.6, 0], [t0 - 0.15, 0.5], [Tc, 0.5], [Tc * 0.4, 0], [0.13, -0.25], [0.6, 0]], t);
  const [tilt] = K([[t0, 0], [Tc, 0.12], [0, 0.5], [0.16, 0.05]], t);

  const neck = add(pelvis, norm([Math.sin(lean), Math.cos(lean), -0.35 * Math.sin(tilt)]), 0.29 * H);
  const ax = [-Math.sin(yaw) * Math.cos(tilt), Math.sin(tilt), Math.cos(yaw) * Math.cos(tilt)];
  const hx = [-Math.sin(hyaw), 0, Math.cos(hyaw)];
  const shR = add(neck, ax, 0.115 * H), shL = add(neck, ax, -0.115 * H);
  const hipR = add(pelvis, hx, 0.055 * H), hipL = add(pelvis, hx, -0.055 * H);
  const head = add(neck, [Math.sin(lean * 0.5) * 0.115 * H, 0.115 * H, -0.02 * tilt]);

  // arms: wrist relative to shoulder
  const phi = armAngle(p), R = reach(p), d = [Math.sin(phi), Math.cos(phi), 0];
  const hang = [0.08, -0.54, 0.05], end = Math.max(0.5, t0 + land + 0.4);
  const S = (time, x, y, z) => [time, x * u, y * u, z * u];
  const wr = K([S(t0 - 1.2, ...hang), S(t0 - 0.6, -0.15, -0.5, 0.08), S(t0 - 0.27, -0.42, -0.32, 0.1), S(t0 - 0.02, 0.32, -0.28, 0.05),
    S(mid, 0.28, 0.24, 0.08), S(Tc, -0.2, 0.2, 0.2), S(Tc * 0.45, -0.24, 0.26, 0.06), [0, d[0] * R, d[1] * R, 0],
    S(0.055, 0.47, 0.18, -0.06), S(0.12, 0.42, -0.24, -0.16), S(0.22, 0.14, -0.42, -0.26), S(end, ...hang)], t);
  const pr = K([[t0 - 1.2, -1, 0, 0.3], [t0 - 0.27, -0.5, 0.6, 0.2], [t0 - 0.02, -0.5, -0.8, 0.3], [mid, 0.1, -0.5, 0.8],
    [Tc, -0.55, 0.3, 0.8], [Tc * 0.45, 0.45, 0.5, 0.6], [0, 0.6, 0.2, 0.5], [0.12, 0.2, 0.2, 0.9], [end, -1, 0, 0.3]], t);
  const wl = K([S(t0 - 1.2, 0.08, -0.54, -0.05), S(t0 - 0.6, -0.12, -0.5, -0.08), S(t0 - 0.27, -0.42, -0.32, -0.1), S(t0 - 0.02, 0.34, -0.2, 0),
    S(mid, 0.3, 0.4, -0.02), S(Tc, 0.3, 0.46, 0), S(0, 0.24, -0.16, 0.05), S(0.13, 0.05, -0.36, 0), S(end, 0.08, -0.54, -0.05)], t);
  const pl = K([[t0 - 1.2, -1, 0, -0.3], [t0 - 0.27, -0.5, 0.6, -0.2], [t0 - 0.02, -0.5, -0.8, -0.3], [mid, 0.1, -0.5, -0.8], [0, -0.3, -0.3, -0.9], [end, -1, 0, -0.3]], t);
  const [elR, wrR] = ik(shR, add(shR, wr), 0.186 * H, 0.146 * H, pr);
  const [elL, wrL] = ik(shL, add(shL, wl), 0.186 * H, 0.146 * H, pl);
  // hand continues the forearm, laid back when cocked, folding over the ball after contact
  const fd = norm(add(wrR, elR, -1)), [flex] = K([[Tc, -0.5], [0, 0], [0.05, 0.6], [0.25, 0.1]], t);
  const fn = norm([fd[1], -fd[0], 0]);
  const hd = norm(lerp(add(fd, fn, flex), d, Math.exp(-((t / 0.02) ** 2))));
  const palmR = add(wrR, hd, 0.06 * H), tipR = add(wrR, hd, 0.105 * H);
  const tipL = add(wrL, norm(add(wrL, elL, -1)), 0.1 * H);

  // legs
  const step = (rows) => { // rows: [liftoff, plant, xFrom, xTo]
    let x = rows[0][2], y = ank;
    for (const [a, b, x0, x1] of rows) {
      if (tk >= b) x = x1;
      else if (tk > a) { const q = (tk - a) / (b - a), e = q * q * (3 - 2 * q); x = x0 + (x1 - x0) * e; y = ank + 0.16 * Math.sin(Math.PI * q); break; }
      else break;
    }
    return [x, y + 0.05 * clamp((tk + 0.09) / 0.09, 0, 1)];
  };
  const fl = [[-RUN, -0.75, -2.15, -1.62], [-0.42, -0.13, -1.62, 0.1]], fr = [[-0.8, -0.3, -2.5, -0.2]];
  const foot = (rows, side, bend) => {
    const z = side * 0.085 * H;
    if (tk <= 0) { const q = step(rows); return [q[0], q[1], z]; }
    const q = step(rows), a = s + 0.05 - ank - 0.05, lx = land + 0.06;
    if (tk >= land) return [lx + side * 0.05, ank + 0.05 * clamp(1 - (tk - land) / 0.06, 0, 1), z];
    const [rx, ry] = kf([[0, q[0], q[1] - (s + 0.05)], [tu * 0.75, -0.3 * bend * u, -0.68 * u], [tu, -0.24 * bend * u, -0.72 * u], [land - 0.08, 0.03, -0.96 * a], [land, 0.06 + side * 0.05, -a]], tk);
    return [px + rx, py + ry, z];
  };
  const fR = foot(fr, 1, 1.35), fL = foot(fl, -1, 0.9), knee = [1, 0.1, 0];
  const [knR, anR] = ik(hipR, fR, 0.245 * H, 0.246 * H, add(knee, [0, 0, 0.15]));
  const [knL, anL] = ik(hipL, fL, 0.245 * H, 0.246 * H, add(knee, [0, 0, -0.15]));
  return { pelvis, neck, head, shR, shL, hipR, hipL, elR, wrR, palmR, tipR, elL, wrL, tipL, knR, anR, knL, anL, shoulderAxis: ax, hipAxis: hx, air: tk > 0 && tk < land };
}

const POINTS = ['pelvis', 'neck', 'head', 'shR', 'shL', 'hipR', 'hipL', 'elR', 'wrR', 'palmR', 'tipR', 'elL', 'wrL', 'tipL', 'knR', 'anR', 'knL', 'anL'];
// Ball centre at contact, before the body is shifted into place.
function rawContact(p) {
  const q = rawPose(p, 0), phi = armAngle(p);
  return add(q.palmR, [Math.cos(phi), -Math.sin(phi), 0], BALL_R);
}
export function shiftFor(p) { const c = rawContact(p); return [CONTACT_X - c[0], 0, -c[2]]; }
export function pose(p, t, shift = shiftFor(p)) {
  const q = rawPose(p, t);
  for (const k of POINTS) q[k] = add(q[k], shift);
  return q;
}
export function contactPoint(p) { return [CONTACT_X, rawContact(p)[1], 0]; }

// SIMPLIFIED hit model: tuned to behave like coaching experience, not measured.
export function strike(p) {
  const phi = armAngle(p) * 180 / Math.PI, late = Math.max(0, p.ds), early = Math.max(0, -p.ds);
  // from the good spot the hand can aim as steep as this reach allows; missing the spot bends that angle
  const down = aim(p).down + 0.6 * (phi - armAngle({ ...p, off: BEST_OFF, ds: 0 }) * 180 / Math.PI) - late * 170;
  const f = clamp(1 - ((p.off - BEST_OFF) / 0.62) ** 2, 0.4, 1) * clamp(1 - late / 0.13, 0.3, 1) * clamp(1 - early / 0.28, 0.35, 1) * clamp(1 - (p.dt / 0.34) ** 2, 0.4, 1);
  return { down, speed: Math.max(5, aim(p).speed * f), quality: f, spin: p.spin * clamp(f, 0.2, 1) };
}

// Real flight physics: gravity, air drag, Magnus force from topspin.
export function fly(c, st, net) {
  const a = -st.down * Math.PI / 180, dt = 0.004, w = st.spin * 2 * Math.PI, kA = 0.5 * 1.2 * Math.PI * BALL_R ** 2 / 0.27;
  let x = c[0], y = c[1], vx = st.speed * Math.cos(a), vy = st.speed * Math.sin(a), t = 0, clear = null;
  const path = [[0, x, y, 0]]; let result = 'in', hitNet = false;
  while (t < 4 && y > BALL_R) {
    const v = Math.hypot(vx, vy), cd = 0.3, cl = Math.min(0.35, v > 0 ? w * BALL_R / v : 0);
    const ox = x, oy = y;
    vx += (-kA * cd * v * vx + kA * cl * v * vy) * dt;
    vy += (-G - kA * cd * v * vy - kA * cl * v * vx) * dt;
    x += vx * dt; y += vy * dt; t += dt;
    if (!hitNet && ox < 0 && x >= 0) clear = oy + (y - oy) * (-ox / (x - ox)) - BALL_R - net;
    if (!hitNet && ox < -BALL_R && x >= -BALL_R && y - BALL_R < net && y > net - 1.1) { hitNet = true; vx = -0.6; vy *= 0.2; w && (st = { ...st }); x = -BALL_R; clear = y - BALL_R - net; }
    path.push([t, x, y, 0]);
  }
  if (hitNet || x < 0) result = 'net'; else if (x > 9 + BALL_R) result = 'out';
  return { path, result, land: x, time: t, clear: clear ?? -1 };
}
export function shot(p) { const c = contactPoint(p), st = strike(p); return { c, ...st, ...fly(c, st, p.net) }; }

// Best clean hit for this body: the hardest one that clears the tape by 10 cm and lands in with
// normal topspin, and its launch angle (degrees below horizontal; negative = slightly upwards).
// A low contact point has to give up some speed, as in real life.
const aimCache = new Map();
function aim(p) {
  const key = [p.height, p.jump, p.net, p.power].join();
  if (!aimCache.has(key)) {
    const c = contactPoint({ ...p, off: BEST_OFF, dt: 0, ds: 0 }); let best;
    for (let speed = p.power; speed >= 8; speed -= 0.5) {
      let down = 25; const f = () => fly(c, { down, speed, spin: DEFAULTS.spin }, p.net);
      while (down > -30 && f().clear < 0.1) down -= 0.25;
      best = { down, speed }; if (f().land < 8.7) break;
    }
    aimCache.set(key, best);
  }
  return aimCache.get(key);
}

// The set: a parabola from the setter's hands to the contact point.
export function setBall(c, T, t) {
  const from = [-0.7, 2.1, 3.4], k = (t + T) / T, v = (c[1] - from[1] + G * T * T / 2) / T, q = t + T;
  if (q <= 0) return from;
  return [from[0] + (c[0] - from[0]) * k, Math.max(BALL_R, from[1] + v * q - G * q * q / 2), from[2] + (c[2] - from[2]) * k];
}
export const setApex = (c, T) => { const v = (c[1] - 2.1 + G * T * T / 2) / T; return 2.1 + v * v / (2 * G); };
