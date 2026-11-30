const CHORDS = [
  [45, 52, 57, 60, 64, 71],
  [41, 48, 57, 60, 64, 67],
  [36, 43, 52, 55, 59, 62],
  [43, 50, 55, 59, 62, 66]
];

const BELL_SCALE = [69, 72, 74, 76, 79, 81, 84];

function midiToHz(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export const AmbientMusic = {
  ctx: null,
  out: null,
  bus: null,
  on: false,
  timer: null,
  bellTimer: null,
  step: 0,

  init() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = (this.ctx = new AudioCtx());

    this.out = ctx.createGain();
    this.out.gain.value = 0;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 1500;
    lowpass.Q.value = 0.3;

    const convolver = ctx.createConvolver();
    const length = ctx.sampleRate * 4.5;
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 3.2);
      }
    }
    convolver.buffer = impulse;

    const wet = ctx.createGain();
    wet.gain.value = 0.55;
    const dry = ctx.createGain();
    dry.gain.value = 0.5;

    this.bus = ctx.createGain();
    this.bus.connect(lowpass);
    lowpass.connect(dry);
    lowpass.connect(convolver);
    convolver.connect(wet);
    dry.connect(this.out);
    wet.connect(this.out);
    this.out.connect(ctx.destination);
  },

  playPad(notes, startTime, duration) {
    const ctx = this.ctx;
    notes.forEach((midi, index) => {
      [0, 6].forEach(detuneFlag => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = index < 2 ? 'sine' : (detuneFlag ? 'triangle' : 'sine');
        osc.frequency.value = midiToHz(midi);
        osc.detune.value = detuneFlag ? 5 : -4;

        const level = (index < 2 ? 0.07 : 0.035) * (detuneFlag ? 0.5 : 1);
        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(level, startTime + 3);
        gain.gain.setValueAtTime(level, startTime + duration - 2.5);
        gain.gain.linearRampToValueAtTime(0, startTime + duration + 2.5);

        osc.connect(gain);
        gain.connect(this.bus);
        osc.start(startTime);
        osc.stop(startTime + duration + 3);
      });
    });
  },

  playBell() {
    if (!this.on) return;
    const ctx = this.ctx;
    const startTime = ctx.currentTime + 0.05;
    const midi = BELL_SCALE[Math.floor(Math.random() * BELL_SCALE.length)];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = midiToHz(midi);

    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(0.035, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 3.5);

    osc.connect(gain);
    gain.connect(this.bus);
    osc.start(startTime);
    osc.stop(startTime + 3.6);

    this.bellTimer = setTimeout(() => this.playBell(), 2200 + Math.random() * 4200);
  },

  loop() {
    if (!this.on) return;
    const startTime = this.ctx.currentTime + 0.1;
    const duration = 9;
    this.playPad(CHORDS[this.step % CHORDS.length], startTime, duration);
    this.step++;
    this.timer = setTimeout(() => this.loop(), (duration - 1) * 1000);
  },

  start(volume, onError) {
    try {
      if (!this.ctx) this.init();
      this.ctx.resume();
      this.on = true;

      const gain = this.out.gain;
      const now = this.ctx.currentTime;
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(gain.value, now);
      gain.linearRampToValueAtTime(volume, now + 2);

      this.loop();
      this.bellTimer = setTimeout(() => this.playBell(), 3000);
      return true;
    } catch {
      this.on = false;
      if (onError) onError('Le son n\'a pas pu démarrer dans ce navigateur.');
      return false;
    }
  },

  stop() {
    this.on = false;
    clearTimeout(this.timer);
    clearTimeout(this.bellTimer);
    if (!this.ctx) return;

    const gain = this.out.gain;
    const now = this.ctx.currentTime;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(gain.value, now);
    gain.linearRampToValueAtTime(0, now + 1.2);
  },

  setVolume(volume) {
    if (this.ctx && this.on) {
      const gain = this.out.gain;
      const now = this.ctx.currentTime;
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(gain.value, now);
      gain.linearRampToValueAtTime(volume, now + 0.2);
    }
  }
};
