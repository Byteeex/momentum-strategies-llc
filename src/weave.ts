import * as THREE from "three";

const PALETTES = [
  [0x1a1a1a, 0xc5a059, 0x333333],
  [0x333333, 0xe8d0a3, 0x1a1a1a],
  [0xc5a059, 0x333333, 0xb8860b],
];

export function startWeave(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setClearColor(0x080808, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 14;
  const strands = new THREE.Group();
  scene.add(strands);
  scene.add(new THREE.AmbientLight(0xffffff, 0.45));
  const light = new THREE.PointLight(0xc5a059, 35, 25, 2);
  light.position.set(3, 2, 5);
  scene.add(light);

  const materials: THREE.MeshPhongMaterial[] = [];
  for (let strand = 0; strand < 10; strand += 1) {
    const points: THREE.Vector3[] = [];
    for (let step = 0; step <= 12; step += 1) {
      const x = -12 + step * 2;
      const phase = step * 0.75 + strand * 0.48;
      const y = (strand - 4.5) * 0.85 + Math.sin(phase) * (0.7 + strand * 0.04);
      const z = Math.cos(phase * 0.8) * 1.2 + Math.sin(strand * 1.4) * 0.6;
      points.push(new THREE.Vector3(x, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(points);
    const geometry = new THREE.TubeGeometry(curve, 120, strand % 3 === 1 ? 0.035 : 0.022, 6, false);
    const material = new THREE.MeshPhongMaterial({
      color: PALETTES[0][strand % 3],
      shininess: 110,
      transparent: true,
      opacity: strand % 3 === 1 ? 0.65 : 0.4,
      depthWrite: false,
    });
    materials.push(material);
    strands.add(new THREE.Mesh(geometry, material));
  }

  let pointerX = 0;
  let pointerY = 0;
  let palette = 0;
  let spike = 0;
  let frame = 0;
  let running = true;
  const clock = new THREE.Clock();

  function resize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  }
  function onPointerMove(event: PointerEvent) {
    pointerX = event.clientX / window.innerWidth * 2 - 1;
    pointerY = event.clientY / window.innerHeight * 2 - 1;
  }
  function onClick() {
    palette = (palette + 1) % PALETTES.length;
    materials.forEach((material, index) => material.color.setHex(PALETTES[palette][index % 3]));
    spike = 65;
  }
  function animate() {
    if (!running) return;
    frame = requestAnimationFrame(animate);
    const time = clock.getElapsedTime();
    strands.rotation.y += (pointerX * 0.12 - strands.rotation.y) * 0.035;
    strands.rotation.x += (-pointerY * 0.08 - strands.rotation.x) * 0.035;
    strands.position.y = Math.sin(time * 0.22) * 0.13;
    light.position.x += (pointerX * 5 - light.position.x) * 0.06;
    light.position.y += (-pointerY * 3 - light.position.y) * 0.06;
    spike *= 0.91;
    light.intensity = 35 + spike;
    renderer.render(scene, camera);
  }
  function onVisibilityChange() {
    if (document.hidden) {
      running = false;
      cancelAnimationFrame(frame);
    } else if (!running) {
      running = true;
      animate();
    }
  }

  resize();
  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("click", onClick);
  document.addEventListener("visibilitychange", onVisibilityChange);
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    running = false;
    cancelAnimationFrame(frame);
  });
  animate();
}
