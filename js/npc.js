/**
 * ระบบจำลองผู้คนและบรรยากาศมีชีวิตชีวา (NPC & Crowd System)
 * - ผู้คนในชุดไทย (ชุดไทยสไบ, เสื้อหม้อฮ่อม, ชุดผ้าไทยประยุกต์)
 * - เดินเที่ยวชมซุ้มงานวัดตามเส้นทาง
 * - นั่งคุกเข่าอธิษฐานและลอยกระทงริมแม่น้ำ
 * - ข้อความคำพูดทักทายเทศกาลลอยกระทง
 */

class NPCManager {
  constructor(scene) {
    this.scene = scene;
    this.npcs = [];
    this.waypoints = [
      { x: 16, z: -80 },
      { x: 16, z: -40 },
      { x: 16, z: 0 },
      { x: 16, z: 40 },
      { x: 16, z: 80 }
    ];

    this.thaiGreetings = [
      "สุขสันต์วันลอยกระทงจ้า!",
      "กระทงใบตองปีนี้สวยจัง",
      "ขอให้พระแม่คงคาประทานพร",
      "คืนนี้พระจันทร์เต็มดวงสว่างมาก",
      "ไปลอยกระทงที่ท่าน้ำกันเถอะ",
      "ขอพรให้ครอบครัวมีแต่ความสุข"
    ];

    this.initNPCs();
  }

  initNPCs() {
    // 1. คนนั่งคุกเข่าลอยกระทงริมแม่น้ำ (Kneeling Riverbank NPCs)
    const pierSpots = [
      { x: -9.5, z: -5.0, rot: -Math.PI / 2 },
      { x: -9.5, z: -1.5, rot: -Math.PI / 2 },
      { x: -9.5, z: 2.0, rot: -Math.PI / 2 },
      { x: -9.5, z: 5.5, rot: -Math.PI / 2 },
      { x: -0.5, z: -25.0, rot: -Math.PI / 2 },
      { x: -0.5, z: 25.0, rot: -Math.PI / 2 }
    ];

    pierSpots.forEach((spot, idx) => {
      const npc = this.createThaiCharacter({
        isKneeling: true,
        costumeColor: (idx % 2 === 0) ? 0xd81b60 : 0x0288d1, // ชมพูบานเย็น หรือ ฟ้าคราม
        sabaiColor: 0xffd54f, // สไบสีทอง
        hairType: (idx % 2 === 0) ? 'bun' : 'short'
      });
      npc.position.set(spot.x, spot.x < -2 ? -0.45 : 0.45, spot.z);
      npc.rotation.y = spot.rot;
      this.scene.add(npc);

      // กระทงเล็กๆ วางข้างๆ
      const miniK = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.28, 0.1, 10),
        new THREE.MeshStandardMaterial({ color: 0x388e3c })
      );
      miniK.position.set(spot.x - 0.5, spot.x < -2 ? -0.45 : 0.45, spot.z + 0.5);
      this.scene.add(miniK);
    });

    // 2. คนเดินเที่ยวชมงานวัด (Walking NPCs)
    const walkerColors = [0x8e24aa, 0x00897b, 0xf4511e, 0x3949ab, 0xc0ca33, 0xe91e63];
    for (let i = 0; i < 14; i++) {
      const npc = this.createThaiCharacter({
        isKneeling: false,
        costumeColor: walkerColors[i % walkerColors.length],
        sabaiColor: 0xffe082,
        hairType: (i % 2 === 0) ? 'bun' : 'short'
      });

      const startZ = -70 + i * 11;
      const startX = 14 + (Math.random() - 0.5) * 4;
      npc.position.set(startX, 0.3, startZ);

      this.scene.add(npc);

      this.npcs.push({
        mesh: npc,
        speed: 1.0 + Math.random() * 0.8,
        direction: (i % 2 === 0) ? 1 : -1,
        minZ: -80,
        maxZ: 80,
        walkCycle: Math.random() * Math.PI * 2,
        leftLeg: npc.userData.leftLeg,
        rightLeg: npc.userData.rightLeg,
        leftArm: npc.userData.leftArm,
        rightArm: npc.userData.rightArm
      });
    }
  }

  // สร้างโมเดลตัวละครไทย 3 มิติ (Thai 3D Stylized Character)
  createThaiCharacter(cfg) {
    const charGroup = new THREE.Group();

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xffd1a4, roughness: 0.6 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x1f1f1f, roughness: 0.8 });
    const clothMat = new THREE.MeshStandardMaterial({ color: cfg.costumeColor, roughness: 0.6 });
    const sabaiMat = new THREE.MeshStandardMaterial({ color: cfg.sabaiColor, metalness: 0.3, roughness: 0.4 });

    if (cfg.isKneeling) {
      // ตัวท่านั่งคุกเข่าพนมมือลอยกระทง
      // ลำตัวเอียงไปข้างหน้าเล็กน้อย
      const bodyGeo = new THREE.CylinderGeometry(0.24, 0.28, 0.75, 8);
      const body = new THREE.Mesh(bodyGeo, clothMat);
      body.position.y = 0.55;
      body.rotation.x = 0.25;
      charGroup.add(body);

      // สไบพาดเฉียง
      const sabaiGeo = new THREE.BoxGeometry(0.12, 0.8, 0.45);
      const sabai = new THREE.Mesh(sabaiGeo, sabaiMat);
      sabai.position.set(0.08, 0.6, 0);
      sabai.rotation.z = -0.2;
      charGroup.add(sabai);

      // ส่วนขาคุกเข่าราบกับพื้น
      const legGeo = new THREE.BoxGeometry(0.38, 0.22, 0.65);
      const legs = new THREE.Mesh(legGeo, clothMat);
      legs.position.set(0, 0.15, -0.2);
      charGroup.add(legs);

      // ศีรษะ
      const headGeo = new THREE.SphereGeometry(0.2, 10, 10);
      const head = new THREE.Mesh(headGeo, skinMat);
      head.position.set(0, 1.05, 0.12);
      charGroup.add(head);

      // มวยผมมงคล หรือผมสั้น
      const hairGeo = new THREE.SphereGeometry(0.12, 8, 8);
      const hair = new THREE.Mesh(hairGeo, hairMat);
      hair.position.set(0, 1.22, 0.05);
      charGroup.add(hair);

      // แขนยื่นไปข้างหน้าประคองกระทง
      const armGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.55, 6);
      const leftArm = new THREE.Mesh(armGeo, skinMat);
      leftArm.position.set(-0.25, 0.55, 0.25);
      leftArm.rotation.x = -0.8;
      charGroup.add(leftArm);

      const rightArm = new THREE.Mesh(armGeo, skinMat);
      rightArm.position.set(0.25, 0.55, 0.25);
      rightArm.rotation.x = -0.8;
      charGroup.add(rightArm);
    } else {
      // ตัวท่ายืนเดินเที่ยวงานวัด
      const bodyGeo = new THREE.CylinderGeometry(0.25, 0.28, 0.85, 8);
      const body = new THREE.Mesh(bodyGeo, clothMat);
      body.position.y = 1.15;
      charGroup.add(body);

      // สไบพาด
      const sabaiGeo = new THREE.BoxGeometry(0.12, 0.9, 0.45);
      const sabai = new THREE.Mesh(sabaiGeo, sabaiMat);
      sabai.position.set(0.08, 1.2, 0);
      sabai.rotation.z = -0.25;
      charGroup.add(sabai);

      // ศีรษะ
      const headGeo = new THREE.SphereGeometry(0.22, 10, 10);
      const head = new THREE.Mesh(headGeo, skinMat);
      head.position.y = 1.75;
      charGroup.add(head);

      // ผม
      const hairGeo = new THREE.SphereGeometry(0.13, 8, 8);
      const hair = new THREE.Mesh(hairGeo, hairMat);
      hair.position.set(0, 1.95, -0.05);
      charGroup.add(hair);

      // ขาซ้ายและขวา
      const legGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.75, 6);
      const leftLeg = new THREE.Mesh(legGeo, clothMat);
      leftLeg.position.set(-0.14, 0.4, 0);
      charGroup.add(leftLeg);

      const rightLeg = new THREE.Mesh(legGeo, clothMat);
      rightLeg.position.set(0.14, 0.4, 0);
      charGroup.add(rightLeg);

      // แขนซ้ายและขวา
      const armGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.65, 6);
      const leftArm = new THREE.Mesh(armGeo, skinMat);
      leftArm.position.set(-0.34, 1.1, 0);
      charGroup.add(leftArm);

      const rightArm = new THREE.Mesh(armGeo, skinMat);
      rightArm.position.set(0.34, 1.1, 0);
      charGroup.add(rightArm);

      charGroup.userData = { leftLeg, rightLeg, leftArm, rightArm };
    }

    return charGroup;
  }

  // อัปเดตแอนิเมชันการเดินของ NPC
  update(delta, time) {
    this.npcs.forEach(npc => {
      // เดินไปตามแนวทางเดิน
      npc.mesh.position.z += npc.direction * npc.speed * delta;
      npc.walkCycle += delta * npc.speed * 4.5;

      // หันหน้าไปตามทิศทางที่เดิน
      npc.mesh.rotation.y = (npc.direction > 0) ? 0 : Math.PI;

      // สวิงขาและแขน
      if (npc.leftLeg && npc.rightLeg) {
        npc.leftLeg.rotation.x = Math.sin(npc.walkCycle) * 0.45;
        npc.rightLeg.rotation.x = -Math.sin(npc.walkCycle) * 0.45;
        npc.leftArm.rotation.x = -Math.sin(npc.walkCycle) * 0.35;
        npc.rightArm.rotation.x = Math.sin(npc.walkCycle) * 0.35;
      }

      // เดินชนสุดทางแล้วหมุนตัวกลับ
      if (npc.mesh.position.z > npc.maxZ) {
        npc.direction = -1;
      } else if (npc.mesh.position.z < npc.minZ) {
        npc.direction = 1;
      }
    });
  }
}

window.NPCManager = NPCManager;
