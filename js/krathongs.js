/**
 * Krathong Designs and Drawing System
 * Features 4 distinct authentic Thai styles:
 * 1. banana: กระทงใบตองกลีบผกาประดับดอกดาวเรือง (Traditional Banana Leaf & Marigold)
 * 2. lotus: กระทงดอกบัวหลวงสีชมพูขาว (Sacred Pink Lotus)
 * 3. bread: กระทงขนมปังเต่าน้อยรักษ์โลก (Eco-friendly Bread Turtle)
 * 4. royal: กระทงทองทรงเครื่องวิจิตรชาววัง (Royal Golden Krathong)
 */

const KRATHONG_TYPES = {
  banana: {
    id: 'banana',
    name: 'กระทงใบตองดอกดาวเรือง',
    desc: 'งานใบตองประณีตพับกลีบผกาซ้อน ประดับดอกดาวเรืองสีทองมงคลและดอกรักตามประเพณีดั้งเดิม',
    icon: '🌿'
  },
  lotus: {
    id: 'lotus',
    name: 'กระทงดอกบัวสีชมพูพิกุล',
    desc: 'กลีบบัวหลวงชมพูระเรื่อบานสะพรั่ง สื่อถึงความบริสุทธิ์ สงบ และความสิริมงคลแห่งจิตใจ',
    icon: '🪷'
  },
  bread: {
    id: 'bread',
    name: 'กระทงขนมปังเต่าน้อยรักษ์โลก',
    desc: 'กระทงขนมปังรูปเต่าน้อยน่ารัก อบจากแป้งสาลีธรรมชาติ เป็นมิตรต่อสิ่งแวดล้อมและเป็นอาหารปลา',
    icon: '🐢'
  },
  royal: {
    id: 'royal',
    name: 'กระทงทองทรงเครื่องชาววัง',
    desc: 'กระทงวิจิตรศิลป์ลวดลายกนกปิดทองคำเปลวอร่าม ประดับแก้วมณีนพเก้าเลอค่าดั่งในราชสำนัก',
    icon: '✨'
  }
};

class KrathongItem {
  constructor(data) {
    this.id = data.id || ('k_' + Math.random().toString(36).substr(2, 9));
    this.name = data.name || 'ผู้ร่วมลอยกระทง';
    this.wish = data.wish || 'ขอขมาพระแม่คงคา และขอพรความร่มเย็นเป็นสุข';
    this.type = data.type || 'banana';
    this.x = data.x !== undefined ? data.x : -100;
    this.y = data.y !== undefined ? data.y : 400;
    this.z = data.z !== undefined ? data.z : 1.0; // Depth scale (0.5 to 1.3)
    this.speed = data.speed !== undefined ? data.speed : (0.35 + Math.random() * 0.35);
    this.timeOffset = Math.random() * 100;
    this.isUser = !!data.isUser;
    this.timestamp = data.timestamp || new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
    this.likes = Math.floor(Math.random() * 18) + 1;
    this.hasLiked = false;
    
    // Spawn drop-in animation (for user's newly placed krathong)
    this.isSpawning = data.isSpawning || false;
    this.spawnProgress = this.isSpawning ? 0 : 1;
    this.targetY = this.y;
    if (this.isSpawning) {
      this.y = this.targetY - 140; // start from above water
    }
  }

  update(dt, time) {
    // Drop down into water on spawn
    if (this.isSpawning) {
      this.spawnProgress += dt * 1.5;
      if (this.spawnProgress >= 1) {
        this.spawnProgress = 1;
        this.isSpawning = false;
        this.y = this.targetY;
      } else {
        // Smooth ease-out drop
        const ease = 1 - Math.pow(1 - this.spawnProgress, 3);
        this.y = (this.targetY - 140) + 140 * ease;
      }
    }

    // Gentle drift from left to right along the river current
    this.x += this.speed * 60 * dt * (this.z * 0.85);

    // Natural wave bobbing & tilt
    const wave = Math.sin((time * 2.2) + this.timeOffset);
    const waveCos = Math.cos((time * 1.8) + this.timeOffset * 0.7);
    this.currentBob = wave * 4 * this.z;
    this.currentTilt = waveCos * 0.05; // tilt angle in radians
  }

  // Draw Krathong on 2D context
  draw(ctx, time, isHovered = false) {
    const scale = this.z * (0.85 + (this.isUser ? 0.15 : 0));
    const renderY = this.y + (this.currentBob || 0);

    ctx.save();
    ctx.translate(this.x, renderY);
    ctx.rotate(this.currentTilt || 0);
    ctx.scale(scale, scale);

    // Highlight aura if hovered
    if (isHovered) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 10, 65, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 220, 100, 0.28)';
      ctx.shadowColor = '#ffd700';
      ctx.shadowBlur = 24;
      ctx.fill();
      ctx.restore();
    }

    // Special indicator ring for user's own Krathong
    if (this.isUser) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, 16, 54, 18, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 215, 0, 0.75)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 4]);
      ctx.shadowColor = '#ffea00';
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.restore();
    }

    // Concentric water ripples under the krathong
    KrathongRenderer.drawWaterRipple(ctx, time + this.timeOffset);

    // Draw the specific Krathong model
    switch (this.type) {
      case 'lotus':
        KrathongRenderer.drawLotusKrathong(ctx, time + this.timeOffset);
        break;
      case 'bread':
        KrathongRenderer.drawBreadKrathong(ctx, time + this.timeOffset);
        break;
      case 'royal':
        KrathongRenderer.drawRoyalKrathong(ctx, time + this.timeOffset);
        break;
      case 'banana':
      default:
        KrathongRenderer.drawBananaKrathong(ctx, time + this.timeOffset);
        break;
    }

    // Candle and Incense Sticks
    KrathongRenderer.drawCandleAndIncense(ctx, time + this.timeOffset);

    ctx.restore();
  }

  // Bounding box hit test
  containsPoint(px, py) {
    const scale = this.z;
    const renderY = this.y + (this.currentBob || 0);
    const radius = 48 * scale;
    const dx = px - this.x;
    const dy = py - renderY;
    return (dx * dx + dy * dy) <= (radius * radius);
  }
}

/**
 * Procedural Art Drawing Functions for Krathong Models
 */
const KrathongRenderer = {
  // เงาสะท้อนและระลอกน้ำใต้กระทง
  drawWaterRipple(ctx, time) {
    ctx.save();
    const rippleScale = (Math.sin(time * 2.5) + 1) * 0.5;
    
    // Water shadow
    ctx.beginPath();
    ctx.ellipse(0, 16, 48, 14, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(2, 10, 24, 0.65)';
    ctx.fill();

    // Golden candlelight reflection in water
    ctx.beginPath();
    ctx.ellipse(0, 26, 26 + rippleScale * 14, 8 + rippleScale * 4, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 175, 50, 0.28)';
    ctx.fill();

    // Water ripple ring
    ctx.beginPath();
    ctx.ellipse(0, 18, 42 + rippleScale * 16, 12 + rippleScale * 5, 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(100, 200, 255, ${0.25 * (1 - rippleScale)})`;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
  },

  // 1. กระทงใบตองดอกดาวเรือง (Traditional Banana Leaf & Marigolds)
  drawBananaKrathong(ctx, time) {
    ctx.save();

    // ฐานหยวกกล้วย (Banana Trunk Disc)
    ctx.beginPath();
    ctx.ellipse(0, 12, 42, 16, 0, 0, Math.PI * 2);
    const baseGrad = ctx.createLinearGradient(0, 0, 0, 28);
    baseGrad.addColorStop(0, '#5a8234');
    baseGrad.addColorStop(0.5, '#3b5c1c');
    baseGrad.addColorStop(1, '#233810');
    ctx.fillStyle = baseGrad;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#2b4414';
    ctx.stroke();

    // วงกลีบกระทงชั้นนอก (พับกลีบผกาปลายแหลม)
    const outerPetals = 12;
    for (let i = 0; i < outerPetals; i++) {
      const angle = (i / outerPetals) * Math.PI * 2;
      const px = Math.cos(angle) * 38;
      const py = Math.sin(angle) * 14 + 10;
      const tipX = Math.cos(angle) * 54;
      const tipY = Math.sin(angle) * 20 + 8;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(px - 10, py);
      ctx.quadraticCurveTo(tipX, tipY, px + 10, py);
      ctx.closePath();
      const petalGrad = ctx.createLinearGradient(px, py, tipX, tipY);
      petalGrad.addColorStop(0, '#437021');
      petalGrad.addColorStop(0.7, '#7cb342');
      petalGrad.addColorStop(1, '#aed581');
      ctx.fillStyle = petalGrad;
      ctx.fill();
      ctx.strokeStyle = '#2e5114';
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.restore();
    }

    // วงกลีบกระทงชั้นใน (สีเขียวตองตานีขลิบทอง)
    const innerPetals = 10;
    for (let i = 0; i < innerPetals; i++) {
      const angle = (i / innerPetals) * Math.PI * 2 + 0.3;
      const px = Math.cos(angle) * 26;
      const py = Math.sin(angle) * 10 + 6;
      const tipX = Math.cos(angle) * 40;
      const tipY = Math.sin(angle) * 15 + 4;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(px - 8, py);
      ctx.quadraticCurveTo(tipX, tipY, px + 8, py);
      ctx.closePath();
      ctx.fillStyle = '#689f38';
      ctx.fill();
      // ขลิบทองปลายกลีบ
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }

    // ดอกรักล้อมรอบ (Crown flowers)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const x = Math.cos(a) * 22;
      const y = Math.sin(a) * 8 + 4;
      ctx.beginPath();
      ctx.arc(x, y, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#e8f5e9';
      ctx.fill();
      ctx.strokeStyle = '#c8e6c9';
      ctx.stroke();
    }

    // ดอกดาวเรืองสีเหลืองทองตรงกลาง 3 ดอก
    const marigolds = [
      { x: 0, y: 2, r: 12 },
      { x: -14, y: 4, r: 9.5 },
      { x: 14, y: 4, r: 9.5 }
    ];

    marigolds.forEach(m => {
      ctx.save();
      ctx.translate(m.x, m.y);
      // Ruffled petals of marigold
      for (let p = 0; p < 8; p++) {
        const rot = (p / 8) * Math.PI * 2;
        ctx.save();
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.ellipse(0, -m.r * 0.45, m.r * 0.4, m.r * 0.7, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#ffb300';
        ctx.fill();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(0, 0, m.r * 0.65, 0, Math.PI * 2);
      const mGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, m.r);
      mGrad.addColorStop(0, '#fff59d');
      mGrad.addColorStop(0.6, '#ffca28');
      mGrad.addColorStop(1, '#ff8f00');
      ctx.fillStyle = mGrad;
      ctx.fill();
      ctx.restore();
    });

    ctx.restore();
  },

  // 2. กระทงดอกบัวสีชมพูขาว (Sacred Pink Lotus)
  drawLotusKrathong(ctx, time) {
    ctx.save();

    // ฐานใบบัวสีเขียวมรกต
    ctx.beginPath();
    ctx.ellipse(0, 14, 46, 17, 0, 0, Math.PI * 2);
    const leafGrad = ctx.createLinearGradient(0, -4, 0, 28);
    leafGrad.addColorStop(0, '#2e7d32');
    leafGrad.addColorStop(1, '#1b5e20');
    ctx.fillStyle = leafGrad;
    ctx.fill();
    ctx.strokeStyle = '#388e3c';
    ctx.stroke();

    // กลีบบัวชั้นนอก (บานกว้าง สีชมพูอมขาว)
    const petals1 = 12;
    for (let i = 0; i < petals1; i++) {
      const angle = (i / petals1) * Math.PI * 2;
      const px = Math.cos(angle) * 32;
      const py = Math.sin(angle) * 12 + 8;
      const tipX = Math.cos(angle) * 52;
      const tipY = Math.sin(angle) * 20 + 4;

      ctx.beginPath();
      ctx.moveTo(px - 11, py);
      ctx.quadraticCurveTo(tipX, tipY, px + 11, py);
      ctx.closePath();
      const pGrad = ctx.createLinearGradient(px, py, tipX, tipY);
      pGrad.addColorStop(0, '#ffffff');
      pGrad.addColorStop(0.6, '#f48fb1');
      pGrad.addColorStop(1, '#d81b60');
      ctx.fillStyle = pGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(233, 30, 99, 0.4)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    // กลีบบัวชั้นกลาง (ตั้งขึ้นเล็กน้อย)
    const petals2 = 9;
    for (let i = 0; i < petals2; i++) {
      const angle = (i / petals2) * Math.PI * 2 + 0.35;
      const px = Math.cos(angle) * 22;
      const py = Math.sin(angle) * 8 + 4;
      const tipX = Math.cos(angle) * 36;
      const tipY = Math.sin(angle) * 14 - 1;

      ctx.beginPath();
      ctx.moveTo(px - 8, py);
      ctx.quadraticCurveTo(tipX, tipY, px + 8, py);
      ctx.closePath();
      const pGrad2 = ctx.createLinearGradient(px, py, tipX, tipY);
      pGrad2.addColorStop(0, '#ffffff');
      pGrad2.addColorStop(0.7, '#f06292');
      pGrad2.addColorStop(1, '#ad1457');
      ctx.fillStyle = pGrad2;
      ctx.fill();
    }

    // ฝักบัวเกสรทองใจกลาง (Lotus seed pod center)
    ctx.beginPath();
    ctx.ellipse(0, 3, 14, 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ffeb3b';
    ctx.fill();
    ctx.strokeStyle = '#fbc02d';
    ctx.stroke();

    // เมล็ดเกสรบัว
    for (let s = -2; s <= 2; s++) {
      ctx.beginPath();
      ctx.arc(s * 4, 3, 1.2, 0, Math.PI * 2);
      ctx.fillStyle = '#827717';
      ctx.fill();
    }

    ctx.restore();
  },

  // 3. กระทงขนมปังเต่าน้อยรักษ์โลก (Eco-friendly Bread Turtle)
  drawBreadKrathong(ctx, time) {
    ctx.save();

    // 4 ขาเต่าขนมปัง (Bread Flippers)
    const feet = [
      { x: -36, y: 0, w: 10, h: 6, rot: 0.3 },
      { x: 36, y: 0, w: 10, h: 6, rot: -0.3 },
      { x: -30, y: 20, w: 9, h: 5, rot: -0.2 },
      { x: 30, y: 20, w: 9, h: 5, rot: 0.2 }
    ];

    feet.forEach(f => {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, f.w, f.h, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#c58b4d';
      ctx.fill();
      ctx.strokeStyle = '#8d5524';
      ctx.stroke();
      ctx.restore();
    });

    // หัวเต่าขนมปัง (Turtle Head)
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, -22, 12, 10, 0, 0, Math.PI * 2);
    const headGrad = ctx.createRadialGradient(-2, -24, 2, 0, -22, 12);
    headGrad.addColorStop(0, '#f2ca85');
    headGrad.addColorStop(0.8, '#d49652');
    headGrad.addColorStop(1, '#a66a32');
    ctx.fillStyle = headGrad;
    ctx.fill();
    ctx.strokeStyle = '#824818';
    ctx.stroke();

    // ตาเต่าดำขลับสองข้าง
    ctx.beginPath();
    ctx.arc(-5, -24, 2.2, 0, Math.PI * 2);
    ctx.arc(5, -24, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = '#222';
    ctx.fill();
    // ไฮไลต์ตาแป๋ว
    ctx.beginPath();
    ctx.arc(-4, -25, 0.8, 0, Math.PI * 2);
    ctx.arc(6, -25, 0.8, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();

    // รอยยิ้มน่ารัก
    ctx.beginPath();
    ctx.arc(0, -20, 4, 0.2, Math.PI - 0.2);
    ctx.strokeStyle = '#5a300a';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();

    // กระดองขนมปังเต่า (Golden baked bread crust)
    ctx.beginPath();
    ctx.ellipse(0, 8, 38, 24, 0, 0, Math.PI * 2);
    const breadGrad = ctx.createRadialGradient(0, 0, 6, 0, 8, 38);
    breadGrad.addColorStop(0, '#f9db9e');
    breadGrad.addColorStop(0.5, '#e0a158');
    breadGrad.addColorStop(0.85, '#bc762b');
    breadGrad.addColorStop(1, '#814713');
    ctx.fillStyle = breadGrad;
    ctx.fill();
    ctx.strokeStyle = '#6e380a';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // ลายตารางกระดองเต่าขนมปังอบ
    ctx.save();
    ctx.strokeStyle = 'rgba(110, 56, 10, 0.55)';
    ctx.lineWidth = 1.5;
    // วงกลมหกเหลี่ยมกลาง
    ctx.beginPath();
    ctx.ellipse(0, 7, 16, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
    // ลายเส้นแยก
    [-18, 0, 18].forEach(lx => {
      ctx.beginPath();
      ctx.moveTo(lx, 0);
      ctx.lineTo(lx * 1.5, 18);
      ctx.stroke();
    });
    ctx.restore();

    // ดอกกล้วยไม้ประดับบนหลังเต่า
    ctx.beginPath();
    ctx.arc(14, 2, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#e040fb';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(14, 2, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffeb3b';
    ctx.fill();

    ctx.restore();
  },

  // 4. กระทงทองทรงเครื่องชาววัง (Royal Golden Krathong)
  drawRoyalKrathong(ctx, time) {
    ctx.save();

    // ฐานพานทองเหลืองอร่าม
    ctx.beginPath();
    ctx.ellipse(0, 16, 44, 15, 0, 0, Math.PI * 2);
    const baseGrad = ctx.createLinearGradient(0, 0, 0, 26);
    baseGrad.addColorStop(0, '#ffd700');
    baseGrad.addColorStop(0.5, '#ffaa00');
    baseGrad.addColorStop(1, '#b8860b');
    ctx.fillStyle = baseGrad;
    ctx.fill();
    ctx.strokeStyle = '#daa520';
    ctx.stroke();

    // กลีบพญานาค/กลีบกนกทองคำชั้นนอก
    const goldPetals = 12;
    for (let i = 0; i < goldPetals; i++) {
      const angle = (i / goldPetals) * Math.PI * 2;
      const px = Math.cos(angle) * 34;
      const py = Math.sin(angle) * 12 + 10;
      const tipX = Math.cos(angle) * 56;
      const tipY = Math.sin(angle) * 20 + 5;

      ctx.beginPath();
      ctx.moveTo(px - 9, py);
      ctx.quadraticCurveTo(tipX * 1.05, tipY, px + 9, py);
      ctx.closePath();
      const pGrad = ctx.createLinearGradient(px, py, tipX, tipY);
      pGrad.addColorStop(0, '#ffe082');
      pGrad.addColorStop(0.5, '#ffd54f');
      pGrad.addColorStop(0.9, '#ffb300');
      pGrad.addColorStop(1, '#ff6f00');
      ctx.fillStyle = pGrad;
      ctx.fill();
      ctx.strokeStyle = '#fff8e1';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // ประดับอัญมณีทับทิมสีแดงชาดรอบกระทง
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const x = Math.cos(a) * 32;
      const y = Math.sin(a) * 11 + 9;
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#d50000';
      ctx.shadowColor = '#ff1744';
      ctx.shadowBlur = 6;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // กลีบชั้นในฉลุลายทอง
    const innerPetals = 8;
    for (let i = 0; i < innerPetals; i++) {
      const angle = (i / innerPetals) * Math.PI * 2 + 0.4;
      const px = Math.cos(angle) * 22;
      const py = Math.sin(angle) * 8 + 5;
      const tipX = Math.cos(angle) * 38;
      const tipY = Math.sin(angle) * 13 + 1;

      ctx.beginPath();
      ctx.moveTo(px - 7, py);
      ctx.quadraticCurveTo(tipX, tipY, px + 7, py);
      ctx.closePath();
      ctx.fillStyle = '#fff176';
      ctx.fill();
      ctx.strokeStyle = '#f57f17';
      ctx.stroke();
    }

    // พุ่มดอกมะลิตูมและจำปีทองกลางกระทง
    ctx.beginPath();
    ctx.ellipse(0, 3, 16, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#ffe082';
    ctx.stroke();

    ctx.restore();
  },

  // เทียนไขสีเหลืองนวลและธูป 3 ดอก พร้อมเปลวไฟริบหรี่
  drawCandleAndIncense(ctx, time) {
    ctx.save();

    // 1. ธูป 3 ดอก (Incense Sticks)
    const incenses = [
      { x: -7, rot: -0.15 },
      { x: -3, rot: -0.05 },
      { x: 1, rot: 0.08 }
    ];

    incenses.forEach(inc => {
      ctx.save();
      ctx.translate(inc.x, 2);
      ctx.rotate(inc.rot);

      // ก้านธูป
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -28);
      ctx.strokeStyle = '#d7ccc8';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // เนื้อธูปสีน้ำตาล
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(0, -28);
      ctx.strokeStyle = '#8d6e63';
      ctx.lineWidth = 2.0;
      ctx.stroke();

      // จุดไฟแดงปลายธูป (Glowing ember)
      const emberFlicker = Math.sin(time * 8 + inc.x) * 0.3 + 0.7;
      ctx.beginPath();
      ctx.arc(0, -28, 1.6, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 69, 0, ${emberFlicker})`;
      ctx.shadowColor = '#ff3d00';
      ctx.shadowBlur = 6;
      ctx.fill();
      ctx.shadowBlur = 0;

      // ควันธูปลอยบางๆ (Smoke wisp)
      const smokeOffset = (time * 12 + inc.x * 2) % 30;
      ctx.beginPath();
      ctx.moveTo(0, -28);
      ctx.quadraticCurveTo(
        Math.sin(time * 3 + inc.x) * 6,
        -28 - smokeOffset * 0.5,
        Math.cos(time * 2 + inc.x) * 10,
        -28 - smokeOffset
      );
      ctx.strokeStyle = `rgba(220, 220, 240, ${0.35 * (1 - smokeOffset / 30)})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.restore();
    });

    // 2. ลำเทียนไขสีเหลือง (Candle Body)
    ctx.save();
    ctx.translate(7, 2);

    // ตัวเทียน
    ctx.beginPath();
    ctx.rect(-3.5, -20, 7, 20);
    const candleGrad = ctx.createLinearGradient(-3.5, 0, 3.5, 0);
    candleGrad.addColorStop(0, '#fff9c4');
    candleGrad.addColorStop(0.5, '#fff59d');
    candleGrad.addColorStop(1, '#fbc02d');
    ctx.fillStyle = candleGrad;
    ctx.fill();
    ctx.strokeStyle = '#f57f17';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    // ไส้เทียนสีดำ
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(0, -24);
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // 3. เปลวเทียนสว่างไสว (Animated Flickering Flame)
    const flameFlicker = Math.sin(time * 14) * 1.5;
    const flameHeight = 16 + Math.cos(time * 18) * 2;
    const flameTipX = Math.sin(time * 9) * 2.5;

    // รัศมีแสงเทียนสีส้มทองอบอุ่น (Golden Warm Halo)
    ctx.save();
    const haloRadius = 45 + Math.sin(time * 10) * 4;
    const glow = ctx.createRadialGradient(0, -24, 2, 0, -24, haloRadius);
    glow.addColorStop(0, 'rgba(255, 230, 150, 0.7)');
    glow.addColorStop(0.3, 'rgba(255, 150, 30, 0.35)');
    glow.addColorStop(0.7, 'rgba(255, 80, 10, 0.12)');
    glow.addColorStop(1, 'rgba(255, 50, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -24, haloRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // เปลวไฟชั้นนอก (สีส้มแดง)
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.bezierCurveTo(-5, -28, -4 + flameFlicker, -34, flameTipX, -24 - flameHeight);
    ctx.bezierCurveTo(4 + flameFlicker, -34, 5, -28, 0, -24);
    const outerFlameGrad = ctx.createLinearGradient(0, -24, 0, -24 - flameHeight);
    outerFlameGrad.addColorStop(0, 'rgba(255, 87, 34, 0.9)');
    outerFlameGrad.addColorStop(0.4, 'rgba(255, 167, 38, 0.95)');
    outerFlameGrad.addColorStop(0.8, '#ffeb3b');
    outerFlameGrad.addColorStop(1, '#ffffff');
    ctx.fillStyle = outerFlameGrad;
    ctx.shadowColor = '#ff9800';
    ctx.shadowBlur = 14;
    ctx.fill();

    // เปลวไฟชั้นใน (สีเหลืองขาวและโคนไฟสีน้ำเงินอ่อน)
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.bezierCurveTo(-2.5, -26, -2, -30, flameTipX * 0.6, -24 - flameHeight * 0.65);
    ctx.bezierCurveTo(2, -30, 2.5, -26, 0, -24);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    // โคนเปลวไฟสีฟ้าจางๆ
    ctx.beginPath();
    ctx.arc(0, -24, 2.2, 0, Math.PI);
    ctx.fillStyle = 'rgba(66, 165, 245, 0.75)';
    ctx.fill();

    ctx.restore();
    ctx.restore();
  }
};
