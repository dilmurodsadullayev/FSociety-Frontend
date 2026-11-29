
 // src/features/newYear/utils/fireworksAudio.js

 // =========================================================
 // FSOCIETY — LIGHTWEIGHT REALISTIC FIREWORKS AUDIO
 // =========================================================
 //
 // - Fully synthesized: no MP3 or external dependencies
 // - Four pre-generated explosion variations
 // - Rocket whoosh and rising whistle
 // - One-time sample generation on first user interaction
 // - Reused AudioBuffers
 // - Limited playback voices, volume, stereo and cooldown
 // - Safe on browsers with restricted autoplay
 //
 // =========================================================

 const DEFAULT_VOLUME = 0.35;

 const MAX_TOTAL_VOICES = 4;
 const MAX_LAUNCH_VOICES = 2;
 const MAX_EXPLOSION_VOICES = 3;

 const LAUNCH_COOLDOWN_SECONDS = 0.13;
 const EXPLOSION_COOLDOWN_SECONDS = 0.16;

 const TWO_PI = Math.PI * 2;

 // Lower sample rate keeps memory and synthesis work small.
 const SYNTH_SAMPLE_RATE = 24000;

 // =========================================================
 // HELPERS
 // =========================================================

 const clamp = (value, min, max, fallback = min) => {
   const number = Number(value);

   return Number.isFinite(number)
     ? Math.min(max, Math.max(min, number))
     : fallback;
 };

 const makeRandom = (seed) => {
   let state = seed | 0;

   return () => {
     state ^= state << 13;
     state ^= state >>> 17;
     state ^= state << 5;

     return (state >>> 0) / 4294967296;
   };
 };

 const normalizeBuffer = (
   samples,
   targetPeak = 0.88
 ) => {
   let peak = 0;

   for (
     let i = 0;
     i < samples.length;
     i += 1
   ) {
     const amplitude = Math.abs(samples[i]);

     if (amplitude > peak) {
       peak = amplitude;
     }
   }

   if (peak < 0.0001) {
     return;
   }

   const multiplier = Math.min(
     2.2,
     targetPeak / peak
   );

   for (
     let i = 0;
     i < samples.length;
     i += 1
   ) {
     samples[i] *= multiplier;
   }
 };

 // =========================================================
 // ROCKET LAUNCH SOUND
 // =========================================================
 //
 // A light ignition hiss, airy whoosh and rising whistle.
 //
 // =========================================================

 const buildLaunchBuffer = (context) => {
   const sampleRate = SYNTH_SAMPLE_RATE;
   const duration = 0.58;

   const buffer = context.createBuffer(
     1,
     Math.ceil(duration * sampleRate),
     sampleRate
   );

   const samples = buffer.getChannelData(0);

   const random = makeRandom(2027001);

   let previousNoise = 0;
   let phase = 0;
   let rise = 0;

   const riseStep =
     1 - Math.exp(-25 / sampleRate);

   for (
     let i = 0;
     i < samples.length;
     i += 1
   ) {
     const time = i / sampleRate;
     const progress = time / duration;

     rise += (1 - rise) * riseStep;

     const tail = Math.max(
       0,
       1 - progress
     );

     const envelope =
       rise * tail * tail;

     const white =
       random() * 2 - 1;

     previousNoise =
       previousNoise * 0.84 +
       white * 0.16;

     const hiss =
       white - previousNoise;

     const swoosh =
       previousNoise;

     // Rising frequency makes the rocket appear to climb.

     const frequency =
       290 +
       1030 * progress * progress;

     phase +=
       (TWO_PI * frequency) / sampleRate;

     const whistle =
       Math.sin(phase) * 0.14;

     samples[i] =
       envelope *
       (
         hiss * 0.58 +
         swoosh * 0.39 +
         whistle
       );
   }

   normalizeBuffer(samples, 0.72);

   return buffer;
 };

 // =========================================================
 // REALISTIC SYNTHETIC EXPLOSION
 // =========================================================
 //
 // Sound layers:
 //
 // 1. Sharp initial crack
 // 2. Mid-frequency impact
 // 3. Low-frequency bass boom
 // 4. Fading distant rumble
 // 5. Small secondary crackles
 // 6. Short atmospheric reflections
 //
 // =========================================================

 const buildExplosionBuffer = (
   context,
   variant
 ) => {
   const sampleRate = SYNTH_SAMPLE_RATE;

   const duration =
     1.32 + variant * 0.065;

   const buffer = context.createBuffer(
     1,
     Math.ceil(duration * sampleRate),
     sampleRate
   );

   const samples = buffer.getChannelData(0);

   const random = makeRandom(
     2027007 + variant * 991
   );

   let highFilterMemory = 0;
   let middleFilterMemory = 0;
   let lowFilterMemory = 0;

   let bassPhase = 0;

   const crackSpeed =
     54 + variant * 7;

   const bodySpeed =
     6.1 + variant * 0.65;

   const tailSpeed =
     2.65 + variant * 0.22;

   let bassFrequency =
     132 - variant * 10;

   const bassFrequencyStep = Math.exp(
     Math.log(0.37) /
       (0.43 * sampleRate)
   );

   // Calculate decay multipliers once, not for every sample.

   let crackDecay = 1;
   let bodyDecay = 1;
   let tailDecay = 1;
   let bassDecay = 1;

   const crackDecayStep = Math.exp(
     -crackSpeed / sampleRate
   );

   const bodyDecayStep = Math.exp(
     -bodySpeed / sampleRate
   );

   const tailDecayStep = Math.exp(
     -tailSpeed / sampleRate
   );

   const bassDecayStep = Math.exp(
     -(6.9 + variant * 0.15) /
       sampleRate
   );

   // =======================================================
   // MAIN EXPLOSION BODY
   // =======================================================

   for (
     let i = 0;
     i < samples.length;
     i += 1
   ) {
     const time = i / sampleRate;

     const white =
       random() * 2 - 1;

     crackDecay *= crackDecayStep;
     bodyDecay *= bodyDecayStep;
     tailDecay *= tailDecayStep;
     bassDecay *= bassDecayStep;

     // Lightweight one-pole noise filtering.

     highFilterMemory =
       highFilterMemory * 0.93 +
       white * 0.07;

     middleFilterMemory =
       middleFilterMemory * 0.79 +
       white * 0.21;

     lowFilterMemory =
       lowFilterMemory * 0.985 +
       white * 0.015;

     const sharp =
       white - highFilterMemory;

     const middle =
       middleFilterMemory;

     const low =
       lowFilterMemory;

     // Sharp initial crack.

     const crack =
       sharp * 1.18 * crackDecay;

     // Wide impact sound.

     const impact =
       (
         middle * 0.86 +
         sharp * 0.17
       ) *
       bodyDecay;

     // Fading low-frequency rumble.

     const rumble =
       low * 1.5 * tailDecay;

     // Falling pitch creates the bass boom.

     bassPhase +=
       (TWO_PI * bassFrequency) /
       sampleRate;

     if (time < 0.43) {
       bassFrequency *= bassFrequencyStep;
     }

     const lowBoom =
       Math.sin(bassPhase) *
       bassDecay *
       0.81;

     samples[i] =
       crack +
       impact +
       rumble +
       lowBoom;
   }

   // =======================================================
   // SECONDARY CRACKLES
   // =======================================================

   const crackleCount =
     5 + variant;

   for (
     let j = 0;
     j < crackleCount;
     j += 1
   ) {
     const startSeconds =
       0.12 + random() * 0.58;

     const startIndex = Math.floor(
       startSeconds * sampleRate
     );

     const popSamples = Math.floor(
       (
         0.012 +
         random() * 0.026
       ) *
       sampleRate
     );

     const amplitude =
       0.09 + random() * 0.11;

     let lowPass = 0;

     for (
       let k = 0;
       k < popSamples &&
       startIndex + k < samples.length;
       k += 1
     ) {
       const white =
         random() * 2 - 1;

       lowPass =
         lowPass * 0.72 +
         white * 0.28;

       const decay =
         1 - k / popSamples;

       samples[startIndex + k] +=
         (white - lowPass) *
         amplitude *
         decay *
         decay;
     }
   }

   // =======================================================
   // SHORT DISTANT REFLECTIONS
   // =======================================================
   //
   // Pre-baked echoes avoid real-time delay/reverb nodes.
   //
   // =======================================================

   const firstEcho = Math.round(
     sampleRate * 0.14
   );

   const secondEcho = Math.round(
     sampleRate * 0.27
   );

   for (
     let i = secondEcho;
     i < samples.length;
     i += 1
   ) {
     samples[i] +=
       samples[i - firstEcho] * 0.10 +
       samples[i - secondEcho] * 0.045;
   }

   // =======================================================
   // END FADE
   // =======================================================

   const fadeSamples = Math.min(
     Math.floor(sampleRate * 0.09),
     samples.length
   );

   for (
     let i = 0;
     i < fadeSamples;
     i += 1
   ) {
     const index =
       samples.length -
       fadeSamples +
       i;

     samples[index] *=
       1 - i / fadeSamples;
   }

   normalizeBuffer(samples, 0.88);

   return buffer;
 };

 // =========================================================
 // FIREWORKS AUDIO ENGINE
 // =========================================================

 class FireworksAudioEngine {
   constructor() {
     this.context = null;
     this.master = null;
     this.buffers = null;

     this.enabled = true;
     this.volume = DEFAULT_VOLUME;

     this.lastPlayed = {
       launch: -Infinity,
       explosion: -Infinity,
     };

     this.activeVoices = [];

     this.previousExplosionIndex = -1;
   }

   // =======================================================
   // BROWSER SUPPORT
   // =======================================================

   get supported() {
     return (
       typeof window !== "undefined" &&
       Boolean(
         window.AudioContext ||
         window.webkitAudioContext
       )
     );
   }

   // =======================================================
   // INITIALIZE ON FIRST USER ACTION
   // =======================================================

   ensureContext() {
     if (!this.supported) {
       return null;
     }

     if (
       this.context &&
       this.context.state !== "closed"
     ) {
       return this.context;
     }

     try {
       const AudioContextClass =
         window.AudioContext ||
         window.webkitAudioContext;

       const context = new AudioContextClass({
         latencyHint: "interactive",
       });

       // ===================================================
       // DYNAMIC COMPRESSOR
       // ===================================================

       const compressor =
         context.createDynamicsCompressor();

       compressor.threshold.value = -16;
       compressor.knee.value = 12;
       compressor.ratio.value = 4;
       compressor.attack.value = 0.004;
       compressor.release.value = 0.21;

       // ===================================================
       // MASTER VOLUME
       // ===================================================

       const master =
         context.createGain();

       master.gain.value =
         this.enabled
           ? this.volume
           : 0;

       master.connect(compressor);

       compressor.connect(
         context.destination
       );

       this.context = context;
       this.master = master;

       // ===================================================
       // GENERATE AUDIO BUFFERS ONCE
       // ===================================================

       this.buffers = {
         launch: buildLaunchBuffer(context),

         explosions: [
           buildExplosionBuffer(context, 0),
           buildExplosionBuffer(context, 1),
           buildExplosionBuffer(context, 2),
           buildExplosionBuffer(context, 3),
         ],
       };

       this.activeVoices = [];
       this.previousExplosionIndex = -1;

       this.lastPlayed.launch = -Infinity;
       this.lastPlayed.explosion = -Infinity;

       return context;
     } catch {
       const context = this.context;

       this.context = null;
       this.master = null;
       this.buffers = null;

       if (
         context &&
         context.state !== "closed"
       ) {
         void context.close().catch(
           () => {}
         );
       }

       return null;
     }
   }

   // =======================================================
   // UNLOCK AUDIO
   // =======================================================
   //
   // Call from the fireworks button click.
   //
   // =======================================================

   unlock() {
     if (
       !this.enabled ||
       this.volume <= 0
     ) {
       return Promise.resolve(false);
     }

     const context = this.ensureContext();

     if (!context) {
       return Promise.resolve(false);
     }

     if (
       context.state === "running"
     ) {
       return Promise.resolve(true);
     }

     return context
       .resume()
       .then(
         () =>
           context.state === "running"
       )
       .catch(() => false);
   }

   // Compatibility method.
   preload() {
     return Promise.resolve(
       Boolean(this.buffers)
     );
   }

   // =======================================================
   // ENABLE / DISABLE
   // =======================================================

   setEnabled(value) {
     this.enabled = Boolean(value);

     this.updateVolume();
   }

   // =======================================================
   // VOLUME
   // =======================================================

   setVolume(value) {
     this.volume = clamp(
       value,
       0,
       1,
       DEFAULT_VOLUME
     );

     this.updateVolume();
   }

   updateVolume() {
     if (
       !this.context ||
       !this.master ||
       this.context.state === "closed"
     ) {
       return;
     }

     this.master.gain.setTargetAtTime(
       this.enabled
         ? this.volume
         : 0,
       this.context.currentTime,
       0.025
     );
   }

   // =======================================================
   // AVAILABILITY
   // =======================================================

   canPlay() {
     return Boolean(
       this.enabled &&
       this.volume > 0 &&
       this.buffers &&
       this.master &&
       this.context?.state === "running" &&
       (
         typeof document === "undefined" ||
         !document.hidden
       )
     );
   }

   // =======================================================
   // VOICE LIMITS
   // =======================================================

   takeSlot(kind, bufferDuration) {
     if (!this.canPlay()) {
       return false;
     }

     const now =
       this.context.currentTime;

     const cooldown =
       kind === "launch"
         ? LAUNCH_COOLDOWN_SECONDS
         : EXPLOSION_COOLDOWN_SECONDS;

     if (
       now - this.lastPlayed[kind] <
       cooldown
     ) {
       return false;
     }

     this.activeVoices =
       this.activeVoices.filter(
         (voice) =>
           voice.until > now
       );

     const sameKind =
       this.activeVoices.filter(
         (voice) =>
           voice.kind === kind
       ).length;

     const kindLimit =
       kind === "launch"
         ? MAX_LAUNCH_VOICES
         : MAX_EXPLOSION_VOICES;

     if (
       sameKind >= kindLimit ||
       this.activeVoices.length >=
         MAX_TOTAL_VOICES
     ) {
       return false;
     }

     this.lastPlayed[kind] = now;

     this.activeVoices.push({
       kind,
       until: now + bufferDuration,
     });

     return true;
   }

   // =======================================================
   // PLAY REUSABLE AUDIO BUFFER
   // =======================================================

   playBuffer(
     buffer,
     kind,
     loudness,
     pan,
     rate
   ) {
     if (
       !buffer ||
       !this.canPlay()
     ) {
       return false;
     }

     const duration =
       buffer.duration / rate;

     if (
       !this.takeSlot(kind, duration)
     ) {
       return false;
     }

     try {
       const context = this.context;

       const source =
         context.createBufferSource();

       const gain =
         context.createGain();

       let panner = null;

       source.buffer = buffer;

       source.playbackRate.value = rate;

       gain.gain.value = loudness;

       source.connect(gain);

       // ===============================================
       // STEREO POSITIONING
       // ===============================================

       if (
         typeof context.createStereoPanner ===
         "function"
       ) {
         panner =
           context.createStereoPanner();

         panner.pan.value = clamp(
           pan,
           -1,
           1,
           0
         );

         gain.connect(panner);

         panner.connect(this.master);
       } else {
         gain.connect(this.master);
       }

       // ===============================================
       // AUTOMATIC CLEANUP
       // ===============================================

       source.onended = () => {
         source.disconnect();
         gain.disconnect();
         panner?.disconnect();
       };

       source.start();

       return true;
     } catch {
       // Audio failures must not stop animations.
       this.activeVoices.pop();

       return false;
     }
   }

   // =======================================================
   // PLAY ROCKET LAUNCH
   // =======================================================

   playLaunch() {
     if (!this.buffers) {
       return false;
     }

     const rate =
       0.94 + Math.random() * 0.13;

     const pan =
       (Math.random() - 0.5) * 0.65;

     return this.playBuffer(
       this.buffers.launch,
       "launch",
       0.47,
       pan,
       rate
     );
   }

   // =======================================================
   // PLAY EXPLOSION
   // =======================================================

   playExplosion(intensity = 1) {
     if (!this.buffers) {
       return false;
     }

     const power = clamp(
       intensity,
       0.25,
       1,
       1
     );

     const count =
       this.buffers.explosions.length;

     // Avoid repeating the same sample consecutively.

     const step =
       1 +
       Math.floor(
         Math.random() *
         (count - 1)
       );

     const index =
       (
         this.previousExplosionIndex +
         step
       ) % count;

     this.previousExplosionIndex = index;

     const rate =
       0.93 + Math.random() * 0.14;

     const pan =
       (Math.random() - 0.5) * 0.85;

     return this.playBuffer(
       this.buffers.explosions[index],
       "explosion",
       0.74 * power,
       pan,
       rate
     );
   }

   // =======================================================
   // CLEANUP
   // =======================================================

   dispose() {
     const context = this.context;

     this.context = null;
     this.master = null;
     this.buffers = null;

     this.activeVoices = [];

     this.previousExplosionIndex = -1;

     this.lastPlayed.launch = -Infinity;
     this.lastPlayed.explosion = -Infinity;

     if (
       context &&
       context.state !== "closed"
     ) {
       return context
         .close()
         .catch(() => {});
     }

     return Promise.resolve();
   }
 }

 // =========================================================
 // SHARED SINGLETON
 // =========================================================

 export const fireworksAudio =
   new FireworksAudioEngine();

 export default fireworksAudio;
