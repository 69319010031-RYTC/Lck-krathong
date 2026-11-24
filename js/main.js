/**
 * ลูปหลักและการเริ่มต้นระบบโลก 3D (Main Application Entry Point)
 * - ตั้งค่า Three.js Scene, Camera, Renderer
 * - ผสานรวม World, Krathongs, Particles, NPCs, Player, และ Activities
 * - ลูปเรนเดอร์ 60 FPS พร้อมแอนิเมชันสมจริง
 */

class LoyKrathongApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.clock = new THREE.Clock();
    this.time = 0;
    this.fireworkTimer = 0;

    this.initThree();
    this.initModules();
    this.bindWindowEvents();
    this.animate();

    // ข้อความต้อนรับ
    setTimeout(() => {
      if (this.activities) {
        this.activities.showToast('✨ ยินดีต้อนรับสู่งานลอยกระทง 3D! ใช้ปุ่ม W A S D เพื่อเดินสำรวจ');
      }
    }, 1000);
  }

  initThree() {
    // 1. Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x060b19);
    this.scene.fog = new THREE.FogExp2(0x060b19, 0.009); // หมอกควันบางๆ ยามค่ำคืน

    // 2. Camera
    const aspect = window.innerWidth / window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(60, aspect, 0.1, 1000);

    // 3. WebGL Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.container.appendChild(this.renderer.domElement);
  }

  initModules() {
    // ก) โลกจำลอง สถาปัตยกรรมไทย แม่น้ำ และแสงจันทร์
    this.world = new World(this.scene);

    // ข) ระบบอนุภาค: หิ่งห้อย, พลุดอกไม้ไฟ, โคมลอยยี่เป็ง
    this.particles = new ParticleManager(this.scene);

    // ค) ระบบกระทง 3 มิติ และฟิสิกส์การลอยน้ำ
    this.krathongs = new KrathongManager(this.scene, 0.0);

    // ง) ผู้คนเดินเที่ยวงานวัดและนั่งลอยกระทงริมน้ำ
    this.npcs = new NPCManager(this.scene);

    // จ) การควบคุมการเดินและมุมมองกล้อง
    this.player = new PlayerController(this.camera, this.renderer.domElement, this.world);

    // ฉ) ซุ้มกิจกรรม การประดิษฐ์กระทง และมินิแมพ
    this.activities = new ActivityManager(this.krathongs, this.particles, this.player);
    window.activityManager = this.activities;
  }

  bindWindowEvents() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    });
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const delta = Math.min(this.clock.getDelta(), 0.1);
    this.time += delta;

    // 1. อัปเดตการควบคุมและตำแหน่งกล้อง
    this.player.update(delta);

    // 2. อัปเดตผิวน้ำแม่น้ำและโคมแกว่ง
    this.world.update(delta, this.time);

    // 3. อัปเดตกระทงลอยตามกระแสน้ำและแสงเทียนริบหรี่
    this.krathongs.update(delta, this.time);

    // 4. อัปเดตหิ่งห้อย พลุ และโคมลอยสู่ฟ้า
    this.particles.update(delta, this.time);

    // 5. อัปเดตผู้คน NPC เดินเที่ยวงาน
    this.npcs.update(delta, this.time);

    // 6. อัปเดตเรดาร์มินิแมพ
    this.activities.updateRadar();

    // 7. สุ่มจุดพลุอัตโนมัติบนท้องฟ้าเป็นระยะ (ทุกๆ 20-30 วินาที)
    this.fireworkTimer += delta;
    if (this.fireworkTimer > 25.0) {
      this.fireworkTimer = 0;
      this.particles.launchFirework();
    }

    // เรนเดอร์ภาพ 3D
    this.renderer.render(this.scene, this.camera);
  }
}

// เริ่มต้นแอปพลิเคชันเมื่อหน้าเว็บพร้อม
window.addEventListener('DOMContentLoaded', () => {
  window.app = new LoyKrathongApp();
});
