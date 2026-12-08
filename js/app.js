/**
 * Main Application Logic for Loy Krathong Online
 */

document.addEventListener('DOMContentLoaded', () => {
  const riverCanvas = document.getElementById('river-canvas');
  const engine = new RiverEngine(riverCanvas);
  window.riverEngine = engine;

  // Customizer state
  let currentKrathongType = 'banana';
  let userLastKrathong = null;
  let previewAnimId = null;

  // 1. Main Render Loop (60 FPS)
  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;

    engine.update(dt);
    engine.draw();

    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // 2. Periodic Ambient Fireworks (ทุกๆ 20 วินาที)
  setInterval(() => {
    if (Math.random() > 0.4) {
      engine.launchFirework();
    }
  }, 20000);

  // 3. Audio Control Toggle
  const btnAudio = document.getElementById('btn-audio');
  const audioIcon = document.getElementById('audio-icon');
  const audioText = document.getElementById('audio-text');

  btnAudio.addEventListener('click', () => {
    if (window.soundEngine) {
      const isPlaying = window.soundEngine.toggleSound();
      if (isPlaying) {
        audioIcon.textContent = '🔊';
        audioText.textContent = 'ปิดเสียงดนตรี';
        btnAudio.classList.add('active');
        showToast('🎵 เปิดเสียงดนตรีไทยและบรรยากาศสายน้ำ');
      } else {
        audioIcon.textContent = '🔈';
        audioText.textContent = 'เปิดเสียงดนตรี';
        btnAudio.classList.remove('active');
        showToast('🔈 ปิดเสียงเรียบร้อย');
      }
    }
  });

  // 4. Fireworks Button
  const btnFireworks = document.getElementById('btn-fireworks');
  btnFireworks.addEventListener('click', () => {
    // Launch a series of 2-3 fireworks across the sky
    engine.launchFirework();
    setTimeout(() => engine.launchFirework(), 500);
    setTimeout(() => engine.launchFirework(), 1100);
    showToast('🎆 จุดพลุดอกไม้ไฟเฉลิมฉลองค่ำคืนวันเพ็ญ!');
  });

  // 5. Sky Lantern Button
  const btnLantern = document.getElementById('btn-lantern');
  btnLantern.addEventListener('click', () => {
    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        engine.addSkyLantern();
      }, i * 300);
    }
    showToast('🏮 ปล่อยโคมลอยยี่เป็งขึ้นสู่ท้องฟ้าระยิบระยับ');
  });

  // 6. Krathong Customizer Preview Canvas
  const previewCanvas = document.getElementById('krathong-preview-canvas');
  const previewCtx = previewCanvas ? previewCanvas.getContext('2d') : null;

  function renderPreview() {
    if (!previewCtx) return;
    const time = performance.now() / 1000;
    const w = previewCanvas.width;
    const h = previewCanvas.height;

    previewCtx.clearRect(0, 0, w, h);

    // Dark water background in preview
    const bgGrad = previewCtx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#0a1426');
    bgGrad.addColorStop(1, '#112544');
    previewCtx.fillStyle = bgGrad;
    previewCtx.fillRect(0, 0, w, h);

    // Ripple
    KrathongRenderer.drawWaterRipple(previewCtx, time);

    // Draw chosen Krathong
    previewCtx.save();
    previewCtx.translate(w / 2, h / 2 + 20);
    previewCtx.scale(1.25, 1.25);

    switch (currentKrathongType) {
      case 'lotus':
        KrathongRenderer.drawLotusKrathong(previewCtx, time);
        break;
      case 'bread':
        KrathongRenderer.drawBreadKrathong(previewCtx, time);
        break;
      case 'royal':
        KrathongRenderer.drawRoyalKrathong(previewCtx, time);
        break;
      case 'banana':
      default:
        KrathongRenderer.drawBananaKrathong(previewCtx, time);
        break;
    }

    KrathongRenderer.drawCandleAndIncense(previewCtx, time);
    previewCtx.restore();

    previewAnimId = requestAnimationFrame(renderPreview);
  }

  // Type selection buttons
  const styleCards = document.querySelectorAll('.style-choice-card');
  styleCards.forEach(card => {
    card.addEventListener('click', () => {
      styleCards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      currentKrathongType = card.dataset.type;
    });
  });

  // Preset wish chips
  const wishChips = document.querySelectorAll('.preset-wish-chip');
  const wishInput = document.getElementById('wish-input');
  wishChips.forEach(chip => {
    chip.addEventListener('click', () => {
      wishInput.value = chip.dataset.wish;
      wishInput.focus();
    });
  });

  // 7. Modals management
  const modalKrathong = document.getElementById('modal-krathong');
  const modalDetail = document.getElementById('modal-krathong-detail');
  const modalCard = document.getElementById('modal-wish-card');
  const btnOpenCreate = document.getElementById('btn-open-create');
  const btnCardNav = document.getElementById('btn-wish-card');

  function openModal(modal) {
    if (modal) {
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
      if (modal === modalKrathong && !previewAnimId) {
        renderPreview();
      }
    }
  }

  function closeModal(modal) {
    if (modal) {
      modal.classList.remove('active');
      document.body.style.overflow = '';
      if (modal === modalKrathong && previewAnimId) {
        cancelAnimationFrame(previewAnimId);
        previewAnimId = null;
      }
    }
  }

  document.querySelectorAll('.modal-close, .modal-backdrop').forEach(elem => {
    elem.addEventListener('click', () => {
      closeModal(modalKrathong);
      closeModal(modalDetail);
      closeModal(modalCard);
    });
  });

  btnOpenCreate.addEventListener('click', () => openModal(modalKrathong));
  btnCardNav.addEventListener('click', () => {
    updateCardPreview();
    openModal(modalCard);
  });

  // Open create modal immediately on start for a welcoming flow
  setTimeout(() => {
    openModal(modalKrathong);
  }, 600);

  // 8. Confirm Float Krathong
  const btnSubmitFloat = document.getElementById('btn-submit-float');
  const nameInput = document.getElementById('name-input');

  btnSubmitFloat.addEventListener('click', () => {
    const name = nameInput.value.trim() || 'คุณผู้ร่วมอธิษฐาน';
    const wish = wishInput.value.trim() || 'ขอขมาพระแม่คงคา ขอให้ชีวิตร่มเย็นเป็นสุข ปราศจากทุกข์โศกโรคภัย';

    // Add Krathong to River
    userLastKrathong = engine.addKrathong({
      name: name,
      wish: wish,
      type: currentKrathongType
    });

    closeModal(modalKrathong);
    showToast(`🪷 ปล่อยกระทงของคุณ${name}ลงสู่สายน้ำแล้ว ขอให้สัมฤทธิ์ผลดั่งปรารถนา!`);

    // Auto update floating counter
    updateCounter();

    // Enable card export button
    btnCardNav.style.display = 'inline-flex';
  });

  // 9. Floating Tooltip on Hover
  const tooltip = document.getElementById('krathong-tooltip');
  const tooltipName = document.getElementById('tooltip-name');
  const tooltipWish = document.getElementById('tooltip-wish');
  const tooltipIcon = document.getElementById('tooltip-icon');

  window.onKrathongHover = function(krathong, mouseX, mouseY) {
    if (!krathong) {
      tooltip.style.opacity = '0';
      tooltip.style.pointerEvents = 'none';
      return;
    }

    const typeInfo = KRATHONG_TYPES[krathong.type] || KRATHONG_TYPES.banana;
    tooltipIcon.textContent = typeInfo.icon;
    tooltipName.textContent = krathong.name;
    tooltipWish.textContent = krathong.wish;

    // Position tooltip nicely above cursor
    let tx = mouseX - 120;
    let ty = mouseY - 90;
    if (tx < 15) tx = 15;
    if (tx > window.innerWidth - 270) tx = window.innerWidth - 270;
    if (ty < 50) ty = mouseY + 40;

    tooltip.style.left = `${tx}px`;
    tooltip.style.top = `${ty}px`;
    tooltip.style.opacity = '1';
  };

  // 10. Click Krathong Modal Detail
  window.onKrathongClick = function(krathong) {
    if (!krathong) return;

    const detailName = document.getElementById('detail-name');
    const detailType = document.getElementById('detail-type');
    const detailWish = document.getElementById('detail-wish');
    const detailLikes = document.getElementById('detail-likes-count');
    const detailBtnLike = document.getElementById('btn-detail-like');
    const detailCanvas = document.getElementById('detail-krathong-canvas');

    const typeInfo = KRATHONG_TYPES[krathong.type] || KRATHONG_TYPES.banana;

    detailName.textContent = krathong.name;
    detailType.textContent = `${typeInfo.icon} ${typeInfo.name}`;
    detailWish.textContent = `"${krathong.wish}"`;
    detailLikes.textContent = krathong.likes;

    // Render still krathong on detail canvas
    if (detailCanvas) {
      const dCtx = detailCanvas.getContext('2d');
      dCtx.clearRect(0, 0, detailCanvas.width, detailCanvas.height);
      dCtx.save();
      dCtx.translate(detailCanvas.width / 2, detailCanvas.height / 2 + 15);
      dCtx.scale(1.2, 1.2);

      KrathongRenderer.drawWaterRipple(dCtx, 0);
      switch (krathong.type) {
        case 'lotus':
          KrathongRenderer.drawLotusKrathong(dCtx, 0);
          break;
        case 'bread':
          KrathongRenderer.drawBreadKrathong(dCtx, 0);
          break;
        case 'royal':
          KrathongRenderer.drawRoyalKrathong(dCtx, 0);
          break;
        default:
          KrathongRenderer.drawBananaKrathong(dCtx, 0);
          break;
      }
      KrathongRenderer.drawCandleAndIncense(dCtx, 0);
      dCtx.restore();
    }

    // Like button handler
    detailBtnLike.onclick = function() {
      if (!krathong.hasLiked) {
        krathong.likes++;
        krathong.hasLiked = true;
        detailLikes.textContent = krathong.likes;
        showToast('🙏 ร่วมอนุโมทนาสาธุ ขอให้ผลบุญส่งถึงกัน!');
        // Floating heart effect
        spawnFloatingHeart(detailBtnLike);
      } else {
        showToast('✨ คุณได้ร่วมอนุโมทนาคำอธิษฐานนี้แล้ว');
      }
    };

    openModal(modalDetail);
  };

  function spawnFloatingHeart(parent) {
    const heart = document.createElement('div');
    heart.className = 'floating-heart-anim';
    heart.textContent = '🪷';
    parent.appendChild(heart);
    setTimeout(() => heart.remove(), 1200);
  }

  // 11. Wish Card Generator & Downloader
  const cardCanvas = document.getElementById('card-canvas');
  const btnDownloadCard = document.getElementById('btn-download-card');

  function updateCardPreview() {
    if (!cardCanvas) return;
    const ctx = cardCanvas.getContext('2d');
    const w = 800;
    const h = 1000;
    cardCanvas.width = w;
    cardCanvas.height = h;

    const name = (userLastKrathong ? userLastKrathong.name : (nameInput.value.trim() || 'คุณผู้ร่วมอธิษฐาน'));
    const wish = (userLastKrathong ? userLastKrathong.wish : (wishInput.value.trim() || 'ขอขมาพระแม่คงคา ขอให้ชีวิตร่มเย็นเป็นสุข'));
    const kType = userLastKrathong ? userLastKrathong.type : currentKrathongType;

    // Background Gradient: Deep Night River
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#050a18');
    bgGrad.addColorStop(0.35, '#0d1733');
    bgGrad.addColorStop(0.55, '#1e1b4b');
    bgGrad.addColorStop(1, '#091326');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Stars
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 90; i++) {
      const sx = (Math.sin(i * 12.3) * 0.5 + 0.5) * w;
      const sy = (Math.cos(i * 7.7) * 0.5 + 0.5) * (h * 0.5);
      const sr = (i % 3 === 0) ? 1.8 : 1.0;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Full Moon on Card
    const mx = w * 0.78;
    const my = 150;
    const mr = 52;
    const halo = ctx.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 2.8);
    halo.addColorStop(0, 'rgba(255, 235, 170, 0.45)');
    halo.addColorStop(1, 'rgba(255, 235, 170, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(mx, my, mr * 2.8, 0, Math.PI * 2);
    ctx.fill();

    const mGrad = ctx.createRadialGradient(mx - 15, my - 15, 10, mx, my, mr);
    mGrad.addColorStop(0, '#ffffff');
    mGrad.addColorStop(0.8, '#ffeb99');
    mGrad.addColorStop(1, '#f5cf64');
    ctx.fillStyle = mGrad;
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();

    // Temple Silhouette across Card Horizon
    const horizY = h * 0.55;
    ctx.fillStyle = '#060a17';
    // Riverbank line
    ctx.fillRect(0, horizY, w, 8);
    // Wat Arun Prang in Card
    ctx.save();
    ctx.translate(w * 0.5, horizY);
    ctx.scale(0.85, 0.85);
    ctx.beginPath();
    ctx.rect(-30, -20, 60, 20);
    ctx.rect(-22, -35, 44, 15);
    ctx.moveTo(-16, -35);
    ctx.bezierCurveTo(-20, -75, -12, -120, 0, -145);
    ctx.bezierCurveTo(12, -120, 20, -75, 16, -35);
    ctx.fill();
    ctx.restore();

    // River Water
    const riverGrad = ctx.createLinearGradient(0, horizY, 0, h);
    riverGrad.addColorStop(0, '#0a1428');
    riverGrad.addColorStop(1, '#060d1b');
    ctx.fillStyle = riverGrad;
    ctx.fillRect(0, horizY, w, h - horizY);

    // Moonlight path on card water
    ctx.fillStyle = 'rgba(255, 235, 160, 0.15)';
    ctx.fillRect(mx - 70, horizY, 140, h - horizY);

    // Draw Big Krathong in center of water
    ctx.save();
    ctx.translate(w / 2, h * 0.68);
    ctx.scale(2.2, 2.2);

    KrathongRenderer.drawWaterRipple(ctx, 0);
    switch (kType) {
      case 'lotus':
        KrathongRenderer.drawLotusKrathong(ctx, 0);
        break;
      case 'bread':
        KrathongRenderer.drawBreadKrathong(ctx, 0);
        break;
      case 'royal':
        KrathongRenderer.drawRoyalKrathong(ctx, 0);
        break;
      default:
        KrathongRenderer.drawBananaKrathong(ctx, 0);
        break;
    }
    KrathongRenderer.drawCandleAndIncense(ctx, 0);
    ctx.restore();

    // Ornate Golden Thai Border (กรอบทองคำลายไทย)
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 28, w - 56, h - 56);
    ctx.strokeStyle = 'rgba(255, 215, 0, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(36, 36, w - 72, h - 72);

    // Corner Ornaments
    const drawCorner = (cx, cy, rx, ry) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(rx, ry);
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, 30);
      ctx.lineTo(0, 0);
      ctx.lineTo(30, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(8, 8, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#ffd700';
      ctx.fill();
      ctx.restore();
    };
    drawCorner(44, 44, 1, 1);
    drawCorner(w - 44, 44, -1, 1);
    drawCorner(44, h - 44, 1, -1);
    drawCorner(w - 44, h - 44, -1, -1);

    // Header Thai Typography
    ctx.textAlign = 'center';

    // Badge
    ctx.font = 'bold 22px "Sarabun", "Prompt", sans-serif';
    ctx.fillStyle = '#ffb300';
    ctx.fillText('✦ บัตรคำอธิษฐานวันเพ็ญเดือนสิบสอง ✦', w / 2, 85);

    // Title
    ctx.font = 'bold 36px "Prompt", "Sarabun", sans-serif';
    ctx.fillStyle = '#fffdf0';
    ctx.shadowColor = '#ffc107';
    ctx.shadowBlur = 12;
    ctx.fillText('งานเทศกาลลอยกระทง ๒๕๖๙', w / 2, 132);
    ctx.shadowBlur = 0;

    // Subtitle
    ctx.font = '18px "Sarabun", sans-serif';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText('ขอขมาพระแม่คงคา บูชารอยพระพุทธบาท สรรพสิ่งร่มเย็น', w / 2, 165);

    // Name Box
    ctx.font = 'bold 24px "Prompt", "Sarabun", sans-serif';
    ctx.fillStyle = '#ffe082';
    ctx.fillText(`ผู้ร่วมลอยกระทง: คุณ${name}`, w / 2, 215);

    // Prayer / Wish Card Panel (ด้านล่าง)
    ctx.fillStyle = 'rgba(12, 18, 36, 0.85)';
    ctx.strokeStyle = 'rgba(255, 215, 0, 0.5)';
    ctx.lineWidth = 2;
    const boxX = 70;
    const boxY = h * 0.81;
    const boxW = w - 140;
    const boxH = 120;
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 14);
    ctx.fill();
    ctx.stroke();

    // Wish Text
    ctx.font = 'italic 20px "Sarabun", sans-serif';
    ctx.fillStyle = '#fef08a';
    wrapText(ctx, `"${wish}"`, w / 2, boxY + 45, boxW - 50, 28);

    // Footer
    ctx.font = '15px "Sarabun", sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('บันทึกความทรงจำจาก เว็บแอปพลิเคชัน ลอยกระทงออนไลน์', w / 2, h - 50);
  }

  function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let curY = y;

    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      const metrics = ctx.measureText(testLine);
      const testWidth = metrics.width;
      if (testWidth > maxWidth && n > 0) {
        ctx.fillText(line, x, curY);
        line = words[n] + ' ';
        curY += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, curY);
  }

  btnDownloadCard.addEventListener('click', () => {
    updateCardPreview();
    const link = document.createElement('a');
    link.download = `loy-krathong-card-${Date.now()}.png`;
    link.href = cardCanvas.toDataURL('image/png');
    link.click();
    showToast('💾 ดาวน์โหลดการ์ดคำอธิษฐานสำเร็จแล้ว!');
  });

  // 12. Counter badge
  const counterElem = document.getElementById('krathong-count');
  function updateCounter() {
    if (counterElem) {
      counterElem.textContent = engine.krathongs.length;
    }
  }
  updateCounter();

  // 13. Toast Notification
  const toast = document.getElementById('toast-notification');
  let toastTimeout = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.remove('show');
    }, 3800);
  }
  window.showToast = showToast;
});
