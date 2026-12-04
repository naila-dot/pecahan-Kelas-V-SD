(function (global) {
  'use strict';

  var ctx = null;
  var muted = false;

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      var AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function playTone(freq, duration, type, startOffset, gainVal) {
    var audio = ensureContext();
    if (!audio) return;
    var now = audio.currentTime + (startOffset || 0);
    var osc = audio.createOscillator();
    var gain = audio.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainVal || 0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  var SoundFX = {
    isMuted: function () {
      return muted;
    },
    setMuted: function (value) {
      muted = Boolean(value);
    },
    click: function () {
      playTone(540, 0.06, 'triangle', 0, 0.08);
    },
    correct: function () {
      playTone(523.25, 0.11, 'sine', 0, 0.13);
      playTone(659.25, 0.12, 'sine', 0.09, 0.13);
      playTone(783.99, 0.18, 'sine', 0.18, 0.14);
    },
    wrong: function () {
      playTone(280, 0.16, 'sawtooth', 0, 0.07);
      playTone(210, 0.24, 'sawtooth', 0.13, 0.07);
    },
    victory: function () {
      var notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach(function (n, idx) {
        playTone(n, 0.2, 'triangle', idx * 0.11, 0.14);
      });
    },
    buy: function () {
      playTone(740, 0.09, 'sine', 0, 0.11);
      playTone(987.77, 0.15, 'sine', 0.08, 0.12);
    }
  };

  global.SoundFX = SoundFX;
})(window);
