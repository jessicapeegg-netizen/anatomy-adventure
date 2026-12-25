// Anatomy Adventure 3.0 — Three.js WebGL 3D Realistic Renderer
// Renders the exact same physics world in true 3D with PBR lighting, shadows & role models.

const Renderer3D = (() => {
  const SCALE = 1 / 54; // 54px = 1 Three.js world unit
  let renderer = null;
  let scene = null;
  let camera = null;
  let canvasEl = null;
  let initialized = false;
  let levelGroup = null;
  let bgGroup = null;
  let playerGroup = null;
  let bossGroup = null;

  let platMeshes = [];
  let orbMeshes = [];
  let atpMeshes = [];
  let crystalMeshes = [];
  let toxinMeshes = [];
  let springMeshes = [];
  let trapMeshes = [];
  let enemyMeshes = [];
  let cpMeshes = [];
  let heartMesh = null;
  let shieldMesh = null;
  let portalMesh = null;
  let portalInnerMesh = null;
  let shieldAuraMesh = null;
  let bgObjects = [];
  let playerParts = {};
  let currentCharKey = "";
  let currentHatEmoji = "";

  function to3DX(x) {
    return x * SCALE;
  }

  function to3DY(y, H = 540) {
    return (H - y) * SCALE;
  }

  function isAvailable() {
    return typeof window !== "undefined" && typeof window.THREE !== "undefined";
  }

  function init(canvas) {
    if (!isAvailable() || !canvas) return false;
    if (initialized) return true;
    try {
      canvasEl = canvas;
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: "high-performance"
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(960, 540, false);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(44, 16 / 9, 0.1, 120);
      camera.position.set(8, 5.8, 13.5);

      const hemi = new THREE.HemisphereLight(0xffffff, 0x1e293b, 0.9);
      scene.add(hemi);

      const dir = new THREE.DirectionalLight(0xfffbeb, 1.25);
      dir.position.set(12, 20, 14);
      dir.castShadow = true;
      scene.add(dir);

      const rim = new THREE.DirectionalLight(0x38bdf8, 0.45);
      rim.position.set(-10, 8, -10);
      scene.add(rim);

      levelGroup = new THREE.Group();
      bgGroup = new THREE.Group();
      scene.add(bgGroup);
      scene.add(levelGroup);

      initialized = true;
      return true;
    } catch (e) {
      initialized = false;
      return false;
    }
  }

  function clearGroup(group) {
    if (!group) return;
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
        else child.material.dispose();
      }
    }
  }

  function makeEmojiSprite(emoji, size = 0.72) {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const cx = c.getContext("2d");
    cx.font = "92px serif";
    cx.textAlign = "center";
    cx.textBaseline = "middle";
    cx.fillText(emoji, 64, 70);
    const tex = new THREE.CanvasTexture(c);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
    const spr = new THREE.Sprite(mat);
    spr.scale.set(size, size, 1);
    return spr;
  }

  function buildPlayerMesh(charKey, hatEmoji) {
    if (playerGroup) {
      scene.remove(playerGroup);
    }
    currentCharKey = charKey;
    currentHatEmoji = hatEmoji;

    const g = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xffd1ad, roughness: 0.65 });
    const roleColors = {
      explorer: { body: 0xd4a373, accent: 0xef4444, leg: 0x57534e },
      scientist: { body: 0xf8fafc, accent: 0x0ea5e9, leg: 0x1e293b },
      hero: { body: 0xe11d48, accent: 0xfacc15, leg: 0x9f1239 },
      wizard: { body: 0x7c3aed, accent: 0xfbbf24, leg: 0x4c1d95 }
    };
    const rc = roleColors[charKey] || roleColors.explorer;

    // Legs
    const legGeo = new THREE.CylinderGeometry(0.1, 0.09, 0.34, 10);
    const legMat = new THREE.MeshStandardMaterial({ color: rc.leg, roughness: 0.7 });
    const leftLeg = new THREE.Mesh(legGeo, legMat);
    leftLeg.position.set(-0.11, 0.17, 0);
    const rightLeg = new THREE.Mesh(legGeo, legMat);
    rightLeg.position.set(0.11, 0.17, 0);
    g.add(leftLeg, rightLeg);

    // Torso
    const torsoMat = new THREE.MeshStandardMaterial({
      color: rc.body,
      roughness: 0.45,
      metalness: charKey === "hero" ? 0.35 : 0.08
    });
    const torso =
      charKey === "wizard"
        ? new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.56, 12), torsoMat)
        : new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.34), torsoMat);
    torso.position.set(0, 0.52, 0);
    g.add(torso);

    // Accent belt / scarf
    const accentMat = new THREE.MeshStandardMaterial({
      color: rc.accent,
      roughness: 0.35,
      metalness: 0.25
    });
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.1, 0.37), accentMat);
    belt.position.set(0, 0.38, 0);
    g.add(belt);

    // Role-specific 3D accessories
    if (charKey === "explorer") {
      const pack = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.38, 0.32),
        new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 })
      );
      pack.position.set(-0.28, 0.54, 0);
      g.add(pack);
    } else if (charKey === "scientist") {
      const flask = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.22, 10),
        new THREE.MeshStandardMaterial({
          color: 0x2dd4bf,
          emissive: 0x0d9488,
          emissiveIntensity: 0.65,
          roughness: 0.2
        })
      );
      flask.position.set(0.34, 0.48, 0.12);
      g.add(flask);
    } else if (charKey === "hero") {
      const cape = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.56, 0.42),
        new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.5 })
      );
      cape.position.set(-0.28, 0.48, 0);
      cape.rotation.z = 0.25;
      g.add(cape);
    } else if (charKey === "wizard") {
      const staff = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, 0.95, 8),
        new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 })
      );
      staff.position.set(0.36, 0.56, 0.1);
      g.add(staff);
      const orb = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.12, 0),
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.85,
          roughness: 0.1
        })
      );
      orb.position.set(0.36, 1.08, 0.1);
      g.add(orb);
    }

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 16), skinMat);
    head.position.set(0, 0.94, 0);
    g.add(head);

    // Eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), eyeMat);
    eyeL.position.set(0.21, 0.96, 0.09);
    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), eyeMat);
    eyeR.position.set(0.21, 0.96, -0.09);
    g.add(eyeL, eyeR);

    // Matching Emoji Hat 3D Sprite
    const isEyewear = ["🥽", "👓", "🕶️"].includes(hatEmoji);
    const hatSprite = makeEmojiSprite(hatEmoji, isEyewear ? 0.46 : 0.64);
    hatSprite.position.set(isEyewear ? 0.14 : 0, isEyewear ? 0.95 : 1.26, 0.12);
    g.add(hatSprite);

    // Glowing Shield Bubble
    shieldAuraMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.86, 20, 20),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.5,
        transparent: true,
        opacity: 0.28,
        roughness: 0.1
      })
    );
    shieldAuraMesh.position.set(0, 0.62, 0);
    shieldAuraMesh.visible = false;
    g.add(shieldAuraMesh);

    playerParts = { leftLeg, rightLeg };
    playerGroup = g;
    scene.add(playerGroup);
  }

  function buildEnemyMesh(isBoss = false) {
    const g = new THREE.Group();
    const radius = isBoss ? 0.72 : 0.3;
    const bodyColor = isBoss ? 0xe11d48 : 0x9333ea;
    const emissive = isBoss ? 0x881337 : 0x581c87;

    const core = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 18, 18),
      new THREE.MeshStandardMaterial({
        color: bodyColor,
        emissive,
        emissiveIntensity: 0.45,
        roughness: 0.35
      })
    );
    g.add(core);

    const spikeGeo = new THREE.ConeGeometry(radius * 0.24, radius * 0.6, 8);
    const spikeMat = new THREE.MeshStandardMaterial({
      color: isBoss ? 0xfacc15 : 0xc084fc,
      roughness: 0.3,
      metalness: 0.3
    });
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8;
      const sp = new THREE.Mesh(spikeGeo, spikeMat);
      sp.position.set(Math.cos(a) * radius * 1.1, Math.sin(a) * radius * 1.1, 0);
      sp.rotation.z = a - Math.PI / 2;
      g.add(sp);
    }

    // Angry glowing eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const e1 = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.16, 8, 8), eyeMat);
    e1.position.set(-radius * 0.32, radius * 0.15, radius * 0.85);
    const e2 = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.16, 8, 8), eyeMat);
    e2.position.set(radius * 0.32, radius * 0.15, radius * 0.85);
    g.add(e1, e2);

    if (isBoss) {
      const crown = makeEmojiSprite("👑", 0.9);
      crown.position.set(0, radius * 1.45, 0);
      g.add(crown);
    }

    return g;
  }

  function buildBiomeBackdrop(biome) {
    clearGroup(bgGroup);
    bgObjects = [];

    const skyColors = {
      bone: 0x7dd3fc,
      muscle: 0x9f1239,
      breath: 0x0ea5e9,
      neural: 0x1e1b4b,
      blood: 0x3b0718
    };
    const fogColor = skyColors[biome] || 0x0f172a;
    scene.background = new THREE.Color(fogColor);
    scene.fog = new THREE.FogExp2(fogColor, 0.022);

    for (let i = 0; i < 22; i++) {
      let mesh;
      if (biome === "bone") {
        // Giant 3D ribcage arch
        mesh = new THREE.Mesh(
          new THREE.TorusGeometry(3.2 + (i % 3) * 0.8, 0.24, 10, 28, Math.PI),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 })
        );
        mesh.position.set(i * 4.2 - 4, 0.5, -9 - (i % 3) * 3);
      } else if (biome === "muscle") {
        // Striated muscle cylinder cables
        mesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.45, 0.45, 22, 12),
          new THREE.MeshStandardMaterial({ color: i % 2 ? 0xfb7185 : 0xfde68a, roughness: 0.45 })
        );
        mesh.rotation.z = Math.PI / 2 + (i % 2 ? 0.18 : -0.18);
        mesh.position.set(i * 4.5, 2 + (i % 4) * 2.1, -10 - (i % 3) * 2.5);
      } else if (biome === "breath") {
        // Floating translucent 3D alveoli spheres
        mesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.9 + (i % 4) * 0.45, 16, 16),
          new THREE.MeshStandardMaterial({
            color: 0xe0f2fe,
            transparent: true,
            opacity: 0.45,
            roughness: 0.15
          })
        );
        mesh.position.set(i * 3.8 - 2, 1.5 + (i % 5) * 1.7, -8 - (i % 4) * 2.5);
      } else if (biome === "neural") {
        // Glowing 3D Synaptic Nodes & Axon Rings
        mesh = new THREE.Mesh(
          i % 2
            ? new THREE.IcosahedronGeometry(0.65 + (i % 3) * 0.25, 0)
            : new THREE.TorusGeometry(0.85 + (i % 3) * 0.2, 0.12, 10, 22),
          new THREE.MeshStandardMaterial({
            color: i % 2 ? 0x22d3ee : 0x818cf8,
            emissive: i % 2 ? 0x0891b2 : 0x4338ca,
            emissiveIntensity: 0.7,
            roughness: 0.2
          })
        );
        mesh.position.set(i * 3.8 - 2, 1.6 + (i % 5) * 1.7, -8 - (i % 4) * 2.5);
      } else {
        // 3D Red Blood Cell discs
        mesh = new THREE.Mesh(
          new THREE.TorusGeometry(0.75 + (i % 3) * 0.2, 0.28, 12, 20),
          new THREE.MeshStandardMaterial({
            color: 0xf43f5e,
            emissive: 0x881337,
            emissiveIntensity: 0.35,
            roughness: 0.3
          })
        );
        mesh.position.set(i * 3.8 - 2, 1.5 + (i % 5) * 1.8, -8 - (i % 4) * 2.5);
      }
      bgGroup.add(mesh);
      bgObjects.push({ mesh, baseY: mesh.position.y, phase: i * 0.7 });
    }
  }

  function loadLevel(levelData, state) {
    if (!initialized) return;
    clearGroup(levelGroup);
    buildBiomeBackdrop(levelData.biome);
    buildPlayerMesh(state.character, state.hat);

    // Platforms
    platMeshes = levelData.platforms.map((p) => {
      const grp = new THREE.Group();
      const w3 = p.w * SCALE;
      const h3 = p.h * SCALE;
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(w3, h3, 1.8),
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(levelData.platBody),
          roughness: 0.55,
          metalness: 0.12
        })
      );
      body.receiveShadow = true;
      grp.add(body);

      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(w3 + 0.06, h3 * 0.36, 1.92),
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(levelData.platTop),
          roughness: 0.35
        })
      );
      cap.position.y = h3 * 0.35;
      grp.add(cap);

      levelGroup.add(grp);
      return grp;
    });

    // Bio-Orbs (Quiz)
    orbMeshes = state.bioOrbs.map(() => {
      const g = new THREE.Group();
      const core = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.32, 0),
        new THREE.MeshStandardMaterial({
          color: 0x2dd4bf,
          emissive: 0x0d9488,
          emissiveIntensity: 0.75,
          roughness: 0.15,
          metalness: 0.3
        })
      );
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.46, 0.04, 8, 24),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      g.add(core, ring);
      levelGroup.add(g);
      return g;
    });

    // ATP Orbs
    atpMeshes = state.atps.map(() => {
      const m = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.18, 0),
        new THREE.MeshStandardMaterial({
          color: 0xfacc15,
          emissive: 0xca8a04,
          emissiveIntensity: 0.6,
          metalness: 0.4,
          roughness: 0.2
        })
      );
      levelGroup.add(m);
      return m;
    });

    // Bonus Crystals (+40)
    crystalMeshes = state.bonusCrystals.map(() => {
      const m = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.3, 0),
        new THREE.MeshStandardMaterial({
          color: 0x34d399,
          emissive: 0x059669,
          emissiveIntensity: 0.8,
          metalness: 0.5,
          roughness: 0.1
        })
      );
      levelGroup.add(m);
      return m;
    });

    // Toxin Orbs (-25)
    toxinMeshes = state.toxinOrbs.map(() => {
      const g = new THREE.Group();
      const s = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 14, 14),
        new THREE.MeshStandardMaterial({
          color: 0x65a30d,
          emissive: 0x365314,
          emissiveIntensity: 0.7,
          roughness: 0.3
        })
      );
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.34, 0.035, 8, 20),
        new THREE.MeshBasicMaterial({ color: 0xf87171 })
      );
      g.add(s, ring);
      levelGroup.add(g);
      return g;
    });

    // Springs
    springMeshes = state.springs.map(() => {
      const m = new THREE.Mesh(
        new THREE.CylinderGeometry(0.34, 0.38, 0.22, 16),
        new THREE.MeshStandardMaterial({
          color: 0xf59e0b,
          emissive: 0xd97706,
          emissiveIntensity: 0.45,
          metalness: 0.4,
          roughness: 0.25
        })
      );
      levelGroup.add(m);
      return m;
    });

    // Traps
    trapMeshes = state.traps.map(() => {
      const g = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({
        color: 0xe11d48,
        metalness: 0.5,
        roughness: 0.25
      });
      for (let i = -1; i <= 1; i++) {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 8), mat);
        cone.position.set(i * 0.18, 0.21, 0);
        g.add(cone);
      }
      levelGroup.add(g);
      return g;
    });

    // Enemies
    enemyMeshes = state.enemies.map(() => {
      const m = buildEnemyMesh(false);
      levelGroup.add(m);
      return m;
    });

    // Boss (if present on Level 4)
    if (bossGroup) {
      levelGroup.remove(bossGroup);
      bossGroup = null;
    }
    if (state.boss) {
      bossGroup = buildEnemyMesh(true);
      levelGroup.add(bossGroup);
    }

    // Checkpoints
    cpMeshes = state.checkpoints.map(() => {
      const g = new THREE.Group();
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 1.2, 8),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.6 })
      );
      pole.position.y = 0.6;
      const flag = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.34, 0.06),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x0f766e, emissiveIntensity: 0.1 })
      );
      flag.position.set(0.28, 1.0, 0);
      g.add(pole, flag);
      g.userData.flag = flag;
      levelGroup.add(g);
      return g;
    });

    // Heart & Shield Pickups
    heartMesh = state.heartPickup ? makeEmojiSprite("❤️", 0.65) : null;
    if (heartMesh) levelGroup.add(heartMesh);
    shieldMesh = state.shieldPickup ? makeEmojiSprite("🛡️", 0.65) : null;
    if (shieldMesh) levelGroup.add(shieldMesh);

    // Finish Portal
    const pGrp = new THREE.Group();
    portalMesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.16, 14, 32),
      new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        emissive: 0x475569,
        emissiveIntensity: 0.4,
        metalness: 0.4,
        roughness: 0.2
      })
    );
    portalInnerMesh = new THREE.Mesh(
      new THREE.CircleGeometry(0.84, 28),
      new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.2, side: THREE.DoubleSide })
    );
    pGrp.add(portalMesh, portalInnerMesh);
    pGrp.position.set(to3DX(levelData.finish), to3DY(levelData.finishY - 68), 0);
    levelGroup.add(pGrp);
  }

  function render(now, state, player, currentLevel) {
    if (!initialized || !currentLevel || !player) return;

    if (currentCharKey !== state.character || currentHatEmoji !== state.hat) {
      buildPlayerMesh(state.character, state.hat);
    }

    const t = now / 1000;

    // Animate background landmarks
    bgObjects.forEach((b) => {
      b.mesh.position.y = b.baseY + Math.sin(t * 1.1 + b.phase) * 0.28;
      if (currentLevel.biome === "blood") {
        b.mesh.rotation.x = t * 0.6 + b.phase;
        b.mesh.rotation.y = t * 0.5;
      }
    });

    // Sync Platforms
    currentLevel.platforms.forEach((p, i) => {
      const m = platMeshes[i];
      if (!m) return;
      m.position.set(to3DX(p.x + p.w / 2), to3DY(p.y + p.h / 2), 0);
    });

    // Sync Bio-Orbs
    state.bioOrbs.forEach((orb, i) => {
      const m = orbMeshes[i];
      if (!m) return;
      m.visible = !orb.taken;
      if (m.visible) {
        m.position.set(to3DX(orb.x), to3DY(orb.y) + Math.sin(t * 3 + i) * 0.1, 0);
        m.rotation.y = t * 2.2 + i;
        m.rotation.x = Math.sin(t * 1.5 + i) * 0.35;
      }
    });

    // Sync ATP
    state.atps.forEach((a, i) => {
      const m = atpMeshes[i];
      if (!m) return;
      m.visible = !a.taken;
      if (m.visible) {
        m.position.set(to3DX(a.x), to3DY(a.y) + Math.sin(t * 3.5 + i) * 0.08, 0);
        m.rotation.y = t * 2.8;
      }
    });

    // Sync Crystals (+40)
    state.bonusCrystals.forEach((b, i) => {
      const m = crystalMeshes[i];
      if (!m) return;
      m.visible = !b.taken;
      if (m.visible) {
        m.position.set(to3DX(b.x), to3DY(b.y) + Math.sin(t * 3.2 + i) * 0.12, 0);
        m.rotation.y = t * 2.5;
      }
    });

    // Sync Toxins (-25)
    state.toxinOrbs.forEach((tx, i) => {
      const m = toxinMeshes[i];
      if (!m) return;
      m.visible = !tx.taken;
      if (m.visible) {
        m.position.set(to3DX(tx.x), to3DY(tx.y) + Math.sin(t * 4 + i) * 0.08, 0);
        m.rotation.z = t * 2.4;
      }
    });

    // Sync Springs
    state.springs.forEach((s, i) => {
      const m = springMeshes[i];
      if (!m) return;
      m.position.set(to3DX(s.x + s.w / 2), to3DY(s.y + s.h / 2), 0);
      m.scale.y = 1 - s.compress * 0.45;
    });

    // Sync Traps
    state.traps.forEach((tr, i) => {
      const m = trapMeshes[i];
      if (!m) return;
      m.position.set(to3DX(tr.x + tr.w / 2), to3DY(tr.y), 0);
    });

    // Sync Enemies
    state.enemies.forEach((e, i) => {
      const m = enemyMeshes[i];
      if (!m) return;
      m.visible = e.alive;
      if (e.alive) {
        m.position.set(to3DX(e.x + e.w / 2), to3DY(e.y + e.h / 2) + Math.sin(e.bobPhase) * 0.06, 0);
        m.rotation.z = -t * 1.8 * e.dir;
      }
    });

    // Sync Boss
    if (bossGroup && state.boss) {
      bossGroup.visible = state.boss.alive;
      if (state.boss.alive) {
        bossGroup.position.set(
          to3DX(state.boss.x + state.boss.w / 2),
          to3DY(state.boss.y + state.boss.h / 2) + Math.sin(t * 4) * 0.12,
          0
        );
        bossGroup.rotation.y = Math.sin(t * 2.5) * 0.35;
      }
    }

    // Sync Checkpoints
    state.checkpoints.forEach((cp, i) => {
      const m = cpMeshes[i];
      if (!m) return;
      m.position.set(to3DX(cp.x), to3DY(cp.y + 54), -0.4);
      const flag = m.userData.flag;
      if (flag) {
        flag.material.color.setHex(cp.active ? 0x34d399 : 0x94a3b8);
        flag.material.emissiveIntensity = cp.active ? 0.6 : 0.05;
      }
    });

    if (heartMesh && state.heartPickup) {
      heartMesh.visible = !state.heartPickup.taken;
      heartMesh.position.set(to3DX(state.heartPickup.x), to3DY(state.heartPickup.y) + Math.sin(t * 3) * 0.1, 0);
    }
    if (shieldMesh && state.shieldPickup) {
      shieldMesh.visible = !state.shieldPickup.taken;
      shieldMesh.position.set(to3DX(state.shieldPickup.x), to3DY(state.shieldPickup.y) + Math.sin(t * 3 + 1) * 0.1, 0);
    }

    // Portal state
    const portalReady =
      state.bioOrbs.every((o) => o.taken) && (!state.boss || !state.boss.alive);
    if (portalMesh) {
      portalMesh.rotation.z = t * (portalReady ? 2.6 : 0.5);
      portalMesh.material.color.setHex(portalReady ? 0xc084fc : 0x64748b);
      portalMesh.material.emissive.setHex(portalReady ? 0x9333ea : 0x334155);
      portalMesh.material.emissiveIntensity = portalReady ? 0.9 : 0.2;
      if (portalInnerMesh) {
        portalInnerMesh.material.opacity = portalReady ? 0.45 + 0.2 * Math.sin(t * 5) : 0.08;
      }
    }

    // Sync Player
    if (playerGroup) {
      playerGroup.position.set(to3DX(player.x + player.w / 2), to3DY(player.y + player.h), 0);
      playerGroup.scale.set(player.scaleX, player.scaleY, 1);
      playerGroup.rotation.y = player.dir === 1 ? 0 : Math.PI;
      playerGroup.visible = !(player.inv > 0 && Math.floor(player.inv * 14) % 2);
      if (playerParts.leftLeg && playerParts.rightLeg) {
        const swing = Math.sin(player.walkPhase) * 0.5;
        playerParts.leftLeg.rotation.z = swing;
        playerParts.rightLeg.rotation.z = -swing;
      }
      if (shieldAuraMesh) {
        shieldAuraMesh.visible = state.power.shield > 0;
      }
    }

    // Smooth cinematic 3D camera following player
    const camX = to3DX(state.camera.x + 480);
    const shakeX = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 0.45 : 0;
    const shakeY = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 0.45 : 0;
    camera.position.set(camX + shakeX, 5.2 + shakeY, 12.6);
    camera.lookAt(camX, 4.5, 0);

    renderer.render(scene, camera);
  }

  return { init, isAvailable, loadLevel, render };
})();
