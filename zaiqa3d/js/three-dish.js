/* ==========================================================================
   ZAIQA 3D — Procedural 3D Dish Renderer
   Builds a small, stylised, rotating 3D "plate" for a dish using Three.js.
   No external 3D model files are needed — every dish is assembled live out
   of primitive geometry, coloured from the dish's data (base/sauce colour),
   so the same engine can render curries, biryani, grills, pizza, pasta,
   desserts, drinks and breads.

   Usage:
     const handle = ZaiqaDish.create({
       canvas, shape: 'curry', baseColor: '#8a3b22', sauceColor:'#b8481f',
       spice: 3, interactive: true, mini: false
     });
     handle.setSpice(4);
     handle.setAddon('olives', true);
     handle.dispose();
   ========================================================================== */

const ZaiqaDish = (function () {
  function hex(c) {
    return new THREE.Color(c);
  }

  function makeChunk(radius, color, roughness) {
    const geo = new THREE.IcosahedronGeometry(radius, 0);
    // distort verts slightly for an organic, hand-made look
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const jitter = 0.85 + Math.random() * 0.3;
      pos.setXYZ(i, pos.getX(i) * jitter, pos.getY(i) * jitter, pos.getZ(i) * jitter);
    }
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({
      color,
      roughness: roughness !== undefined ? roughness : 0.75,
      metalness: 0.05,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    return mesh;
  }

  function makeSpeck(radius, color) {
    const geo = new THREE.SphereGeometry(radius, 6, 5);
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.6 });
    return new THREE.Mesh(geo, mat);
  }

  function scatterOnDisc(count, maxR, minR) {
    const pts = [];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = (minR || 0) + Math.sqrt(Math.random()) * (maxR - (minR || 0));
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    return pts;
  }

  /* ---------------- plate / coaster ---------------- */
  function buildPlate(radius, segments) {
    const g = new THREE.Group();
    const plateGeo = new THREE.CylinderGeometry(radius, radius * 0.94, 0.1, segments);
    const plateMat = new THREE.MeshStandardMaterial({ color: 0xf4ece0, roughness: 0.3, metalness: 0.08 });
    const plate = new THREE.Mesh(plateGeo, plateMat);
    g.add(plate);
    const rimGeo = new THREE.TorusGeometry(radius * 0.98, 0.03, 10, segments);
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xd8a94a, roughness: 0.4, metalness: 0.3 });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.05;
    g.add(rim);
    return g;
  }

  /* ---------------- shape builders ---------------- */
  function buildCurry(cfg) {
    const root = new THREE.Group();
    root.add(buildPlate(1.5, 40));

    const sauceGeo = new THREE.SphereGeometry(1.05, 32, 16);
    sauceGeo.scale(1, 0.16, 1);
    const sauceMat = new THREE.MeshStandardMaterial({ color: hex(cfg.sauceColor), roughness: 0.32, metalness: 0.15 });
    const sauce = new THREE.Mesh(sauceGeo, sauceMat);
    sauce.position.y = 0.1;
    root.add(sauce);

    const chunkPts = scatterOnDisc(cfg.mini ? 5 : 7, 0.72);
    chunkPts.forEach(([x, z]) => {
      const chunk = makeChunk(0.13 + Math.random() * 0.07, hex(cfg.baseColor));
      chunk.position.set(x, 0.18 + Math.random() * 0.05, z);
      root.add(chunk);
    });

    const garnishPts = scatterOnDisc(cfg.mini ? 4 : 8, 0.85);
    garnishPts.forEach(([x, z]) => {
      const g = makeSpeck(0.028, 0x4a7c34);
      g.position.set(x, 0.22, z);
      root.add(g);
    });

    return { root, steamPoints: [[0, 0.25, 0]], sauceMat };
  }

  function buildRice(cfg) {
    const root = new THREE.Group();
    root.add(buildPlate(1.55, 40));

    const grainGeo = new THREE.SphereGeometry(0.05, 6, 5);
    grainGeo.scale(1, 0.7, 1.6);
    const grainMat = new THREE.MeshStandardMaterial({ color: 0xefe4c0, roughness: 0.6 });
    const count = cfg.mini ? 55 : 110;
    const inst = new THREE.InstancedMesh(grainGeo, grainMat, count);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * 0.85;
      const h = 0.1 + (1 - r / 0.85) * 0.4 + Math.random() * 0.08;
      dummy.position.set(Math.cos(a) * r, h, Math.sin(a) * r);
      dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    root.add(inst);

    const saffronPts = scatterOnDisc(cfg.mini ? 4 : 9, 0.7);
    const sauceMat = new THREE.MeshStandardMaterial({ color: hex(cfg.sauceColor), roughness: 0.5 });
    saffronPts.forEach(([x, z]) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), sauceMat);
      m.position.set(x, 0.35 + Math.random() * 0.15, z);
      root.add(m);
    });

    const meatGeo = new THREE.BoxGeometry(0.32, 0.16, 0.24);
    const meatMat = new THREE.MeshStandardMaterial({ color: hex(cfg.baseColor).offsetHSL(0, 0, -0.15), roughness: 0.6 });
    const meat = new THREE.Mesh(meatGeo, meatMat);
    meat.position.set(0.1, 0.45, -0.05);
    meat.rotation.y = 0.4;
    root.add(meat);

    const garnishPts = scatterOnDisc(cfg.mini ? 3 : 6, 0.8);
    garnishPts.forEach(([x, z]) => {
      const g = makeSpeck(0.028, 0x4a7c34);
      g.position.set(x, 0.4, z);
      root.add(g);
    });

    return { root, steamPoints: [[0, 0.55, 0]], sauceMat };
  }

  function buildGrill(cfg) {
    const root = new THREE.Group();
    root.add(buildPlate(1.5, 40));

    const skewers = cfg.mini ? 2 : 3;
    const meatMat = new THREE.MeshStandardMaterial({ color: hex(cfg.baseColor), roughness: 0.65 });
    const charMat = new THREE.MeshStandardMaterial({ color: hex(cfg.sauceColor), roughness: 0.8 });
    for (let i = 0; i < skewers; i++) {
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.0, 14), meatMat);
      cyl.rotation.z = Math.PI / 2;
      cyl.position.set(0, 0.2, -0.35 + i * 0.35);
      root.add(cyl);
      for (let s = -1; s <= 1; s++) {
        const mark = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.34, 0.05), charMat);
        mark.rotation.z = Math.PI / 2;
        mark.position.set(s * 0.28, 0.33, -0.35 + i * 0.35);
        root.add(mark);
      }
    }

    const saladPts = scatterOnDisc(cfg.mini ? 3 : 5, 1.25, 0.95);
    saladPts.forEach(([x, z], idx) => {
      const color = idx % 2 === 0 ? 0xb8341f : 0x5a8a3a;
      const m = makeSpeck(0.09, color);
      m.position.set(x, 0.12, z);
      root.add(m);
    });

    return { root, steamPoints: [[0, 0.4, 0]], sauceMat: meatMat };
  }

  function buildPizza(cfg) {
    const root = new THREE.Group();

    const crust = new THREE.Mesh(
      new THREE.CylinderGeometry(1.3, 1.3, 0.12, 48),
      new THREE.MeshStandardMaterial({ color: 0xe0b465, roughness: 0.55 })
    );
    crust.position.y = 0.06;
    root.add(crust);

    const sauceMat = new THREE.MeshStandardMaterial({ color: hex(cfg.sauceColor), roughness: 0.5 });
    const sauce = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.02, 48), sauceMat);
    sauce.position.y = 0.13;
    root.add(sauce);

    const cheese = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.1, 0.03, 48),
      new THREE.MeshStandardMaterial({ color: 0xf3e6b8, roughness: 0.4 })
    );
    cheese.position.y = 0.15;
    root.add(cheese);

    const toppingMeshMap = {};

    const chickenPts = scatterOnDisc(cfg.mini ? 6 : 10, 0.95);
    const chickenGroup = new THREE.Group();
    chickenPts.forEach(([x, z]) => {
      const chunk = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.09, 0.14),
        new THREE.MeshStandardMaterial({ color: hex(cfg.baseColor), roughness: 0.6 })
      );
      chunk.position.set(x, 0.19, z);
      chunk.rotation.y = Math.random();
      chickenGroup.add(chunk);
    });
    root.add(chickenGroup);

    const capsicumGroup = new THREE.Group();
    scatterOnDisc(cfg.mini ? 3 : 5, 0.9).forEach(([x, z]) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.09, 0.025, 8, 12),
        new THREE.MeshStandardMaterial({ color: 0x3f7a3a, roughness: 0.5 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(x, 0.19, z);
      capsicumGroup.add(ring);
    });
    root.add(capsicumGroup);

    const olivesGroup = new THREE.Group();
    scatterOnDisc(6, 0.85).forEach(([x, z]) => {
      const o = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.018, 6, 10), new THREE.MeshStandardMaterial({ color: 0x1a1512 }));
      o.rotation.x = Math.PI / 2;
      o.position.set(x, 0.19, z);
      olivesGroup.add(o);
    });
    olivesGroup.visible = false;
    root.add(olivesGroup);
    toppingMeshMap.olives = olivesGroup;

    const jalapenoGroup = new THREE.Group();
    scatterOnDisc(6, 0.85).forEach(([x, z]) => {
      const j = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.016, 6, 10), new THREE.MeshStandardMaterial({ color: 0x5a9a3f }));
      j.rotation.x = Math.PI / 2;
      j.position.set(x, 0.19, z);
      jalapenoGroup.add(j);
    });
    jalapenoGroup.visible = false;
    root.add(jalapenoGroup);
    toppingMeshMap.jalapeno = jalapenoGroup;

    const extraCheeseGroup = new THREE.Group();
    const extraCheese = new THREE.Mesh(
      new THREE.CylinderGeometry(1.08, 1.08, 0.035, 48),
      new THREE.MeshStandardMaterial({ color: 0xfff3c8, roughness: 0.35, transparent: true, opacity: 0.85 })
    );
    extraCheese.position.y = 0.175;
    extraCheeseGroup.add(extraCheese);
    extraCheeseGroup.visible = false;
    root.add(extraCheeseGroup);
    toppingMeshMap.extraCheese = extraCheeseGroup;

    return { root, steamPoints: [[0, 0.3, 0]], sauceMat, toppingMeshMap };
  }

  function buildPasta(cfg) {
    const root = new THREE.Group();
    root.add(buildPlate(1.5, 40));

    const blend = hex(cfg.baseColor).clone().lerp(hex(cfg.sauceColor), 0.35);
    const noodleMat = new THREE.MeshStandardMaterial({ color: blend, roughness: 0.45 });
    const noodle = new THREE.Mesh(new THREE.TorusKnotGeometry(0.5, 0.13, cfg.mini ? 64 : 110, 10, 2, 3), noodleMat);
    noodle.rotation.x = Math.PI / 2.4;
    noodle.scale.set(1, 1, 0.55);
    noodle.position.y = 0.32;
    root.add(noodle);

    const meatPts = scatterOnDisc(cfg.mini ? 3 : 5, 0.6);
    meatPts.forEach(([x, z]) => {
      const chunk = makeChunk(0.1, hex(cfg.baseColor).offsetHSL(0, 0, -0.1));
      chunk.position.set(x, 0.42, z);
      root.add(chunk);
    });

    const cheesePts = scatterOnDisc(cfg.mini ? 6 : 12, 0.75);
    cheesePts.forEach(([x, z]) => {
      const m = makeSpeck(0.02, 0xfaf3e0);
      m.position.set(x, 0.5, z);
      root.add(m);
    });

    const basilPts = scatterOnDisc(cfg.mini ? 2 : 3, 0.55);
    basilPts.forEach(([x, z]) => {
      const leaf = new THREE.Mesh(new THREE.CircleGeometry(0.08, 8), new THREE.MeshStandardMaterial({ color: 0x3f7a3a, side: THREE.DoubleSide }));
      leaf.rotation.x = -Math.PI / 2;
      leaf.position.set(x, 0.5, z);
      root.add(leaf);
    });

    return { root, steamPoints: [[0, 0.55, 0]], sauceMat: noodleMat };
  }

  function buildDessert(cfg) {
    const root = new THREE.Group();
    root.add(buildPlate(1.3, 36));

    const bowlMat = new THREE.MeshStandardMaterial({ color: 0xf3ece0, roughness: 0.3, side: THREE.DoubleSide });
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.85, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), bowlMat);
    bowl.position.y = 0.15;
    root.add(bowl);

    const sauceMat = new THREE.MeshStandardMaterial({ color: hex(cfg.sauceColor), roughness: 0.35 });
    const filling = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.12, 32), sauceMat);
    filling.position.y = 0.32;
    root.add(filling);

    const ballPts = scatterOnDisc(cfg.mini ? 2 : 3, 0.4);
    ballPts.forEach(([x, z]) => {
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), new THREE.MeshStandardMaterial({ color: hex(cfg.baseColor), roughness: 0.4 }));
      ball.position.set(x, 0.42, z);
      root.add(ball);
    });

    const garnishPts = scatterOnDisc(cfg.mini ? 3 : 5, 0.55);
    garnishPts.forEach(([x, z]) => {
      const sliver = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.015, 0.02), new THREE.MeshStandardMaterial({ color: 0x6a9a4a }));
      sliver.position.set(x, 0.4, z);
      sliver.rotation.y = Math.random() * Math.PI;
      root.add(sliver);
    });

    return { root, steamPoints: [], sauceMat };
  }

  function buildDrink(cfg) {
    const root = new THREE.Group();

    const coaster = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.65, 0.06, 32),
      new THREE.MeshStandardMaterial({ color: 0x241a14, roughness: 0.6 })
    );
    root.add(coaster);

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.05,
      metalness: 0,
      transmission: 0.9,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
    });
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.42, 1.3, 32, 1, true), glassMat);
    glass.position.y = 0.7;
    root.add(glass);

    const liquidMat = new THREE.MeshStandardMaterial({ color: hex(cfg.baseColor), roughness: 0.25 });
    const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.39, 0.95, 32), liquidMat);
    liquid.position.y = 0.55;
    root.add(liquid);

    const straw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 1.5, 10),
      new THREE.MeshStandardMaterial({ color: 0xe84a4a, roughness: 0.4 })
    );
    straw.position.set(0.12, 1.05, 0);
    straw.rotation.z = 0.18;
    root.add(straw);

    return { root, steamPoints: [], sauceMat: liquidMat };
  }

  function buildBread(cfg) {
    const root = new THREE.Group();
    root.add(buildPlate(1.35, 36));

    const naanMat = new THREE.MeshStandardMaterial({ color: hex(cfg.baseColor), roughness: 0.55 });
    const naan = new THREE.Mesh(new THREE.SphereGeometry(0.95, 24, 12), naanMat);
    naan.scale.set(1, 0.14, 1.35);
    naan.position.y = 0.16;
    root.add(naan);

    const charMat = new THREE.MeshStandardMaterial({ color: 0x6b3a1c, roughness: 0.7 });
    scatterOnDisc(5, 0.8).forEach(([x, z]) => {
      const spot = new THREE.Mesh(new THREE.CircleGeometry(0.06, 8), charMat);
      spot.rotation.x = -Math.PI / 2;
      spot.position.set(x, 0.23, z);
      root.add(spot);
    });

    return { root, steamPoints: [[0, 0.3, 0]], sauceMat: naanMat };
  }

  /* ---------------- real-photo overlay (used once a dish photo has actually loaded) ---------------- */
  function buildPhotoOverlayGroup(texture) {
    if (texture.colorSpace !== undefined) texture.colorSpace = THREE.SRGBColorSpace;
    else if (texture.encoding !== undefined) texture.encoding = THREE.sRGBEncoding;
    texture.anisotropy = 4;

    const group = new THREE.Group();
    group.add(buildPlate(1.5, 40));

    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(1.27, 48),
      new THREE.MeshStandardMaterial({ map: texture, roughness: 0.55 })
    );
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.11;
    group.add(disc);

    const glowMat = new THREE.MeshBasicMaterial({
      color: 0xd6280f,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const glow = new THREE.Mesh(new THREE.CircleGeometry(1.29, 48), glowMat);
    glow.rotation.x = -Math.PI / 2;
    glow.position.y = 0.113;
    group.add(glow);

    return { group, glowMat, steamPoints: [[0, 0.3, 0]] };
  }

  const dishTextureCache = {};
  function tryLoadDishPhoto(photoPath, onSuccess) {
    if (dishTextureCache[photoPath]) {
      onSuccess(dishTextureCache[photoPath]);
      return;
    }
    new THREE.TextureLoader().load(
      photoPath,
      (tex) => {
        dishTextureCache[photoPath] = tex;
        onSuccess(tex);
      },
      undefined,
      () => {
        /* no photo at this path yet — the procedural dish already on screen stays as-is */
      }
    );
  }


  const BUILDERS = {
    curry: buildCurry,
    rice: buildRice,
    grill: buildGrill,
    pizza: buildPizza,
    pasta: buildPasta,
    dessert: buildDessert,
    drink: buildDrink,
    bread: buildBread,
  };

  /* ---------------- steam particles ---------------- */
  function buildSteam(points, count) {
    if (!points.length || count <= 0) return null;
    const geo = new THREE.SphereGeometry(1, 6, 6);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, depthWrite: false });
    const inst = new THREE.InstancedMesh(geo, mat, count);
    const state = [];
    for (let i = 0; i < count; i++) {
      const p = points[i % points.length];
      state.push({
        base: p,
        offset: Math.random() * 10,
        speed: 0.35 + Math.random() * 0.25,
        drift: (Math.random() - 0.5) * 0.4,
        scale: 0.05 + Math.random() * 0.05,
      });
    }
    inst.userData.state = state;
    return inst;
  }

  function updateSteam(mesh, t) {
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const mat = mesh.material;
    mesh.userData.state.forEach((s, i) => {
      const cycle = ((t * s.speed + s.offset) % 3) / 3;
      const y = s.base[1] + cycle * 1.1;
      const wobble = Math.sin((t + s.offset) * 2) * s.drift;
      dummy.position.set(s.base[0] + wobble, y, s.base[2] + wobble * 0.6);
      const sc = s.scale * (1 + cycle * 0.8);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mat.opacity = 0.16;
  }

  /* ---------------- main factory ---------------- */
  function create(options) {
    const {
      canvas,
      shape,
      baseColor,
      sauceColor,
      photoPath,
      spice = -1,
      interactive = false,
      mini = false,
      autoRotateSpeed = 0.35,
    } = options;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !mini });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mini ? 1.25 : 2));
    if (renderer.outputColorSpace !== undefined) renderer.outputColorSpace = THREE.SRGBColorSpace;
    else if (renderer.outputEncoding !== undefined) renderer.outputEncoding = THREE.sRGBEncoding;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 2.5, 4.6);
    camera.lookAt(0, 0.25, 0);

    const ambient = new THREE.AmbientLight(0xfff2e0, 0.65);
    scene.add(ambient);
    const spot = new THREE.SpotLight(0xffd9a0, 1.15, 0, Math.PI / 5, 0.6);
    spot.position.set(1.2, 4.2, 2.2);
    scene.add(spot);
    const fill = new THREE.DirectionalLight(0x8fb3ff, 0.22);
    fill.position.set(-2, 1.5, -2);
    scene.add(fill);

    const dishGroup = new THREE.Group();
    scene.add(dishGroup);

    // The procedural dish always renders first, so the scene is never blank.
    const built = (BUILDERS[shape] || buildCurry)({ baseColor, sauceColor, mini });
    dishGroup.add(built.root);

    let photoGlowMat = null; // becomes non-null the moment a real photo swaps in
    if (photoPath) {
      tryLoadDishPhoto(photoPath, (texture) => {
        built.root.visible = false;
        const overlay = buildPhotoOverlayGroup(texture);
        dishGroup.add(overlay.group);
        photoGlowMat = overlay.glowMat;
      });
    }

    const steamMesh = buildSteam(built.steamPoints, mini ? 3 : 7);
    if (steamMesh) dishGroup.add(steamMesh);

    const baseSauceColor = built.sauceMat ? built.sauceMat.color.clone() : null;

    let lastW = 0;
    let lastH = 0;
    function resize() {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = Math.round(parent.clientWidth);
      const h = Math.round(parent.clientHeight || w);
      if (!w || !h) return; // avoid NaN aspect / 0-size renders during layout
      if (w === lastW && h === lastH) return; // avoid redundant resize loops
      lastW = w;
      lastH = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    let ro;
    if ("ResizeObserver" in window) {
      ro = new ResizeObserver(resize);
      ro.observe(canvas.parentElement);
    }
    resize();

    /* drag rotate */
    let dragging = false;
    let lastX = 0;
    let lastInteraction = 0;
    function onDown(e) {
      dragging = true;
      lastX = e.touches ? e.touches[0].clientX : e.clientX;
    }
    function onMove(e) {
      if (!dragging) return;
      const x = e.touches ? e.touches[0].clientX : e.clientX;
      dishGroup.rotation.y += (x - lastX) * 0.012;
      lastX = x;
      lastInteraction = performance.now();
    }
    function onUp() {
      dragging = false;
    }
    let onDownWrapped, onUpWrapped;
    if (interactive) {
      canvas.style.cursor = "grab";
      onDownWrapped = (e) => {
        onDown(e);
        canvas.style.cursor = "grabbing";
      };
      onUpWrapped = () => {
        onUp();
        canvas.style.cursor = "grab";
      };
      canvas.addEventListener("pointerdown", onDownWrapped);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUpWrapped);
    }

    /* visibility-based pause for perf */
    let visible = true;
    let visibilityObserver = null;
    if ("IntersectionObserver" in window) {
      visibilityObserver = new IntersectionObserver(
        (entries) => entries.forEach((en) => (visible = en.isIntersecting)),
        { threshold: 0.05 }
      );
      visibilityObserver.observe(canvas);
    }

    let running = true;
    let rafId = null;
    const clock = new THREE.Clock();

    function animate() {
      if (!running) return;
      rafId = requestAnimationFrame(animate);
      if (!visible) return;
      const t = clock.getElapsedTime();
      if (performance.now() - lastInteraction > 1800) {
        dishGroup.rotation.y += autoRotateSpeed * 0.016;
      }
      updateSteam(steamMesh, t);
      renderer.render(scene, camera);
    }
    animate();

    return {
      setSpice(level) {
        const amt = Math.max(0, Math.min(5, level)) / 5;
        if (photoGlowMat) {
          photoGlowMat.opacity = amt * 0.4;
          return;
        }
        if (!built.sauceMat || !baseSauceColor) return;
        const hot = new THREE.Color(0xd6280f);
        built.sauceMat.color.copy(baseSauceColor).lerp(hot, amt * 0.55);
      },
      setAddon(key, isVisible) {
        if (built.toppingMeshMap && built.toppingMeshMap[key]) {
          built.toppingMeshMap[key].visible = isVisible;
        }
      },
      pause() {
        running = false;
        if (rafId) cancelAnimationFrame(rafId);
      },
      resume() {
        if (!running) {
          running = true;
          animate();
        }
      },
      dispose() {
        running = false;
        if (rafId) cancelAnimationFrame(rafId);
        if (ro) ro.disconnect();
        if (visibilityObserver) visibilityObserver.disconnect();
        if (interactive) {
          window.removeEventListener("pointermove", onMove);
          if (onUpWrapped) window.removeEventListener("pointerup", onUpWrapped);
          if (onDownWrapped) canvas.removeEventListener("pointerdown", onDownWrapped);
        }
        scene.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
            else obj.material.dispose();
          }
        });
        renderer.dispose();
      },
    };
  }

  return { create };
})();
