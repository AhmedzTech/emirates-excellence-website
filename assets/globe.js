/* A globe rising over the horizon line, with its reflection below,
   the same idea as the logo. Decorative only. */
(function () {
  var canvas = document.getElementById('globe');
  var horizon = document.getElementById('horizon');
  var ctx = canvas.getContext('2d');
  if (!ctx) return;
  var RAD = Math.PI / 180;
  var TILT = 20 * RAD;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var rtl = document.documentElement.dir === 'rtl';
  // Major world cities as [longitude, latitude]; the first is where the arcs meet.
  var HOME = [55.3, 25.2];
  var CITIES = [[-0.1, 51.5], [-74, 40.7], [103.8, 1.35], [114.2, 22.3], [139.7, 35.7], [8.5, 47.4], [72.9, 19.1], [28, -26.2], [151.2, -33.9], [31.2, 30], [-46.6, -23.5]];
  var w, h, cx, cy, R, frame, start = null, spin = 0;

  function vec(lon, lat) {
    var a = lon * RAD, b = lat * RAD;
    return [Math.cos(b) * Math.sin(a), Math.sin(b), Math.cos(b) * Math.cos(a)];
  }
  function turn(v) {
    var c = Math.cos(spin), s = Math.sin(spin);
    var x = v[0] * c + v[2] * s, z = v[2] * c - v[0] * s;
    return [x, v[1] * Math.cos(TILT) - z * Math.sin(TILT), v[1] * Math.sin(TILT) + z * Math.cos(TILT)];
  }
  function line(points, color, width) {
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath();
    var open = false;
    points.forEach(function (p) {
      var q = turn(p);
      if (q[2] < 0 && q[0] * q[0] + q[1] * q[1] < 1) { open = false; return; }
      if (open) ctx.lineTo(q[0] * R, -q[1] * R); else ctx.moveTo(q[0] * R, -q[1] * R);
      open = true;
    });
    ctx.stroke();
  }
  var grid = [], arcs = [];
  for (var lon = 0; lon < 360; lon += 15) {
    var m = []; for (var a = -90; a <= 90; a += 3) m.push(vec(lon, a)); grid.push(m);
  }
  for (var lat = -75; lat <= 75; lat += 15) {
    var p = []; for (var b = 0; b <= 360; b += 3) p.push(vec(b, lat)); grid.push(p);
  }
  CITIES.forEach(function (c) {
    var A = vec(HOME[0], HOME[1]), B = vec(c[0], c[1]);
    var ang = Math.acos(A[0] * B[0] + A[1] * B[1] + A[2] * B[2]), pts = [];
    for (var i = 0; i <= 48; i++) {
      var t = i / 48, u = Math.sin((1 - t) * ang) / Math.sin(ang), v = Math.sin(t * ang) / Math.sin(ang);
      var lift = 1 + 0.16 * ang / Math.PI * 2 * Math.sin(Math.PI * t);
      pts.push([(A[0] * u + B[0] * v) * lift, (A[1] * u + B[1] * v) * lift, (A[2] * u + B[2] * v) * lift]);
    }
    arcs.push(pts);
  });

  function sphere() {
    var g = ctx.createRadialGradient(-R * 0.3, -R * 0.75, R * 0.05, 0, 0, R);
    g.addColorStop(0, 'rgba(120,150,215,.34)'); g.addColorStop(1, 'rgba(20,42,96,.12)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill();
    grid.forEach(function (l) { line(l, 'rgba(180,189,204,.3)', 1); });
    arcs.forEach(function (l) { line(l, 'rgba(243,246,251,.8)', 1.3); });
    [HOME].concat(CITIES).forEach(function (c, i) {
      var q = turn(vec(c[0], c[1])); if (q[2] < 0) return;
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(q[0] * R, -q[1] * R, i ? 2.4 : 4.5, 0, 7); ctx.fill();
    });
    ctx.strokeStyle = 'rgba(243,246,251,.65)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.stroke();
  }
  function half(flip) {
    ctx.save();
    ctx.beginPath(); ctx.rect(0, flip ? cy : 0, w, flip ? h - cy : cy); ctx.clip();
    ctx.translate(cx, cy);
    if (flip) { ctx.scale(1, -0.5); ctx.globalAlpha = w <= 900 ? 0.14 : 0.3; }
    sphere(); ctx.restore();
  }
  function draw() {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0b1738'; ctx.fillRect(0, cy, w, h - cy);
    half(false); half(true);
  }
  function size() {
    var d = Math.min(window.devicePixelRatio || 1, 2);
    w = document.body.clientWidth; h = document.body.offsetHeight;
    canvas.width = w * d; canvas.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    cy = horizon.offsetTop + 2.5;
    if (w <= 900) { cx = w / 2; R = Math.min(w * 0.44, 304); }
    else { R = Math.min(w * 0.27, cy * 0.76); cx = rtl ? w * 0.27 : w * 0.73; }
    draw();
  }
  function tick(t) {
    if (start === null) start = t;
    // Sway gently so the Gulf always stays in view.
    spin = -40 * RAD + Math.sin((t - start) / 14000) * 32 * RAD;
    draw(); frame = requestAnimationFrame(tick);
  }
  function run() {
    cancelAnimationFrame(frame); start = null; spin = -40 * RAD;
    if (still.matches) draw(); else frame = requestAnimationFrame(tick);
  }
  spin = -40 * RAD; size(); run();
  window.addEventListener('resize', size);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);
  if (still.addEventListener) still.addEventListener('change', run);
})();
