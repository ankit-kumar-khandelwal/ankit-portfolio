const field = document.getElementById('visual-field');
const fallback = document.getElementById('fallback');
const host = document.getElementById('scene');
const toggle = document.getElementById('motion');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// A faceted network with an orbital path and a highlighted packet route.
function createNetwork() {
  const points = [[0, 1.45, 0]];
  const edges = [];
  const rings = 11;
  const columns = 22;
  const radius = 1.45;
  const index = (row, col) => 1 + row * columns + (col + columns) % columns;

  for (let row = 0; row < rings; row += 1) {
    const phi = Math.PI * (row + 1) / (rings + 1);
    for (let col = 0; col < columns; col += 1) {
      const theta = (col + row * 0.5) * Math.PI * 2 / columns;
      const r = radius + 0.075 * Math.sin(theta * 3 + phi * 2);
      points.push([r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta)]);
      edges.push([index(row, col), index(row, col + 1)]);
      if (row === 0) edges.push([0, index(row, col)]);
      if (row < rings - 1) {
        edges.push([index(row, col), index(row + 1, col)]);
        edges.push([index(row, col), index(row + 1, col - 1)]);
      }
    }
  }
  const last = points.push([0, -radius, 0]) - 1;
  for (let col = 0; col < columns; col += 1) edges.push([index(rings - 1, col), last]);

  const orbit = Array.from({ length: 129 }, (_, step) => {
    const angle = step / 128 * 2 * Math.PI;
    return [Math.cos(angle) * 1.94, Math.sin(angle) * 0.7, Math.sin(angle) * 1.75];
  });
  const route = [index(2, 4), index(3, 4), index(4, 3), index(5, 3), index(5, 2), index(6, 1), index(7, 1), index(8, 0)];
  return { points, edges, orbit, route };
}

const { points, edges, orbit, route } = createNetwork();
let paused = reducedMotion.matches;
let visible = false;
let sceneRequested = false;
let frame = 0;
let last = 0;
let elapsed = 0;
let pointerX = 0;
let pointerY = 0;
let draw = drawFallback;

function drawFallback(time) {
  const context = fallback.getContext('2d');
  if (!context) return;
  const scale = Math.min(devicePixelRatio, 2);
  const { clientWidth: width, clientHeight: height } = field;
  if (!width || !height) return;
  const pixelWidth = Math.round(width * scale);
  const pixelHeight = Math.round(height * scale);
  if (fallback.width !== pixelWidth || fallback.height !== pixelHeight) {
    fallback.width = pixelWidth;
    fallback.height = pixelHeight;
  }
  context.setTransform(scale, 0, 0, scale, 0, 0);
  context.clearRect(0, 0, width, height);
  const angle = -.27 + time * .00025 + pointerX * .32;
  const tilt = .39 + pointerY * .25;
  const cosAngle = Math.cos(angle);
  const sinAngle = Math.sin(angle);
  const cosTilt = Math.cos(tilt);
  const sinTilt = Math.sin(tilt);

  function project([x, y, z]) {
    const rx = x * cosAngle + z * sinAngle;
    const rz = -x * sinAngle + z * cosAngle;
    const ry = y * cosTilt - rz * sinTilt;
    const depth = y * sinTilt + rz * cosTilt;
    const perspective = Math.min(width, height) * 1.22 / (4.65 - depth);
    return [width / 2 + rx * perspective, height / 2 - ry * perspective, depth];
  }

  const projected = points.map(project);
  const line = (from, to) => {
    context.moveTo(from[0], from[1]);
    context.lineTo(to[0], to[1]);
  };
  context.lineWidth = 1;
  for (const front of [false, true]) {
    context.strokeStyle = front ? '#e4774b7a' : '#e4774b29';
    context.beginPath();
    for (const [a, b] of edges) {
      if ((projected[a][2] + projected[b][2] > 0) === front) line(projected[a], projected[b]);
    }
    context.stroke();
  }
  const path = orbit.map(project);
  context.strokeStyle = '#ff9e6d79';
  context.beginPath();
  for (let i = 1; i < path.length; i += 1) line(path[i - 1], path[i]);
  context.stroke();

  context.strokeStyle = '#ffc895';
  context.lineWidth = 1.6;
  context.beginPath();
  for (let i = 1; i < route.length; i += 1) line(projected[route[i - 1]], projected[route[i]]);
  context.stroke();

  for (const [x, y, depth] of projected) {
    if (depth < -.3) continue;
    context.fillStyle = depth > .75 ? '#ffd2a6' : '#ee9b71a8';
    context.beginPath();
    context.arc(x, y, depth > .75 ? 1.5 : .85, 0, 2 * Math.PI);
    context.fill();
  }
  const progress = time * .002 % (route.length - 1);
  const segment = Math.floor(progress);
  const start = projected[route[segment]];
  const end = projected[route[segment + 1]];
  const mix = progress - segment;
  context.fillStyle = '#ffe5be';
  context.beginPath();
  context.arc(start[0] + (end[0] - start[0]) * mix, start[1] + (end[1] - start[1]) * mix, 3, 0, 2 * Math.PI);
  context.fill();
}

function animate(now) {
  if (!last || now - last >= 32) {
    elapsed += last ? Math.min(now - last, 50) : 0;
    last = now;
    draw(elapsed);
  }
  frame = requestAnimationFrame(animate);
}

function updatePlayback() {
  toggle.textContent = paused ? 'Play animation' : 'Pause animation';
  const playing = !paused && visible && !document.hidden;
  if (playing && !frame) frame = requestAnimationFrame(animate);
  if (!playing && frame) {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
  }
  if (playing && document.readyState === 'complete' && !sceneRequested && !navigator.connection?.saveData) {
    sceneRequested = true;
    if ('requestIdleCallback' in window) requestIdleCallback(loadScene, { timeout: 2000 });
    else setTimeout(loadScene, 0);
  }
}

field.addEventListener('pointermove', (event) => {
  if (paused) return;
  const bounds = field.getBoundingClientRect();
  pointerX = (event.clientX - bounds.left) / bounds.width - .5;
  pointerY = (event.clientY - bounds.top) / bounds.height - .5;
});
field.addEventListener('pointerleave', () => { pointerX = 0; pointerY = 0; });
toggle.addEventListener('click', () => { paused = !paused; updatePlayback(); });
reducedMotion.addEventListener('change', (event) => { paused = event.matches; updatePlayback(); });
document.addEventListener('visibilitychange', updatePlayback);
window.addEventListener('load', updatePlayback, { once: true });
new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; updatePlayback(); }).observe(field);
new ResizeObserver(() => {
  if (!field.classList.contains('is-rendered')) drawFallback(elapsed);
}).observe(field);
drawFallback(elapsed);
toggle.hidden = false;
updatePlayback();

async function startScene() {
  const THREE = await import('three');
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  const camera = new THREE.PerspectiveCamera(43, 1, 0.1, 40);
  camera.position.z = 4.65;
  const scene = new THREE.Scene();
  const network = new THREE.Group();
  network.rotation.set(.39, -.27, -.19);
  scene.add(network);

  const geometry = (coords) => new THREE.BufferGeometry().setFromPoints(coords.map(p => new THREE.Vector3(...p)));
  const mesh = new THREE.LineSegments(
    geometry(edges.flatMap(([a, b]) => [points[a], points[b]])),
    new THREE.LineBasicMaterial({ color: 0xff8254, transparent: true, opacity: .27 })
  );
  const nodes = new THREE.Points(
    geometry(points),
    new THREE.PointsMaterial({ color: 0xffb78b, size: .025, transparent: true, opacity: .84 })
  );
  const ring = new THREE.Line(
    geometry(orbit),
    new THREE.LineBasicMaterial({ color: 0xffad79, transparent: true, opacity: .64 })
  );
  const routePositions = route.map(index => points[index]);
  const trace = new THREE.Line(
    geometry(routePositions),
    new THREE.LineBasicMaterial({ color: 0xffe1b1, transparent: true, opacity: .92 })
  );
  const packet = new THREE.Mesh(new THREE.SphereGeometry(.049, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffe5be }));
  network.add(mesh, nodes, ring, trace, packet);
  const routeVectors = routePositions.map(p => new THREE.Vector3(...p));

  let lost = false;

  function resize() {
    const { clientWidth, clientHeight } = field;
    if (!clientWidth || !clientHeight || lost) return;
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
    drawScene(elapsed);
  }

  function drawScene(time) {
    network.rotation.y = -.27 + time * .00025 + pointerX * .32;
    network.rotation.x = .39 + pointerY * .25;
    const progress = time * .002 % (routeVectors.length - 1);
    const segment = Math.floor(progress);
    packet.position.lerpVectors(routeVectors[segment], routeVectors[segment + 1], progress - segment);
    renderer.render(scene, camera);
  }

  new ResizeObserver(resize).observe(field);
  renderer.domElement.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    lost = true;
    field.classList.remove('is-rendered');
    draw = drawFallback;
    draw(elapsed);
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    lost = false;
    resize();
    field.classList.add('is-rendered');
    draw = drawScene;
  });

  packet.position.copy(routeVectors[0]);
  host.append(renderer.domElement);
  resize();
  field.classList.add('is-rendered');
  draw = drawScene;
}

function loadScene() {
  if (paused || !visible || document.hidden) {
    sceneRequested = false;
    return;
  }
  startScene().catch(() => {
    // The Canvas renderer continues if WebGL or the library is unavailable.
  });
}
