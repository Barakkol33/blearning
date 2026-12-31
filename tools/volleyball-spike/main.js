import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import * as M from './model.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), V = a => new THREE.Vector3(...a);
const L = (he, en) => I18N.lang === 'en' ? en : he; // I18N: i18n.js, inlined before this bundle
const T0 = -1.95, T1 = 1.25;

// ---------- state ----------
const P = { ...M.DEFAULTS };
try { Object.assign(P, JSON.parse(localStorage.getItem('spike-body') || '{}')); } catch {}
const S = { t: T0, playing: true, rate: 0.35, view: 'side', ghost: false, aids: true, sound: false, hold: 0, game: null };
let R, shift, ideal, idealShift, idealShot;

// ---------- scene ----------
const canvas = $('#gl'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
const PHONE = matchMedia('(pointer: coarse)').matches;
renderer.setPixelRatio(Math.min(devicePixelRatio, PHONE ? 1.75 : 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#d5e4e3'); scene.fog = new THREE.Fog('#d5e4e3', 16, 42);
const cam = new THREE.PerspectiveCamera(42, 1, 0.03, 80), orbit = new OrbitControls(cam, canvas);
orbit.enableDamping = true; orbit.maxPolarAngle = 1.62; orbit.minDistance = 1.2; orbit.maxDistance = 16; orbit.enablePan = false;
canvas.style.touchAction = 'pan-y'; // OrbitControls sets 'none', which would stop a finger on the scene from scrolling the page
scene.add(new THREE.HemisphereLight('#ffffff', '#c98a63', 1.9));
const sun = new THREE.DirectionalLight('#fff6e6', 2.3); sun.position.set(-4, 9, 5); sun.castShadow = true;
sun.shadow.mapSize.set(PHONE ? 1024 : 2048, PHONE ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -9, right: 11, top: 9, bottom: -9 }); sun.shadow.radius = 4; scene.add(sun);

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o });
const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); scene.add(b); return b; };
box(60, 0.1, 40, mat('#2f7f80'), 0, -0.06, 0).receiveShadow = true;
const court = box(18, 0.02, 9, mat('#dd8450'), 0, -0.005, 0); court.receiveShadow = true;
const line = mat('#fff');
for (const x of [-8.975, -3, 0, 3, 8.975]) box(0.05, 0.004, 9, line, x, 0.007, 0);
for (const z of [-4.475, 4.475]) box(18, 0.004, 0.05, line, 0, 0.007, z);
// The post and antenna nearest the side camera are left out: they would hide the hitter.
const net = new THREE.Group(); scene.add(net);
{
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.strokeStyle = '#26343a'; g.lineWidth = 5; g.strokeRect(0, 0, 64, 64);
  const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(95, 10);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 1), new THREE.MeshBasicMaterial({ map: tx, transparent: true, side: THREE.DoubleSide, opacity: 0.75, depthWrite: false }));
  mesh.rotation.y = Math.PI / 2; mesh.position.y = -0.5; net.add(mesh);
  const part = (geo, m, y, z = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(0, y, z); q.castShadow = true; net.add(q); };
  part(new THREE.BoxGeometry(0.02, 0.07, 9.5), line, -0.035); part(new THREE.BoxGeometry(0.02, 0.05, 9.5), line, -0.975);
  for (const z of [-4.5]) part(new THREE.CylinderGeometry(0.01, 0.01, 1.8), mat('#d03a2b'), -0.1, z);
  for (const z of [-5.2]) part(new THREE.CylinderGeometry(0.05, 0.05, 2.6), mat('#e8eceb'), -1.2, z);
}

function ballMesh() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#f7cf2e'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#1d4fa3';
  for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.bezierCurveTo(i * 128 + 90, 90, i * 128 - 30, 170, i * 128 + 60, 256); g.lineTo(i * 128 + 120, 256); g.bezierCurveTo(i * 128 + 30, 170, i * 128 + 150, 90, i * 128 + 60, 0); g.fill(); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.SphereGeometry(M.BALL_R, 32, 24), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.55 })); m.castShadow = true; scene.add(m); return m;
}
const ball = ballMesh();

// ---------- player ----------
const UP = new THREE.Vector3(0, 1, 0);
class Player {
  constructor(ghost) {
    this.g = new THREE.Group(); scene.add(this.g); this.ghost = ghost; this.parts = {};
    const m = (c, o) => ghost ? new THREE.MeshStandardMaterial({ color: '#12a06a', transparent: true, opacity: 0.28, depthWrite: false }) : mat(c, o);
    const skin = m('#c98f6b'), hit = m('#e4502a'), shirt = m('#23508f'), shorts = m('#1b2a3a'), sock = m('#f3f1ea'), hair = m('#3a2a20');
    const add = (k, mesh) => { mesh.castShadow = !ghost; this.g.add(mesh); this.parts[k] = mesh; };
    const bone = (k, r0, r1, mt) => add(k, new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, 1, 18), mt));
    const ballJ = (k, r, mt) => add(k, new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mt));
    for (const s of ['R', 'L']) {
      const a = s === 'R' ? hit : skin;
      bone('ua' + s, 0.052, 0.042, a); bone('fa' + s, 0.041, 0.03, a); ballJ('sh' + s, 0.068, shirt); ballJ('el' + s, 0.043, a); ballJ('wr' + s, 0.031, a);
      add('ha' + s, new THREE.Mesh(new THREE.BoxGeometry(0.03, 1, 0.085), a));
      bone('th' + s, 0.083, 0.058, shorts); bone('sn' + s, 0.056, 0.038, sock); ballJ('hip' + s, 0.088, shorts); ballJ('kn' + s, 0.06, skin);
      add('ft' + s, new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.075, 0.095), m('#fafafa')));
    }
    add('torso', new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.36, 1, 28), shirt)); add('pel', new THREE.Mesh(new THREE.SphereGeometry(1, 22, 16), shorts));
    bone('nk', 0.05, 0.046, skin); ballJ('head', 0.108, skin); ballJ('hair', 0.112, hair); ballJ('nose', 0.018, skin);
  }
  seg(k, a, b) { const m = this.parts[k], va = V(a), vb = V(b), d = vb.clone().sub(va), l = d.length(); m.position.copy(va).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UP, d.divideScalar(l || 1)); m.scale.set(1, l, 1); }
  set(q, look) {
    const p = this.parts; this.q = q;
    for (const s of ['R', 'L']) {
      this.seg('ua' + s, q['sh' + s], q['el' + s]); this.seg('fa' + s, q['el' + s], q['wr' + s]); this.seg('ha' + s, q['wr' + s], q['tip' + s]);
      this.seg('th' + s, q['hip' + s], q['kn' + s]); this.seg('sn' + s, q['kn' + s], q['an' + s]);
      for (const j of ['sh', 'el', 'wr', 'hip', 'kn']) p[j + s].position.fromArray(q[j + s]);
      const f = p['ft' + s], sh = V(q['kn' + s]).sub(V(q['an' + s])), pitch = q.air ? -0.75 : clamp(-(sh.x) * 0.9, -0.5, 0.1);
      f.rotation.set(0, 0, pitch); f.position.fromArray(q['an' + s]).add(new THREE.Vector3(0.07 * Math.cos(pitch), -0.04 + 0.07 * Math.sin(pitch) * 0.6, 0));
      if (!q.air) f.position.y = Math.max(f.position.y, 0.045);
    }
    const spine = V(q.neck).sub(V(q.pelvis)), y = spine.clone().normalize(), z = V(q.shoulderAxis); z.addScaledVector(y, -z.dot(y)).normalize();
    const b = new THREE.Matrix4().makeBasis(y.clone().cross(z), y, z);
    p.torso.quaternion.setFromRotationMatrix(b); p.torso.position.fromArray(q.pelvis).addScaledVector(spine, 0.52); p.torso.scale.set(0.235, spine.length() * 1.02, 0.37);
    p.pel.quaternion.copy(p.torso.quaternion); p.pel.position.fromArray(q.pelvis); p.pel.scale.set(0.115, 0.115, 0.155);
    this.seg('nk', q.neck, q.head); p.head.position.fromArray(q.head);
    const f = look.clone().sub(p.head.position).normalize();
    p.hair.position.copy(p.head.position).addScaledVector(f, -0.022).add(new THREE.Vector3(0, 0.02, 0)); p.nose.position.copy(p.head.position).addScaledVector(f, 0.112);
    this.face = f;
  }
  headVisible(v) { for (const k of ['head', 'hair', 'nose', 'nk']) this.parts[k].visible = v; }
}
const me = new Player(false), ghost = new Player(true);

// ---------- teaching aids ----------
const aids = new THREE.Group(); scene.add(aids);
const basic = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o === 1 });
const tube = (c, r, o) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 8), basic(c, o)); aids.add(m); m.between = (a, b) => { const d = b.clone().sub(a), l = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UP, d.normalize()); m.scale.set(1, Math.max(l, 1e-3), 1); }; return m; };
const plumb = tube('#ffffff', 0.008, 0.9), gap = tube('#e4502a', 0.014, 1);
const sweet = new THREE.Mesh(new THREE.TorusGeometry(M.BALL_R * 1.25, 0.012, 10, 40), basic('#12a06a')); aids.add(sweet);
const dots = (n, r, c, o) => { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 8, 6), basic(c, o), n); m.frustumCulled = false; scene.add(m); return m; };
const setDots = dots(44, 0.018, '#ffffff', 0.85), outDots = dots(70, 0.026, '#e4502a', 0.9), okDots = dots(70, 0.02, '#12a06a', 0.75), trail = dots(26, 0.034, '#ffffff', 0.85);
const tmp = new THREE.Object3D(), col = new THREE.Color();
const place = (m, i, p, s = 1) => { tmp.position.set(p[0], p[1], p[2] || 0); tmp.scale.setScalar(p ? s : 0); tmp.updateMatrix(); m.setMatrixAt(i, tmp.matrix); };
const flightAt = (r, t) => { const i = clamp(t / 0.004, 0, r.path.length - 1), a = r.path[Math.floor(i)], b = r.path[Math.ceil(i)], k = i % 1; return [1, 2, 3].map(d => a[d] + (b[d] - a[d]) * k); };
const paintFlight = (m, r) => { for (let i = 0; i < 70; i++) place(m, i, flightAt(r, r.time * i / 69)); m.instanceMatrix.needsUpdate = true; };
const landing = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.24, 32), new THREE.MeshBasicMaterial({ color: '#e4502a', side: THREE.DoubleSide })); landing.rotation.x = -Math.PI / 2; scene.add(landing);

// ---------- verdict ----------
const cm = v => Math.round(Math.abs(v) * 100);
function verdict() {
  const dOff = P.off - M.BEST_OFF, w = [['late', Math.max(0, P.ds) / 0.05], ['hang', Math.max(0, -P.ds) / 0.1], ['above', Math.max(0, -dOff) / 0.14], ['far', Math.max(0, dOff) / 0.14], ['early', Math.max(0, P.dt) / 0.11], ['lateJump', Math.max(0, -P.dt) / 0.11]].sort((a, b) => b[1] - a[1]);
  const lost = cm(idealShot.c[1] - R.c[1]), why = {
    above: L('הכדור מעל הראש או מאחוריו. היד פוגשת אותו כשהיא עדיין עולה וכף היד פונה למעלה, ולכן הוא יוצא רך וגבוה.', 'The ball is overhead or behind you. The hand meets it while still rising, palm facing up, so it comes out soft and high.'),
    far: L('הכדור רחוק מדי לפנים. היד כבר בירידה, נקודת הפגיעה נמוכה והכדור נמשך אל הרשת.', 'The ball is too far in front. The hand is already coming down, contact is low and the ball is dragged into the net.'),
    late: L('התנופה התחילה מאוחר. הכדור הגיע לפני שהמרפק התיישר: נגיעה נמוכה, קרובה לראש, ובלי מהירות.', 'The swing started late. The ball arrived before the elbow straightened: contact is low, close to the head, and has no speed.'),
    hang: L('היד יצאה מוקדם מדי וכבר איבדה מהירות. במקום הצלפה יוצאת דחיפה.', 'The arm left too early and has already lost speed. You get a push instead of a whip.'),
    early: L(`קפיצה מוקדמת, והגוף כבר בדרך למטה: אבדו ${lost} ס״מ של גובה.`, `Early jump, so the body is already on its way down: ${lost} cm of height lost.`),
    lateJump: L(`קפיצה מאוחרת, והגוף עדיין בדרך למעלה: הפגיעה נמוכה ב־${lost} ס״מ מהאפשרי.`, `Late jump, so the body is still on its way up: contact is ${lost} cm lower than it could be.`),
  };
  if (w[0][1] < 0.6) {
    if (R.result === 'out') return ['bad', L('הפגיעה טובה, אבל הכדור ארוך. חסר סיבוב קדימה שיפיל אותו לתוך המגרש.', 'Good contact, but the ball goes long. It needs topspin to drop it into the court.')];
    if (R.result === 'net') return ['bad', L('כמעט. הסטייה קטנה, אבל בגובה הזה אין מרווח מעל הרשת.', 'Almost. You are only slightly off, but at this height there is no margin over the net.')];
    return ['good', L('זו החבטה: הכדור לפנים, היד ישרה ומהירה.', 'That’s the hit: ball in front, arm straight and fast.') + (R.down > 1 ? '' : L(' שימו לב שהוא יוצא כמעט ישר, והסיבוב מוריד אותו.', ' Notice that it leaves almost flat, and the spin brings it down.'))];
  }
  return ['bad', why[w[0][0]]];
}

function rebuild() {
  shift = M.shiftFor(P); R = M.shot(P); ideal = { ...P, off: M.BEST_OFF, dt: 0, ds: 0 }; idealShift = M.shiftFor(ideal); idealShot = M.shot(ideal);
  net.position.y = P.net; paintFlight(outDots, R); paintFlight(okDots, idealShot);
  for (let i = 0; i < 44; i++) place(setDots, i, M.setBall(R.c, P.T, -P.T + P.T * i / 43)); setDots.instanceMatrix.needsUpdate = true;
  landing.position.set(R.land, 0.02, 0);
  const good = R.result === 'in'; outDots.material.color.set(good ? '#f4c21f' : '#e4502a'); landing.material.color.set(good ? '#f4c21f' : '#e4502a');
  sweet.position.fromArray(idealShot.c);
  const [cls, text] = verdict(); $('#verdict').className = cls; $('#verdict').textContent = text;
  $('#o-h').textContent = R.c[1].toFixed(2) + L(' מ׳', ' m'); $('#o-v').textContent = Math.round(R.speed * 3.6) + L(' קמ״ש', ' km/h');
  $('#o-a').textContent = Math.abs(R.down) < 1 ? L('ישר', 'flat') : Math.abs(R.down).toFixed(0) + '° ' + (R.down > 0 ? L('למטה', 'down') : L('למעלה', 'up'));
  $('#o-r').textContent = R.result === 'net' ? L('ברשת', 'in the net') : R.result === 'out' ? L('בחוץ', 'out') : L('בפנים, ', 'in, ') + R.land.toFixed(1) + L(' מ׳', ' m');
  for (const i of $$('input[data-k]')) { const k = i.dataset.k; i.value = P[k] * (+i.dataset.mul || 1); label(i); }
  $('#net').value = P.net;
  for (const b of $$('.presets [data-preset]')) b.setAttribute('aria-pressed', same(b.dataset.preset));
}
const secs = (v, early) => (Math.abs(v) / 100).toFixed(2) + (early ? L(' שנ׳ מוקדם', ' s early') : L(' שנ׳ מאוחר', ' s late'));
const fmt = {
  off: v => v < 3 ? (v > -3 ? L('מעל הכתף', 'above the shoulder') : L(`${-v} ס״מ מאחור`, `${-v} cm behind`)) : L(`${v} ס״מ לפנים`, `${v} cm in front`), dt: v => Math.abs(v) < 3 ? L('בדיוק בשיא', 'right at the peak') : secs(v, v > 0),
  ds: v => Math.abs(v) < 1 ? L('בזמן', 'on time') : secs(v, v < 0), height: v => v + L(' ס״מ', ' cm'), jump: v => v + L(' ס״מ', ' cm'), spin: v => v < 1 ? L('בלי', 'none') : v + L(' סיבובים בשנייה', v === 1 ? ' turn per second' : ' turns per second'),
};
const label = i => { i.nextElementSibling.textContent = fmt[i.dataset.k](Math.round(+i.value)); };
const PRESETS = { good: {}, above: { off: 0.02 }, late: { ds: 0.06, off: 0.2 }, hang: { ds: -0.15 }, early: { dt: 0.18 }, far: { off: 0.54 } };
const wanted = n => ({ off: M.BEST_OFF, dt: 0, ds: 0, ...PRESETS[n] }), same = n => Object.entries(wanted(n)).every(([k, v]) => Math.abs(P[k] - v) < 0.004);
function preset(n) { stopGame(); Object.assign(P, wanted(n)); rebuild(); S.t = T0 + 0.35; S.hold = 0; play(true); }

// ---------- sound ----------
let ac; const beep = (f, d, v) => {
  if (!S.sound) return; ac ||= new AudioContext(); const n = ac.sampleRate * d, b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0);
  for (let i = 0; i < n; i++) a[i] = (Math.sin(2 * Math.PI * f * i / ac.sampleRate) * 0.7 + (Math.random() - 0.5) * 0.6) * Math.exp(-7 * i / n) * v;
  const s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start();
};
function cross(a, b) {
  const t0 = M.takeoff(P); for (const [t, f, d, v] of [[t0 - 0.75, 90, 0.12, 0.4], [t0 - 0.3, 75, 0.14, 0.7], [t0 - 0.13, 85, 0.12, 0.6], [0, 210, 0.16, 1]]) if (a < t && b >= t) { if (t === 0 && S.game?.miss) continue; beep(f, d, v); }
}

// ---------- camera ----------
const VIEWS = { side: [[-0.4, 1.9, 6.3], [-0.4, 1.75, 0]], back: [[-6.2, 2.7, 1.1], [0, 2.1, 0]], top: [[-0.99, 7.5, 0.02], [-1, 0, 0]] };
function setView(v) {
  S.view = v; for (const b of $$('[data-view]')) b.setAttribute('aria-pressed', b.dataset.view === v);
  me.headVisible(v !== 'eyes'); orbit.enabled = v !== 'eyes'; cam.fov = v === 'eyes' ? 95 : 42; cam.updateProjectionMatrix();
  if (VIEWS[v]) { cam.position.set(...VIEWS[v][0]); orbit.target.set(...VIEWS[v][1]); if (cam.aspect < 1.2 && v === 'side') cam.position.z = 8.5; orbit.update(); }
}
const gaze = new THREE.Vector3(0, 2, 0);

// ---------- captions ----------
function caption(t) {
  const t0 = M.takeoff(P);
  if (S.game) return '';
  if (t < t0 - M.RUN) return L('הכדור יוצא מהמוסר. מסתכלים על הקשת שלו, עדיין לא רצים.', 'The ball leaves the setter. Watch its arc; don’t run yet.');
  if (t < t0 - 0.42) return L('ריצה: מתחילים לאט ומאיצים. מכוונים להגיע אל מאחורי הכדור, לא מתחתיו.', 'Run-up: start slow and speed up. Aim to arrive behind the ball, not under it.');
  if (t < t0) return L('שני הצעדים האחרונים מהירים, והידיים עפות מאחור לפנים.', 'The last two steps are quick, and the arms fly from back to front.');
  if (t < -0.14 + P.ds) return L('באוויר: המרפק גבוה ומאחור, היד השנייה מצביעה על הכדור.', 'In the air: elbow high and back, the other hand points at the ball.');
  if (t < -0.004) { const up = Math.max(0, Math.round((M.setBall(R.c, P.T, t)[1] - R.c[1]) * 100)); return L(`היד כבר יוצאת, והכדור עוד ${up} ס״מ מעל נקודת הפגיעה.`, `The arm is already on its way, and the ball is still ${up} cm above the contact point.`); }
  if (t < 0.03) return same('good') ? L('פגיעה: יד ישרה, הכדור לפני הכתף.', 'Contact: arm straight, ball in front of the shoulder.') : L('רגע הפגיעה. השוו לעיגול הירוק.', 'The moment of contact. Compare it with the green ring.');
  return L('היד ממשיכה עד הסוף. לא עוצרים אותה בכדור.', 'The arm follows all the way through. Don’t stop it at the ball.');
}

// ---------- frame ----------
function draw(t) {
  const g = S.game; let q, bp;
  if (g) {
    const pre = g.press === null, pt = pre ? -9 : t;
    const pp = g.miss ? { ...P, dt: 0 } : P, tt = g.miss ? pt + g.dt : pt, target = M.shiftFor(pp), k = pre ? 0 : clamp((t - g.press) / 0.5, 0, 1);
    q = M.pose(pp, tt, target.map((v, i) => idealShift[i] + (v - idealShift[i]) * k));
    if (t <= 0 || g.miss) { bp = M.setBall(idealShot.c, g.T, t); if (!g.miss && !pre) { const w = clamp(1 + t / 0.25, 0, 1); bp = bp.map((v, i) => v + (R.c[i] - idealShot.c[i]) * w); } }
  } else q = M.pose(P, t, shift);
  if (!bp) bp = t <= 0 ? M.setBall(R.c, P.T, t) : flightAt(R, t);
  ball.position.fromArray(bp); ball.rotation.z = t > 0 ? -R.spin * 2 * Math.PI * t : t * 1.5;
  gaze.lerp(t < 0.05 ? ball.position : new THREE.Vector3(Math.min(bp[0], 4), Math.max(bp[1], 1.2), 0), S.playing ? 0.35 : 1);
  me.set(q, ball.position);
  ghost.g.visible = S.ghost && !g; if (ghost.g.visible) ghost.set(M.pose(ideal, t, idealShift), V(t <= 0 ? M.setBall(idealShot.c, P.T, t) : flightAt(idealShot, t)));
  const a = S.aids && !g; aids.visible = setDots.visible = a; outDots.visible = landing.visible = a || !!(g && t > 0 && !g.miss); okDots.visible = a && (S.ghost || !same('good')) ;
  if (a) {
    const sh = V(q.shR), near = S.view !== 'eyes' && t > -0.35 && t < 0.12; plumb.visible = gap.visible = near;
    const y = R.c[1] - 0.0; plumb.between(new THREE.Vector3(sh.x, sh.y, 0), new THREE.Vector3(sh.x, y + 0.45, 0));
    gap.between(new THREE.Vector3(sh.x, y, 0), new THREE.Vector3(R.c[0], y, 0));
  }
  trail.visible = t > -0.16 && t < 0.4 && !g;
  if (trail.visible) { let prev; for (let i = 0; i < 26; i++) { const tt = t - i * 0.006, p = M.pose(P, tt, shift).tipR; const v = prev ? Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]) / 0.006 : 15; prev = p; place(trail, i, p, 1 - i / 28); trail.setColorAt(i, col.setHSL(0.6 - clamp(v / 24, 0, 1) * 0.57, 0.95, 0.52)); } trail.instanceMatrix.needsUpdate = trail.instanceColor.needsUpdate = true; }
  if (S.view === 'eyes') { cam.position.fromArray(q.head).add(new THREE.Vector3(0.09, 0.02, 0)); const dx = Math.max(0.3, gaze.x - cam.position.x), pitch = clamp(Math.atan2(gaze.y - cam.position.y, Math.hypot(dx, gaze.z)), -0.5, 0.7); cam.lookAt(cam.position.x + 1, cam.position.y + Math.tan(pitch), clamp(gaze.z, 0, 1.5) * 0.35); } else orbit.update();
  if (!g) { $('#cap').textContent = caption(t); $('#scrub').value = t; }
  renderer.render(scene, cam);
}
function play(on) { S.playing = on; const s = on ? L('עצירה', 'Pause') : L('ניגון', 'Play'); $('#play').textContent = s; $('#play').setAttribute('aria-label', s); }
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame); const d = Math.min(0.05, (now - last) / 1000); last = now;
  const w = canvas.clientWidth, h = canvas.clientHeight; if (canvas.width !== Math.round(w * renderer.getPixelRatio()) || canvas.height !== Math.round(h * renderer.getPixelRatio())) { renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  if (S.playing) {
    if (S.hold > 0) S.hold -= d; else {
      const a = S.t; S.t += d * (S.game ? S.game.rate : S.rate); cross(a, S.t);
      if (!S.game && a < 0 && S.t >= 0) { S.t = 0; S.hold = 1.1; }
      if (S.t > T1) { if (S.game) endGame(); else S.t = T0; }
    }
  }
  if (S.game) tickGame(); draw(S.t);
}

// ---------- timing game ----------
const log = [];
function startGame() {
  setView('back'); Object.assign(P, { off: M.BEST_OFF, dt: 0, ds: 0 }); rebuild();
  const T = 1.55 + Math.random() * 0.5; S.game = { T, press: null, dt: 0, miss: false, rate: +$('#grate').value, wait: 0.5 + Math.random() * 0.8 };
  S.t = -T - S.game.wait * S.game.rate; S.hold = 0; play(true); $('#play').textContent = L('חזרה למעבדה', 'Back to the lab'); document.body.classList.add('gaming'); $('#lab').scrollIntoView({ block: 'start' });
  $('#cap').textContent = L(`עקבו אחרי הכדור. ${PHONE ? 'געו במסך' : 'לחצו על רווח או על ההדמיה'} ברגע שצריך להתחיל לרוץ.`, `Follow the ball. ${PHONE ? 'Tap the scene' : 'Press space or click the scene'} when it’s time to start running.`); $('#go').textContent = L('עכשיו!', 'Now!'); $('#gres').textContent = '';
}
const idealStart = () => M.takeoff({ ...P, dt: 0 }) - M.RUN;
function press() {
  const g = S.game; if (!g || g.press !== null || S.t < -g.T) return;
  g.press = S.t; g.dt = idealStart() - S.t; g.miss = Math.abs(g.dt) > 0.22; P.dt = g.miss ? 0 : g.dt; rebuild(); const e = g.dt, abs = Math.abs(e);
  log.push(e); g.text = (abs <= 0.05 ? L('מושלם.', 'Perfect.') : abs <= 0.12 ? L('טוב.', 'Good.') : g.miss ? L('פספוס.', 'Missed.') : L('נגיעה, אבל נמוכה.', 'You touched it, but low.')) + (abs <= 0.05 ? '' : L(` ${e > 0 ? 'מוקדם' : 'מאוחר'} ב־${abs.toFixed(2)} שניות.`, ` ${abs.toFixed(2)} seconds ${e > 0 ? 'early' : 'late'}.`));
}
function tickGame() { const g = S.game; if (g.press === null && S.t > 0.02) { g.miss = true; g.press = 9; g.dt = -1; g.text = L('לא הייתה לחיצה בזמן, הכדור כבר נפל.', 'No press in time; the ball has already dropped.'); } if (g.press === 9) g.dt = -9; if (g.text && S.t > 0.05 && !g.shown) { g.shown = true; $('#gres').textContent = g.text + trend(); $('#cap').textContent = g.text + trend() + (PHONE ? L(' געו לעוד כדור.', ' Tap for another ball.') : L(' רווח או לחיצה: עוד כדור.', ' Space or click for another ball.')); $('#go').textContent = L('עוד כדור', 'Another ball'); } }
function trend() { const l = log.slice(-6); if (l.length < 3) return ''; const m = l.reduce((a, b) => a + b, 0) / l.length; return Math.abs(m) < 0.04 ? L(' בממוצע אתם בול בזמן.', ' On average you are right on time.') : L(` בממוצע אתם ${m > 0 ? 'מקדימים' : 'מאחרים'} ב־${Math.abs(m).toFixed(2)} שניות.`, ` On average you are ${Math.abs(m).toFixed(2)} seconds ${m > 0 ? 'early' : 'late'}.`); }
function endGame() { S.playing = false; S.t = T1; }
function stopGame() { if (!S.game) return; S.game = null; P.dt = 0; document.body.classList.remove('gaming'); $('#go').textContent = L('התחל', 'Start'); rebuild(); S.t = T0; play(true); }
const act = () => { if (S.game && S.game.press === null && S.t < 0) press(); else startGame(); };

// ---------- ui ----------
for (const i of $$('input[data-k]')) i.addEventListener('input', () => {
  if (S.game) stopGame(); P[i.dataset.k] = +i.value / (+i.dataset.mul || 1); save(); rebuild(); if ('off dt ds'.includes(i.dataset.k)) { S.t = 0; play(false); }
});
const save = () => { try { localStorage.setItem('spike-body', JSON.stringify({ height: P.height, jump: P.jump, net: P.net })); } catch {} };
$('#net').onchange = e => { P.net = +e.target.value; save(); rebuild(); };
$('#play').onclick = () => { if (S.game) stopGame(); else play(!S.playing); };
$('#scrub').oninput = e => { if (S.game) stopGame(); play(false); S.t = +e.target.value; S.hold = 0; };
$('#rate').onchange = e => { S.rate = +e.target.value; };
$('#ghost').onchange = e => { S.ghost = e.target.checked; }; $('#aids').onchange = e => { S.aids = e.target.checked; };
$('#sound').onchange = e => { S.sound = e.target.checked; beep(210, 0.1, 0.5); };
for (const b of $$('[data-view]')) b.onclick = () => setView(b.dataset.view);
for (const b of $$('[data-preset]')) b.onclick = () => { if (b.dataset.cam) setView(b.dataset.cam); preset(b.dataset.preset); if (b.dataset.scroll) $('#lab').scrollIntoView({ behavior: 'smooth' }); };
$('#go').onclick = act; $('#quit').onclick = stopGame;
canvas.addEventListener('pointerdown', () => { if (S.game && (S.game.press === null || S.game.shown)) act(); });
addEventListener('keydown', e => { if (e.code !== 'Space' || /INPUT|SELECT|BUTTON|A/.test(e.target.tagName) && !S.game) return; e.preventDefault(); if (e.repeat) return; if (S.game) act(); else play(!S.playing); });
addEventListener('keyup', e => { if (e.code === 'Space' && S.game) e.preventDefault(); });
I18N.onchange = () => { stopGame(); $('#gres').textContent = ''; $('#go').textContent = L('התחל', 'Start'); rebuild(); play(S.playing); $('#cap').textContent = caption(S.t); };
rebuild(); setView('side'); play(!matchMedia('(prefers-reduced-motion: reduce)').matches); if (!S.playing) S.t = 0;
window.__spike = { S, P, setView, preset, play, startGame, press, idealStart, draw, get R() { return R; } };
requestAnimationFrame(frame);
