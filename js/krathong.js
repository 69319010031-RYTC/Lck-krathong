/**
 * ระบบประดิษฐ์กระทง 3 มิติและระบบฟิสิกส์การลอยน้ำ (Krathong 3D Engine)
 * - สร้างโมเดลกระทง 3D วิจิตรด้วย Three.js แบบ Procedural
 * - รองรับฐานหยวกกล้วย, ฐานใบบัว, ฐานขนมปัง, กะลามะพร้าว
 * - กลีบพับใบตอง, ดอกดาวเรือง, ดอกบัว, ดอกรัก, ธูป 3 ดอก และเทียนส่องแสงระยิบระยับ
 * - ลอยตามผิวน้ำพร้อมคำอธิษฐานลอยประดับ
 */

class KrathongBuilder {
  constructor() {
    this.materialsCache = {};
    this.initMaterials();
  }

  initMaterials() {
    // วัสดุใบตองสด (Fresh Banana Leaf)
    this.matBananaLeaf = new THREE.MeshStandardMaterial({
      color: 0x2e7d32,
      roughness: 0.65,
      metalness: 0.1,
      side: THREE.DoubleSide
    });

    // ใบตองขลิบทอง (Gold-trimmed leaf)
    this.matGoldLeaf = new THREE.MeshStandardMaterial({
      color: 0x388e3c,
      roughness: 0.4,
      metalness: 0.5,
      side: THREE.DoubleSide
    });

    // หยวกกล้วย (Banana Trunk Flesh)
    this.matBananaTrunk = new THREE.MeshStandardMaterial({
      color: 0x9ccc65,
      roughness: 0.8
    });

    // กลีบบัวสีชมพู (Pink Lotus Petal)
    this.matPinkLotus = new THREE.MeshStandardMaterial({
      color: 0xf06292,
      roughness: 0.5,
      side: THREE.DoubleSide
    });

    // ขนมปังรักษ์โลก (Eco Bread)
    this.matBread = new THREE.MeshStandardMaterial({
      color: 0xd7ccc8,
      roughness: 0.95
    });

    // กะลามะพร้าว (Coconut Shell)
    this.matCoconut = new THREE.MeshStandardMaterial({
      color: 0x4e342e,
      roughness: 0.7
    });

    // ดอกดาวเรืองสีเหลืองทอง (Golden Marigold)
    this.matMarigold = new THREE.MeshStandardMaterial({
      color: 0xffb300,
      roughness: 0.8,
      emissive: 0xff8f00,
      emissiveIntensity: 0.15
    });

    // ดอกกล้วยไม้ม่วง (Purple Orchid)
    this.matOrchid = new THREE.MeshStandardMaterial({
      color: 0xba68c8,
      roughness: 0.6,
      side: THREE.DoubleSide
    });

    // ดอกรัก/มะลิสีขาว (White Jasmine)
    this.matJasmine = new THREE.MeshStandardMaterial({
      color: 0xf5f5f5,
      roughness: 0.7
    });

    // ก้านธูป (Incense Stick)
    this.matIncense = new THREE.MeshStandardMaterial({
      color: 0xbcaaa4,
      roughness: 0.9
    });

    // ปลายธูปติดไฟแดงเรืองแสง (Incense Ember)
    this.matIncenseEmber = new THREE.MeshBasicMaterial({
      color: 0xff3d00
    });

    // เปลวเทียนสว่าง (Candle Flame)
    this.matFlame = new THREE.MeshBasicMaterial({
      color: 0xfff9c4
    });
  }

  // สร้างโมเดลกระทงตามค่าที่ปรับแต่ง
  createKrathong(options = {}) {
    const opt = Object.assign({
      base: 'banana',       // 'banana', 'lotus', 'bread', 'coconut'
      petals: 'paka',       // 'paka', 'pink_lotus', 'gold_leaf'
      flower: 'marigold',   // 'marigold', 'orchid', 'mixed'
      candleColor: 'gold',  // 'gold', 'red', 'white'
      scale: 1.0,
      wish: ''
    }, options);

    const krathongGroup = new THREE.Group();

    // 1. สร้างฐานกระทง (Base)
    let baseMesh;
    const baseRadius = 0.8 * opt.scale;
    const baseHeight = 0.25 * opt.scale;

    if (opt.base === 'banana') {
      const geo = new THREE.CylinderGeometry(baseRadius, baseRadius * 0.95, baseHeight, 24);
      baseMesh = new THREE.Mesh(geo, this.matBananaTrunk);

      // พันรอบฐานด้วยริ้วใบตอง
      const ringGeo = new THREE.CylinderGeometry(baseRadius * 1.02, baseRadius * 1.02, baseHeight * 0.9, 24, 1, true);
      const ringMesh = new THREE.Mesh(ringGeo, this.matBananaLeaf);
      baseMesh.add(ringMesh);
    } else if (opt.base === 'lotus') {
      const geo = new THREE.CylinderGeometry(baseRadius * 1.1, baseRadius * 0.7, baseHeight * 0.7, 16);
      baseMesh = new THREE.Mesh(geo, this.matBananaLeaf);
    } else if (opt.base === 'bread') {
      const geo = new THREE.CylinderGeometry(baseRadius, baseRadius * 0.9, baseHeight * 1.2, 16);
      baseMesh = new THREE.Mesh(geo, this.matBread);
    } else { // coconut
      const geo = new THREE.SphereGeometry(baseRadius, 16, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
      baseMesh = new THREE.Mesh(geo, this.matCoconut);
      baseMesh.rotation.x = Math.PI;
      baseMesh.position.y = baseHeight * 0.6;
    }
    krathongGroup.add(baseMesh);

    // 2. สร้างกลีบกระทงพับรอบฐาน (Petals)
    const petalCount = 14;
    const petalMaterial = (opt.petals === 'pink_lotus') ? this.matPinkLotus : 
                          (opt.petals === 'gold_leaf') ? this.matGoldLeaf : this.matBananaLeaf;

    // ทรงของกลีบผกา (Folded Petal Geometry)
    const petalShape = new THREE.Shape();
    petalShape.moveTo(0, 0);
    petalShape.quadraticCurveTo(0.2, 0.3, 0, 0.65);
    petalShape.quadraticCurveTo(-0.2, 0.3, 0, 0);

    const petalGeo = new THREE.ShapeGeometry(petalShape);
    petalGeo.scale(0.85 * opt.scale, 0.85 * opt.scale, 0.85 * opt.scale);

    // วงกลีบชั้นนอก (Outer ring)
    for (let i = 0; i < petalCount; i++) {
      const angle = (i / petalCount) * Math.PI * 2;
      const petal = new THREE.Mesh(petalGeo, petalMaterial);
      petal.position.x = Math.cos(angle) * (baseRadius * 0.92);
      petal.position.z = Math.sin(angle) * (baseRadius * 0.92);
      petal.position.y = baseHeight * 0.4;

      petal.rotation.y = -angle + Math.PI / 2;
      petal.rotation.x = 0.55; // กางออกรับสายน้ำ
      krathongGroup.add(petal);
    }

    // วงกลีบชั้นใน (Inner ring - ซ้อนสับหว่าง)
    const innerPetalCount = 10;
    for (let i = 0; i < innerPetalCount; i++) {
      const angle = ((i + 0.5) / innerPetalCount) * Math.PI * 2;
      const petal = new THREE.Mesh(petalGeo, petalMaterial);
      petal.scale.set(0.75, 0.75, 0.75);
      petal.position.x = Math.cos(angle) * (baseRadius * 0.65);
      petal.position.z = Math.sin(angle) * (baseRadius * 0.65);
      petal.position.y = baseHeight * 0.5;

      petal.rotation.y = -angle + Math.PI / 2;
      petal.rotation.x = 0.35;
      krathongGroup.add(petal);
    }

    // 3. ดอกไม้ประดับตรงกลาง (Flowers)
    const flowerGroup = new THREE.Group();
    flowerGroup.position.y = baseHeight * 0.55;

    if (opt.flower === 'marigold') {
      // ดอกดาวเรืองฟูทรงกลม 5-7 ดอก
      for (let i = 0; i < 7; i++) {
        const flowerGeo = new THREE.DodecahedronGeometry(0.18 * opt.scale, 1);
        const flowerMesh = new THREE.Mesh(flowerGeo, this.matMarigold);
        if (i === 0) {
          flowerMesh.position.set(0, 0.08, 0);
        } else {
          const a = (i / 6) * Math.PI * 2;
          flowerMesh.position.set(Math.cos(a) * 0.38, 0.04, Math.sin(a) * 0.38);
        }
        flowerGroup.add(flowerMesh);
      }
    } else if (opt.flower === 'orchid') {
      // ดอกกล้วยไม้งาม
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const orchidGeo = new THREE.CircleGeometry(0.16 * opt.scale, 5);
        const orchidMesh = new THREE.Mesh(orchidGeo, this.matOrchid);
        orchidMesh.position.set(Math.cos(a) * 0.35, 0.05, Math.sin(a) * 0.35);
        orchidMesh.rotation.x = -Math.PI / 3;
        orchidMesh.rotation.y = a;
        flowerGroup.add(orchidMesh);
      }
    } else { // mixed
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const jGeo = new THREE.SphereGeometry(0.08 * opt.scale, 6, 6);
        const jMesh = new THREE.Mesh(jGeo, (i % 2 === 0) ? this.matJasmine : this.matMarigold);
        jMesh.position.set(Math.cos(a) * 0.4, 0.05, Math.sin(a) * 0.4);
        flowerGroup.add(jMesh);
      }
    }
    krathongGroup.add(flowerGroup);

    // 4. ธูป 3 ดอก (3 Incense Sticks)
    const incenseGroup = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const stickGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.8 * opt.scale, 6);
      const stick = new THREE.Mesh(stickGeo, this.matIncense);

      const angle = (i - 1) * 0.12;
      stick.position.set(-0.12 + i * 0.05, 0.45 * opt.scale, 0.05);
      stick.rotation.z = angle;

      // หัวธูปติดไฟแดง
      const emberGeo = new THREE.SphereGeometry(0.02, 6, 6);
      const ember = new THREE.Mesh(emberGeo, this.matIncenseEmber);
      ember.position.y = 0.4 * opt.scale;
      stick.add(ember);

      incenseGroup.add(stick);
    }
    krathongGroup.add(incenseGroup);

    // 5. เทียนไขและเปลวเทียน (Candle & Flickering Flame)
    const candleColorHex = (opt.candleColor === 'red') ? 0xd32f2f : 
                           (opt.candleColor === 'white') ? 0xffffff : 0xffd54f;
    const matCandle = new THREE.MeshStandardMaterial({
      color: candleColorHex,
      roughness: 0.3
    });

    const candleHeight = 0.55 * opt.scale;
    const candleGeo = new THREE.CylinderGeometry(0.055 * opt.scale, 0.06 * opt.scale, candleHeight, 12);
    const candle = new THREE.Mesh(candleGeo, matCandle);
    candle.position.set(0.1, 0.35 * opt.scale, -0.05);

    // ไส้เทียน
    const wickGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.1 * opt.scale, 4);
    const matWick = new THREE.MeshBasicMaterial({ color: 0x212121 });
    const wick = new THREE.Mesh(wickGeo, matWick);
    wick.position.y = candleHeight * 0.5 + 0.04;
    candle.add(wick);

    // เปลวไฟทรงหยดน้ำ (Teardrop flame)
    const flameGeo = new THREE.ConeGeometry(0.06 * opt.scale, 0.22 * opt.scale, 8);
    flameGeo.translate(0, 0.1 * opt.scale, 0);
    const flame = new THREE.Mesh(flameGeo, this.matFlame);
    flame.position.y = candleHeight * 0.5 + 0.06;
    candle.add(flame);

    // ดวงไฟเทียนส่องแสงสะท้อนผิวน้ำ (Candle PointLight)
    const candleLight = new THREE.PointLight(0xffa726, 1.8, 14);
    candleLight.position.y = candleHeight * 0.5 + 0.15;
    candle.add(candleLight);

    krathongGroup.add(candle);

    // 6. ป้ายคำอธิษฐานเรืองแสงเหนือกกระทง (Wish Text Sprite)
    if (opt.wish && opt.wish.trim().length > 0) {
      const sprite = this.createWishSprite(opt.wish);
      sprite.position.y = 1.35 * opt.scale;
      krathongGroup.add(sprite);
    }

    krathongGroup.userData = {
      isKrathong: true,
      flame: flame,
      light: candleLight,
      scale: opt.scale,
      wish: opt.wish
    };

    return krathongGroup;
  }

  // สร้าง Canvas 2D ข้อความคำอธิษฐานลอยเรืองแสง
  createWishSprite(text) {
    const canvas = document.createElement('canvas');
    canvas.width = 380;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');

    // Background capsule
    ctx.fillStyle = 'rgba(10, 16, 35, 0.82)';
    ctx.strokeStyle = '#ffc83b';
    ctx.lineWidth = 2.5;

    const r = 24;
    ctx.beginPath();
    ctx.roundRect(10, 8, 360, 48, [r]);
    ctx.fill();
    ctx.stroke();

    // Text
    ctx.fillStyle = '#ffe082';
    ctx.font = 'bold 22px Kanit, Sarabun, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const shortText = text.length > 24 ? text.substring(0, 24) + '...' : text;
    ctx.fillText('✨ ' + shortText, 190, 32);

    const texture = new THREE.CanvasTexture(canvas);
    const mat = new THREE.SpriteMaterial({ map: texture, transparent: true });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(3.2, 0.55, 1);
    return sprite;
  }
}

// ตัวจัดการกระทงทั้งหมดในแม่น้ำ
class KrathongManager {
  constructor(scene, riverY = 0.0) {
    this.scene = scene;
    this.riverY = riverY;
    this.builder = new KrathongBuilder();
    this.activeKrathongs = [];

    // สร้างกระทงประดับแม่น้ำไว้ล่วงหน้า (Pre-populate floating krathongs)
    this.populateInitialKrathongs(45);
  }

  // สุ่มสร้างกระทงที่ลอยอยู่แล้วในแม่น้ำให้บรรยากาศงดงามแต่แรกเริ่ม
  populateInitialKrathongs(count) {
    const baseTypes = ['banana', 'lotus', 'bread', 'coconut'];
    const petalTypes = ['paka', 'pink_lotus', 'gold_leaf'];
    const flowerTypes = ['marigold', 'orchid', 'mixed'];
    const candleColors = ['gold', 'red', 'white'];

    const presetWishes = [
      "ขอขมาพระแม่คงคา", "ขอให้ครอบครัวร่มเย็นเป็นสุข", "ขอให้มีโชคลาภตลอดปี",
      "ขอให้การงานก้าวหน้า", "สุขภาพแข็งแรง ไร้โรคภัย", "สมหวังในความรัก"
    ];

    for (let i = 0; i < count; i++) {
      const k = this.builder.createKrathong({
        base: baseTypes[Math.floor(Math.random() * baseTypes.length)],
        petals: petalTypes[Math.floor(Math.random() * petalTypes.length)],
        flower: flowerTypes[Math.floor(Math.random() * flowerTypes.length)],
        candleColor: candleColors[Math.floor(Math.random() * candleColors.length)],
        scale: 0.75 + Math.random() * 0.45,
        wish: Math.random() > 0.45 ? presetWishes[Math.floor(Math.random() * presetWishes.length)] : ''
      });

      // กระจายตามแนวแม่น้ำ (X: -60 ถึง 5, Z: -120 ถึง 120)
      const x = -10 - Math.random() * 45;
      const z = (Math.random() - 0.5) * 220;

      k.position.set(x, this.riverY, z);
      this.scene.add(k);

      this.activeKrathongs.push({
        mesh: k,
        driftSpeedZ: 0.8 + Math.random() * 0.7, // ไหลตามกระแสน้ำไปทาง +Z
        driftSpeedX: (Math.random() - 0.5) * 0.15,
        rotSpeed: (Math.random() - 0.5) * 0.008,
        waveOffset: Math.random() * Math.PI * 2
      });
    }
  }

  // ปล่อยกระทงของผู้เล่นลงสู่แม่น้ำ
  releaseKrathong(options, startPos) {
    const k = this.builder.createKrathong(options);
    k.position.copy(startPos);
    k.position.y = this.riverY;

    this.scene.add(k);

    const krathongData = {
      mesh: k,
      driftSpeedZ: 1.2 + Math.random() * 0.5,
      driftSpeedX: -0.4 - Math.random() * 0.3, // ไหลออกจากท่าน้ำเข้าสู่กลางแม่น้ำ
      rotSpeed: (Math.random() - 0.5) * 0.012,
      waveOffset: Math.random() * Math.PI * 2,
      isPlayerKrathong: true
    };

    this.activeKrathongs.push(krathongData);

    if (window.soundSystem) {
      window.soundSystem.playWaterSplash();
    }

    return krathongData;
  }

  // อัปเดตคลื่นและการไหลของกระทงทุกตัว
  update(delta, time) {
    for (let i = this.activeKrathongs.length - 1; i >= 0; i--) {
      const item = this.activeKrathongs[i];
      const mesh = item.mesh;

      // ไหลตามกระแสน้ำ
      mesh.position.z += item.driftSpeedZ * delta;
      mesh.position.x += item.driftSpeedX * delta;
      mesh.rotation.y += item.rotSpeed;

      // คลื่นโยกขึ้นลงตามระลอกน้ำ (Wave bobbing & rocking)
      const waveY = Math.sin(time * 2.2 + mesh.position.x * 0.2 + mesh.position.z * 0.15 + item.waveOffset) * 0.09;
      mesh.position.y = this.riverY + waveY;

      // โยกซ้ายขวาตามระลอกคลื่น
      mesh.rotation.z = Math.cos(time * 2.0 + item.waveOffset) * 0.04;
      mesh.rotation.x = Math.sin(time * 1.8 + item.waveOffset) * 0.04;

      // แสงเทียนริบหรี่ (Flickering Candle)
      if (mesh.userData.light) {
        mesh.userData.light.intensity = 1.4 + Math.sin(time * 15 + i) * 0.5;
      }
      if (mesh.userData.flame) {
        mesh.userData.flame.scale.y = 0.9 + Math.sin(time * 20 + i) * 0.25;
      }

      // วนลูปกลับเมื่อลอยเลยขอบแม่น้ำ
      if (mesh.position.z > 140) {
        mesh.position.z = -130;
        mesh.position.x = -10 - Math.random() * 45;
      }
    }
  }
}

window.KrathongBuilder = KrathongBuilder;
window.KrathongManager = KrathongManager;
