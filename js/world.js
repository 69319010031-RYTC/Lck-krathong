/**
 * โลกจำลองและฉาก 3 มิติ (World & Environment Engine)
 * - แม่น้ำขนาดใหญ่พร้อมผิวน้ำสะท้อนแสงจันทร์และระลอกคลื่น
 * - ท้องฟ้ายามค่ำคืน พระจันทร์เต็มดวง และดวงดาว
 * - สถาปัตยกรรมไทย: ซุ้มประตูวัด, ศาลาไทยริมน้ำ, ท่าน้ำลอยกระทง
 * - ซุ้มกิจกรรม: ซุ้มประดิษฐ์กระทง, ซุ้มปล่อยโคม, ศาลาเซียมซี, ซุ้มปาโป่ง, ซุ้มของกิน, เวทีดนตรีไทย
 * - ไฟประดับหลากสี, โคมแขวนล้านนา, ต้นไม้ และทิวทัศน์
 */

class World {
  constructor(scene) {
    this.scene = scene;
    this.riverMesh = null;
    this.riverGeo = null;
    this.hangingLanterns = [];
    this.interactiveSpots = []; // จุดกิจกรรมที่ผู้เล่นเดินเข้าไปใกล้ได้
    this.animatedLights = [];

    this.initLighting();
    this.initSkyAndMoon();
    this.initRiver();
    this.initTerrainAndPaths();
    this.initThaiArchitecture();
    this.initBooths();
    this.initFestivalLightsAndLanterns();
    this.initFoliageAndTrees();
  }

  // 1. ระบบแสงสว่างในฉาก (Lighting)
  initLighting() {
    // แสงสลัวยามค่ำคืน (Night Ambient)
    const ambientLight = new THREE.AmbientLight(0x1a2340, 1.2);
    this.scene.add(ambientLight);

    // แสงจันทร์ส่องลงมา (Moonlight Directional Light)
    this.moonLight = new THREE.DirectionalLight(0xdbeafe, 1.8);
    this.moonLight.position.set(-80, 75, -90);
    this.scene.add(this.moonLight);

    // แสงสะท้อนสีทองอบอุ่นของงานเทศกาล (Warm Festival Glow)
    const festivalGlow = new THREE.PointLight(0xffb74d, 2.2, 70);
    festivalGlow.position.set(20, 8, 0);
    this.scene.add(festivalGlow);
  }

  // 2. ท้องฟ้า พระจันทร์เต็มดวง และดวงดาว (Night Sky & Full Moon)
  initSkyAndMoon() {
    // โดมดวงดาว (Star Field)
    const starCount = 1400;
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 220; // รัศมีทรงกลมท้องฟ้า

      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = Math.abs(r * Math.cos(phi)) + 10; // อยู่เหนือขอบฟ้า
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));

    const starMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 1.1,
      transparent: true,
      opacity: 0.85
    });
    const starField = new THREE.Points(starGeo, starMat);
    this.scene.add(starField);

    // พระจันทร์เต็มดวงสีนวล (Glowing Full Moon)
    const moonGeo = new THREE.SphereGeometry(9, 32, 32);
    const moonMat = new THREE.MeshBasicMaterial({
      color: 0xfffde7
    });
    const moon = new THREE.Mesh(moonGeo, moonMat);
    moon.position.set(-85, 75, -95);
    this.scene.add(moon);

    // วงรัศมีแสงจันทร์ (Moon Halo)
    const haloGeo = new THREE.RingGeometry(9.2, 22, 32);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xfff9c4,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide
    });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.position.copy(moon.position);
    halo.lookAt(0, 0, 0);
    this.scene.add(halo);

    // ทิวเขาและทิวยอดเจดีย์วัดไกลๆ ริมขอบฟ้า (Distant Stupa & Mountain Silhouettes)
    const pagodaMat = new THREE.MeshBasicMaterial({ color: 0x050a1a });
    for (let i = -3; i <= 3; i++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(5, 25, 8), pagodaMat);
      cone.position.set(-110 + (Math.random() - 0.5) * 20, 10, i * 45);
      this.scene.add(cone);
    }
  }

  // 3. แม่น้ำขนาดใหญ่ (Large Flowing River)
  initRiver() {
    // ผืนน้ำแม่น้ำเจ้าพระยา (River Plane)
    // แกน X จาก -90 (ฝั่งตรงข้าม) ถึง 0 (ริมตลิ่ง)
    const riverWidth = 90;
    const riverLength = 260;
    this.riverGeo = new THREE.PlaneGeometry(riverWidth, riverLength, 48, 64);
    this.riverGeo.rotateX(-Math.PI / 2);

    // พื้นผิวแม่น้ำสะท้อนแสงจันทร์และโคมไฟ (Deep Night Water Material)
    const riverMat = new THREE.MeshStandardMaterial({
      color: 0x08182b,
      emissive: 0x030d17,
      roughness: 0.12,
      metalness: 0.88,
      flatShading: true
    });

    this.riverMesh = new THREE.Mesh(this.riverGeo, riverMat);
    this.riverMesh.position.set(-42, 0, 0);
    this.scene.add(this.riverMesh);

    // แสงสะท้อนจันทร์ตกกระทบผิวน้ำ (Moon Reflection Specular Highlight)
    const moonWaterGlow = new THREE.PointLight(0xbfdbfe, 1.6, 60);
    moonWaterGlow.position.set(-45, 1.2, -40);
    this.scene.add(moonWaterGlow);
  }

  // 4. พื้นดิน ทางเดิน และตลิ่ง (Terrain, Shore & Paths)
  initTerrainAndPaths() {
    // พื้นลานงานวัด (Main Festival Ground: X: 0 ถึง 60, Z: -120 ถึง 120)
    const groundGeo = new THREE.PlaneGeometry(62, 260);
    groundGeo.rotateX(-Math.PI / 2);

    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x1b281f, // หญ้าเขียวยามค่ำคืน
      roughness: 0.85,
      metalness: 0.05
    });

    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.position.set(31, 0.25, 0);
    this.scene.add(ground);

    // ทางเดินหินปูทอดยาวตลอดแนวงาน (Main Stone Walkway: X = 16)
    const pathGeo = new THREE.PlaneGeometry(8, 250);
    pathGeo.rotateX(-Math.PI / 2);
    const pathMat = new THREE.MeshStandardMaterial({
      color: 0x3d3935, // ทางเดินหินโบราณ
      roughness: 0.7
    });
    const mainPath = new THREE.Mesh(pathGeo, pathMat);
    mainPath.position.set(16, 0.28, 0);
    this.scene.add(mainPath);

    // ทางเดินแยกไปยังท่าน้ำ (Walkway connecting to Pier)
    const pierPathGeo = new THREE.PlaneGeometry(16, 12);
    pierPathGeo.rotateX(-Math.PI / 2);
    const pierPath = new THREE.Mesh(pierPathGeo, pathMat);
    pierPath.position.set(8, 0.28, 0);
    this.scene.add(pierPath);

    // ขอบตลิ่งหินกั้นน้ำ (Riverbank Stone Wall)
    const bankGeo = new THREE.BoxGeometry(2.5, 2.2, 260);
    const bankMat = new THREE.MeshStandardMaterial({
      color: 0x2d3748,
      roughness: 0.8
    });
    const bank = new THREE.Mesh(bankGeo, bankMat);
    bank.position.set(0.2, 0.2, 0);
    this.scene.add(bank);
  }

  // 5. สถาปัตยกรรมไทย: ซุ้มประตูวัด, ศาลาไทย, ท่าน้ำ (Thai Architecture)
  initThaiArchitecture() {
    // ก) ซุ้มประตูวัดทรงไทยวิจิตร (Thai Temple Gate) บริเวณทางเข้า
    this.createThaiGate(38, 0.3, 0);

    // ข) ศาลาไทยริมน้ำ (Thai Waterfront Sala) บริเวณกลางงาน (X: 6, Z: 0)
    this.createThaiSala(6, 0.3, 0);

    // ค) ท่าน้ำลอยกระทง (Stepped Floating Pier) ยื่นลงสู่แม่น้ำ (X: -4, Z: 0)
    this.createWaterPier(-5, 0, 0);
  }

  // ก) ซุ้มประตูวัดทรงไทย (Thai Temple Archway)
  createThaiGate(x, y, z) {
    const group = new THREE.Group();
    group.position.set(x, y, z);

    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x8e1a1a, roughness: 0.4 }); // เสาแดงชาด
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffc107, metalness: 0.6, roughness: 0.3 }); // ทอง
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8f9fa, roughness: 0.5 });

    // เสาซุ้ม 2 ข้าง
    const pillarGeo = new THREE.CylinderGeometry(0.65, 0.75, 8.5, 12);
    const p1 = new THREE.Mesh(pillarGeo, pillarMat);
    p1.position.set(0, 4.25, -5.5);
    const p2 = new THREE.Mesh(pillarGeo, pillarMat);
    p2.position.set(0, 4.25, 5.5);
    group.add(p1, p2);

    // บัวหัวเสาสีทอง
    const capGeo = new THREE.CylinderGeometry(0.9, 0.65, 0.6, 12);
    const cap1 = new THREE.Mesh(capGeo, goldMat);
    cap1.position.set(0, 8.5, -5.5);
    const cap2 = new THREE.Mesh(capGeo, goldMat);
    cap2.position.set(0, 8.5, 5.5);
    group.add(cap1, cap2);

    // คานซุ้มด้านบน (Cross Beam)
    const beamGeo = new THREE.BoxGeometry(1.8, 1.2, 13);
    const beam = new THREE.Mesh(beamGeo, pillarMat);
    beam.position.set(0, 9.1, 0);
    group.add(beam);

    // หน้าบันและยอดช่อฟ้าทรงไทย (Thai Gable & Spire)
    const roofShape = new THREE.Shape();
    roofShape.moveTo(-6.5, 0);
    roofShape.lineTo(6.5, 0);
    roofShape.lineTo(0, 4.5);
    roofShape.closePath();

    const extrudeSettings = { depth: 2.2, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.2, bevelThickness: 0.2 };
    const roofGeo = new THREE.ExtrudeGeometry(roofShape, extrudeSettings);
    roofGeo.center();
    const roofMesh = new THREE.Mesh(roofGeo, goldMat);
    roofMesh.rotation.y = Math.PI / 2;
    roofMesh.position.set(0, 11.5, 0);
    group.add(roofMesh);

    // ยอดชฎาแหลมสีทอง (Golden Spire)
    const spireGeo = new THREE.ConeGeometry(0.45, 4.5, 8);
    const spire = new THREE.Mesh(spireGeo, goldMat);
    spire.position.set(0, 15.5, 0);
    group.add(spire);

    // ป้ายต้อนรับข้อความ "ประเพณีลอยกระทง"
    const signCanvas = document.createElement('canvas');
    signCanvas.width = 512;
    signCanvas.height = 128;
    const sCtx = signCanvas.getContext('2d');
    sCtx.fillStyle = '#b71c1c';
    sCtx.fillRect(0, 0, 512, 128);
    sCtx.strokeStyle = '#ffd700';
    sCtx.lineWidth = 8;
    sCtx.strokeRect(8, 8, 496, 112);
    sCtx.fillStyle = '#ffea00';
    sCtx.font = 'bold 40px Kanit, sans-serif';
    sCtx.textAlign = 'center';
    sCtx.textBaseline = 'middle';
    sCtx.fillText('🏮 ประเพณีลอยกระทง 🏮', 256, 64);

    const signTex = new THREE.CanvasTexture(signCanvas);
    const signMat = new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide });
    const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 2.2), signMat);
    signMesh.rotation.y = -Math.PI / 2;
    signMesh.position.set(-0.95, 9.1, 0);
    group.add(signMesh);

    // โคมแขวนประดับซุ้ม 2 ดวง
    this.createHangingLantern(group, 0, 7.5, -4.2);
    this.createHangingLantern(group, 0, 7.5, 4.2);

    this.scene.add(group);
  }

  // ข) ศาลาไทยริมน้ำ (Thai Sala Waterfront Pavilion)
  createThaiSala(x, y, z) {
    const sala = new THREE.Group();
    sala.position.set(x, y, z);

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x5d4037, roughness: 0.7 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xc62828, roughness: 0.5 }); // หลังคาดินเผาสีชาด
    const goldTrim = new THREE.MeshStandardMaterial({ color: 0xffc107, metalness: 0.5 });

    // ฐานไม้ยกพื้น
    const deckGeo = new THREE.BoxGeometry(11, 0.6, 11);
    const deck = new THREE.Mesh(deckGeo, woodMat);
    deck.position.y = 0.3;
    sala.add(deck);

    // เสา 4 ต้น
    const pillarGeo = new THREE.CylinderGeometry(0.3, 0.35, 5.0, 10);
    const offsets = [
      [-4.5, -4.5], [4.5, -4.5],
      [-4.5, 4.5],  [4.5, 4.5]
    ];
    offsets.forEach(([px, pz]) => {
      const p = new THREE.Mesh(pillarGeo, woodMat);
      p.position.set(px, 2.8, pz);
      sala.add(p);
    });

    // หลังคาทรงไทยจั่วซ้อน (Tiered Thai Roof)
    const roof1Geo = new THREE.ConeGeometry(8.2, 3.2, 4);
    roof1Geo.rotateY(Math.PI / 4);
    const roof1 = new THREE.Mesh(roof1Geo, roofMat);
    roof1.position.y = 6.4;
    sala.add(roof1);

    const roof2Geo = new THREE.ConeGeometry(5.4, 2.8, 4);
    roof2Geo.rotateY(Math.PI / 4);
    const roof2 = new THREE.Mesh(roof2Geo, roofMat);
    roof2.position.y = 8.5;
    sala.add(roof2);

    // ยอดช่อฟ้าสีทอง
    const finialGeo = new THREE.ConeGeometry(0.3, 2.2, 8);
    const finial = new THREE.Mesh(finialGeo, goldTrim);
    finial.position.y = 10.8;
    sala.add(finial);

    // โคมไฟส่องสว่างใจกลางศาลา
    const salaLight = new THREE.PointLight(0xffb300, 2.5, 18);
    salaLight.position.set(0, 4.5, 0);
    sala.add(salaLight);

    // โคมแขวนประดับมุมศาลา
    offsets.forEach(([px, pz]) => {
      this.createHangingLantern(sala, px * 0.85, 4.8, pz * 0.85);
    });

    this.scene.add(sala);

    // ลงทะเบียนเป็นจุดกิจกรรม (ศาลาท่าน้ำลอยกระทง)
    this.interactiveSpots.push({
      name: "ศาลาท่าน้ำลอยกระทง",
      type: "krathong",
      x: x,
      z: z,
      radius: 7.5,
      prompt: "กด [E] เพื่อประดิษฐ์และลอยกระทง"
    });
  }

  // ค) ท่าน้ำลอยกระทง (Stepped Pier extending into river)
  createWaterPier(x, y, z) {
    const pier = new THREE.Group();
    pier.position.set(x, y, z);

    const woodPlankMat = new THREE.MeshStandardMaterial({ color: 0x4e342e, roughness: 0.8 });
    const ropeMat = new THREE.MeshStandardMaterial({ color: 0xffd54f, metalness: 0.3 });

    // ขั้นบันไดไม้ 4 ขั้น ทอดยาวลงสู่แม่น้ำ
    for (let i = 0; i < 4; i++) {
      const stepGeo = new THREE.BoxGeometry(3.0, 0.3, 14);
      const step = new THREE.Mesh(stepGeo, woodPlankMat);
      step.position.set(-i * 2.2, -i * 0.28 + 0.15, 0);
      pier.add(step);
    }

    // ชานชาลาท่าน้ำสัมผัสผิวน้ำ (Floating Platform)
    const platGeo = new THREE.BoxGeometry(6.5, 0.4, 16);
    const plat = new THREE.Mesh(platGeo, woodPlankMat);
    plat.position.set(-8.5, -0.65, 0);
    pier.add(plat);

    // เสาหลักผูกเรือสีทองริมน้ำ
    const postGeo = new THREE.CylinderGeometry(0.18, 0.2, 1.8, 8);
    const postMat = new THREE.MeshStandardMaterial({ color: 0xffb300, metalness: 0.4 });
    const postZ = [-7, -3, 3, 7];
    postZ.forEach(pz => {
      const post = new THREE.Mesh(postGeo, postMat);
      post.position.set(-11.5, 0.1, pz);
      pier.add(post);

      // โคมไฟประทีปติดหัวเสาท่าน้ำ
      const lampGeo = new THREE.SphereGeometry(0.2, 8, 8);
      const lampMat = new THREE.MeshBasicMaterial({ color: 0xffd54f });
      const lamp = new THREE.Mesh(lampGeo, lampMat);
      lamp.position.y = 0.95;
      post.add(lamp);

      const postLight = new THREE.PointLight(0xffa726, 1.2, 8);
      postLight.position.y = 0.95;
      post.add(postLight);
    });

    this.scene.add(pier);

    // จุดลอยกระทงริมน้ำ
    this.interactiveSpots.push({
      name: "จุดปล่อยกระทงริมตลิ่ง",
      type: "krathong",
      x: x - 8,
      z: z,
      radius: 6.0,
      prompt: "กด [E] ปล่อยกระทงลงสู่สายน้ำ"
    });
  }

  // 6. ซุ้มกิจกรรมต่างๆ ในงานวัด (Activity Booths)
  initBooths() {
    // 1) ซุ้มปล่อยโคมลอยประทีปยี่เป็ง (Sky Lantern Booth: X: 16, Z: -35)
    this.createBooth({
      x: 16, z: -35,
      title: "ซุ้มปล่อยโคมลอยยี่เป็ง",
      type: "lantern",
      roofColor: 0x7b1fa2, // ม่วงสว่าง
      iconText: "🏮",
      prompt: "กด [E] เพื่อจุดและปล่อยโคมลอย"
    });

    // 2) ศาลาเซียมซีเสี่ยงทายวัดไทย (Fortune Sticks Shrine: X: 16, Z: 35)
    this.createBooth({
      x: 16, z: 35,
      title: "ศาลาเซียมซีเสี่ยงทาย",
      type: "fortune",
      roofColor: 0xd32f2f, // แดงมงคล
      iconText: "🎋",
      prompt: "กด [E] เสี่ยงเซียมซีทำนายดวงชะตา"
    });

    // 3) ซุ้มเกมปาโป่งงานวัด (Balloon Dart Carnival Game: X: 16, Z: -60)
    this.createBooth({
      x: 16, z: -60,
      title: "ซุ้มเกมปาโป่งหรรษา",
      type: "dart",
      roofColor: 0x0288d1, // ฟ้าสดใส
      iconText: "🎯",
      prompt: "กด [E] ร่วมเล่นเกมปาโป่งชิงรางวัล"
    });

    // 4) ซุ้มร้านขนมไทยโบราณ (Thai Street Food Stall: X: 16, Z: 60)
    this.createBooth({
      x: 16, z: 60,
      title: "ร้านขนมไทยโบราณ",
      type: "food",
      roofColor: 0xf57c00, // ส้มอบอุ่น
      iconText: "🍡",
      prompt: "กด [E] ชมเมนูขนมไทยและของกินงานวัด"
    });

    // 5) เวทีดนตรีไทยและประกวดนางนพมาศ (Stage: X: 28, Z: 0)
    this.createMusicStage(28, 0.3, 0);
  }

  // สร้างซุ้มงานวัดมาตรฐาน
  createBooth(cfg) {
    const booth = new THREE.Group();
    booth.position.set(cfg.x, 0.3, cfg.z);

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x5d4037, roughness: 0.8 });
    const roofMat = new THREE.MeshStandardMaterial({ color: cfg.roofColor, roughness: 0.5 });
    const clothMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });

    // โต๊ะแผงวางของ
    const tableGeo = new THREE.BoxGeometry(4.5, 1.2, 2.5);
    const table = new THREE.Mesh(tableGeo, woodMat);
    table.position.y = 0.6;
    booth.add(table);

    // ผ้าปูโต๊ะทอง
    const clothGeo = new THREE.BoxGeometry(4.6, 0.2, 2.6);
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffc107 });
    const cloth = new THREE.Mesh(clothGeo, goldMat);
    cloth.position.y = 1.2;
    booth.add(cloth);

    // เสาเต็นท์ 4 มุม
    const postGeo = new THREE.CylinderGeometry(0.08, 0.08, 3.2, 8);
    const postOffsets = [[-2.1, -1.1], [2.1, -1.1], [-2.1, 1.1], [2.1, 1.1]];
    postOffsets.forEach(([px, pz]) => {
      const p = new THREE.Mesh(postGeo, woodMat);
      p.position.set(px, 1.6, pz);
      booth.add(p);
    });

    // หลังคาผ้าใบสลับลายทรงพีระมิด
    const roofGeo = new THREE.ConeGeometry(3.6, 1.8, 4);
    roofGeo.rotateY(Math.PI / 4);
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.y = 3.8;
    booth.add(roof);

    // ป้ายชื่อซุ้มด้านบน
    const signCanvas = document.createElement('canvas');
    signCanvas.width = 256;
    signCanvas.height = 64;
    const ctx = signCanvas.getContext('2d');
    ctx.fillStyle = '#0a1023';
    ctx.fillRect(0, 0, 256, 64);
    ctx.strokeStyle = '#ffc107';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 248, 56);
    ctx.fillStyle = '#ffe082';
    ctx.font = 'bold 24px Kanit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cfg.iconText + ' ' + cfg.title, 128, 32);

    const signTex = new THREE.CanvasTexture(signCanvas);
    const signMat = new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide });
    const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.8), signMat);
    signMesh.position.set(0, 2.9, 1.25);
    booth.add(signMesh);

    // แสงไฟอบอุ่นประจำซุ้ม
    const boothLight = new THREE.PointLight(0xffb74d, 1.8, 12);
    boothLight.position.set(0, 2.4, 0);
    booth.add(boothLight);

    this.scene.add(booth);

    // ลงทะเบียนจุดกิจกรรม
    this.interactiveSpots.push({
      name: cfg.title,
      type: cfg.type,
      x: cfg.x,
      z: cfg.z,
      radius: 4.8,
      prompt: cfg.prompt
    });
  }

  // เวทีดนตรีไทยและประกวดนางนพมาศ (Music & Beauty Pageant Stage)
  createMusicStage(x, y, z) {
    const stage = new THREE.Group();
    stage.position.set(x, y, z);

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x4e342e });
    const redCarpet = new THREE.MeshStandardMaterial({ color: 0xb71c1c, roughness: 0.6 });

    // แท่นเวทียกพื้น
    const platGeo = new THREE.BoxGeometry(12, 1.0, 8);
    const plat = new THREE.Mesh(platGeo, woodMat);
    plat.position.y = 0.5;
    stage.add(plat);

    // พรมแดงบนเวที
    const carpetGeo = new THREE.BoxGeometry(11.6, 0.05, 7.6);
    const carpet = new THREE.Mesh(carpetGeo, redCarpet);
    carpet.position.y = 1.03;
    stage.add(carpet);

    // ฉากหลังเวที (Backdrop ดอกบัวหลวงและลวดลายไทย)
    const backGeo = new THREE.BoxGeometry(0.3, 4.5, 11.6);
    const backMat = new THREE.MeshStandardMaterial({ color: 0x1a237e }); // น้ำเงินเข้มลายทอง
    const backdrop = new THREE.Mesh(backGeo, backMat);
    backdrop.position.set(3.8, 3.25, 0);
    stage.add(backdrop);

    // ป้ายเวทีประกวดนางนพมาศ
    const bCanvas = document.createElement('canvas');
    bCanvas.width = 512;
    bCanvas.height = 128;
    const bCtx = bCanvas.getContext('2d');
    bCtx.fillStyle = '#0d1b3e';
    bCtx.fillRect(0, 0, 512, 128);
    bCtx.strokeStyle = '#ffd700';
    bCtx.lineWidth = 6;
    bCtx.strokeRect(6, 6, 500, 116);
    bCtx.fillStyle = '#ffeb3b';
    bCtx.font = 'bold 36px Kanit, sans-serif';
    bCtx.textAlign = 'center';
    bCtx.textBaseline = 'middle';
    bCtx.fillText('👑 ประกวดนางนพมาศ & ดนตรีไทย 🎵', 256, 64);

    const bTex = new THREE.CanvasTexture(bCanvas);
    const bSign = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 2.2), new THREE.MeshBasicMaterial({ map: bTex }));
    bSign.rotation.y = -Math.PI / 2;
    bSign.position.set(3.6, 4.6, 0);
    stage.add(bSign);

    // โมเดลระนาดเอกจำลองบนเวที (Ranat Ek 3D model)
    const ranatBaseGeo = new THREE.BoxGeometry(0.8, 0.4, 2.2);
    const ranatMat = new THREE.MeshStandardMaterial({ color: 0x8d6e63 });
    const ranat = new THREE.Mesh(ranatBaseGeo, ranatMat);
    ranat.position.set(1.5, 1.4, -2.0);
    stage.add(ranat);

    // ไฟสปอร์ตไลท์ส่องเวทีหลากสี
    const stageLight1 = new THREE.PointLight(0xff4081, 2.5, 16);
    stageLight1.position.set(0, 4.0, -3.0);
    const stageLight2 = new THREE.PointLight(0x00e5ff, 2.5, 16);
    stageLight2.position.set(0, 4.0, 3.0);
    stage.add(stageLight1, stageLight2);

    this.scene.add(stage);

    this.interactiveSpots.push({
      name: "เวทีดนตรีไทยและประกวดนางนพมาศ",
      type: "stage",
      x: x,
      z: z,
      radius: 6.5,
      prompt: "กด [E] ชมการแสดงดนตรีไทยและนางนพมาศ"
    });
  }

  // 7. โคมแขวนล้านนาและไฟประดับหลากสี (Festive Lanterns & Fairy String Lights)
  initFestivalLightsAndLanterns() {
    // เสาไม้แขวนสายไฟประดับงานวัด (Light Poles along walkway)
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x424242, roughness: 0.9 });
    const stringColors = [0xff1744, 0xffea00, 0x00e676, 0x2979ff, 0xff9100, 0xd500f9];

    for (let z = -90; z <= 90; z += 20) {
      // เสาสองฝั่งทางเดิน (X = 11 และ X = 21)
      [-1, 1].forEach(dir => {
        const px = 16 + dir * 5.5;
        const poleGeo = new THREE.CylinderGeometry(0.08, 0.1, 5.0, 8);
        const pole = new THREE.Mesh(poleGeo, poleMat);
        pole.position.set(px, 2.5, z);
        this.scene.add(pole);

        // หลอดไฟปิงปองงานวัดเปล่งแสงบนหัวเสา
        const col = stringColors[Math.abs(z / 20 + dir) % stringColors.length];
        const bulbGeo = new THREE.SphereGeometry(0.18, 8, 8);
        const bulbMat = new THREE.MeshBasicMaterial({ color: col });
        const bulb = new THREE.Mesh(bulbGeo, bulbMat);
        bulb.position.set(px, 5.0, z);
        this.scene.add(bulb);

        // Point light จากหลอดไฟ
        const pLight = new THREE.PointLight(col, 1.2, 12);
        pLight.position.set(px, 4.8, z);
        this.scene.add(pLight);
        this.animatedLights.push(pLight);
      });

      // แขวนโคมล้านนาตามต้นไม้และทางเดิน
      this.createHangingLantern(this.scene, 11, 4.2, z + 5);
      this.createHangingLantern(this.scene, 21, 4.2, z - 5);
    }
  }

  // สร้างโคมแขวนกระดาษทรงกระบอก/แปดเหลี่ยมแบบล้านนา
  createHangingLantern(parent, x, y, z) {
    const group = new THREE.Group();
    group.position.set(x, y, z);

    const lanternColors = [0xffb74d, 0xff5252, 0xffd54f, 0xba68c8, 0x4fc3f7];
    const col = lanternColors[Math.floor(Math.random() * lanternColors.length)];

    // ตัวโคมแปดเหลี่ยม
    const bodyGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.9, 8);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 0.75,
      roughness: 0.4
    });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    group.add(body);

    // หางโคมริ้วทองแกว่งไหว (Tassels)
    const tasselGeo = new THREE.CylinderGeometry(0.02, 0.15, 0.6, 6);
    const tasselMat = new THREE.MeshStandardMaterial({ color: 0xffd700 });
    const tassel = new THREE.Mesh(tasselGeo, tasselMat);
    tassel.position.y = -0.7;
    group.add(tassel);

    // เชือกแขวน
    const stringGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.8, 4);
    const string = new THREE.Mesh(stringGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }));
    string.position.y = 0.8;
    group.add(string);

    // ดวงไฟในโคม
    const light = new THREE.PointLight(col, 1.4, 9);
    group.add(light);

    parent.add(group);

    this.hangingLanterns.push({
      mesh: group,
      baseRotX: 0,
      phase: Math.random() * Math.PI * 2,
      speed: 1.2 + Math.random() * 0.8
    });
  }

  // 8. ต้นไม้ ต้นกล้วย และพุ่มไม้ริมน้ำ (Foliage & Trees)
  initFoliageAndTrees() {
    // ปลูกต้นกล้วย (Banana Trees) ริมตลิ่งเพื่อบรรยากาศงานลอยกระทง
    for (let z = -85; z <= 85; z += 25) {
      this.createBananaTree(3.0, 0.3, z);
      this.createTropicalTree(26.0, 0.3, z + 8);
    }
  }

  // สร้างต้นกล้วย 3D (Banana Tree with large leaves)
  createBananaTree(x, y, z) {
    const tree = new THREE.Group();
    tree.position.set(x, y, z);

    // ลำต้นกล้วย
    const trunkGeo = new THREE.CylinderGeometry(0.25, 0.4, 3.5, 8);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x689f38, roughness: 0.8 });
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = 1.75;
    tree.add(trunk);

    // ใบกล้วยแผ่กว้าง 6 ใบ
    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x33691e,
      roughness: 0.6,
      side: THREE.DoubleSide
    });

    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const leafGeo = new THREE.PlaneGeometry(0.8, 3.2);
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.position.set(Math.cos(angle) * 0.8, 3.4, Math.sin(angle) * 0.8);
      leaf.rotation.y = -angle + Math.PI / 2;
      leaf.rotation.x = 0.8;
      tree.add(leaf);
    }

    this.scene.add(tree);
  }

  // ต้นไม้ประดับงานวัด (Tropical Palm / Lantern Tree)
  createTropicalTree(x, y, z) {
    const tree = new THREE.Group();
    tree.position.set(x, y, z);

    const trunkGeo = new THREE.CylinderGeometry(0.35, 0.55, 6.0, 8);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4e342e, roughness: 0.9 });
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = 3.0;
    tree.add(trunk);

    // พุ่มใบไม้ทรงกลมซ้อน
    const crownMat = new THREE.MeshStandardMaterial({ color: 0x1b5e20, roughness: 0.85 });
    const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.4, 1), crownMat);
    c1.position.y = 6.2;
    const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.8, 1), crownMat);
    c2.position.set(0.6, 7.6, 0.4);
    tree.add(c1, c2);

    // ห้อยโคมไฟไว้ใต้กิ่งไม้
    this.createHangingLantern(tree, 1.2, 4.8, 0);

    this.scene.add(tree);
  }

  // อัปเดตระลอกคลื่นแม่น้ำและโคมแกว่งในแต่ละเฟรม
  update(delta, time) {
    // 1. ระลอกคลื่นแม่น้ำขยับพลิ้วไหวตามกระแสน้ำ (Animated River Waves)
    if (this.riverGeo) {
      const pos = this.riverGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const u = pos.getX(i);
        const v = pos.getY(i);
        // คลื่นหลายความถี่ประสานกันให้ดูเป็นน้ำธรรมชาติ
        const wave = Math.sin(u * 0.25 + time * 2.2) * 0.12 +
                     Math.cos(v * 0.18 + time * 1.8) * 0.08 +
                     Math.sin((u + v) * 0.15 + time * 3.0) * 0.05;
        pos.setZ(i, wave);
      }
      pos.needsUpdate = true;
      this.riverGeo.computeVertexNormals();
    }

    // 2. โคมแขวนแกว่งไหวรับลมยามค่ำคืน (Swaying Lanterns)
    this.hangingLanterns.forEach(item => {
      const sway = Math.sin(time * item.speed + item.phase) * 0.08;
      item.mesh.rotation.z = sway;
      item.mesh.rotation.x = Math.cos(time * item.speed * 0.8 + item.phase) * 0.05;
    });

    // 3. กะพริบแสงไฟประดับงานวัด
    this.animatedLights.forEach((light, idx) => {
      light.intensity = 1.0 + Math.sin(time * 3.5 + idx) * 0.4;
    });
  }
}

window.World = World;
