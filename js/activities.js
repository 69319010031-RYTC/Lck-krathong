/**
 * ระบบกิจกรรมและการโต้ตอบภายในงานเทศกาล (Activities & Interactive Features)
 * - หน้าต่างประดิษฐ์กระทงพร้อม 3D Preview หมุนแสดงผลแบบเรียลไทม์
 * - ระบบปล่อยโคมลอยยี่เป็ง
 * - เซียมซีเสี่ยงทายวัดไทย (Fortune Sticks) พร้อมบทกลอนคำทำนาย
 * - มินิเกมปาโป่งงานวัด (Balloon Dart Carnival Game)
 * - แผนที่เรดาร์มินิแมพ (Radar Minimap)
 */

class ActivityManager {
  constructor(krathongManager, particleManager, playerController) {
    this.km = krathongManager;
    this.pm = particleManager;
    this.player = playerController;

    // สถานะกระทงที่กำลังประดิษฐ์
    this.customKrathong = {
      base: 'banana',
      petals: 'paka',
      flower: 'marigold',
      candleColor: 'gold',
      wish: 'ขอขมาพระแม่คงคา ขอให้ชีวิตร่มเย็นเป็นสุข ปราศจากทุกข์โศกโรคภัย'
    };

    // เซียมซี 10 ใบทำนายโบราณ
    this.fortuneList = [
      { num: "ใบที่ ๑", poem: "เหมือนจันทราส่องแสงกลางนภากาศ ทุกข์โศกแคล้วคลาดสุขสราญ", mean: "ดีเลิศ: สิ่งที่หวังจะสำเร็จราบรื่น มีโชคลาภจากผู้ใหญ่" },
      { num: "ใบที่ ๒", poem: "เหมือนนาวาแล่นข้ามมหาสมุทร แม้มีคลื่นซัดก็รอดพ้น", mean: "ดีปานกลาง: ช่วงแรกอาจมีอุปสรรคบ้าง แต่อดทนแล้วจะสัมฤทธิ์ผล" },
      { num: "ใบที่ ๓", poem: "ธาราสายใหญ่ไหลเย็นชื่นใจ ลาภยศหลั่งไหลมาสู่ตน", mean: "ดีมาก: การงานการเงินเจริญรุ่งเรือง มีเกณฑ์ได้เลื่อนขั้นหรือโชคก้อนโต" },
      { num: "ใบที่ ๔", poem: "ไม้ใหญ่ผลิดอกออกผลเต็มกิ่ง ครอบครัวสุขจริงไร้โรคา", mean: "ดีเยี่ยม: สุขภาพร่างกายแข็งแรง ครอบครัวอบอุ่นปรองดอง" },
      { num: "ใบที่ ๕", poem: "ปักหลักตั้งมั่นไม่หวั่นไหว สิ่งใดที่หายจะได้คืน", mean: "ดี: ของหายจะได้คืน คนรักที่ห่างไกลจะหวนกลับมาเข้าใจกัน" },
      { num: "ใบที่ ๖", poem: "ปลูกพืชหวังผลย่อมได้ผล ความเพียรพ้นนำสู่ความสุข", mean: "ดี: ตั้งใจทำสิ่งใดลงมือเลย ผลตอบแทนจะคุ้มค่ากับความเหนื่อย" },
      { num: "ใบที่ ๗", poem: "เหมือนบัวพ้นน้ำรับแสงตะวัน สว่างไสวในทุกทิศทาง", mean: "ดีมาก: ความคิดสร้างสรรค์เฉียบแหลม การเรียนและการสอบผ่านฉลุย" },
      { num: "ใบที่ ๘", poem: "นกน้อยทำรังแต่พอตัว สุขเกษมเปรมปรีดิ์ตลอดไป", mean: "ปานกลาง: ใช้ชีวิตอย่างพอเพียง อย่าเพิ่งลงทุนเสี่ยงโชคหนัก" }
    ];

    // ข้อมูลเกมปาโป่ง
    this.dartsLeft = 5;
    this.dartScore = 0;

    this.initCustomizerPreview();
    this.bindEvents();
    this.initDartGame();
    this.initRadar();
  }

  // 1. ระบบ 3D Mini-Preview กระทงในหน้าต่างตกแต่ง
  initCustomizerPreview() {
    const canvas = document.getElementById('krathong-preview-canvas');
    if (!canvas) return;

    this.prevScene = new THREE.Scene();
    this.prevCamera = new THREE.PerspectiveCamera(40, canvas.width / canvas.height, 0.1, 50);
    this.prevCamera.position.set(0, 1.8, 3.2);
    this.prevCamera.lookAt(0, 0.2, 0);

    this.prevRenderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    this.prevRenderer.setSize(canvas.width, canvas.height);

    // ไฟส่องกระทงจำลอง
    const pLight = new THREE.PointLight(0xfff3e0, 2.0, 10);
    pLight.position.set(2, 4, 3);
    const ambLight = new THREE.AmbientLight(0xffffff, 0.9);
    this.prevScene.add(pLight, ambLight);

    this.previewKrathongGroup = null;
    this.updatePreviewMesh();

    // Loop หมุนกระทงโชว์ในหน้าต่าง
    const animatePreview = () => {
      requestAnimationFrame(animatePreview);
      if (this.previewKrathongGroup) {
        this.previewKrathongGroup.rotation.y += 0.015;
      }
      this.prevRenderer.render(this.prevScene, this.prevCamera);
    };
    animatePreview();
  }

  // อัปเดตโมเดลกระทงตัวอย่างเมื่อผู้เล่นเปลี่ยนตัวเลือก
  updatePreviewMesh() {
    if (!this.prevScene) return;
    if (this.previewKrathongGroup) {
      this.prevScene.remove(this.previewKrathongGroup);
    }

    const builder = new KrathongBuilder();
    this.previewKrathongGroup = builder.createKrathong({
      base: this.customKrathong.base,
      petals: this.customKrathong.petals,
      flower: this.customKrathong.flower,
      candleColor: this.customKrathong.candleColor,
      scale: 1.15
    });
    this.previewKrathongGroup.position.y = -0.2;
    this.prevScene.add(this.previewKrathongGroup);
  }

  // 2. ผูกอีเวนต์ปุ่มและการทำงานทั้งหมด (Event Binding)
  bindEvents() {
    // ปิดโมดัลด้วยปุ่ม X
    document.querySelectorAll('.modal-close-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const modalId = btn.getAttribute('data-close');
        this.closeModal(modalId);
      });
    });

    // ปิดโมดัลเมื่อคลิกพื้นหลังสีดำ
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          overlay.classList.remove('open');
        }
      });
    });

    // ปุ่มลอยกระทงด้านล่าง
    const btnFloat = document.getElementById('btn-float-krathong');
    if (btnFloat) {
      btnFloat.addEventListener('click', () => {
        this.openActivity('krathong');
      });
    }

    const btnMobileFloat = document.getElementById('btn-mobile-float');
    if (btnMobileFloat) {
      btnMobileFloat.addEventListener('click', () => {
        this.openActivity('krathong');
      });
    }

    // ปุ่มปล่อยโคมลอย
    const btnLantern = document.getElementById('btn-float-lantern');
    if (btnLantern) {
      btnLantern.addEventListener('click', () => {
        this.openActivity('lantern');
      });
    }

    // สลับตัวเลือกตกแต่งกระทง (Chips)
    this.bindChoiceChips('choice-base', (val) => {
      this.customKrathong.base = val;
      this.updatePreviewMesh();
    });

    this.bindChoiceChips('choice-petals', (val) => {
      this.customKrathong.petals = val;
      this.updatePreviewMesh();
    });

    this.bindChoiceChips('choice-flower', (val) => {
      this.customKrathong.flower = val;
      this.updatePreviewMesh();
    });

    this.bindChoiceChips('choice-candle', (val) => {
      this.customKrathong.candleColor = val;
      this.updatePreviewMesh();
    });

    // คำอธิษฐานสำเร็จรูป (Preset Wishes)
    document.querySelectorAll('.preset-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const wishText = chip.getAttribute('data-wish');
        const input = document.getElementById('wish-input');
        if (input) {
          input.value = wishText;
          this.customKrathong.wish = wishText;
        }
      });
    });

    // ปุ่มยืนยันลอยกระทงลงสู่แม่น้ำ
    const btnConfirmFloat = document.getElementById('btn-confirm-float');
    if (btnConfirmFloat) {
      btnConfirmFloat.addEventListener('click', () => {
        const input = document.getElementById('wish-input');
        if (input) this.customKrathong.wish = input.value;

        // คำนวณจุดปล่อยลงแม่น้ำใกล้ตัวผู้เล่น
        const playerPos = this.player.position;
        const releasePos = new THREE.Vector3(
          Math.min(-1.5, playerPos.x - 2.5), // ยื่นออกไปในแม่น้ำ
          0,
          playerPos.z
        );

        this.km.releaseKrathong(this.customKrathong, releasePos);

        this.closeModal('modal-krathong');
        this.showToast('🪷 ปล่อยกระทงลงสู่แม่น้ำแล้ว ขอให้คำอธิษฐานเป็นจริง!');

        // ยิงพลุเฉลิมฉลองรับกระทง
        setTimeout(() => {
          this.pm.launchFirework(releasePos.x - 15, releasePos.z);
        }, 600);
      });
    }

    // ปุ่มยืนยันปล่อยโคมลอยยี่เป็ง
    const btnConfirmLantern = document.getElementById('btn-confirm-lantern');
    if (btnConfirmLantern) {
      btnConfirmLantern.addEventListener('click', () => {
        const wishInput = document.getElementById('lantern-wish-input');
        const wishText = wishInput ? wishInput.value : "ขอให้ชีวิตรุ่งเรือง";

        const selectedColorChip = document.querySelector('#choice-lantern-color .choice-chip.selected');
        const colHex = selectedColorChip ? parseInt(selectedColorChip.getAttribute('data-color').replace('#', '0x')) : 0xffb74d;

        const playerPos = this.player.position;
        this.pm.launchSkyLantern(wishText, colHex, playerPos.x, playerPos.z);

        this.closeModal('modal-lantern');
        this.showToast('🏮 โคมลอยยี่เป็งลอยขึ้นสู่ท้องฟ้าดวงดาวแล้ว!');
      });
    }

    // เซียมซีเสี่ยงทาย (Fortune Sticks)
    const btnShake = document.getElementById('btn-shake-fortune');
    const cylinder = document.getElementById('fortune-cylinder');
    if (btnShake && cylinder) {
      btnShake.addEventListener('click', () => {
        cylinder.classList.add('shaking');
        btnShake.disabled = true;

        setTimeout(() => {
          cylinder.classList.remove('shaking');
          btnShake.disabled = false;

          const fortune = this.fortuneList[Math.floor(Math.random() * this.fortuneList.length)];
          const resCard = document.getElementById('fortune-result');
          const numEl = document.getElementById('fortune-num');
          const poemEl = document.getElementById('fortune-poem');
          const descEl = document.getElementById('fortune-desc');

          if (resCard && numEl && poemEl && descEl) {
            numEl.innerText = fortune.num;
            poemEl.innerText = `"${fortune.poem}"`;
            descEl.innerText = `คำทำนาย: ${fortune.mean}`;
            resCard.style.display = 'block';
          }

          if (window.soundSystem) {
            window.soundSystem.playGong();
          }
        }, 1200);
      });
    }

    // ปุ่มจุดพลุเฉลิมฉลอง
    const btnFw = document.getElementById('btn-fireworks');
    if (btnFw) {
      btnFw.addEventListener('click', () => {
        this.pm.launchFirework();
        this.showToast('🎆 จุดพลุดอกไม้ไฟเฉลิมฉลองวันเพ็ญเดือน ๑๒!');
      });
    }

    // สลับกล้อง (Camera Mode)
    const btnCam = document.getElementById('btn-camera');
    if (btnCam) {
      btnCam.addEventListener('click', () => {
        this.player.toggleCameraView();
      });
    }

    // ดนตรีไทย (Audio BGM)
    const btnAudio = document.getElementById('btn-audio');
    if (btnAudio) {
      btnAudio.addEventListener('click', () => {
        if (window.soundSystem) {
          const isPlaying = window.soundSystem.toggle();
          const textEl = document.getElementById('audio-text');
          const iconEl = document.getElementById('audio-icon');
          if (textEl && iconEl) {
            textEl.innerText = isPlaying ? 'ปิดเสียงดนตรี' : 'เปิดเสียงดนตรี';
            iconEl.innerText = isPlaying ? '🔊' : '🎵';
          }
          btnAudio.classList.toggle('active', isPlaying);
        }
      });
    }

    // ปุ่มช่วยเหลือ (Help)
    const btnHelp = document.getElementById('btn-help');
    if (btnHelp) {
      btnHelp.addEventListener('click', () => {
        this.openActivity('help');
      });
    }
  }

  // ตัวช่วยผูก Chip Selector
  bindChoiceChips(containerId, callback) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.querySelectorAll('.choice-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        container.querySelectorAll('.choice-chip').forEach(c => c.classList.remove('selected'));
        chip.classList.add('selected');
        const val = chip.getAttribute('data-val') || chip.getAttribute('data-color');
        callback(val);
      });
    });
  }

  // 3. ระบบมินิเกมปาโป่งงานวัด (Balloon Dart Carnival Game)
  initDartGame() {
    const board = document.getElementById('dart-board');
    if (!board) return;

    const colors = ['#e91e63', '#ff9800', '#4caf50', '#00bcd4', '#9c27b0', '#ffeb3b'];
    board.innerHTML = '';

    for (let i = 0; i < 24; i++) {
      const balloon = document.createElement('div');
      balloon.className = 'balloon';
      balloon.style.backgroundColor = colors[i % colors.length];

      balloon.addEventListener('click', () => {
        if (this.dartsLeft <= 0 || balloon.classList.contains('popped')) return;

        balloon.classList.add('popped');
        this.dartsLeft--;
        this.dartScore += 10;

        if (window.soundSystem) {
          window.soundSystem.playBalloonPop();
        }

        const leftEl = document.getElementById('darts-left');
        const scoreEl = document.getElementById('darts-score');
        if (leftEl) leftEl.innerText = this.dartsLeft;
        if (scoreEl) scoreEl.innerText = this.dartScore;

        if (this.dartsLeft === 0) {
          setTimeout(() => {
            alert(`🎉 จบเกม! คุณได้คะแนนทั้งหมด ${this.dartScore} แต้ม รับรางวัลตุ๊กตาหมีตัวใหญ่ไปเลย!`);
          }, 400);
        }
      });

      board.appendChild(balloon);
    }

    // ปุ่มรีเซ็ตเกม
    const btnReset = document.getElementById('btn-reset-dart');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        this.dartsLeft = 5;
        this.dartScore = 0;
        const leftEl = document.getElementById('darts-left');
        const scoreEl = document.getElementById('darts-score');
        if (leftEl) leftEl.innerText = '5';
        if (scoreEl) scoreEl.innerText = '0';
        this.initDartGame();
      });
    }
  }

  // 4. แผนที่เรดาร์มินิแมพ (Radar Minimap)
  initRadar() {
    this.radarCanvas = document.getElementById('radar-canvas');
    if (!this.radarCanvas) return;
    this.radarCtx = this.radarCanvas.getContext('2d');
  }

  updateRadar() {
    if (!this.radarCanvas || !this.radarCtx || !this.player) return;
    const ctx = this.radarCtx;
    const w = this.radarCanvas.width;
    const h = this.radarCanvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const scale = 0.65; // อัตราส่วนโลก 3D ลงสู่เรดาร์

    ctx.clearRect(0, 0, w, h);

    // 1. พื้นหลังแม่น้ำ (ฝั่งซ้ายของแผนที่)
    ctx.fillStyle = '#08182b';
    ctx.beginPath();
    ctx.arc(cx, cy, cx - 2, 0, Math.PI * 2);
    ctx.fill();

    // พื้นดินฝั่งงานวัด (ฝั่งขวา)
    const riverScreenX = cx - (this.player.position.x * scale);
    ctx.fillStyle = '#1b281f';
    ctx.fillRect(Math.max(0, riverScreenX), 0, w, h);

    // 2. วาดไอคอนซุ้มกิจกรรมต่างๆ
    if (this.player.world && this.player.world.interactiveSpots) {
      this.player.world.interactiveSpots.forEach(spot => {
        const dx = (spot.x - this.player.position.x) * scale;
        const dz = (spot.z - this.player.position.z) * scale;

        const px = cx + dx;
        const py = cy + dz;

        // ถ้าอยู่ในขอบเขตวงกลมเรดาร์
        if (Math.hypot(px - cx, py - cy) < cx - 8) {
          ctx.fillStyle = (spot.type === 'krathong') ? '#ff9100' :
                          (spot.type === 'lantern') ? '#ab47bc' :
                          (spot.type === 'dart') ? '#0288d1' : '#ffd54f';
          ctx.beginPath();
          ctx.arc(px, py, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }

    // 3. ตำแหน่งผู้เล่นและทิศทางที่หันหน้า (Center Arrow)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.player.euler.y + Math.PI); // หมุนตามมุมมอง

    ctx.fillStyle = '#00e5ff';
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(5, 6);
    ctx.lineTo(0, 3);
    ctx.lineTo(-5, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // เปิดหน้าต่างกิจกรรม
  openActivity(type) {
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }

    switch (type) {
      case 'krathong':
        this.openModal('modal-krathong');
        break;
      case 'lantern':
        this.openModal('modal-lantern');
        break;
      case 'fortune':
        this.openModal('modal-fortune');
        break;
      case 'dart':
        this.openModal('modal-dart');
        break;
      case 'food':
        this.openModal('modal-food');
        break;
      case 'help':
        this.openModal('modal-help');
        break;
      default:
        this.openModal('modal-krathong');
    }
  }

  openModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.add('open');
  }

  closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.remove('open');
  }

  // กล่องแจ้งเตือน Toast สั้นๆ
  showToast(msg) {
    const toast = document.getElementById('toast-notification');
    const text = document.getElementById('toast-msg');
    if (toast && text) {
      text.innerText = msg;
      toast.classList.add('show');
      setTimeout(() => {
        toast.classList.remove('show');
      }, 3500);
    }
  }
}

window.ActivityManager = ActivityManager;
