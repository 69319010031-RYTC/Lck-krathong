/**
 * ระบบควบคุมมุมมองและการเดินสำรวจ (Controls & Camera Controller)
 * - มุมมองบุคคลที่ 1 (First-Person Perspective) และบุคคลที่ 3 (Third-Person)
 * - รองรับคีย์บอร์ด เมาส์ ล็อคเป้า และทัชสกรีนจอยสติ๊กบนมือถือ
 * - ระบบตรวจจับระยะเพื่อโต้ตอบกับซุ้มกิจกรรม (Proximity Detector)
 * - ระบบขอบเขตแผนที่ (Boundaries) และความสูงตามขั้นบันไดท่าน้ำ
 */

class PlayerController {
  constructor(camera, domElement, world) {
    this.camera = camera;
    this.domElement = domElement;
    this.world = world;

    // ตำแหน่งเริ่มต้นของผู้เล่น (ใกล้ซุ้มประตูวัดและท่าน้ำ)
    this.position = new THREE.Vector3(16, 1.7, 0);
    this.velocity = new THREE.Vector3();
    this.euler = new THREE.Euler(0, -Math.PI / 2, 0, 'YXZ'); // หันหน้ามองไปทางแม่น้ำ

    // สถานะการกดปุ่ม
    this.keys = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      shift: false,
      jump: false
    };

    this.isLocked = false;
    this.viewMode = 'first'; // 'first' หรือ 'third'
    this.moveSpeed = 7.0;
    this.sprintMultiplier = 1.6;
    this.isGrounded = true;
    this.jumpForce = 4.5;
    this.gravity = 14.0;
    this.bobbingTimer = 0;

    // การเชื่อมโยงโต้ตอบ
    this.currentSpot = null;
    this.promptEl = document.getElementById('interaction-prompt');
    this.promptDesc = document.getElementById('prompt-desc');

    this.initEventListeners();
    this.initMobileControls();
  }

  initEventListeners() {
    // 1. ล็อคเมาส์เมื่อคลิกบนหน้าจอ (Pointer Lock)
    this.domElement.addEventListener('click', () => {
      if (!this.isLocked && document.pointerLockElement !== this.domElement) {
        this.domElement.requestPointerLock();
      }
    });

    document.addEventListener('pointerlockchange', () => {
      this.isLocked = (document.pointerLockElement === this.domElement);
      const crosshair = document.getElementById('crosshair');
      if (crosshair) crosshair.style.opacity = this.isLocked ? '0.9' : '0.4';
    });

    // 2. ขยับเมาส์เพื่อหันมุมกล้อง (Mouse Look)
    document.addEventListener('mousemove', (e) => {
      if (!this.isLocked) return;

      const movementX = e.movementX || 0;
      const movementY = e.movementY || 0;

      this.euler.y -= movementX * 0.0022;
      this.euler.x -= movementY * 0.0022;

      // ก้มเงยได้ไม่เกิน 85 องศา
      this.euler.x = Math.max(-Math.PI / 2.1, Math.min(Math.PI / 2.1, this.euler.x));
    });

    // 3. กดปุ่มคีย์บอร์ด (Keyboard Down)
    window.addEventListener('keydown', (e) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          this.keys.forward = true;
          break;
        case 'KeyS':
        case 'ArrowDown':
          this.keys.backward = true;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          this.keys.left = true;
          break;
        case 'KeyD':
        case 'ArrowRight':
          this.keys.right = true;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          this.keys.shift = true;
          break;
        case 'Space':
          if (this.isGrounded) {
            this.velocity.y = this.jumpForce;
            this.isGrounded = false;
          }
          break;
        case 'KeyE':
          this.triggerInteraction();
          break;
        case 'KeyV':
          this.toggleCameraView();
          break;
      }
    });

    // ปล่อยปุ่มคีย์บอร์ด (Keyboard Up)
    window.addEventListener('keyup', (e) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          this.keys.forward = false;
          break;
        case 'KeyS':
        case 'ArrowDown':
          this.keys.backward = false;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          this.keys.left = false;
          break;
        case 'KeyD':
        case 'ArrowRight':
          this.keys.right = false;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          this.keys.shift = false;
          break;
      }
    });

    // ปุ่มคลิกที่ป้าย Prompt
    if (this.promptEl) {
      this.promptEl.addEventListener('click', () => {
        this.triggerInteraction();
      });
    }
  }

  // ระบบทัชสกรีนบนมือถือ (Mobile Touch Joystick & Look Pad)
  initMobileControls() {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth < 800;
    const mobileUI = document.getElementById('mobile-controls');
    if (isMobile && mobileUI) {
      mobileUI.style.display = 'flex';
    }

    const zone = document.getElementById('joystick-zone');
    const knob = document.getElementById('joystick-knob');
    if (!zone || !knob) return;

    let touchId = null;
    let startX = 0, startY = 0;
    const maxRadius = 40;

    zone.addEventListener('touchstart', (e) => {
      const touch = e.changedTouches[0];
      touchId = touch.identifier;
      const rect = zone.getBoundingClientRect();
      startX = rect.left + rect.width / 2;
      startY = rect.top + rect.height / 2;
    }, { passive: false });

    zone.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i];
        if (touch.identifier === touchId) {
          const dx = touch.clientX - startX;
          const dy = touch.clientY - startY;
          const dist = Math.hypot(dx, dy);
          const angle = Math.atan2(dy, dx);
          const clampDist = Math.min(dist, maxRadius);

          const nx = Math.cos(angle) * clampDist;
          const ny = Math.sin(angle) * clampDist;

          knob.style.transform = `translate(calc(-50% + ${nx}px), calc(-50% + ${ny}px))`;

          this.keys.forward = (ny < -10);
          this.keys.backward = (ny > 10);
          this.keys.left = (nx < -10);
          this.keys.right = (nx > 10);
        }
      }
    }, { passive: false });

    const resetTouch = () => {
      touchId = null;
      knob.style.transform = 'translate(-50%, -50%)';
      this.keys.forward = false;
      this.keys.backward = false;
      this.keys.left = false;
      this.keys.right = false;
    };

    zone.addEventListener('touchend', resetTouch);
    zone.addEventListener('touchcancel', resetTouch);

    // ปุ่มกิจกรรมบนมือถือ
    const btnInteract = document.getElementById('btn-mobile-interact');
    if (btnInteract) {
      btnInteract.addEventListener('touchstart', (e) => {
        e.preventDefault();
        this.triggerInteraction();
      });
    }

    const btnJump = document.getElementById('btn-mobile-jump');
    if (btnJump) {
      btnJump.addEventListener('touchstart', (e) => {
        e.preventDefault();
        if (this.isGrounded) {
          this.velocity.y = this.jumpForce;
          this.isGrounded = false;
        }
      });
    }

    // เลื่อนนิ้วบนหน้าจอครึ่งขวาเพื่อหันกล้อง (Touch Look)
    let lookTouchId = null;
    let lastLookX = 0, lastLookY = 0;

    window.addEventListener('touchstart', (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i];
        if (touch.clientX > window.innerWidth * 0.4 && lookTouchId === null) {
          lookTouchId = touch.identifier;
          lastLookX = touch.clientX;
          lastLookY = touch.clientY;
        }
      }
    });

    window.addEventListener('touchmove', (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i];
        if (touch.identifier === lookTouchId) {
          const dx = touch.clientX - lastLookX;
          const dy = touch.clientY - lastLookY;

          this.euler.y -= dx * 0.005;
          this.euler.x -= dy * 0.005;
          this.euler.x = Math.max(-Math.PI / 2.1, Math.min(Math.PI / 2.1, this.euler.x));

          lastLookX = touch.clientX;
          lastLookY = touch.clientY;
        }
      }
    });

    window.addEventListener('touchend', (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === lookTouchId) {
          lookTouchId = null;
        }
      }
    });
  }

  // สลับมุมมองกล้อง (1st Person / 3rd Person)
  toggleCameraView() {
    this.viewMode = (this.viewMode === 'first') ? 'third' : 'first';
    const textEl = document.getElementById('cam-text');
    if (textEl) {
      textEl.innerText = (this.viewMode === 'first') ? 'มุมมองบุคคลที่ 1' : 'มุมมองบุคคลที่ 3';
    }
  }

  // ตรวจสอบระยะความใกล้ชิดกับซุ้มกิจกรรม (Proximity Check)
  checkInteractions() {
    let nearestSpot = null;
    let minDistance = Infinity;

    if (this.world && this.world.interactiveSpots) {
      for (const spot of this.world.interactiveSpots) {
        const dist = Math.hypot(this.position.x - spot.x, this.position.z - spot.z);
        if (dist <= spot.radius && dist < minDistance) {
          minDistance = dist;
          nearestSpot = spot;
        }
      }
    }

    this.currentSpot = nearestSpot;

    if (this.currentSpot && this.promptEl && this.promptDesc) {
      this.promptDesc.innerText = this.currentSpot.prompt;
      this.promptEl.style.display = 'flex';
      const crosshair = document.getElementById('crosshair');
      if (crosshair) crosshair.classList.add('active');
    } else if (this.promptEl) {
      this.promptEl.style.display = 'none';
      const crosshair = document.getElementById('crosshair');
      if (crosshair) crosshair.classList.remove('active');
    }
  }

  // เรียกใช้กิจกรรมเมื่อกด E
  triggerInteraction() {
    if (this.currentSpot && window.activityManager) {
      window.activityManager.openActivity(this.currentSpot.type);
    } else if (window.activityManager) {
      // หากไม่อยู่ใกล้ซุ้มใด เปิดหน้าต่างประดิษฐ์กระทงเป็นค่าเริ่มต้น
      window.activityManager.openActivity('krathong');
    }
  }

  // คำนวณความสูงของพื้นดินตามพิกัด (Ground Height calculation)
  getGroundHeight(x, z) {
    // บริเวณท่าน้ำ (X < 2 และ Z อยู่ระหว่าง -10 ถึง 10) มีขั้นบันไดลดหลั่น
    if (x < 2 && x >= -12 && Math.abs(z) <= 9) {
      if (x < -6.5) return 0.2; // ชานท่าน้ำ
      if (x < -4.0) return 0.6;
      if (x < -1.5) return 1.0;
      return 1.4;
    }

    // หากเดินหลุดไปในแม่น้ำ
    if (x < -1.0) {
      return 0.3; // ผิวน้ำ
    }

    // พื้นดินลานวัด
    return 1.7; // ความสูงระดับสายตามุมมองบุคคลที่ 1
  }

  // อัปเดตการเคลื่อนไหวในแต่ละเฟรม (Update Physics & Camera)
  update(delta) {
    // เวกเตอร์การเดินสัมพันธ์กับมุมมองกล้อง
    const moveX = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
    const moveZ = (this.keys.forward ? 1 : 0) - (this.keys.backward ? 1 : 0);

    const speed = this.moveSpeed * (this.keys.shift ? this.sprintMultiplier : 1.0);

    if (moveX !== 0 || moveZ !== 0) {
      const moveDir = new THREE.Vector3(moveX, 0, -moveZ).normalize();
      moveDir.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.euler.y);

      this.velocity.x = moveDir.x * speed;
      this.velocity.z = moveDir.z * speed;

      // การโยกขึ้นลงของศีรษะขณะเดิน (Head Bobbing)
      if (this.isGrounded && this.viewMode === 'first') {
        this.bobbingTimer += delta * (this.keys.shift ? 14 : 9);
      }
    } else {
      this.velocity.x *= 0.75;
      this.velocity.z *= 0.75;
      this.bobbingTimer = 0;
    }

    // แรงโน้มถ่วง (Gravity)
    this.velocity.y -= this.gravity * delta;

    // เคลื่อนที่ตามความเร็ว
    this.position.x += this.velocity.x * delta;
    this.position.z += this.velocity.z * delta;
    this.position.y += this.velocity.y * delta;

    // การชนขอบเขตของงานวัด (Boundaries)
    // แกน X: ห้ามตกน้ำลึก (X ต่ำสุด -11) และห้ามเลยกำแพงวัด (X สูงสุด 42)
    // แต่ถ้าอยู่ที่ท่าน้ำ ยอมให้เดินลงไปถึง X = -10
    const minX = (Math.abs(this.position.z) <= 8.5) ? -10.5 : 0.8;
    this.position.x = Math.max(minX, Math.min(41.0, this.position.x));
    this.position.z = Math.max(-105.0, Math.min(105.0, this.position.z));

    // ชนกับพื้น (Ground Collision)
    const groundY = this.getGroundHeight(this.position.x, this.position.z);
    if (this.position.y <= groundY) {
      this.position.y = groundY;
      this.velocity.y = 0;
      this.isGrounded = true;
    }

    // อัปเดตตำแหน่งและการมองของกล้อง
    this.camera.quaternion.setFromEuler(this.euler);

    const bobOffset = Math.sin(this.bobbingTimer) * 0.05;

    if (this.viewMode === 'first') {
      this.camera.position.set(
        this.position.x,
        this.position.y + bobOffset,
        this.position.z
      );
    } else {
      // มุมมองบุคคลที่ 3 (Third Person) ถอยกล้องไปข้างหลังและยกสูงขึ้น
      const backVector = new THREE.Vector3(0, 1.2, 4.0).applyQuaternion(this.camera.quaternion);
      this.camera.position.copy(this.position).add(backVector);
    }

    // ตรวจสอบระยะกิจกรรม
    this.checkInteractions();
  }
}

window.PlayerController = PlayerController;
