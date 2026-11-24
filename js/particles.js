/**
 * ระบบอนุภาคเอฟเฟกต์ (Particle System)
 * - หิ่งห้อยเรืองแสงริมน้ำ (Fireflies)
 * - ดอกไม้ไฟและพลุเฉลิมฉลอง (Fireworks)
 * - โคมลอยยี่เป็งลอยสู่ท้องฟ้า (Sky Lanterns)
 * - เปลวเทียนและประกายไฟระยิบระยับ
 */

class ParticleManager {
  constructor(scene) {
    this.scene = scene;
    this.fireflies = null;
    this.fireflyCount = 180;
    this.fireflyData = [];

    this.fireworks = [];
    this.skyLanterns = [];

    this.initFireflies();
  }

  // สร้างหิ่งห้อยเรืองแสงสีเขียวทองบินลอยวนเวียนริมแม่น้ำและต้นไม้
  initFireflies() {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(this.fireflyCount * 3);
    const colors = new Float32Array(this.fireflyCount * 3);

    const baseColor = new THREE.Color(0xaaff55);
    const goldColor = new THREE.Color(0xffea00);

    for (let i = 0; i < this.fireflyCount; i++) {
      // กระจายอยู่ริมตลิ่ง สวน และซุ้มต้นไม้
      const x = (Math.random() - 0.5) * 90 + 10;
      const y = 0.5 + Math.random() * 4.5;
      const z = (Math.random() - 0.5) * 80;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      const c = Math.random() > 0.4 ? baseColor : goldColor;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      this.fireflyData.push({
        origX: x, origY: y, origZ: z,
        speedX: 0.2 + Math.random() * 0.4,
        speedY: 0.3 + Math.random() * 0.5,
        speedZ: 0.2 + Math.random() * 0.4,
        phase: Math.random() * Math.PI * 2,
        blinkSpeed: 1.5 + Math.random() * 3.0
      });
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Particle sprite using canvas
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.3, 'rgba(200,255,80,0.8)');
    grad.addColorStop(0.7, 'rgba(150,220,50,0.3)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);

    const texture = new THREE.CanvasTexture(canvas);

    const mat = new THREE.PointsMaterial({
      size: 0.65,
      map: texture,
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.fireflies = new THREE.Points(geo, mat);
    this.scene.add(this.fireflies);
  }

  // ยิงพลุดอกไม้ไฟเฉลิมฉลองเหนือแม่น้ำ
  launchFirework(startX = null, startZ = null) {
    const x = startX !== null ? startX : (Math.random() - 0.5) * 60 - 20; // เหนือแม่น้ำ
    const z = startZ !== null ? startZ : (Math.random() - 0.5) * 80;
    const burstY = 28 + Math.random() * 15;

    // สุ่มโทนสีพลุไทยมงคล (ทอง, แดงทับทิม, เขียวมรกต, น้ำเงินไพลิน, ม่วงดอกรัก)
    const colorPalettes = [
      [0xffcc00, 0xff7700, 0xffffff], // ทองคำ
      [0xff1744, 0xff5252, 0xffd700], // แดง-ทอง
      [0x00e676, 0x69f0ae, 0xffeb3b], // มรกต
      [0x2979ff, 0x82b1ff, 0xffffff], // ไพลิน
      [0xe040fb, 0xea80fc, 0xffd180]  // ม่วงประกาย
    ];
    const palette = colorPalettes[Math.floor(Math.random() * colorPalettes.length)];

    const sparkCount = 140;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(sparkCount * 3);
    const colors = new Float32Array(sparkCount * 3);
    const velocities = [];

    const pColor = new THREE.Color(palette[0]);
    const pSubColor = new THREE.Color(palette[1]);

    for (let i = 0; i < sparkCount; i++) {
      positions[i * 3] = x;
      positions[i * 3 + 1] = burstY;
      positions[i * 3 + 2] = z;

      // ระเบิดเป็นทรงกลมกระจายออก
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const speed = 4.5 + Math.random() * 8.5;

      velocities.push({
        vx: speed * Math.sin(phi) * Math.cos(theta),
        vy: speed * Math.sin(phi) * Math.sin(theta) + 1.2,
        vz: speed * Math.cos(phi)
      });

      const col = Math.random() > 0.3 ? pColor : pSubColor;
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.9,
      vertexColors: true,
      transparent: true,
      opacity: 1.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const fireworkMesh = new THREE.Points(geo, mat);
    this.scene.add(fireworkMesh);

    // Flash light during burst
    const burstLight = new THREE.PointLight(palette[0], 4.5, 45);
    burstLight.position.set(x, burstY, z);
    this.scene.add(burstLight);

    if (window.soundSystem) {
      window.soundSystem.playFirework();
    }

    this.fireworks.push({
      mesh: fireworkMesh,
      light: burstLight,
      velocities: velocities,
      life: 1.0,
      decay: 0.016 + Math.random() * 0.008
    });
  }

  // ปล่อยโคมลอยยี่เป็ง (Sky Lantern)
  launchSkyLantern(wishText = "ขอให้ชีวิตเจริญรุ่งเรือง", colorHex = 0xffb74d, customX = null, customZ = null) {
    const group = new THREE.Group();

    // ตัวโคมทรงกระบอกปากกว้างแบบล้านนา
    const lanternGeo = new THREE.CylinderGeometry(0.55, 0.42, 1.2, 16, 1, true);
    const lanternMat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.85,
      roughness: 0.4,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92
    });
    const lanternMesh = new THREE.Mesh(lanternGeo, lanternMat);
    group.add(lanternMesh);

    // ฝาบนของโคม
    const topGeo = new THREE.SphereGeometry(0.55, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    const topMesh = new THREE.Mesh(topGeo, lanternMat);
    topMesh.position.y = 0.6;
    group.add(topMesh);

    // ไส้ประทีปไฟข้างใน (Flickering Candle Core)
    const flameGeo = new THREE.SphereGeometry(0.12, 8, 8);
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const flameMesh = new THREE.Mesh(flameGeo, flameMat);
    flameMesh.position.y = -0.3;
    group.add(flameMesh);

    // แสงสว่างส่องรอบโคม
    const light = new THREE.PointLight(0xffa726, 2.0, 16);
    light.position.y = -0.3;
    group.add(light);

    // ตำแหน่งเริ่มต้น
    const x = customX !== null ? customX : (Math.random() - 0.5) * 30 + 15;
    const y = 2.0;
    const z = customZ !== null ? customZ : (Math.random() - 0.5) * 30;
    group.position.set(x, y, z);

    this.scene.add(group);

    this.skyLanterns.push({
      mesh: group,
      light: light,
      driftX: (Math.random() - 0.5) * 0.25 - 0.15, // พัดไปทางแม่น้ำ
      driftZ: (Math.random() - 0.5) * 0.25,
      liftSpeed: 0.7 + Math.random() * 0.5,
      rotationSpeed: (Math.random() - 0.5) * 0.015,
      wish: wishText,
      age: 0
    });
  }

  // อัปเดตการเคลื่อนที่ในแต่ละเฟรม
  update(delta, time) {
    // 1. อัปเดตหิ่งห้อย
    if (this.fireflies) {
      const pos = this.fireflies.geometry.attributes.position.array;
      for (let i = 0; i < this.fireflyCount; i++) {
        const d = this.fireflyData[i];
        d.phase += delta * d.blinkSpeed;

        const currentX = d.origX + Math.sin(time * d.speedX + d.phase) * 1.5;
        const currentY = d.origY + Math.cos(time * d.speedY + d.phase) * 0.8;
        const currentZ = d.origZ + Math.sin(time * d.speedZ + d.phase * 0.7) * 1.5;

        pos[i * 3] = currentX;
        pos[i * 3 + 1] = Math.max(0.4, currentY);
        pos[i * 3 + 2] = currentZ;
      }
      this.fireflies.geometry.attributes.position.needsUpdate = true;
    }

    // 2. อัปเดตพลุดอกไม้ไฟ
    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const fw = this.fireworks[i];
      fw.life -= fw.decay;

      const pos = fw.mesh.geometry.attributes.position.array;
      const count = fw.velocities.length;

      for (let j = 0; j < count; j++) {
        const v = fw.velocities[j];
        pos[j * 3] += v.vx * delta;
        pos[j * 3 + 1] += v.vy * delta;
        pos[j * 3 + 2] += v.vz * delta;

        // Gravity and drag
        v.vy -= 4.2 * delta;
        v.vx *= 0.985;
        v.vz *= 0.985;
      }

      fw.mesh.geometry.attributes.position.needsUpdate = true;
      fw.mesh.material.opacity = Math.max(0, fw.life);
      if (fw.light) {
        fw.light.intensity = Math.max(0, fw.life * 3.5);
      }

      if (fw.life <= 0) {
        this.scene.remove(fw.mesh);
        if (fw.light) this.scene.remove(fw.light);
        fw.mesh.geometry.dispose();
        fw.mesh.material.dispose();
        this.fireworks.splice(i, 1);
      }
    }

    // 3. อัปเดตโคมลอยยี่เป็ง
    for (let i = this.skyLanterns.length - 1; i >= 0; i--) {
      const sl = this.skyLanterns[i];
      sl.age += delta;

      sl.mesh.position.y += sl.liftSpeed * delta;
      sl.mesh.position.x += sl.driftX * delta;
      sl.mesh.position.z += sl.driftZ * delta;
      sl.mesh.rotation.y += sl.rotationSpeed;

      // Slight gentle wobble
      sl.mesh.rotation.z = Math.sin(sl.age * 1.5) * 0.05;

      // Light flicker
      if (sl.light) {
        sl.light.intensity = 1.8 + Math.sin(time * 12 + i) * 0.4;
      }

      // ลอยสูงเกินไปจนลับตา
      if (sl.mesh.position.y > 90) {
        this.scene.remove(sl.mesh);
        this.skyLanterns.splice(i, 1);
      }
    }
  }
}

window.ParticleManager = ParticleManager;
