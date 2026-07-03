const canvas = document.querySelector("#aspireScene");

async function startScene() {
  if (!canvas) return;

  const THREE = await import("./assets/three.module.min.js");
  const section = canvas.closest(".immersive-lab");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  const group = new THREE.Group();
  const pointer = { x: 0, y: 0 };

  camera.position.set(0, 0, 7);
  scene.add(group);

  const ambient = new THREE.AmbientLight(0xffffff, 1.8);
  const key = new THREE.DirectionalLight(0x16a89b, 2.6);
  const fill = new THREE.PointLight(0xf06d58, 2.2, 18);
  key.position.set(4, 5, 6);
  fill.position.set(-4, -2, 5);
  scene.add(ambient, key, fill);

  const materials = [
    new THREE.MeshStandardMaterial({ color: 0x16a89b, metalness: 0.28, roughness: 0.36 }),
    new THREE.MeshStandardMaterial({ color: 0xf06d58, metalness: 0.22, roughness: 0.42 }),
    new THREE.MeshStandardMaterial({ color: 0xf5b84b, metalness: 0.2, roughness: 0.35 }),
    new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.12, roughness: 0.5 })
  ];

  const shapes = [
    new THREE.BoxGeometry(1.2, 1.2, 1.2),
    new THREE.IcosahedronGeometry(0.86, 0),
    new THREE.TorusGeometry(0.74, 0.18, 16, 42),
    new THREE.OctahedronGeometry(0.84, 0)
  ];

  const meshes = shapes.map((geometry, index) => {
    const mesh = new THREE.Mesh(geometry, materials[index]);
    mesh.position.set((index - 1.5) * 1.35, index % 2 ? -0.72 : 0.68, index * -0.18);
    mesh.rotation.set(index * 0.7, index * 0.34, index * 0.26);
    group.add(mesh);
    return mesh;
  });

  const wire = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(5.2, 2.8, 2.8)),
    new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18 })
  );
  group.add(wire);

  function resize() {
    const rect = section.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(420, rect.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function scrollProgress() {
    const rect = section.getBoundingClientRect();
    const range = window.innerHeight + rect.height;
    return Math.min(1, Math.max(0, (window.innerHeight - rect.top) / range));
  }

  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("pointermove", (event) => {
    pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
    pointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  resize();

  function tick(time) {
    const progress = scrollProgress();
    const t = time * 0.001;

    group.rotation.y = reduceMotion ? 0.65 : progress * Math.PI * 1.55 + pointer.x * 0.12;
    group.rotation.x = reduceMotion ? -0.18 : -0.32 + progress * 0.48 - pointer.y * 0.08;
    group.position.y = reduceMotion ? 0 : (progress - 0.5) * 0.55;

    if (!reduceMotion) {
      meshes.forEach((mesh, index) => {
        mesh.rotation.x += 0.004 + index * 0.001;
        mesh.rotation.y += 0.006 + index * 0.001;
        mesh.position.y += Math.sin(t + index) * 0.0016;
      });
    }

    renderer.render(scene, camera);
    if (!reduceMotion) requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

startScene().catch(() => {
  if (canvas) canvas.classList.add("scene-fallback");
});
