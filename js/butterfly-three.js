/* ═══════════════════════════════════════════════
   BUTTERFLY-THREE.JS
   Visual: Mathematical Butterfly Curve
     r = e^sin(t) − 2·cos(4t) + sin⁵((2t−π)/24)
     x = sin(t)·r ,  y = cos(t)·r ,  t ∈ [0, 12π]

   Features:
   · Sweeping neon-glow TRAIL animated with setDrawRange
     (6 layered lines — outer halo → bright spark head)
   · Mouse-follow during ambient phase
   · Fixed upright orientation — no rotation drift
   Three.js r134 compatible.
═══════════════════════════════════════════════ */

(function initButterflyThree() {
  if (typeof THREE === 'undefined') return;

  const canvas = document.getElementById('three-canvas');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  let W = window.innerWidth, H = window.innerHeight;

  const camera = new THREE.OrthographicCamera(-W/2, W/2, H/2, -H/2, -100, 100);
  camera.position.z = 12;
  renderer.setSize(W, H);

  function screenToScene(px, py) {
    return { x: px - W / 2, y: H / 2 - py };
  }

  // ═══════════════════════════════════════════
  //  BUTTERFLY CURVE GEOMETRY
  //  Points are doubled (0→24π) so setDrawRange
  //  never wraps past the buffer end.
  // ═══════════════════════════════════════════

  const SCALE = 26;    // pixels per unit
  const NPTS  = 3600;  // samples for one full 12π cycle

  function buildCurveBuffer(pixelScale) {
    const pts = [];
    for (let i = 0; i < NPTS * 2; i++) {
      const t    = (i / NPTS) * 12 * Math.PI;   // first half 0→12π, second 12π→24π
      const sinT = Math.sin(t);
      const cosT = Math.cos(t);
      const r    = Math.exp(sinT)
                 - 2.0 * Math.cos(4 * t)
                 + Math.pow(Math.sin((2 * t - Math.PI) / 24), 5);
      pts.push(new THREE.Vector3(sinT * r * pixelScale, cosT * r * pixelScale, 0));
    }
    return pts;
  }

  function makeLine(pixelScale, color, opacity, z) {
    const geo = new THREE.BufferGeometry().setFromPoints(buildCurveBuffer(pixelScale));
    geo.setDrawRange(0, 0); // invisible until trail sweeps in
    const mat = new THREE.LineBasicMaterial({
      color, transparent: true, opacity,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const line = new THREE.Line(geo, mat);
    if (z) line.position.z = z;
    return line;
  }

  // Six layers: each covers a shorter but brighter segment near the trail head
  // Offset values (added to trailHead) push each layer progressively forward;
  // shorter length concentrates brightness at the head → gradient comet effect.
  const L_FAR   = makeLine(SCALE * 1.12, 0x110044,  0.06, -0.4); // far outer ghost
  const L_OUT   = makeLine(SCALE * 1.07, 0x0022aa,  0.11, -0.3); // outer glow
  const L_MID   = makeLine(SCALE * 1.03, 0x0066dd,  0.30, -0.2); // mid glow
  const L_MAIN  = makeLine(SCALE,        0x00e0ff,  0.82, -0.0); // main crisp line
  const L_CORE  = makeLine(SCALE * 0.97, 0xaaf8ff,  0.55,  0.1); // inner bright
  const L_SPARK = makeLine(SCALE * 0.94, 0xffffff,  0.30,  0.2); // white spark tip

  // Trail lengths (points count) per layer — longest=dimmest, shortest=brightest
  const TL_FAR   = 3200;
  const TL_OUT   = 2400;
  const TL_MID   = 1600;
  const TL_MAIN  = 900;
  const TL_CORE  = 420;
  const TL_SPARK = 150;

  // Forward offsets from trailHead (each layer starts a bit later = more toward head)
  const OFF_FAR   = 0;
  const OFF_OUT   = 60;
  const OFF_MID   = 180;
  const OFF_MAIN  = 340;
  const OFF_CORE  = 540;
  const OFF_SPARK = 700;
  // Safety check: max index = NPTS-1 + OFF_SPARK + TL_SPARK = 3599+700+150 = 4449 < 7200 ✓

  const butterfly = new THREE.Group();
  butterfly.add(L_FAR, L_OUT, L_MID, L_MAIN, L_CORE, L_SPARK);

  // Body — glowing dot at curve origin (body of the butterfly)
  const bodyCore = new THREE.Mesh(
    new THREE.CircleGeometry(5, 16),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.90,
      blending: THREE.AdditiveBlending, depthWrite: false })
  );
  bodyCore.position.z = 0.5;

  const bodyHalo = new THREE.Mesh(
    new THREE.CircleGeometry(13, 16),
    new THREE.MeshBasicMaterial({ color: 0x00aaff, transparent: true, opacity: 0.22,
      blending: THREE.AdditiveBlending, depthWrite: false })
  );
  bodyHalo.position.z = 0.4;

  butterfly.add(bodyCore, bodyHalo);
  butterfly.visible = false;
  scene.add(butterfly);

  // ═══════════════════════════════════════════
  //  TRAIL ANIMATION STATE
  // ═══════════════════════════════════════════

  let trailHead = 0; // sweeps 0 → NPTS continuously

  function updateTrail() {
    trailHead = (trailHead + 5) % NPTS;
    const h = trailHead;
    L_FAR.geometry.setDrawRange  (h + OFF_FAR,   TL_FAR);
    L_OUT.geometry.setDrawRange  (h + OFF_OUT,   TL_OUT);
    L_MID.geometry.setDrawRange  (h + OFF_MID,   TL_MID);
    L_MAIN.geometry.setDrawRange (h + OFF_MAIN,  TL_MAIN);
    L_CORE.geometry.setDrawRange (h + OFF_CORE,  TL_CORE);
    L_SPARK.geometry.setDrawRange(h + OFF_SPARK, TL_SPARK);
  }

  // ═══════════════════════════════════════════
  //  FLIGHT STATE MACHINES
  // ═══════════════════════════════════════════

  const launch  = { active:false, duration:2.5, elapsed:0,
                    p0:{x:0,y:0}, p1:{x:0,y:0}, p2:{x:0,y:0}, p3:{x:0,y:0} };
  const landing = { active:false, duration:1.8, elapsed:0,
                    p0:{x:0,y:0}, p1:{x:0,y:0}, p2:{x:0,y:0}, p3:{x:0,y:0},
                    onComplete:null };
  const ambient = { active:false, t:0, cx:0, cy:0, rx:W*0.09, ry:H*0.11 };

  // Mouse follow
  let mouseFollow    = false;
  let lastMouseMove  = 0;
  let mouseScene     = { x: W * 0.25, y: H * 0.05 };

  document.addEventListener('mousemove', function(e) {
    mouseScene    = screenToScene(e.clientX, e.clientY);
    lastMouseMove = Date.now();
  });

  function cubicBezier(p0, p1, p2, p3, t) {
    const m = 1 - t;
    return {
      x: p0.x*m*m*m + 3*p1.x*m*m*t + 3*p2.x*m*t*t + p3.x*t*t*t,
      y: p0.y*m*m*m + 3*p1.y*m*m*t + 3*p2.y*m*t*t + p3.y*t*t*t,
    };
  }

  function setPos(pos) {
    butterfly.position.set(pos.x, pos.y, 0);
    // Orientation locked — mathematical curve always faces front
    butterfly.rotation.z = 0;
  }

  // ═══════════════════════════════════════════
  //  RENDER LOOP
  // ═══════════════════════════════════════════

  function animate() {
    requestAnimationFrame(animate);

    if (butterfly.visible) updateTrail();

    if (launch.active) {
      launch.elapsed += 1 / 60;
      const t = Math.min(1, launch.elapsed / launch.duration);
      const e = t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2;
      setPos(cubicBezier(launch.p0, launch.p1, launch.p2, launch.p3, e));
      if (t >= 1) launch.active = false;

    } else if (landing.active) {
      landing.elapsed += 1 / 60;
      const t = Math.min(1, landing.elapsed / landing.duration);
      setPos(cubicBezier(landing.p0, landing.p1, landing.p2, landing.p3, 1 - Math.pow(1 - t, 3)));
      if (t >= 1) {
        landing.active = false;
        if (landing.onComplete) landing.onComplete();
      }

    } else if (ambient.active) {
      ambient.t += 0.006;

      const mouseIsRecent = mouseFollow && (Date.now() - lastMouseMove < 2500);

      if (mouseIsRecent) {
        // Chase mouse smoothly
        butterfly.position.x += (mouseScene.x - butterfly.position.x) * 0.030;
        butterfly.position.y += (mouseScene.y - butterfly.position.y) * 0.030;
      } else {
        // Drift along lissajous path in right/outer area
        const tx = ambient.cx + ambient.rx * (0.70 * Math.sin(ambient.t * 0.55) + 0.30 * Math.sin(ambient.t * 1.38));
        const ty = ambient.cy + ambient.ry * (0.65 * Math.sin(ambient.t * 0.84 + 1.1) + 0.35 * Math.sin(ambient.t * 1.75 + 0.4));
        butterfly.position.x += (tx - butterfly.position.x) * 0.014;
        butterfly.position.y += (ty - butterfly.position.y) * 0.014;
      }
      butterfly.rotation.z = 0; // always upright
    }

    renderer.render(scene, camera);
  }
  animate();

  // ═══════════════════════════════════════════
  //  PUBLIC API
  // ═══════════════════════════════════════════

  function startCocoonFlight(startX, startY, endX, endY, duration) {
    const s = screenToScene(startX, startY);
    const e = screenToScene(endX, endY);
    launch.active  = true;
    landing.active = false;
    ambient.active = false;
    mouseFollow    = false;
    launch.duration = duration || 2.5;
    launch.elapsed  = 0;
    launch.p0 = s;
    launch.p1 = { x: s.x - W * 0.08, y: s.y + H * 0.20 };
    launch.p2 = { x: e.x - W * 0.06, y: e.y + H * 0.12 };
    launch.p3 = e;
    butterfly.visible = true;
    trailHead = 0;
    setPos(s);
  }

  function landOnBlossom(px, py) {
    const e   = screenToScene(px, py);
    const cur = { x: butterfly.position.x, y: butterfly.position.y };
    landing.active = true;
    launch.active  = false;
    ambient.active = false;
    mouseFollow    = false;
    landing.duration = 1.9;
    landing.elapsed  = 0;
    landing.p0 = cur;
    landing.p1 = { x: cur.x + 50,  y: cur.y - 40 };
    landing.p2 = { x: e.x   + 60,  y: e.y   + 80 };
    landing.p3 = e;
    landing.onComplete = function() {
      ambient.cx = e.x;
      ambient.cy = e.y;
      ambient.rx = W * 0.10;
      ambient.ry = H * 0.08;
      ambient.t  = 0;
      ambient.active = true;
      mouseFollow    = true;
      mouseScene     = { x: e.x, y: e.y }; // seed cursor to blossom
    };
    butterfly.visible = true;
  }

  // Fallback: roam right side when blossom not found
  function startAmbientRoam() {
    const tgt = screenToScene(W * 0.80, H * 0.35);
    launch.active  = false;
    landing.active = false;
    ambient.active = true;
    mouseFollow    = true;
    ambient.t  = 0;
    ambient.cx = tgt.x;
    ambient.cy = tgt.y;
    ambient.rx = W * 0.10;
    ambient.ry = H * 0.12;
    mouseScene = tgt;
  }

  function stopAll() {
    launch.active = landing.active = ambient.active = false;
    butterfly.visible = false;
    mouseFollow = false;
  }

  window.addEventListener('resize', function() {
    W = window.innerWidth; H = window.innerHeight;
    renderer.setSize(W, H);
    camera.left   = -W/2; camera.right  =  W/2;
    camera.top    =  H/2; camera.bottom = -H/2;
    camera.updateProjectionMatrix();
  });

  window.ButterflyThree = { startCocoonFlight, landOnBlossom, startAmbientRoam, stopAll };
})();
