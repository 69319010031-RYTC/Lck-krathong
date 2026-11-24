/**
 * ระบบเสียงสังเคราะห์ดนตรีไทยและบรรยากาศธรรมชาติ (Web Audio API Synthesizer)
 * ไม่ต้องพึ่งพาไฟล์เสียงภายนอก โหลดติดแน่นอน 100%
 */

class SoundSystem {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.ambientGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.cricketsNode = null;
    this.riverNode = null;
    this.musicTimer = null;
    this.thaiNotes = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25]; // โน้ตเพลงไทยบันไดเสียง 5 เสียง (C D E G A)
  }

  init() {
    if (this.ctx) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioContext();

    // Master gains
    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.setValueAtTime(0.35, this.ctx.currentTime);
    this.ambientGain.connect(this.ctx.destination);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.setValueAtTime(0.28, this.ctx.currentTime);
    this.musicGain.connect(this.ctx.destination);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.setValueAtTime(0.5, this.ctx.currentTime);
    this.sfxGain.connect(this.ctx.destination);
  }

  toggle() {
    if (!this.ctx) this.init();
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      this.start();
      return true;
    }
  }

  start() {
    if (!this.ctx) this.init();
    this.isPlaying = true;
    this.startRiverAmbient();
    this.startCrickets();
    this.startThaiMelody();
  }

  stop() {
    this.isPlaying = false;
    if (this.riverNode) {
      try { this.riverNode.stop(); } catch(e) {}
      this.riverNode = null;
    }
    if (this.cricketsNode) {
      try { this.cricketsNode.stop(); } catch(e) {}
      this.cricketsNode = null;
    }
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  // เสียงสายน้ำไหลเอื่อยๆ (Pink/Brown noise filter)
  startRiverAmbient() {
    if (!this.ctx) return;
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0.0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = data[i];
      data[i] *= 2.5; // Gain
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450, this.ctx.currentTime);

    noise.connect(filter);
    filter.connect(this.ambientGain);
    noise.start();
    this.riverNode = noise;
  }

  // เสียงจิ้งหรีดเรไรยามค่ำคืน (Crickets chirping)
  startCrickets() {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(4800, this.ctx.currentTime);

    // Modulation for chirping
    const lfo = this.ctx.createOscillator();
    lfo.type = 'sawtooth';
    lfo.frequency.setValueAtTime(5, this.ctx.currentTime);

    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(0.06, this.ctx.currentTime);

    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    osc.connect(gain);
    gain.connect(this.ambientGain);

    gain.gain.setValueAtTime(0.04, this.ctx.currentTime);

    osc.start();
    lfo.start();
    this.cricketsNode = osc;
  }

  // เสียงดนตรีไทยระนาดเอกและเครื่องสายไทยบรรเลงคลอเบาๆ
  startThaiMelody() {
    if (!this.ctx) return;
    const playNote = () => {
      if (!this.isPlaying) return;
      const note = this.thaiNotes[Math.floor(Math.random() * this.thaiNotes.length)];
      this.playRanatTone(note, 0.9);

      // บางครั้งเล่นโน้ตประสานคู่ห้า
      if (Math.random() > 0.6) {
        setTimeout(() => {
          if (this.isPlaying) {
            const harmonic = this.thaiNotes[(this.thaiNotes.indexOf(note) + 2) % this.thaiNotes.length];
            this.playRanatTone(harmonic, 0.7);
          }
        }, 220);
      }

      // สุ่มเคาะระฆัง/ฆ้องเบาๆ
      if (Math.random() > 0.85) {
        this.playGong();
      }

      const nextDelay = 400 + Math.random() * 800;
      this.musicTimer = setTimeout(playNote, nextDelay);
    };

    playNote();
  }

  // โทนเสียงไม้ระนาดเอก (Marimba/Ranat resonant tone)
  playRanatTone(freq, duration = 0.8) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);

    // Harmonic overtone
    const osc2 = this.ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2.76, t);

    const gain2 = this.ctx.createGain();
    gain2.gain.setValueAtTime(0.15, t);
    gain2.gain.exponentialRampToValueAtTime(0.001, t + 0.3);

    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    osc.connect(gain);
    osc2.connect(gain2);
    gain2.connect(gain);
    gain.connect(this.musicGain);

    osc.start(t);
    osc2.start(t);
    osc.stop(t + duration);
    osc2.stop(t + 0.3);
  }

  // เสียงฆ้องและระฆังทองเหลืองกังวาน (Temple Gong)
  playGong() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(130, t);
    osc.frequency.exponentialRampToValueAtTime(126, t + 2.5);

    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 3.0);

    osc.connect(gain);
    gain.connect(this.musicGain);

    osc.start(t);
    osc.stop(t + 3.0);
  }

  // เสียงปล่อยกระทงกระทบผิวน้ำเบาๆ (Water Plop)
  playWaterSplash() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, t);
    osc.frequency.exponentialRampToValueAtTime(150, t + 0.25);

    gain.gain.setValueAtTime(0.35, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.25);

    // Chime of blessings
    setTimeout(() => {
      this.playRanatTone(587.33, 1.2);
    }, 150);
  }

  // เสียงจุดพลุและเสียงระเบิดก้องกังวาน (Fireworks Bang)
  playFirework() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;

    // Launch whistle
    const whistle = this.ctx.createOscillator();
    const wGain = this.ctx.createGain();
    whistle.type = 'triangle';
    whistle.frequency.setValueAtTime(350, t);
    whistle.frequency.exponentialRampToValueAtTime(1400, t + 0.5);

    wGain.gain.setValueAtTime(0.12, t);
    wGain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);

    whistle.connect(wGain);
    wGain.connect(this.sfxGain);
    whistle.start(t);
    whistle.stop(t + 0.5);

    // Explosion
    setTimeout(() => {
      if (!this.ctx) return;
      const tExp = this.ctx.currentTime;
      const bufferSize = this.ctx.sampleRate * 0.8;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.15));
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(300, tExp);
      filter.frequency.exponentialRampToValueAtTime(80, tExp + 0.7);

      const expGain = this.ctx.createGain();
      expGain.gain.setValueAtTime(0.6, tExp);
      expGain.gain.exponentialRampToValueAtTime(0.001, tExp + 0.7);

      noise.connect(filter);
      filter.connect(expGain);
      expGain.connect(this.sfxGain);

      noise.start(tExp);
    }, 450);
  }

  // เสียงปาโป่งแตก (Balloon pop)
  playBalloonPop() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(180, t);
    osc.frequency.exponentialRampToValueAtTime(40, t + 0.08);

    gain.gain.setValueAtTime(0.4, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.08);
  }
}

// Global instance
window.soundSystem = new SoundSystem();
