class SoundEngine {
    constructor() {
        this.context = null;
        this.enabled = false;
        this.initialized = false;
        this.masterGain = null;
    }

    // Initialize on first user interaction
    init() {
        if (this.initialized) return;
        this.context = new (window.AudioContext || window.webkitAudioContext)();
        this.masterGain = this.context.createGain();
        this.masterGain.gain.value = 0.15;
        this.masterGain.connect(this.context.destination);

        // Auto-resume if suspended
        if (this.context.state === 'suspended') {
            this.context.resume();
        }

        this.initialized = true;
        this.enabled = true;
    }

    // Enable/disable toggle
    toggle() {
        if (!this.initialized) {
            this.init();
        }

        this.enabled = !this.enabled;
        if (this.masterGain) {
            // Small fade to avoid pops
            const ctx = this.context;
            const now = ctx.currentTime;
            this.masterGain.gain.cancelScheduledValues(now);
            this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
            this.masterGain.gain.linearRampToValueAtTime(this.enabled ? 0.15 : 0, now + 0.1);
        }

        // Ensure context is running if enabling
        if (this.enabled && this.context && this.context.state === 'suspended') {
            this.context.resume();
        }

        return this.enabled;
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━
    // SOUND 1: WATCH TICK
    // Plays on: loading complete
    // ━━━━━━━━━━━━━━━━━━━━━━━━━
    playTick() {
        if (!this.initialized || !this.enabled) return;

        const ctx = this.context;
        if (ctx.state === 'suspended') ctx.resume();

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        // Sharp metallic tick
        filter.type = 'highpass';
        filter.frequency.value = 800;

        osc.type = 'square';
        osc.frequency.setValueAtTime(1200, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(
            400, ctx.currentTime + 0.02
        );

        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(
            0.001, ctx.currentTime + 0.08
        );

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.08);
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━
    // SOUND 2: BUTTON HOVER
    // Plays on: hovering buttons
    // Soft mechanical click
    // ━━━━━━━━━━━━━━━━━━━━━━━━━
    playHover() {
        if (!this.initialized || !this.enabled) return;

        const ctx = this.context;
        if (ctx.state === 'suspended') ctx.resume();

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(
            300, ctx.currentTime + 0.05
        );

        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(
            0.001, ctx.currentTime + 0.05
        );

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.05);
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━
    // SOUND 3: BUTTON CLICK
    // Plays on: clicking buttons
    // Deeper satisfying click
    // ━━━━━━━━━━━━━━━━━━━━━━━━━
    playClick() {
        if (!this.initialized || !this.enabled) return;

        const ctx = this.context;
        if (ctx.state === 'suspended') ctx.resume();

        // Low thud
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(150, ctx.currentTime);
        osc1.frequency.exponentialRampToValueAtTime(
            60, ctx.currentTime + 0.1
        );
        gain1.gain.setValueAtTime(0.4, ctx.currentTime);
        gain1.gain.exponentialRampToValueAtTime(
            0.001, ctx.currentTime + 0.15
        );
        osc1.connect(gain1);
        gain1.connect(this.masterGain);
        osc1.start(ctx.currentTime);
        osc1.stop(ctx.currentTime + 0.15);

        // High tick layered on top
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'square';
        osc2.frequency.setValueAtTime(900, ctx.currentTime);
        gain2.gain.setValueAtTime(0.1, ctx.currentTime);
        gain2.gain.exponentialRampToValueAtTime(
            0.001, ctx.currentTime + 0.04
        );
        osc2.connect(gain2);
        gain2.connect(this.masterGain);
        osc2.start(ctx.currentTime);
        osc2.stop(ctx.currentTime + 0.04);
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━
    // SOUND 4: MODAL OPEN
    // Smooth luxury whoosh
    // ━━━━━━━━━━━━━━━━━━━━━━━━━
    playModalOpen() {
        if (!this.initialized || !this.enabled) return;

        const ctx = this.context;
        if (ctx.state === 'suspended') ctx.resume();

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        filter.type = 'lowpass';
        filter.frequency.value = 800;
        filter.Q.value = 0.5;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(80, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(
            200, ctx.currentTime + 0.4
        );

        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(
            0.25, ctx.currentTime + 0.1
        );
        gain.gain.exponentialRampToValueAtTime(
            0.001, ctx.currentTime + 0.6
        );

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.6);
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━
    // SOUND 5: MODAL CLOSE
    // Reverse whoosh
    // ━━━━━━━━━━━━━━━━━━━━━━━━━
    playModalClose() {
        if (!this.initialized || !this.enabled) return;

        const ctx = this.context;
        if (ctx.state === 'suspended') ctx.resume();

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        filter.type = 'lowpass';
        filter.frequency.value = 600;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(200, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(
            60, ctx.currentTime + 0.4
        );

        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(
            0.001, ctx.currentTime + 0.4
        );

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.4);
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━
    // SOUND 6: NAV SCROLL
    // Soft page transition tone
    // ━━━━━━━━━━━━━━━━━━━━━━━━━
    playNavScroll() {
        if (!this.initialized || !this.enabled) return;

        const ctx = this.context;
        if (ctx.state === 'suspended') ctx.resume();

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(
            880, ctx.currentTime + 0.15
        );

        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(
            0.001, ctx.currentTime + 0.2
        );

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.2);
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━
    // SOUND 7: LOADING COMPLETE
    // Two-tone luxury chime
    // Plays when curtain exits
    // ━━━━━━━━━━━━━━━━━━━━━━━━━
    playLoadComplete() {
        if (!this.initialized || !this.enabled) return;

        const ctx = this.context;
        if (ctx.state === 'suspended') ctx.resume();

        // First tone
        const playNote = (freq, startTime, duration) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = 'sine';
            osc.frequency.value = freq;

            gain.gain.setValueAtTime(0, startTime);
            gain.gain.linearRampToValueAtTime(
                0.12, startTime + 0.02
            );
            gain.gain.exponentialRampToValueAtTime(
                0.001, startTime + duration
            );

            osc.connect(gain);
            gain.connect(this.masterGain);
            osc.start(startTime);
            osc.stop(startTime + duration);
        };

        // Two elegant tones - like a luxury doorbell
        playNote(523.25, ctx.currentTime, 0.8);        // C5
        playNote(659.25, ctx.currentTime + 0.15, 0.8); // E5
    }
}

// Export singleton instance
const soundEngine = new SoundEngine();
export default soundEngine;
