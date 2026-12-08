/**
 * River Canvas Engine for Loy Krathong Festival
 * Manages the night sky, moon, stars, temples, flowing water, lanterns, fireworks, and krathongs.
 */

// Safe polyfill for CanvasRenderingContext2D.roundRect
if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, radii) {
    if (!radii) radii = 0;
    let r = 0;
    if (typeof radii === 'number') {
      r = radii;
    } else if (Array.isArray(radii)) {
      r = radii[0] || 0;
    }
    r = Math.min(r, w / 2, h / 2);
    this.beginPath();
    this.moveTo(x + r, y);
    this.arcTo(x + w, y, x + w, y + h, r);
    this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r);
    this.arcTo(x, y, x + w, y, r);
    this.closePath();
    return this;
  };
}

class RiverEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    this.time = 0;
    this.krathongs = [];
    this.hoveredKrathong = null;
    this.waterY = 0;

    // Stars
    this.stars = [];
    this.clouds = [];
    this.lanterns = [];
    this.fireworks = [];
    this.waterRipples = [];

    // Water illumination from fireworks
    this.waterFlash = { color: 'rgba(255,255,255,0)', intensity: 0 };

    this.initCanvasSize();
    this.initBackgroundElements();
    this.initPreloadedKrathongs();

    // Event listeners for window resize & pointer interaction
    window.addEventListener('resize', () => this.onResize());
    this.bindInteractions();
  }

  initCanvasSize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    // Horizon line for the riverbank
    this.waterY = Math.floor(this.height * 0.46);
  }

  onResize() {
    this.initCanvasSize();
    this.initBackgroundElements();
  }

  initBackgroundElements() {
    // 1. Stars (ดวงดาวระยิบระยับ)
    this.stars = [];
    const starCount = Math.floor((this.width * this.waterY) / 1200);
    for (let i = 0; i < starCount; i++) {
      this.stars.push({
        x: Math.random() * this.width,
        y: Math.random() * (this.waterY - 30),
        size: Math.random() * 1.8 + 0.6,
        alpha: Math.random() * 0.8 + 0.2,
        speed: Math.random() * 2.5 + 1.0,
        phase: Math.random() * Math.PI * 2
      });
    }

    // 2. Soft night clouds (เมฆกลางคืนเคลื่อนที่เบาๆ)
    this.clouds = [
      { x: this.width * 0.2, y: 80, w: 280, h: 45, speed: 4 },
      { x: this.width * 0.6, y: 140, w: 380, h: 55, speed: 6 },
      { x: this.width * 0.85, y: 60, w: 220, h: 35, speed: 3.5 },
      { x: -50, y: 190, w: 320, h: 50, speed: 5 }
    ];

    // 3. Sky lanterns (โคมลอยยี่เป็งลอยสู่ท้องฟ้า)
    this.lanterns = [];
    const lanternCount = 22;
    for (let i = 0; i < lanternCount; i++) {
      this.lanterns.push({
        x: Math.random() * this.width,
        y: Math.random() * (this.waterY - 40),
        size: Math.random() * 14 + 10,
        speedY: Math.random() * 14 + 8,
        swaySpeed: Math.random() * 1.5 + 0.8,
        swayDist: Math.random() * 18 + 8,
        timeOffset: Math.random() * 100
      });
    }
  }

  // สร้างกระทงตัวอย่าง 6-8 ใบลอยอยู่ในแม่น้ำตั้งแต่เริ่มต้น
  initPreloadedKrathongs() {
    const communityData = [
      {
        name: 'สมศักดิ์ & ครอบครัวใจดี',
        wish: 'ขอขมาพระแม่คงคา ขอให้ครอบครัวมีสุขภาพแข็งแรง ร่มเย็นเป็นสุข ปราศจากโรคภัยไข้เจ็บ',
        type: 'banana',
        x: this.width * 0.12,
        yRatio: 0.58,
        z: 0.95
      },
      {
        name: 'น้องฟ้าใส ป.5',
        wish: 'ขอให้ปีนี้สอบได้เกรด 4 ทุกวิชา คุณพ่อคุณแม่มีความสุขมากๆ ค่ะ',
        type: 'bread',
        x: this.width * 0.28,
        yRatio: 0.72,
        z: 1.15
      },
      {
        name: 'คุณครูมาลี วิเศษศิลป์',
        wish: 'ขอให้ลูกศิษย์ทุกคนเติบโตเป็นคนดีของสังคม มีอนาคตที่สดใสและประสบความสำเร็จ',
        type: 'lotus',
        x: this.width * 0.44,
        yRatio: 0.52,
        z: 0.8
      },
      {
        name: 'คู่รัก ก้อง & แพรวา',
        wish: 'ขอให้ความรักมั่นคงยืนยาว เป็นคู่ชีวิตที่คอยดูแลและเกื้อหนุนกันตลอดไป',
        type: 'royal',
        x: this.width * 0.62,
        yRatio: 0.82,
        z: 1.25
      },
      {
        name: 'ลุงบุญมี ชาวแพ',
        wish: 'ขอขมาแม่คงคาผู้หล่อเลี้ยงสรรพชีวิต ขอให้สายน้ำสะอาด บริสุทธิ์ ปวงไทยร่มเย็น',
        type: 'banana',
        x: this.width * 0.78,
        yRatio: 0.64,
        z: 1.0
      },
      {
        name: 'ธนากร สตาร์ตอัป',
        wish: 'ขอให้ธุรกิจเจริญรุ่งเรือง ยอดขายเติบโต มีเงินทองไหลมาเทมา ปลดหนี้สินหมดสิ้น',
        type: 'royal',
        x: this.width * 0.92,
        yRatio: 0.55,
        z: 0.85
      },
      {
        name: 'ณิชาภา รักโลก',
        wish: 'ลอยเคราะห์ ลอยโศก ลอยสิ่งไม่ดีออกไป เริ่มต้นสิ่งใหม่ด้วยพลังใจและรอยยิ้ม',
        type: 'bread',
        x: this.width * 0.04,
        yRatio: 0.88,
        z: 1.3
      }
    ];

    communityData.forEach(d => {
      const actualY = this.waterY + (this.height - this.waterY) * (d.yRatio - 0.44);
      this.krathongs.push(new KrathongItem({
        name: d.name,
        wish: d.wish,
        type: d.type,
        x: d.x,
        y: actualY,
        z: d.z,
        speed: 0.3 + Math.random() * 0.35,
        isUser: false
      }));
    });
  }

  // ปล่อยกระทงของผู้ใช้ลงแม่น้ำ
  addKrathong(data) {
    // ให้กระทงของผู้ใช้อยู่ในตำแหน่งด้านซ้ายหรือกึ่งกลางที่เด่นชัด
    const spawnX = Math.min(Math.max(this.width * 0.22, 120), this.width * 0.35);
    const targetY = this.waterY + (this.height - this.waterY) * 0.62;

    const newKrathong = new KrathongItem({
      name: data.name || 'คุณผู้ร่วมอธิษฐาน',
      wish: data.wish || 'ขอขมาพระแม่คงคา และขอพรความร่มเย็นเป็นสุข',
      type: data.type || 'banana',
      x: spawnX,
      y: targetY,
      z: 1.2, // slightly larger, in front
      speed: 0.45,
      isUser: true,
      isSpawning: true
    });

    this.krathongs.push(newKrathong);

    // Ripple effect on water entry
    this.createWaterSplash(spawnX, targetY);

    if (window.soundEngine) {
      window.soundEngine.playKrathongFloatSound();
    }

    return newKrathong;
  }

  createWaterSplash(x, y) {
    for (let r = 0; r < 3; r++) {
      this.waterRipples.push({
        x: x,
        y: y + 10,
        radius: 10 + r * 15,
        maxRadius: 75 + r * 25,
        alpha: 0.8,
        growth: 24 + r * 6
      });
    }
  }

  // ปล่อยโคมลอยยี่เป็งใหม่ขึ้นฟ้า
  addSkyLantern(x, y) {
    this.lanterns.push({
      x: x !== undefined ? x : (this.width * 0.3 + Math.random() * (this.width * 0.4)),
      y: y !== undefined ? y : (this.waterY - 10),
      size: 18,
      speedY: 22,
      swaySpeed: 1.8,
      swayDist: 20,
      timeOffset: Math.random() * 100
    });
  }

  // จุดพลุดอกไม้ไฟ (Launch Firework)
  launchFirework(targetX, targetY) {
    const startX = targetX !== undefined ? targetX : (this.width * 0.2 + Math.random() * (this.width * 0.6));
    const endX = startX + (Math.random() - 0.5) * 60;
    const endY = targetY !== undefined ? targetY : (50 + Math.random() * (this.waterY * 0.55));

    const colors = [
      ['#ffd700', '#ffaa00', '#fff8e1'], // ทอง
      ['#ff1744', '#ff5252', '#ffebee'], // แดงทับทิม
      ['#00e676', '#69f0ae', '#e8f5e9'], // เขียวมรกต
      ['#2979ff', '#82b1ff', '#e3f2fd'], // ฟ้าไพลิน
      ['#e040fb', '#ea80fc', '#f3e5f5'], // ม่วงอเมทิสต์
      ['#ff9100', '#ffb74d', '#fff3e0']  // ส้มอำพัน
    ];
    const palette = colors[Math.floor(Math.random() * colors.length)];

    this.fireworks.push({
      phase: 'rocket',
      x: startX,
      y: this.waterY + 40,
      targetX: endX,
      targetY: endY,
      vx: (endX - startX) / 45,
      vy: -11 - Math.random() * 3,
      trail: [],
      palette: palette,
      burstSize: 85 + Math.random() * 45,
      particles: []
    });

    if (window.soundEngine) {
      window.soundEngine.playFireworkLaunch();
    }
  }

  // อัปเดตและเรนเดอร์ประจำเฟรม (Main Loop)
  update(dt) {
    this.time += dt;

    // อัปเดตเมฆ
    this.clouds.forEach(c => {
      c.x += c.speed * dt;
      if (c.x > this.width + 100) {
        c.x = -c.w - 50;
      }
    });

    // อัปเดตโคมลอยยี่เป็ง
    this.lanterns.forEach(l => {
      l.y -= l.speedY * dt;
      l.x += Math.sin((this.time * l.swaySpeed) + l.timeOffset) * 0.4;
      if (l.y < -40) {
        l.y = this.waterY + Math.random() * 30;
        l.x = Math.random() * this.width;
      }
    });

    // อัปเดตระลอกคลื่นน้ำพิเศษ
    for (let i = this.waterRipples.length - 1; i >= 0; i--) {
      const rip = this.waterRipples[i];
      rip.radius += rip.growth * dt;
      rip.alpha -= dt * 0.7;
      if (rip.alpha <= 0 || rip.radius >= rip.maxRadius) {
        this.waterRipples.splice(i, 1);
      }
    }

    // อัปเดตกระทงทุกลำ (เคลื่อนที่จากซ้ายไปขวาตามน้ำ)
    this.krathongs.forEach(k => {
      k.update(dt, this.time);
      // เมื่อกระทงลอยพ้นขอบขวา ให้กลับมาเริ่มต้นลอยใหม่จากขอบซ้ายอย่างนุ่มนวล
      if (k.x > this.width + 120) {
        k.x = -100;
      }
    });

    // อัปเดตพลุดอกไม้ไฟ
    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const fw = this.fireworks[i];

      if (fw.phase === 'rocket') {
        fw.x += fw.vx;
        fw.y += fw.vy;
        fw.trail.push({ x: fw.x, y: fw.y, alpha: 1 });
        if (fw.trail.length > 8) fw.trail.shift();

        // เมื่อถึงจุดหมาย ให้แตกตัวเป็นสะเก็ดพลุ
        if (fw.y <= fw.targetY || fw.vy >= -1) {
          fw.phase = 'exploded';
          // Firework burst sound
          if (window.soundEngine) {
            window.soundEngine.playFireworkBurst();
          }
          // Flash water
          this.waterFlash = {
            color: fw.palette[0],
            intensity: 0.65
          };

          // สร้างอนุภาคพลุ 90-130 ชิ้น
          const count = 90 + Math.floor(Math.random() * 40);
          for (let p = 0; p < count; p++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = (Math.random() * 0.8 + 0.2) * (fw.burstSize * 0.05);
            fw.particles.push({
              x: fw.x,
              y: fw.y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              color: fw.palette[Math.floor(Math.random() * fw.palette.length)],
              alpha: 1.0,
              decay: 0.35 + Math.random() * 0.45,
              size: Math.random() * 2.8 + 1.2,
              trail: []
            });
          }
        }
      } else {
        // Phase: exploded particles
        let alive = 0;
        fw.particles.forEach(p => {
          p.x += p.vx * 60 * dt;
          p.y += p.vy * 60 * dt;
          p.vy += 1.8 * dt; // gravity
          p.vx *= 0.98; // air friction
          p.vy *= 0.98;
          p.alpha -= p.decay * dt;
          if (p.alpha > 0) alive++;
        });

        if (alive === 0) {
          this.fireworks.splice(i, 1);
        }
      }
    }

    // Fade water flash
    if (this.waterFlash.intensity > 0) {
      this.waterFlash.intensity -= dt * 1.8;
      if (this.waterFlash.intensity < 0) this.waterFlash.intensity = 0;
    }
  }

  // วาดฉากทั้งหมดลง Canvas
  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // 1. ท้องฟ้าค่ำคืน (Night Sky Gradient)
    this.drawSky(ctx);

    // 2. ดวงดาวระยิบระยับ (Twinkling Stars)
    this.drawStars(ctx);

    // 3. พระจันทร์วันเพ็ญเต็มดวง (Full Moon with Luminous Halo)
    this.drawMoon(ctx);

    // 4. เมฆกลางคืน (Night Clouds)
    this.drawClouds(ctx);

    // 5. โคมลอยยี่เป็ง (Sky Lanterns)
    this.drawLanterns(ctx);

    // 6. พลุดอกไม้ไฟ (Fireworks on Sky)
    this.drawFireworks(ctx);

    // 7. เงาวัดไทยและทิวทัศน์ริมแม่น้ำ (Thai Temple Silhouettes)
    this.drawThaiTemples(ctx);

    // 8. ผิวน้ำแม่น้ำเจ้าพระยาพร้อมระลอกคลื่นและเงาสะท้อน (Flowing River Waves)
    this.drawRiverWater(ctx);

    // 9. ระลอกคลื่นน้ำที่เกิดจากการวางกระทง
    this.drawWaterRipples(ctx);

    // 10. วาดกระทงทุกลำ (เรียงลำดับตามความลึกแกน Z / Y)
    this.drawKrathongs(ctx);
  }

  // 1. ท้องฟ้ากลางคืน
  drawSky(ctx) {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, this.waterY);
    skyGrad.addColorStop(0, '#040612');      // ดำน้ำเงินครามเข้ม
    skyGrad.addColorStop(0.45, '#0b132b');   // น้ำเงินมิดไนท์บลู
    skyGrad.addColorStop(0.75, '#1c1c44');   // น้ำเงินอมม่วง
    skyGrad.addColorStop(1, '#2c1e4a');      // ม่วงอเมทิสต์เรื่อเรืองริมขอบฟ้า
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, this.width, this.waterY + 10);
  }

  // 2. ดวงดาว
  drawStars(ctx) {
    ctx.save();
    this.stars.forEach(s => {
      const twinkle = (Math.sin(this.time * s.speed + s.phase) + 1) * 0.5;
      const alpha = s.alpha * (0.35 + twinkle * 0.65);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = s.size * 3;
      ctx.fill();
    });
    ctx.restore();
  }

  // 3. พระจันทร์เต็มดวงวันเพ็ญเดือนสิบสอง
  drawMoon(ctx) {
    ctx.save();
    const moonX = this.width * 0.82;
    const moonY = Math.min(this.waterY * 0.38, 120);
    const moonR = Math.min(this.width * 0.055, 46);
    this.moonPos = { x: moonX, y: moonY, r: moonR };

    // รัศมีแสงจันทร์นวลแผ่กระจายกว้าง (Golden-Pearl Aura)
    const haloGrad = ctx.createRadialGradient(moonX, moonY, moonR * 0.8, moonX, moonY, moonR * 3.5);
    haloGrad.addColorStop(0, 'rgba(255, 248, 220, 0.45)');
    haloGrad.addColorStop(0.3, 'rgba(255, 230, 160, 0.22)');
    haloGrad.addColorStop(0.7, 'rgba(240, 200, 120, 0.08)');
    haloGrad.addColorStop(1, 'rgba(200, 180, 100, 0)');
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR * 3.5, 0, Math.PI * 2);
    ctx.fillStyle = haloGrad;
    ctx.fill();

    // ดวงจันทร์สีนวล
    const moonGrad = ctx.createRadialGradient(moonX - moonR * 0.25, moonY - moonR * 0.25, moonR * 0.2, moonX, moonY, moonR);
    moonGrad.addColorStop(0, '#ffffff');
    moonGrad.addColorStop(0.65, '#fff9d6');
    moonGrad.addColorStop(0.9, '#fce497');
    moonGrad.addColorStop(1, '#ebd07d');

    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
    ctx.fillStyle = moonGrad;
    ctx.shadowColor = 'rgba(255, 235, 150, 0.8)';
    ctx.shadowBlur = 25;
    ctx.fill();

    // ลายพื้นผิวดวงจันทร์กระต่ายในดวงจันทร์แบบบางเบา (Moon crater texture)
    ctx.save();
    ctx.clip();
    ctx.fillStyle = 'rgba(200, 175, 120, 0.18)';
    ctx.beginPath();
    ctx.arc(moonX - moonR * 0.2, moonY + moonR * 0.1, moonR * 0.32, 0, Math.PI * 2);
    ctx.arc(moonX + moonR * 0.25, moonY - moonR * 0.15, moonR * 0.25, 0, Math.PI * 2);
    ctx.arc(moonX + moonR * 0.05, moonY + moonR * 0.3, moonR * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  // 4. เมฆกลางคืน
  drawClouds(ctx) {
    ctx.save();
    this.clouds.forEach(c => {
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, c.w * 0.5, c.h * 0.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(25, 25, 55, 0.32)';
      ctx.filter = 'blur(12px)';
      ctx.fill();
      ctx.filter = 'none';
    });
    ctx.restore();
  }

  // 5. โคมลอยยี่เป็ง
  drawLanterns(ctx) {
    ctx.save();
    this.lanterns.forEach(l => {
      ctx.save();
      ctx.translate(l.x, l.y);

      // รัศมีแสงโคมสีส้มทอง
      const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, l.size * 1.8);
      glow.addColorStop(0, 'rgba(255, 180, 50, 0.45)');
      glow.addColorStop(1, 'rgba(255, 100, 0, 0)');
      ctx.beginPath();
      ctx.arc(0, 0, l.size * 1.8, 0, Math.PI * 2);
      ctx.fillStyle = glow;
      ctx.fill();

      // ตัวโคมทรงกระบอกสี่เหลี่ยมมน
      ctx.beginPath();
      ctx.roundRect(-l.size * 0.4, -l.size * 0.6, l.size * 0.8, l.size * 1.1, [3, 3, 2, 2]);
      const lGrad = ctx.createLinearGradient(0, -l.size * 0.6, 0, l.size * 0.5);
      lGrad.addColorStop(0, '#ffe082');
      lGrad.addColorStop(0.6, '#ffb74d');
      lGrad.addColorStop(1, '#ff7043');
      ctx.fillStyle = lGrad;
      ctx.shadowColor = '#ffb300';
      ctx.shadowBlur = 10;
      ctx.fill();

      // ไส้ไฟกลางโคมสีขาวสว่าง
      ctx.beginPath();
      ctx.arc(0, l.size * 0.25, l.size * 0.15, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      ctx.restore();
    });
    ctx.restore();
  }

  // 6. พลุดอกไม้ไฟ
  drawFireworks(ctx) {
    ctx.save();
    this.fireworks.forEach(fw => {
      if (fw.phase === 'rocket') {
        // หางพลุพุ่งขึ้น
        ctx.beginPath();
        for (let t = 0; t < fw.trail.length; t++) {
          const pt = fw.trail[t];
          if (t === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.strokeStyle = fw.palette[0];
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // หัวพลุสว่าง
        ctx.beginPath();
        ctx.arc(fw.x, fw.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = fw.palette[0];
        ctx.shadowBlur = 10;
        ctx.fill();
      } else {
        // สะเก็ดพลุแตกกระจาย
        fw.particles.forEach(p => {
          if (p.alpha <= 0) return;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.alpha;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 8;
          ctx.fill();
        });
        ctx.globalAlpha = 1.0;
      }
    });
    ctx.restore();
  }

  // 7. เงาวัดไทยและทัศนียภาพริมน้ำเจ้าพระยา (Wat Arun & Thai Temple Silhouettes)
  drawThaiTemples(ctx) {
    ctx.save();
    const groundY = this.waterY;

    // เงาแนวป่าและต้นมะพร้าวริมน้ำฝั่งตรงข้าม
    ctx.fillStyle = '#060a17';

    // ฐานตลิ่งวัด
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(this.width, groundY);
    ctx.lineTo(this.width, groundY - 6);
    ctx.lineTo(0, groundY - 6);
    ctx.fill();

    // วาดพระปรางค์วัดอรุณ / ยอดเจดีย์ประธาน (ตรงประมาณกลางค่อนซ้าย)
    const templeX = this.width * 0.42;
    this.drawPrang(ctx, templeX, groundY, 0.95);

    // วาดเจดีย์บริวารยอดแหลม 2 ข้าง
    this.drawChedi(ctx, templeX - 90, groundY, 0.65);
    this.drawChedi(ctx, templeX + 90, groundY, 0.65);

    // วาดโบสถ์วิหารทรงไทยหลังคาซ้อน 3 ชั้นและช่อฟ้าใบระกา (ด้านขวา)
    const botX = this.width * 0.16;
    this.drawThaiBot(ctx, botX, groundY, 0.85);

    // เจดีย์อีกองค์ฝั่งขวาริมน้ำ
    this.drawChedi(ctx, this.width * 0.72, groundY, 0.55);

    // เงาต้นมะพร้าวและกอไผ่ริมน้ำ
    this.drawPalmTree(ctx, templeX - 160, groundY, 0.8);
    this.drawPalmTree(ctx, templeX - 140, groundY, 0.7);
    this.drawPalmTree(ctx, this.width * 0.28, groundY, 0.75);
    this.drawPalmTree(ctx, this.width * 0.86, groundY, 0.85);
    this.drawPalmTree(ctx, this.width * 0.92, groundY, 0.65);

    // แสงโคมไฟสีทองเรืองรองตรงศาลาท่าน้ำและซุ้มวัด
    const lanternsPositions = [
      templeX - 88, templeX + 88, botX - 30, botX + 30, this.width * 0.72
    ];
    lanternsPositions.forEach(lx => {
      ctx.beginPath();
      ctx.arc(lx, groundY - 8, 3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 215, 0, 0.85)';
      ctx.shadowColor = '#ffd700';
      ctx.shadowBlur = 8;
      ctx.fill();
    });

    ctx.restore();
  }

  // วาดสถาปัตยกรรมพระปรางค์ไทย
  drawPrang(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.beginPath();
    // ฐานไพทีหลายชั้น
    ctx.rect(-38, -12, 76, 12);
    ctx.rect(-30, -26, 60, 14);
    ctx.rect(-24, -42, 48, 16);
    // องค์เรือนธาตุพระปรางค์ทรงฝักข้าวโพดผายยอดมนแหลม
    ctx.moveTo(-18, -42);
    ctx.bezierCurveTo(-22, -90, -14, -135, 0, -155);
    ctx.bezierCurveTo(14, -135, 22, -90, 18, -42);
    ctx.closePath();
    ctx.fill();

    // นภศูลและยอดตรีศูลบนสุดของพระปรางค์
    ctx.beginPath();
    ctx.moveTo(0, -155);
    ctx.lineTo(0, -175);
    ctx.lineTo(-2, -168);
    ctx.moveTo(0, -175);
    ctx.lineTo(2, -168);
    ctx.strokeStyle = '#060a17';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
  }

  // วาดเจดีย์ย่อมุมไม้สิบสอง
  drawChedi(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.beginPath();
    // ฐานเจดีย์
    ctx.rect(-24, -10, 48, 10);
    ctx.rect(-18, -20, 36, 10);
    // องค์ระฆัง
    ctx.arc(0, -28, 14, 0, Math.PI, true);
    // บัลลังก์
    ctx.rect(-8, -46, 16, 6);
    // ปล้องไฉนและยอดแหลม
    ctx.moveTo(-6, -46);
    ctx.lineTo(0, -80);
    ctx.lineTo(6, -46);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  // พระอุโบสถทรงไทย (หลังคาซ้อน 3 ชั้น จั่ว และช่อฟ้า)
  drawThaiBot(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.beginPath();
    // เสาและผนัง
    ctx.rect(-45, -28, 90, 28);
    // หลังคาชั้นล่าง
    ctx.moveTo(-54, -28);
    ctx.lineTo(54, -28);
    ctx.lineTo(44, -42);
    ctx.lineTo(-44, -42);
    // ช่อฟ้าชั้น 1
    ctx.lineTo(-50, -48);
    ctx.lineTo(-44, -42);
    // หลังคาชั้น 2
    ctx.lineTo(36, -54);
    ctx.lineTo(-36, -54);
    // หลังคาจั่วบนสุด
    ctx.lineTo(0, -72);
    // ช่อฟ้ายอดจั่ว
    ctx.lineTo(5, -78);
    ctx.lineTo(0, -72);
    ctx.lineTo(-36, -54);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  // ต้นมะพร้าวทรงไทยริมน้ำ
  drawPalmTree(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // ลำต้นโค้ง
    ctx.beginPath();
    ctx.moveTo(-3, 0);
    ctx.quadraticCurveTo(8, -35, 14, -65);
    ctx.lineTo(17, -65);
    ctx.quadraticCurveTo(11, -35, 3, 0);
    ctx.fill();

    // ทางมะพร้าวโค้งทิ้งใบ
    const palmFronds = [-0.9, -0.6, -0.2, 0.2, 0.6, 0.9];
    palmFronds.forEach(ang => {
      ctx.beginPath();
      ctx.moveTo(15, -65);
      const tipX = 15 + Math.cos(ang) * 32;
      const tipY = -65 + Math.sin(ang) * 22;
      ctx.quadraticCurveTo(15 + Math.cos(ang) * 18, -78, tipX, tipY);
      ctx.strokeStyle = '#060a17';
      ctx.lineWidth = 2.2;
      ctx.stroke();
    });

    ctx.restore();
  }

  // 8. ผิวน้ำแม่น้ำเจ้าพระยา (Layered Sinusoidal Waves with Moon Light Path)
  drawRiverWater(ctx) {
    ctx.save();
    const waterHeight = this.height - this.waterY;

    // กราเดียนต์พื้นผิวน้ำตอนกลางคืน
    const riverGrad = ctx.createLinearGradient(0, this.waterY, 0, this.height);
    riverGrad.addColorStop(0, '#0a1224');    // ขอบตลิ่งมืด
    riverGrad.addColorStop(0.3, '#0c1a36');  // น้ำเงินเข้มคราม
    riverGrad.addColorStop(0.7, '#102347');  // สีผิวน้ำสะท้อนแสง
    riverGrad.addColorStop(1, '#081226');    // ขอบล่างหน้าจอ
    ctx.fillStyle = riverGrad;
    ctx.fillRect(0, this.waterY, this.width, waterHeight);

    // แสงพลุสะท้อนผิวน้ำชั่วขณะ (Water Flash from Firework)
    if (this.waterFlash.intensity > 0) {
      ctx.fillStyle = this.waterFlash.color;
      ctx.globalAlpha = this.waterFlash.intensity * 0.25;
      ctx.fillRect(0, this.waterY, this.width, waterHeight);
      ctx.globalAlpha = 1.0;
    }

    // ลำแสงจันทร์สะท้อนระลอกคลื่นลงมาเป็นทางยาว (Moonlight Reflection Column)
    if (this.moonPos) {
      const colX = this.moonPos.x;
      const colW = Math.max(this.width * 0.16, 120);

      const moonPathGrad = ctx.createLinearGradient(colX - colW, 0, colX + colW, 0);
      moonPathGrad.addColorStop(0, 'rgba(255, 235, 150, 0)');
      moonPathGrad.addColorStop(0.5, 'rgba(255, 245, 190, 0.18)');
      moonPathGrad.addColorStop(1, 'rgba(255, 235, 150, 0)');

      ctx.fillStyle = moonPathGrad;
      ctx.fillRect(colX - colW, this.waterY, colW * 2, waterHeight);

      // เส้นแสงสะท้อนคลื่นสีทองวาววับตามแนวแสงจันทร์
      const waveCount = 28;
      for (let i = 0; i < waveCount; i++) {
        const yFrac = i / waveCount;
        const wy = this.waterY + yFrac * waterHeight;
        const waveW = (colW * 0.4) + yFrac * colW * 1.4;
        const xOffset = Math.sin((this.time * 2.5) + i * 0.6) * 16;
        const lineAlpha = (Math.sin(this.time * 3 + i) + 1) * 0.5 * (0.2 + yFrac * 0.35);

        ctx.beginPath();
        ctx.ellipse(colX + xOffset, wy, waveW * (0.5 + Math.sin(i * 1.5) * 0.3), 1.8 + yFrac * 2.2, 0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 240, 170, ${lineAlpha})`;
        ctx.fill();
      }
    }

    // ระลอกคลื่นน้ำธรรมชาติผิวน้ำทั้งสาย (Horizontal Ambient River Waves)
    const waveLines = 14;
    for (let w = 0; w < waveLines; w++) {
      const wy = this.waterY + (w / waveLines) * waterHeight;
      const waveSpeed = 1.2 + (w / waveLines) * 0.8;
      const waveAmp = 2.0 + (w / waveLines) * 3.5;

      ctx.beginPath();
      ctx.moveTo(0, wy);
      for (let x = 0; x <= this.width; x += 40) {
        const sinVal = Math.sin((x * 0.015) + (this.time * waveSpeed) + w);
        ctx.lineTo(x, wy + sinVal * waveAmp);
      }
      ctx.strokeStyle = `rgba(80, 160, 220, ${0.08 + (w / waveLines) * 0.1})`;
      ctx.lineWidth = 1.2 + (w / waveLines) * 1.5;
      ctx.stroke();
    }

    ctx.restore();
  }

  // 9. ระลอกคลื่นน้ำพิเศษจากการลอยกระทง
  drawWaterRipples(ctx) {
    ctx.save();
    this.waterRipples.forEach(rip => {
      ctx.beginPath();
      ctx.ellipse(rip.x, rip.y, rip.radius, rip.radius * 0.32, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 215, 100, ${rip.alpha})`;
      ctx.lineWidth = 2.0;
      ctx.stroke();
    });
    ctx.restore();
  }

  // 10. วาดกระทงทุกลำ (จัดลำดับจากหลังไปหน้า)
  drawKrathongs(ctx) {
    // เรียงลำดับกระทงตามค่า Y เพื่อให้กระทงที่อยู่ใกล้ (ด้านล่าง) ทับกระทงที่อยู่ไกล (ด้านบน)
    const sorted = [...this.krathongs].sort((a, b) => a.y - b.y);

    sorted.forEach(k => {
      const isHovered = (this.hoveredKrathong === k);
      k.draw(ctx, this.time, isHovered);
    });
  }

  // ตรวจจับการชี้เมาส์และการคลิกกระทง
  bindInteractions() {
    // Hover event
    this.canvas.addEventListener('mousemove', e => {
      const rect = this.canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      let found = null;
      // ตรวจจากกระทงที่อยู่ด้านหน้าสุดก่อน
      const sorted = [...this.krathongs].sort((a, b) => b.y - a.y);
      for (const k of sorted) {
        if (k.containsPoint(mouseX, mouseY)) {
          found = k;
          break;
        }
      }

      this.hoveredKrathong = found;
      this.canvas.style.cursor = found ? 'pointer' : 'default';

      if (window.onKrathongHover) {
        window.onKrathongHover(found, e.clientX, e.clientY);
      }
    });

    // Click event
    this.canvas.addEventListener('click', e => {
      const rect = this.canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;

      // ถ้าคลิกโดนกระทง
      let clickedKrathong = null;
      const sorted = [...this.krathongs].sort((a, b) => b.y - a.y);
      for (const k of sorted) {
        if (k.containsPoint(clickX, clickY)) {
          clickedKrathong = k;
          break;
        }
      }

      if (clickedKrathong) {
        if (window.onKrathongClick) {
          window.onKrathongClick(clickedKrathong);
        }
      } else {
        // ถ้าคลิกบนท้องฟ้าเหนือผิวน้ำ ให้จุดพลุตรงจุดนั้น!
        if (clickY < this.waterY) {
          this.launchFirework(clickX, clickY);
        }
      }
    });

    // Touch event for mobile
    this.canvas.addEventListener('touchstart', e => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        const rect = this.canvas.getBoundingClientRect();
        const tx = touch.clientX - rect.left;
        const ty = touch.clientY - rect.top;

        let found = null;
        const sorted = [...this.krathongs].sort((a, b) => b.y - a.y);
        for (const k of sorted) {
          if (k.containsPoint(tx, ty)) {
            found = k;
            break;
          }
        }

        if (found) {
          if (window.onKrathongClick) {
            window.onKrathongClick(found);
          }
        } else if (ty < this.waterY) {
          this.launchFirework(tx, ty);
        }
      }
    }, { passive: true });
  }
}
