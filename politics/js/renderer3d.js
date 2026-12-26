// Anatomy Adventure 3.0 — Cinematic PBR 3D Realistic Renderer (Three.js WebGL)
// Features: Procedural PBR textures, gradient Sky Dome, real-time shadows, dynamic lights,
// 3D particle atmosphere, articulated 3D role characters, 5 grand anatomical 3D biomes.

const Renderer3D = (() => {
  const SCALE = 1 / 52; // 52px = 1 Three.js world unit
  let renderer = null;
  let scene = null;
  let camera = null;
  let initialized = false;

  let dirLight = null;
  let playerLight = null;
  let portalLight = null;
  let skyDome = null;
  let particlePoints = null;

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
  let portalGroup = null;
  let portalOuterRing = null;
  let portalInnerRing = null;
  let portalCoreDisc = null;
  let shieldAuraMesh = null;
  let bgObjects = [];
  let beatingHeartMesh = null;

  let playerParts = {};
  let currentCharKey = "";
  let currentHatEmoji = "";
  let smoothFacingY = 0;
  let smoothCamX = 8;
  let smoothCamY = 5.4;

  const textureCache = {};

  function to3DX(x) {
    return x * SCALE;
  }

  function to3DY(y, H = 540) {
    return (H - y) * SCALE;
  }

  function isAvailable() {
    return typeof window !== "undefined" && typeof window.THREE !== "undefined";
  }

  // === PROCEDURAL PBR TEXTURES ===
  function getBiomeTexture(biome) {
    if (textureCache[biome]) return textureCache[biome];
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d");

    if (biome === "bone") {
      g.fillStyle = "#e2e8f0";
      g.fillRect(0, 0, 256, 256);
      // Organic bone grain & subtle pores
      for (let i = 0; i < 420; i++) {
        g.fillStyle = i % 2 ? "rgba(255,255,255,0.45)" : "rgba(148,163,184,0.22)";
        g.beginPath();
        g.arc((i * 73) % 256, (i * 137) % 256, 1.5 + (i % 4), 0, Math.PI * 2);
        g.fill();
      }
      g.strokeStyle = "rgba(255,255,255,0.35)";
      g.lineWidth = 2;
      for (let y = 16; y < 256; y += 28) {
        g.beginPath();
        g.moveTo(0, y);
        g.bezierCurveTo(85, y - 6, 170, y + 6, 256, y);
        g.stroke();
      }
    } else if (biome === "muscle") {
      g.fillStyle = "#9f1239";
      g.fillRect(0, 0, 256, 256);
      // Striated muscle fibers + Z-disc bands
      for (let y = 0; y < 256; y += 10) {
        g.fillStyle = y % 20 === 0 ? "rgba(251,113,133,0.42)" : "rgba(136,19,55,0.5)";
        g.fillRect(0, y, 256, 5);
      }
      g.fillStyle = "rgba(255,241,242,0.16)";
      for (let x = 0; x < 256; x += 24) {
        g.fillRect(x, 0, 3, 256);
      }
    } else if (biome === "breath") {
      g.fillStyle = "#0284c7";
      g.fillRect(0, 0, 256, 256);
      // Pearlescent alveolar bubbles
      for (let i = 0; i < 48; i++) {
        const bx = (i * 59) % 256;
        const by = (i * 97) % 256;
        const br = 12 + (i % 5) * 6;
        g.fillStyle = "rgba(224,242,254,0.24)";
        g.beginPath();
        g.arc(bx, by, br, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = "rgba(255,255,255,0.35)";
        g.lineWidth = 1.5;
        g.stroke();
      }
    } else if (biome === "neural") {
      g.fillStyle = "#1e1b4b";
      g.fillRect(0, 0, 256, 256);
      // Glowing cyan-violet synaptic circuit grid
      g.strokeStyle = "rgba(34,211,238,0.35)";
      g.lineWidth = 2;
      for (let i = 0; i < 256; i += 32) {
        g.beginPath();
        g.moveTo(i, 0);
        g.lineTo(i, 256);
        g.moveTo(0, i);
        g.lineTo(256, i);
        g.stroke();
      }
      for (let i = 0; i < 20; i++) {
        g.fillStyle = i % 2 ? "#67e8f9" : "#a78bfa";
        g.beginPath();
        g.arc(((i * 64) % 256), ((i * 96) % 256), 4, 0, Math.PI * 2);
        g.fill();
      }
    } else {
      // Blood vascular tissue
      g.fillStyle = "#7f1d1d";
      g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 36; i++) {
        g.strokeStyle = "rgba(251,113,133,0.3)";
        g.lineWidth = 3;
        const y = (i * 19) % 256;
        g.beginPath();
        g.moveTo(0, y);
        g.bezierCurveTo(80, y + 14, 170, y - 14, 256, y);
        g.stroke();
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    textureCache[biome] = tex;
    return tex;
  }

  function makeSkyDomeTexture(topHex, midHex, botHex) {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 512;
    const g = c.getContext("2d");
    const grad = g.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, topHex);
    grad.addColorStop(0.52, midHex);
    grad.addColorStop(1, botHex);
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 512);
    const tex = new THREE.CanvasTexture(c);
    return tex;
  }

  function makeBadgeSprite(text, bgColor, textColor = "#ffffff", scaleX = 0.85, scaleY = 0.42) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 128;
    const cx = c.getContext("2d");
    cx.fillStyle = bgColor;
    cx.beginPath();
    cx.roundRect(16, 20, 224, 88, 44);
    cx.fill();
    cx.strokeStyle = "rgba(255,255,255,0.75)";
    cx.lineWidth = 6;
    cx.stroke();
    cx.fillStyle = textColor;
    cx.font = '800 46px "Prompt", "Kanit", sans-serif';
    cx.textAlign = "center";
    cx.textBaseline = "middle";
    cx.fillText(text, 128, 66);
    const tex = new THREE.CanvasTexture(c);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true });
    const spr = new THREE.Sprite(mat);
    spr.scale.set(scaleX, scaleY, 1);
    return spr;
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
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true });
    const spr = new THREE.Sprite(mat);
    spr.scale.set(size, size, 1);
    return spr;
  }

  function init(canvas) {
    if (!isAvailable() || !canvas) return false;
    if (initialized) return true;
    try {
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
      renderer.toneMappingExposure = 1.18;

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 180);
      camera.position.set(8, 5.6, 13.8);

      // Lighting Rig: Hemisphere + Shadow-casting Key Light + Cool Rim Light + Dynamic Hero/Portal Lights
      const hemi = new THREE.HemisphereLight(0xf8fafc, 0x1e293b, 0.95);
      scene.add(hemi);

      dirLight = new THREE.DirectionalLight(0xfffbeb, 1.35);
      dirLight.position.set(14, 22, 14);
      dirLight.castShadow = true;
      dirLight.shadow.mapSize.width = 1024;
      dirLight.shadow.mapSize.height = 1024;
      dirLight.shadow.camera.near = 2;
      dirLight.shadow.camera.far = 65;
      dirLight.shadow.camera.left = -22;
      dirLight.shadow.camera.right = 22;
      dirLight.shadow.camera.top = 18;
      dirLight.shadow.camera.bottom = -18;
      dirLight.shadow.bias = -0.0005;
      scene.add(dirLight);
      scene.add(dirLight.target);

      const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.65);
      rimLight.position.set(-12, 9, -14);
      scene.add(rimLight);

      playerLight = new THREE.PointLight(0x67e8f9, 1.1, 9);
      scene.add(playerLight);

      portalLight = new THREE.PointLight(0xc084fc, 1.8, 12);
      scene.add(portalLight);

      // Sky Dome
      skyDome = new THREE.Mesh(
        new THREE.SphereGeometry(95, 24, 24),
        new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false })
      );
      scene.add(skyDome);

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
      child.traverse?.((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    }
  }

  // === DETAILED ARTICULATED 3D HERO CHARACTER ===
  function buildPlayerMesh(charKey, hatEmoji) {
    if (playerGroup) {
      scene.remove(playerGroup);
    }
    currentCharKey = charKey;
    currentHatEmoji = hatEmoji;

    const g = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xffe0c2, roughness: 0.5 });
    const palettes = {
      explorer: { torso: 0x059669, accent: 0xfb7185, pants: 0x0f766e, boot: 0xf59e0b, hair: 0x115e59 },
      scientist: { torso: 0xffffff, accent: 0x0284c7, pants: 0x1e293b, boot: 0x0284c7, hair: 0x0f172a },
      hero: { torso: 0x2563eb, accent: 0xfacc15, pants: 0x1e40af, boot: 0xfacc15, hair: 0xd97706 },
      wizard: { torso: 0x6d28d9, accent: 0xfbbf24, pants: 0x3b0764, boot: 0xfbbf24, hair: 0xddd6fe }
    };
    const pal = palettes[charKey] || palettes.explorer;

    // Articulated Legs with Boots (pivoted at hip)
    const makeLeg = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(0, 0.36, side * 0.12);
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.085, 0.075, 0.3, 12),
        new THREE.MeshStandardMaterial({ color: pal.pants, roughness: 0.65 })
      );
      leg.position.y = -0.15;
      leg.castShadow = true;
      const boot = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.11, 0.16),
        new THREE.MeshStandardMaterial({ color: pal.boot, roughness: 0.4, metalness: 0.2 })
      );
      boot.position.set(0.04, -0.31, 0);
      boot.castShadow = true;
      pivot.add(leg, boot);
      return pivot;
    };
    const leftLeg = makeLeg(1);
    const rightLeg = makeLeg(-1);
    g.add(leftLeg, rightLeg);

    // Torso
    const torsoMat = new THREE.MeshStandardMaterial({
      color: pal.torso,
      roughness: charKey === "hero" ? 0.3 : 0.55,
      metalness: charKey === "hero" ? 0.45 : 0.08
    });
    const torso =
      charKey === "wizard"
        ? new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.62, 16), torsoMat)
        : new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.48, 16), torsoMat);
    torso.position.set(0, 0.58, 0);
    torso.castShadow = true;
    g.add(torso);

    // Belt / Scarf
    const accentMat = new THREE.MeshStandardMaterial({
      color: pal.accent,
      roughness: 0.3,
      metalness: 0.35
    });
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 10, 20), accentMat);
    belt.rotation.x = Math.PI / 2;
    belt.position.set(0, 0.43, 0);
    g.add(belt);

    // Articulated Arms (pivoted at shoulder)
    const makeArm = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(0, 0.74, side * 0.27);
      const sleeve = new THREE.Mesh(
        new THREE.CylinderGeometry(0.075, 0.065, 0.26, 10),
        torsoMat
      );
      sleeve.position.y = -0.13;
      sleeve.castShadow = true;
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), skinMat);
      hand.position.y = -0.27;
      pivot.add(sleeve, hand);
      return pivot;
    };
    const leftArm = makeArm(1);
    const rightArm = makeArm(-1);
    g.add(leftArm, rightArm);

    // Role-specific 3D Gear & Props
    let capeMesh = null;
    if (charKey === "explorer") {
      // Detailed expedition backpack + gold buckle + compass on front hand
      const pack = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.4, 0.34),
        new THREE.MeshStandardMaterial({ color: 0x047857, roughness: 0.65 })
      );
      pack.position.set(-0.27, 0.6, 0);
      pack.castShadow = true;
      const bedroll = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.07, 0.38, 10),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.55 })
      );
      bedroll.rotation.x = Math.PI / 2;
      bedroll.position.set(-0.27, 0.84, 0);
      g.add(pack, bedroll);

      const compass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 0.04, 12),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8, roughness: 0.2 })
      );
      compass.position.set(0.08, -0.28, 0);
      leftArm.add(compass);
    } else if (charKey === "scientist") {
      // Teal tie + glowing Erlenmeyer flask in hand
      const tie = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.26, 0.08),
        new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.4 })
      );
      tie.position.set(0.22, 0.6, 0);
      g.add(tie);

      const flask = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.24, 12),
        new THREE.MeshStandardMaterial({
          color: 0x2dd4bf,
          emissive: 0x14b8a6,
          emissiveIntensity: 0.9,
          roughness: 0.1
        })
      );
      flask.position.set(0.12, -0.26, 0);
      leftArm.add(flask);
    } else if (charKey === "hero") {
      // Gold shoulder pauldrons + billowing crimson cape + golden gauntlet glow
      const pauldronGeo = new THREE.SphereGeometry(0.12, 12, 12);
      const pL = new THREE.Mesh(pauldronGeo, accentMat);
      pL.position.set(0, 0.78, 0.26);
      const pR = new THREE.Mesh(pauldronGeo, accentMat);
      pR.position.set(0, 0.78, -0.26);
      g.add(pL, pR);

      capeMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.64, 0.44),
        new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.4 })
      );
      capeMesh.position.set(-0.28, 0.54, 0);
      capeMesh.rotation.z = 0.28;
      capeMesh.castShadow = true;
      g.add(capeMesh);
    } else if (charKey === "wizard") {
      // Arcane staff + floating luminous cyan crystal
      const staff = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.038, 1.15, 10),
        new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 })
      );
      staff.position.set(0.14, 0.04, 0);
      const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.13, 0),
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0ea5e9,
          emissiveIntensity: 1.2,
          roughness: 0.1,
          metalness: 0.2
        })
      );
      crystal.position.set(0.14, 0.68, 0);
      leftArm.add(staff, crystal);
    }

    // Head + Hair + Eyes with Catchlights
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 20, 20), skinMat);
    head.position.set(0, 1.0, 0);
    head.castShadow = true;
    g.add(head);

    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.26, 18, 16, 0, Math.PI * 2, 0, Math.PI * 0.56),
      new THREE.MeshStandardMaterial({ color: pal.hair, roughness: 0.75 })
    );
    hair.position.set(-0.02, 1.03, 0);
    g.add(hair);

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    [0.09, -0.09].forEach((zOff) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), eyeMat);
      eye.position.set(0.21, 1.02, zOff);
      const shine = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 6), shineMat);
      shine.position.set(0.24, 1.035, zOff + 0.01);
      g.add(eye, shine);
    });

    // Matching Emoji Hat 3D Sprite
    const isEyewear = ["🥽", "👓", "🕶️"].includes(hatEmoji);
    const hatSprite = makeEmojiSprite(hatEmoji, isEyewear ? 0.44 : 0.62);
    hatSprite.position.set(isEyewear ? 0.16 : 0, isEyewear ? 1.02 : 1.32, 0.12);
    g.add(hatSprite);

    // Glowing Energy Shield Sphere
    shieldAuraMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.92, 24, 24),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.65,
        transparent: true,
        opacity: 0.26,
        roughness: 0.05
      })
    );
    shieldAuraMesh.position.set(0, 0.65, 0);
    shieldAuraMesh.visible = false;
    g.add(shieldAuraMesh);

    playerParts = { leftLeg, rightLeg, leftArm, rightArm, capeMesh };
    playerGroup = g;
    scene.add(playerGroup);
  }

  function buildEnemyMesh(isBoss = false) {
    const g = new THREE.Group();
    const radius = isBoss ? 0.78 : 0.32;
    const bodyColor = isBoss ? 0xe11d48 : 0x9333ea;
    const emissive = isBoss ? 0x9f1239 : 0x581c87;

    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(radius, 2),
      new THREE.MeshStandardMaterial({
        color: bodyColor,
        emissive,
        emissiveIntensity: 0.55,
        roughness: 0.28,
        metalness: 0.18
      })
    );
    core.castShadow = true;
    g.add(core);

    const spikeGeo = new THREE.ConeGeometry(radius * 0.22, radius * 0.58, 8);
    const spikeMat = new THREE.MeshStandardMaterial({
      color: isBoss ? 0xfacc15 : 0xd8b4fe,
      emissive: isBoss ? 0xca8a04 : 0x7e22ce,
      emissiveIntensity: 0.35,
      roughness: 0.25,
      metalness: 0.45
    });
    const dirs = [
      [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0],
      [0.7, 0.7, 0], [-0.7, 0.7, 0], [0.7, -0.7, 0], [-0.7, -0.7, 0],
      [0, 0.5, 0.85], [0, 0.5, -0.85]
    ];
    dirs.forEach(([dx, dy, dz]) => {
      const sp = new THREE.Mesh(spikeGeo, spikeMat);
      const v = new THREE.Vector3(dx, dy, dz).normalize();
      sp.position.copy(v.clone().multiplyScalar(radius * 1.06));
      sp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v);
      g.add(sp);
    });

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    [-1, 1].forEach((s) => {
      const e = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.18, 10, 10), eyeMat);
      e.position.set(s * radius * 0.32, radius * 0.14, radius * 0.84);
      const p = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.08, 8, 8), pupilMat);
      p.position.set(s * radius * 0.32, radius * 0.14, radius * 0.98);
      g.add(e, p);
    });

    if (isBoss) {
      const crown = makeEmojiSprite("👑", 0.96);
      crown.position.set(0, radius * 1.55, 0);
      g.add(crown);
    }

    return g;
  }

  // === GRAND 3D BIOME SKY, ATMOSPHERE PARTICLES & ARCHITECTURAL LANDMARKS ===
  function buildBiomeBackdrop(biome) {
    clearGroup(bgGroup);
    bgObjects = [];
    beatingHeartMesh = null;

    const presets = {
      bone: {
        sky: ["#0284c7", "#bae6fd", "#fef3c7"],
        fog: 0xdbeafe,
        particleColor: 0xffffff,
        lightColor: 0xfffbeb
      },
      muscle: {
        sky: ["#4c0519", "#be123c", "#fdba74"],
        fog: 0x881337,
        particleColor: 0xfef08a,
        lightColor: 0xffedd5
      },
      breath: {
        sky: ["#0369a1", "#38bdf8", "#ccfbf1"],
        fog: 0x7dd3fc,
        particleColor: 0xe0f2fe,
        lightColor: 0xf0f9ff
      },
      neural: {
        sky: ["#020617", "#1e1b4b", "#0e7490"],
        fog: 0x1e1b4b,
        particleColor: 0x67e8f9,
        lightColor: 0xcffafe
      },
      blood: {
        sky: ["#1a0209", "#6b0b24", "#9f1239"],
        fog: 0x4c0519,
        particleColor: 0xfda4af,
        lightColor: 0xffe4e6
      }
    };

    const p = presets[biome] || presets.bone;
    if (skyDome) {
      if (skyDome.material.map) skyDome.material.map.dispose();
      skyDome.material.map = makeSkyDomeTexture(p.sky[0], p.sky[1], p.sky[2]);
      skyDome.material.needsUpdate = true;
    }
    scene.fog = new THREE.FogExp2(p.fog, 0.017);
    if (dirLight) dirLight.color.setHex(p.lightColor);

    // 3D Atmospheric Particle Cloud
    const pCount = 220;
    const positions = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      positions[i * 3] = (Math.random() - 0.1) * 72;
      positions[i * 3 + 1] = Math.random() * 14 - 1;
      positions[i * 3 + 2] = (Math.random() - 0.65) * 18;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: p.particleColor,
      size: 0.16,
      transparent: true,
      opacity: 0.72
    });
    particlePoints = new THREE.Points(pGeo, pMat);
    bgGroup.add(particlePoints);

    const th = typeof GAME_THEME !== "undefined" ? GAME_THEME : { id: "anatomy" };
    // Grand Architectural 3D Landmarks per Game Theme & Biome
    for (let i = 0; i < 20; i++) {
      if (th.id && th.id !== "anatomy") {
        const syms = th.symbols || ["✨", "⭐"];
        const symSprite = makeEmojiSprite(syms[i % syms.length], 1.15);
        symSprite.position.set(i * 4.4 - 1, 3.6 + (i % 3) * 1.4, -7.2 - (i % 3) * 2.2);
        bgGroup.add(symSprite);
        bgObjects.push({ mesh: symSprite, baseY: symSprite.position.y, phase: i * 0.7, kind: "bubble" });

        if (th.id === "trigonometry") {
          // 3D Geometric Cones / Pyramids & Unit Circle Rings
          const ring = new THREE.Mesh(
            new THREE.TorusGeometry(2.1 + (i % 2) * 0.7, 0.08, 10, 28),
            new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xd97706, emissiveIntensity: 0.45, metalness: 0.5, roughness: 0.2 })
          );
          ring.position.set(i * 4.6, 2.2 + (i % 2) * 1.4, -9.5 - (i % 2) * 2.5);
          bgGroup.add(ring);
          bgObjects.push({ mesh: ring, baseY: ring.position.y, phase: i * 0.6, kind: "rbc" });
        } else if (th.id === "logic") {
          // 3D Neon Logic Cubes & Glowing Rings
          const gate = new THREE.Mesh(
            new THREE.OctahedronGeometry(1.15, 0),
            new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x6d28d9, emissiveIntensity: 0.55, metalness: 0.4, roughness: 0.25 })
          );
          gate.position.set(i * 4.5, 2.5 + (i % 3) * 1.1, -9.0 - (i % 2) * 2.5);
          bgGroup.add(gate);
          bgObjects.push({ mesh: gate, baseY: gate.position.y, phase: i * 0.8, kind: "rbc" });
        } else if (th.id === "cell") {
          // Translucent 3D Cell Membrane Spheres & Organelles
          const cell = new THREE.Mesh(
            new THREE.SphereGeometry(1.4 + (i % 3) * 0.4, 18, 18),
            new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x059669, emissiveIntensity: 0.25, transparent: true, opacity: 0.36, roughness: 0.1 })
          );
          cell.position.set(i * 4.4, 2.2 + (i % 3) * 1.2, -8.5 - (i % 2) * 2.5);
          bgGroup.add(cell);
          bgObjects.push({ mesh: cell, baseY: cell.position.y, phase: i * 0.5, kind: "bubble" });
        } else if (th.id === "earth") {
          // 3D Ringed Planets & Volcanic Cones
          const planet = new THREE.Mesh(
            new THREE.SphereGeometry(1.25 + (i % 2) * 0.45, 18, 18),
            new THREE.MeshStandardMaterial({ color: i % 2 ? 0x38bdf8 : 0xf97316, emissive: i % 2 ? 0x0284c7 : 0x9a3412, emissiveIntensity: 0.3, roughness: 0.45 })
          );
          planet.position.set(i * 4.8, 3.0 + (i % 3) * 1.1, -10.0 - (i % 2) * 2.5);
          bgGroup.add(planet);
          bgObjects.push({ mesh: planet, baseY: planet.position.y, phase: i * 0.6, kind: "rbc" });
        } else if (th.id === "foodlabel") {
          // Colorful 3D Nutrition Pillars & Fresh Market Orbs
          const pillar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.45, 0.5, 6.2, 14),
            new THREE.MeshStandardMaterial({ color: i % 2 ? 0xfb7185 : 0x34d399, roughness: 0.4, metalness: 0.15 })
          );
          pillar.position.set(i * 4.8, 2.0, -9.2 - (i % 2) * 2);
          bgGroup.add(pillar);
          bgObjects.push({ mesh: pillar, baseY: pillar.position.y, phase: i * 0.4, kind: "static" });
        } else if (th.id === "auxverb") {
          // Floating 3D Grammar Books / Glowing Spell Tablets
          const book = new THREE.Mesh(
            new THREE.BoxGeometry(1.15, 1.5, 0.28),
            new THREE.MeshStandardMaterial({ color: i % 2 ? 0x3b82f6 : 0xf59e0b, emissive: i % 2 ? 0x1d4ed8 : 0xb45309, emissiveIntensity: 0.35, roughness: 0.35 })
          );
          book.position.set(i * 4.6, 2.6 + (i % 3) * 1.1, -9.2 - (i % 2) * 2.4);
          bgGroup.add(book);
          bgObjects.push({ mesh: book, baseY: book.position.y, phase: i * 0.65, kind: "rbc" });
        } else if (th.id === "politics") {
          // Classical white-marble parliament columns with golden caps & floating civic ballot orbs
          const col = new THREE.Mesh(
            new THREE.CylinderGeometry(0.42, 0.48, 6.4, 16),
            new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.08 })
          );
          col.position.set(i * 4.7, 1.8, -9.4 - (i % 2) * 2.2);
          bgGroup.add(col);
          const cap = new THREE.Mesh(
            new THREE.BoxGeometry(1.18, 0.36, 1.18),
            new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xb45309, emissiveIntensity: 0.25, metalness: 0.65, roughness: 0.22 })
          );
          cap.position.set(i * 4.7, 5.1, -9.4 - (i % 2) * 2.2);
          bgGroup.add(cap);
          bgObjects.push({ mesh: col, baseY: col.position.y, phase: i * 0.5, kind: "static" });
        }
        continue;
      }
      if (biome === "bone") {
        // Monumental Ribcage Cathedral Arches + Vertebrae Pillars
        const arch = new THREE.Mesh(
          new THREE.TorusGeometry(4.4 + (i % 2) * 0.9, 0.28, 12, 32, Math.PI),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 })
        );
        arch.position.set(i * 4.8 - 2, 0.2, -9.5 - (i % 2) * 3);
        bgGroup.add(arch);
        bgObjects.push({ mesh: arch, baseY: arch.position.y, phase: i * 0.6, kind: "static" });

        if (i % 2 === 0) {
          const pillar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.42, 0.52, 7.5, 12),
            new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 })
          );
          pillar.position.set(i * 4.8 + 1.5, 2.2, -6.5);
          bgGroup.add(pillar);
        }
      } else if (biome === "muscle") {
        // Sweeping Striated Muscle Bundles & Silvery Tendon Cables
        const bundle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.65, 0.65, 20, 14),
          new THREE.MeshStandardMaterial({
            color: i % 2 ? 0xe11d48 : 0xfb7185,
            roughness: 0.4
          })
        );
        bundle.rotation.z = Math.PI / 2 + (i % 2 ? 0.16 : -0.16);
        bundle.position.set(i * 4.5, 1.8 + (i % 4) * 2.1, -9.5 - (i % 3) * 2.5);
        bgGroup.add(bundle);
        bgObjects.push({ mesh: bundle, baseY: bundle.position.y, phase: i * 0.8, kind: "float" });

        if (i % 3 === 0) {
          const tendon = new THREE.Mesh(
            new THREE.CylinderGeometry(0.14, 0.14, 16, 10),
            new THREE.MeshStandardMaterial({ color: 0xfef3c7, metalness: 0.35, roughness: 0.25 })
          );
          tendon.rotation.z = -0.55;
          tendon.position.set(i * 4.5, 4.2, -6.2);
          bgGroup.add(tendon);
        }
      } else if (biome === "breath") {
        // Breathing Translucent Alveoli Bubble Clusters
        const cluster = new THREE.Group();
        const mat = new THREE.MeshStandardMaterial({
          color: 0xe0f2fe,
          transparent: true,
          opacity: 0.42,
          roughness: 0.12,
          metalness: 0.1
        });
        [
          [0, 0, 0, 1.15],
          [0.95, 0.4, 0.2, 0.78],
          [-0.9, 0.5, -0.2, 0.82],
          [0.2, -0.85, 0.3, 0.72]
        ].forEach(([x, y, z, r]) => {
          const s = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 16), mat);
          s.position.set(x, y, z);
          cluster.add(s);
        });
        cluster.position.set(i * 4.4 - 2, 2.2 + (i % 4) * 1.7, -8.5 - (i % 3) * 2.6);
        bgGroup.add(cluster);
        bgObjects.push({ mesh: cluster, baseY: cluster.position.y, phase: i * 0.7, kind: "breath" });
      } else if (biome === "neural") {
        // Glowing Synaptic Constellation Nodes & Golden Myelin Rings
        const node = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.65 + (i % 3) * 0.2, 1),
          new THREE.MeshStandardMaterial({
            color: i % 2 ? 0x22d3ee : 0x818cf8,
            emissive: i % 2 ? 0x0891b2 : 0x4338ca,
            emissiveIntensity: 0.9,
            roughness: 0.15
          })
        );
        node.position.set(i * 4.1 - 2, 2 + (i % 5) * 1.6, -7.5 - (i % 3) * 2.5);
        bgGroup.add(node);
        bgObjects.push({ mesh: node, baseY: node.position.y, phase: i * 0.7, kind: "spin" });

        if (i % 2 === 0) {
          const ring = new THREE.Mesh(
            new THREE.TorusGeometry(1.3, 0.09, 10, 28),
            new THREE.MeshStandardMaterial({
              color: 0xfacc15,
              emissive: 0xca8a04,
              emissiveIntensity: 0.55,
              metalness: 0.6,
              roughness: 0.2
            })
          );
          ring.position.set(i * 4.1, 4.5, -10.5);
          bgGroup.add(ring);
          bgObjects.push({ mesh: ring, baseY: ring.position.y, phase: i * 0.9, kind: "spin" });
        }
      } else {
        // Blood Citadel: Huge Arterial Tunnel Rings + Tumbling 3D Red Blood Cells
        if (i % 2 === 0) {
          const tunnel = new THREE.Mesh(
            new THREE.TorusGeometry(6.8, 0.48, 12, 36),
            new THREE.MeshStandardMaterial({
              color: 0x881337,
              emissive: 0x4c0519,
              emissiveIntensity: 0.35,
              roughness: 0.45
            })
          );
          tunnel.rotation.y = Math.PI / 2;
          tunnel.position.set(i * 4.6, 4.8, -5.5);
          bgGroup.add(tunnel);
        }

        const rbc = new THREE.Mesh(
          new THREE.TorusGeometry(0.68 + (i % 3) * 0.18, 0.28, 14, 24),
          new THREE.MeshStandardMaterial({
            color: 0xf43f5e,
            emissive: 0x881337,
            emissiveIntensity: 0.42,
            roughness: 0.22
          })
        );
        rbc.position.set(i * 3.8 - 2, 1.5 + (i % 5) * 1.8, -6.5 - (i % 4) * 2.4);
        bgGroup.add(rbc);
        bgObjects.push({ mesh: rbc, baseY: rbc.position.y, phase: i * 0.7, kind: "rbc" });
      }
    }

    // Giant Pulsing 3D Heart Landmark in Blood Citadel
    if (biome === "blood") {
      beatingHeartMesh = new THREE.Mesh(
        new THREE.DodecahedronGeometry(3.2, 1),
        new THREE.MeshStandardMaterial({
          color: 0xe11d48,
          emissive: 0x9f1239,
          emissiveIntensity: 0.85,
          roughness: 0.3
        })
      );
      beatingHeartMesh.position.set(28, 6.2, -18);
      bgGroup.add(beatingHeartMesh);
    }
  }

  function loadLevel(levelData, state) {
    if (!initialized) return;
    clearGroup(levelGroup);
    buildBiomeBackdrop(levelData.biome);
    buildPlayerMesh(state.character, state.hat);

    const biomeTex = getBiomeTexture(levelData.biome);

    // 3D Platforms with Procedural PBR Textures & Biome Details
    platMeshes = levelData.platforms.map((p) => {
      const grp = new THREE.Group();
      const w3 = p.w * SCALE;
      const h3 = p.h * SCALE;

      const body = new THREE.Mesh(
        new THREE.BoxGeometry(w3, h3, 2.2),
        new THREE.MeshStandardMaterial({
          map: biomeTex,
          color: new THREE.Color(levelData.platBody),
          roughness: 0.5,
          metalness: levelData.biome === "neural" ? 0.35 : 0.12
        })
      );
      body.receiveShadow = true;
      body.castShadow = true;
      grp.add(body);

      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(w3 + 0.08, h3 * 0.34, 2.34),
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(levelData.platTop),
          emissive: levelData.biome === "neural" ? 0x0891b2 : 0x000000,
          emissiveIntensity: levelData.biome === "neural" ? 0.35 : 0,
          roughness: 0.3,
          metalness: 0.15
        })
      );
      cap.position.y = h3 * 0.36;
      cap.receiveShadow = true;
      grp.add(cap);

      // Bone condyle joint knobs on Level 1 platforms
      if (levelData.biome === "bone") {
        const knobGeo = new THREE.SphereGeometry(h3 * 0.62, 12, 12);
        const knobMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
        [-w3 / 2, w3 / 2].forEach((kx) => {
          const k1 = new THREE.Mesh(knobGeo, knobMat);
          k1.position.set(kx, 0, 0.55);
          const k2 = new THREE.Mesh(knobGeo, knobMat);
          k2.position.set(kx, 0, -0.55);
          grp.add(k1, k2);
        });
      }

      levelGroup.add(grp);
      return grp;
    });

    const th = typeof GAME_THEME !== "undefined" ? GAME_THEME : {};
    const orbEmoji = th.orbEmoji || "🧬";
    const orbHex = th.orbHex || 0x5eead4;
    const orbEmissive = th.orbEmissive || 0x0d9488;
    const orbBadgeBg = th.orbBadgeBg || "rgba(13, 148, 136, 0.92)";
    const coinEmoji = th.coinEmoji || "⚡";
    const coinHex = th.coinHex || 0xfacc15;
    const bonusEmoji = th.bonusEmoji || "💎";
    const bonusHex = th.bonusHex || 0x34d399;
    const bonusBadgeBg = th.bonusBadgeBg || "rgba(5, 150, 105, 0.92)";
    const hazardEmoji = th.hazardEmoji || "☠️";
    const hazardHex = th.hazardHex || 0x84cc16;
    const hazardBadgeBg = th.hazardBadgeBg || "rgba(153, 27, 27, 0.92)";

    // Question Orbs (Double-Ring Glowing Energy Core + matching thematic badge)
    orbMeshes = state.bioOrbs.map(() => {
      const g = new THREE.Group();
      const core = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.32, 1),
        new THREE.MeshStandardMaterial({
          color: orbHex,
          emissive: orbEmissive,
          emissiveIntensity: 1.0,
          roughness: 0.1,
          metalness: 0.35
        })
      );
      const r1 = new THREE.Mesh(
        new THREE.TorusGeometry(0.48, 0.038, 10, 28),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      const r2 = new THREE.Mesh(
        new THREE.TorusGeometry(0.56, 0.028, 10, 28),
        new THREE.MeshBasicMaterial({ color: 0xfde047 })
      );
      r2.rotation.x = Math.PI / 2;
      const tag = makeBadgeSprite(`${orbEmoji} ?`, orbBadgeBg, "#ffffff", 0.72, 0.36);
      tag.position.set(0, 0.74, 0.1);
      g.add(core, r1, r2, tag);
      levelGroup.add(g);
      return g;
    });

    // Small Collectibles (+15) with matching thematic icon
    atpMeshes = state.atps.map(() => {
      const g = new THREE.Group();
      const m = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.18, 0),
        new THREE.MeshStandardMaterial({
          color: coinHex,
          emissive: 0xd97706,
          emissiveIntensity: 0.75,
          metalness: 0.55,
          roughness: 0.18
        })
      );
      const icon = makeEmojiSprite(coinEmoji, 0.38);
      icon.position.set(0, 0.36, 0.1);
      g.add(m, icon);
      levelGroup.add(g);
      return g;
    });

    // Bonus Crystals (+40) with matching thematic badge
    crystalMeshes = state.bonusCrystals.map(() => {
      const g = new THREE.Group();
      const main = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.32, 0),
        new THREE.MeshStandardMaterial({
          color: bonusHex,
          emissive: 0x059669,
          emissiveIntensity: 0.95,
          metalness: 0.6,
          roughness: 0.08
        })
      );
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.025, 8, 22),
        new THREE.MeshBasicMaterial({ color: 0xa7f3d0 })
      );
      const tag = makeBadgeSprite(`${bonusEmoji} +40`, bonusBadgeBg, "#ecfdf5", 0.86, 0.38);
      tag.position.set(0, 0.66, 0.1);
      g.add(main, ring, tag);
      levelGroup.add(g);
      return g;
    });

    // Penalty Hazard Orbs (-25) with matching thematic warning badge
    toxinMeshes = state.toxinOrbs.map(() => {
      const g = new THREE.Group();
      const s = new THREE.Mesh(
        new THREE.SphereGeometry(0.25, 16, 16),
        new THREE.MeshStandardMaterial({
          color: hazardHex,
          emissive: 0x7f1d1d,
          emissiveIntensity: 0.75,
          roughness: 0.25
        })
      );
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.36, 0.04, 8, 22),
        new THREE.MeshBasicMaterial({ color: 0xf87171 })
      );
      const tag = makeBadgeSprite(`${hazardEmoji} -25`, hazardBadgeBg, "#fef08a", 0.86, 0.38);
      tag.position.set(0, 0.6, 0.1);
      g.add(s, ring, tag);
      levelGroup.add(g);
      return g;
    });

    // Coiled Springs
    springMeshes = state.springs.map(() => {
      const g = new THREE.Group();
      const coil = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26, 0.3, 0.2, 12),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.2 })
      );
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(0.38, 0.38, 0.1, 18),
        new THREE.MeshStandardMaterial({
          color: 0xf59e0b,
          emissive: 0xd97706,
          emissiveIntensity: 0.6,
          metalness: 0.4,
          roughness: 0.2
        })
      );
      pad.position.y = 0.12;
      g.add(coil, pad);
      levelGroup.add(g);
      return g;
    });

    // Metallic Spikes
    trapMeshes = state.traps.map(() => {
      const g = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({
        color: 0xe11d48,
        emissive: 0x881337,
        emissiveIntensity: 0.3,
        metalness: 0.65,
        roughness: 0.2
      });
      for (let i = -1; i <= 1; i++) {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.44, 10), mat);
        cone.position.set(i * 0.18, 0.22, 0);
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

    // Giant Boss (Level 5)
    bossGroup = null;
    if (state.boss) {
      bossGroup = buildEnemyMesh(true);
      levelGroup.add(bossGroup);
    }

    // Checkpoints
    cpMeshes = state.checkpoints.map(() => {
      const g = new THREE.Group();
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 1.35, 10),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.75, roughness: 0.2 })
      );
      pole.position.y = 0.67;
      const flag = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.36, 0.06),
        new THREE.MeshStandardMaterial({
          color: 0x94a3b8,
          emissive: 0x10b981,
          emissiveIntensity: 0.1
        })
      );
      flag.position.set(0.32, 1.1, 0);
      g.add(pole, flag);
      g.userData.flag = flag;
      levelGroup.add(g);
      return g;
    });

    // Pickups
    heartMesh = state.heartPickup ? makeEmojiSprite("❤️", 0.68) : null;
    if (heartMesh) levelGroup.add(heartMesh);
    shieldMesh = state.shieldPickup ? makeEmojiSprite("🛡️", 0.68) : null;
    if (shieldMesh) levelGroup.add(shieldMesh);

    // Grand Double-Ring Stargate Portal
    portalGroup = new THREE.Group();
    portalOuterRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.06, 0.14, 16, 36),
      new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        emissive: 0x475569,
        emissiveIntensity: 0.4,
        metalness: 0.6,
        roughness: 0.2
      })
    );
    portalInnerRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.84, 0.07, 12, 32),
      new THREE.MeshBasicMaterial({ color: 0x5eead4 })
    );
    portalCoreDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.82, 32),
      new THREE.MeshBasicMaterial({
        color: 0xc084fc,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide
      })
    );
    portalGroup.add(portalOuterRing, portalInnerRing, portalCoreDisc);
    portalGroup.position.set(to3DX(levelData.finish), to3DY(levelData.finishY - 68), 0);
    levelGroup.add(portalGroup);

    if (portalLight) {
      portalLight.position.set(to3DX(levelData.finish), to3DY(levelData.finishY - 68), 2.5);
    }

    smoothCamX = to3DX(480);
    smoothCamY = 5.4;
  }

  function render(now, state, player, currentLevel) {
    if (!initialized || !currentLevel || !player) return;

    if (currentCharKey !== state.character || currentHatEmoji !== state.hat) {
      buildPlayerMesh(state.character, state.hat);
    }

    const t = now / 1000;

    // Animate 3D atmospheric particles & landmarks
    if (particlePoints) {
      particlePoints.position.y = Math.sin(t * 0.4) * 0.35;
    }

    bgObjects.forEach((b) => {
      if (b.kind === "float") {
        b.mesh.position.y = b.baseY + Math.sin(t * 1.2 + b.phase) * 0.32;
      } else if (b.kind === "breath") {
        const s = 1 + Math.sin(t * 1.5 + b.phase) * 0.1;
        b.mesh.scale.set(s, s, s);
        b.mesh.position.y = b.baseY + Math.sin(t * 0.9 + b.phase) * 0.25;
      } else if (b.kind === "spin") {
        b.mesh.rotation.y = t * 0.8 + b.phase;
        b.mesh.rotation.x = Math.sin(t * 0.6 + b.phase) * 0.35;
      } else if (b.kind === "rbc") {
        b.mesh.position.y = b.baseY + Math.sin(t * 1.3 + b.phase) * 0.28;
        b.mesh.rotation.x = t * 0.7 + b.phase;
        b.mesh.rotation.y = t * 0.55;
      }
    });

    if (beatingHeartMesh) {
      const beat = 1 + Math.pow(Math.max(0, Math.sin(t * 3.2)), 6) * 0.14;
      beatingHeartMesh.scale.set(beat, beat, beat);
    }

    // Sync Platforms
    currentLevel.platforms.forEach((p, i) => {
      const m = platMeshes[i];
      if (!m) return;
      m.position.set(to3DX(p.x + p.w / 2), to3DY(p.y + p.h / 2), 0);
    });

    // Sync Bio-Orbs (spin inner core/rings, keep badge facing camera)
    state.bioOrbs.forEach((orb, i) => {
      const m = orbMeshes[i];
      if (!m) return;
      m.visible = !orb.taken;
      if (m.visible) {
        m.position.set(to3DX(orb.x), to3DY(orb.y) + Math.sin(t * 3 + i) * 0.11, 0);
        if (m.children[0]) m.children[0].rotation.y = t * 2.4 + i;
        if (m.children[1]) m.children[1].rotation.y = t * 2.4 + i;
        if (m.children[2]) m.children[2].rotation.z = -t * 2.1 + i;
      }
    });

    // Sync ATP
    state.atps.forEach((a, i) => {
      const m = atpMeshes[i];
      if (!m) return;
      m.visible = !a.taken;
      if (m.visible) {
        m.position.set(to3DX(a.x), to3DY(a.y) + Math.sin(t * 3.6 + i) * 0.08, 0);
        if (m.children[0]) m.children[0].rotation.y = t * 3.0;
      }
    });

    // Sync Crystals (+40)
    state.bonusCrystals.forEach((b, i) => {
      const m = crystalMeshes[i];
      if (!m) return;
      m.visible = !b.taken;
      if (m.visible) {
        m.position.set(to3DX(b.x), to3DY(b.y) + Math.sin(t * 3.2 + i) * 0.13, 0);
        if (m.children[0]) m.children[0].rotation.y = t * 2.6;
        if (m.children[1]) m.children[1].rotation.z = t * 2.0;
      }
    });

    // Sync Toxins (-25)
    state.toxinOrbs.forEach((tx, i) => {
      const m = toxinMeshes[i];
      if (!m) return;
      m.visible = !tx.taken;
      if (m.visible) {
        m.position.set(to3DX(tx.x), to3DY(tx.y) + Math.sin(t * 4.2 + i) * 0.08, 0);
        if (m.children[1]) m.children[1].rotation.z = t * 2.8;
      }
    });

    // Sync Springs
    state.springs.forEach((s, i) => {
      const m = springMeshes[i];
      if (!m) return;
      m.position.set(to3DX(s.x + s.w / 2), to3DY(s.y + s.h / 2), 0);
      m.scale.y = 1 - s.compress * 0.48;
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
        m.rotation.z = -t * 2.0 * e.dir;
      }
    });

    // Sync Giant Boss
    if (bossGroup && state.boss) {
      bossGroup.visible = state.boss.alive;
      if (state.boss.alive) {
        bossGroup.position.set(
          to3DX(state.boss.x + state.boss.w / 2),
          to3DY(state.boss.y + state.boss.h / 2) + Math.sin(t * 4) * 0.14,
          0
        );
        bossGroup.rotation.y = Math.sin(t * 2.5) * 0.4;
      }
    }

    // Sync Checkpoints
    state.checkpoints.forEach((cp, i) => {
      const m = cpMeshes[i];
      if (!m) return;
      m.position.set(to3DX(cp.x), to3DY(cp.y + 54), -0.55);
      const flag = m.userData.flag;
      if (flag) {
        flag.material.color.setHex(cp.active ? 0x34d399 : 0x94a3b8);
        flag.material.emissiveIntensity = cp.active ? 0.8 : 0.05;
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

    // Animate Stargate Portal
    const portalReady =
      state.bioOrbs.every((o) => o.taken) && (!state.boss || !state.boss.alive);
    if (portalOuterRing) {
      portalOuterRing.rotation.z = t * (portalReady ? 2.4 : 0.45);
      portalOuterRing.material.color.setHex(portalReady ? 0xc084fc : 0x64748b);
      portalOuterRing.material.emissive.setHex(portalReady ? 0x9333ea : 0x334155);
      portalOuterRing.material.emissiveIntensity = portalReady ? 1.0 : 0.2;
    }
    if (portalInnerRing) {
      portalInnerRing.rotation.z = -t * (portalReady ? 3.5 : 0.6);
      portalInnerRing.visible = portalReady;
    }
    if (portalCoreDisc) {
      portalCoreDisc.material.opacity = portalReady ? 0.48 + 0.22 * Math.sin(t * 6) : 0.06;
    }
    if (portalLight) {
      portalLight.intensity = portalReady ? 2.4 + Math.sin(t * 6) * 0.6 : 0.3;
    }

    // Sync Articulated 3D Hero Player
    const px3 = to3DX(player.x + player.w / 2);
    const py3 = to3DY(player.y + player.h);
    if (playerGroup) {
      playerGroup.position.set(px3, py3, 0);
      playerGroup.scale.set(player.scaleX, player.scaleY, 1);

      // Smooth turn interpolation & subtle forward run lean
      const targetRotY = player.dir === 1 ? 0 : Math.PI;
      smoothFacingY += (targetRotY - smoothFacingY) * 0.22;
      playerGroup.rotation.y = smoothFacingY;
      playerGroup.rotation.z = -Math.min(0.14, Math.abs(player.vx) / 2200);

      playerGroup.visible = !(player.inv > 0 && Math.floor(player.inv * 14) % 2);

      const swing = Math.sin(player.walkPhase) * 0.55;
      if (playerParts.leftLeg && playerParts.rightLeg) {
        playerParts.leftLeg.rotation.z = swing;
        playerParts.rightLeg.rotation.z = -swing;
      }
      if (playerParts.leftArm && playerParts.rightArm) {
        playerParts.leftArm.rotation.z = -swing * 0.7;
        playerParts.rightArm.rotation.z = swing * 0.7;
      }
      if (playerParts.capeMesh) {
        playerParts.capeMesh.rotation.z = 0.26 + Math.abs(player.vx) * 0.0012 + Math.sin(t * 7) * 0.08;
      }
      if (shieldAuraMesh) {
        shieldAuraMesh.visible = state.power.shield > 0;
        if (shieldAuraMesh.visible) {
          const sp = 1 + Math.sin(t * 5) * 0.05;
          shieldAuraMesh.scale.set(sp, sp, sp);
        }
      }
    }

    // Keep dynamic lights & shadows centered on hero
    if (playerLight) {
      playerLight.position.set(px3, py3 + 1.4, 2.6);
    }
    if (dirLight) {
      dirLight.position.set(px3 + 10, 20, 14);
      dirLight.target.position.set(px3, 3, 0);
    }

    // Keep Sky Dome centered on camera
    const targetCamX = to3DX(state.camera.x + 480) + player.dir * 0.55;
    const targetCamY = Math.max(4.6, Math.min(7.2, py3 + 1.45));
    smoothCamX += (targetCamX - smoothCamX) * 0.1;
    smoothCamY += (targetCamY - smoothCamY) * 0.08;

    const shakeX = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 0.45 : 0;
    const shakeY = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 0.45 : 0;

    camera.position.set(smoothCamX + shakeX, smoothCamY + 0.65 + shakeY, 13.0);
    camera.lookAt(smoothCamX, smoothCamY - 0.25, 0);

    if (skyDome) {
      skyDome.position.copy(camera.position);
    }

    renderer.render(scene, camera);
  }

  return { init, isAvailable, loadLevel, render };
})();
