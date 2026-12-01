import * as THREE from "three";

type Module = { group: THREE.Group; assembled: THREE.Vector3; scattered: THREE.Vector3; };

export function startArchitecture(canvas: HTMLCanvasElement, story: HTMLElement) {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power" });
  } catch {
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.4;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  camera.position.set(7.8, 5.8, 11.8);
  camera.lookAt(0, 0, 0);
  scene.add(new THREE.AmbientLight(0xdce9f6, 1.35));
  const key = new THREE.DirectionalLight(0xe4edf6, 3);
  key.position.set(-3, 7, 8); scene.add(key);
  const rim = new THREE.PointLight(0xc4a574, 48, 18);
  rim.position.set(5, 2, -1); scene.add(rim);
  const structure = new THREE.Group();
  scene.add(structure);
  const titanium = new THREE.MeshStandardMaterial({ color: 0x8294a2, metalness: 0.82, roughness: 0.26 });
  const edge = new THREE.MeshStandardMaterial({ color: 0xd4dbe0, metalness: 0.76, roughness: 0.18 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x7eacc0, metalness: 0.14, roughness: 0.08, transparent: true, opacity: 0.19, depthWrite: false, side: THREE.DoubleSide });
  const foundationGlass = new THREE.MeshPhysicalMaterial({ color: 0x7eacc0, metalness: 0.14, roughness: 0.08, transparent: true, opacity: 0.05, depthWrite: false, side: THREE.DoubleSide });
  const gold = new THREE.MeshStandardMaterial({ color: 0xc4a574, emissive: 0x9d7334, emissiveIntensity: 0.55, metalness: 0.8, roughness: 0.23 });
  const modules: Module[] = [];
  const beam = (w: number, h: number, d: number, material: THREE.Material) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  function addFrame(group: THREE.Group, width: number, depth: number, level: number) {
    const rail = 0.055;
    for (const side of [-1, 1]) {
      const x = beam(rail, rail, depth, edge); x.position.set(side * width / 2, level, 0); group.add(x);
      const z = beam(width, rail, rail, edge); z.position.set(0, level, side * depth / 2); group.add(z);
    }
    const plate = beam(width - 0.1, 0.018, depth - 0.1, glass); plate.position.y = level; group.add(plate);
    for (const x of [-1, 1]) for (const z of [-1, 1]) {
      const column = beam(0.045, 0.72, 0.045, titanium);
      column.position.set(x * width / 2, level - 0.36, z * depth / 2);
      group.add(column);
    }
  }
  const positions = [
    [-2.7, -0.7, -1.25], [0, -0.25, -1.25], [2.7, 0.2, -1.25],
    [-1.35, 0.3, 1.25], [1.35, 0.8, 1.25],
  ];
  positions.forEach(([x, y, z], i) => {
    const group = new THREE.Group();
    const width = i === 2 ? 2.25 : 2.45;
    addFrame(group, width, 2.0, 0.32);
    addFrame(group, width * 0.82, 1.6, 0.96);
    const cross = beam(width * 0.72, 0.024, 0.024, gold); cross.position.set(0, 0.985, 0); group.add(cross);
    structure.add(group);
    modules.push({
      group,
      assembled: new THREE.Vector3(x, y, z),
      scattered: new THREE.Vector3(x * 1.65 + (i % 2 ? 1 : -1), y + (i - 2) * 0.8, z * 1.45),
    });
    group.position.copy(modules[i].scattered);
  });
  const connectors: THREE.Mesh[] = [];
  const linkPairs = [[0, 1], [1, 2], [0, 3], [1, 4], [3, 4], [2, 4]];
  linkPairs.forEach(([a, b]) => {
    const start = modules[a].assembled.clone().add(new THREE.Vector3(0, 0.95, 0));
    const end = modules[b].assembled.clone().add(new THREE.Vector3(0, 0.95, 0));
    const line = new THREE.LineCurve3(start, end);
    const path = new THREE.Mesh(new THREE.TubeGeometry(line, 1, 0.016, 5, false), gold);
    path.visible = false;
    structure.add(path);
    connectors.push(path);
  });
  for (const side of [-1, 1]) {
    const railX = beam(0.045, 0.07, 6.4, titanium);
    railX.position.set(side * 4.7, -1.36, 0);
    structure.add(railX);
    const railZ = beam(9.4, 0.07, 0.045, titanium);
    railZ.position.set(0, -1.36, side * 3.2);
    structure.add(railZ);
  }
  const foundationTop = beam(9.2, 0.01, 6.2, foundationGlass); foundationTop.position.set(0, -1.36, 0); structure.add(foundationTop);
  let targetProgress = 0;
  let progress = 0;
  let pointerX = 0;
  let pointerY = 0;
  let frame = 0;
  let active = true;
  let inView = true;
  const storyObserver = new IntersectionObserver(entries => { inView = entries[0]?.isIntersecting ?? false; if (inView) render(); }, { rootMargin: "100px" });
  storyObserver.observe(story);
  const onScroll = () => {
    const bounds = story.getBoundingClientRect();
    targetProgress = THREE.MathUtils.clamp(-bounds.top / Math.max(1, bounds.height - window.innerHeight), 0, 1);
  };
  const onPointer = (event: PointerEvent) => {
    pointerX = event.clientX / window.innerWidth * 2 - 1;
    pointerY = event.clientY / window.innerHeight * 2 - 1;
  };
  const resize = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  const onVisibility = () => { active = !document.hidden; if (active) render(); };
  function render() {
    if (frame || !active || !inView) return;
    const tick = () => {
      frame = 0;
      if (!active || !inView) return;
      progress = THREE.MathUtils.lerp(progress, targetProgress, 0.055);
      const assembly = THREE.MathUtils.smoothstep(progress, 0, 0.17);
      const intelligence = THREE.MathUtils.smoothstep(progress, 0.25, 0.48);
      const execution = THREE.MathUtils.smoothstep(progress, 0.55, 0.83);
      const complete = THREE.MathUtils.smoothstep(progress, 0.78, 1);
      modules.forEach((module, i) => {
        const offset = Math.max(0, i - 1) * 0.045;
        const localAssembly = THREE.MathUtils.smoothstep(assembly - offset, 0, 1);
        module.group.position.lerpVectors(module.scattered, module.assembled, localAssembly);
        const exploded = intelligence * (1 - execution);
        module.group.position.y += exploded * (i % 2 ? 0.55 : -0.3);
        module.group.rotation.y = (1 - localAssembly) * (i % 2 ? 0.42 : -0.36);
        module.group.rotation.y += exploded * (i % 2 ? 0.08 : -0.08);
      });
      connectors.forEach((connector, i) => {
        connector.visible = progress > 0.4;
        connector.scale.setScalar(1);
        (connector.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.3 + complete * 0.7 + Math.sin(performance.now() * 0.0017 + i) * 0.12;
      });
      structure.rotation.y += ((pointerX * 0.06) + progress * 0.32 - structure.rotation.y) * 0.025;
      structure.rotation.x += ((-pointerY * 0.03) - structure.rotation.x) * 0.025;
      camera.position.x += ((7.8 - progress * 2.7) - camera.position.x) * 0.025;
      camera.position.y += ((5.8 - progress * 1.35) - camera.position.y) * 0.025;
      camera.position.z += ((11.8 - progress * 1.4) - camera.position.z) * 0.025;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }
  resize(); onScroll(); render();
  canvas.parentElement?.classList.add("is-ready");
  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pointermove", onPointer, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  return () => {
    active = false; cancelAnimationFrame(frame); storyObserver.disconnect();
    window.removeEventListener("resize", resize); window.removeEventListener("scroll", onScroll);
    window.removeEventListener("pointermove", onPointer); document.removeEventListener("visibilitychange", onVisibility);
    scene.traverse(obj => { if (obj instanceof THREE.Mesh) obj.geometry.dispose(); });
    [titanium, edge, glass, foundationGlass, gold].forEach(material => material.dispose());
    renderer.dispose();
  };
}
