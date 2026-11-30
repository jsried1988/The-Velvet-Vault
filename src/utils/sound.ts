class SoundEngine {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playCardFlick(enabled: boolean) {
    if (!enabled) return;
    this.playTone(220, 0.08, 'triangle', 0.05);
    this.playTone(330, 0.06, 'sine', 0.03, 0.03);
  }

  playDieTick(enabled: boolean) {
    if (!enabled) return;
    this.playTone(170, 0.045, 'triangle', 0.045);
  }

  playDieLand(enabled: boolean) {
    if (!enabled) return;
    this.playTone(261.63, 0.14, 'triangle', 0.08, 0);
    this.playTone(523.25, 0.24, 'sine', 0.07, 0.06);
  }

  playComboChime(enabled: boolean) {
    if (!enabled) return;
    this.playTone(440, 0.28, 'sine', 0.07, 0);
    this.playTone(554.37, 0.32, 'sine', 0.07, 0.08);
    this.playTone(659.25, 0.45, 'triangle', 0.08, 0.16);
  }

  playCompleteAction(enabled: boolean) {
    if (!enabled) return;
    this.playTone(392, 0.22, 'sine', 0.06, 0);
    this.playTone(523.25, 0.3, 'sine', 0.06, 0.09);
  }

  playMarketBuy(enabled: boolean) {
    if (!enabled) return;
    this.playTone(523.25, 0.16, 'triangle', 0.05, 0);
    this.playTone(659.25, 0.24, 'sine', 0.06, 0.07);
  }

  playFinaleUnlock(enabled: boolean) {
    if (!enabled) return;
    this.playTone(293.66, 0.6, 'sine', 0.08, 0);
    this.playTone(440, 0.6, 'sine', 0.07, 0.12);
    this.playTone(554.37, 0.7, 'triangle', 0.07, 0.24);
    this.playTone(880, 0.9, 'sine', 0.06, 0.36);
  }

  playTimerDone(enabled: boolean) {
    if (!enabled) return;
    this.playTone(587.33, 0.35, 'sine', 0.07, 0);
    this.playTone(587.33, 0.4, 'sine', 0.05, 0.22);
  }
}

export const soundEngine = new SoundEngine();
