(function () {
  var TAP = window.TAP = window.TAP || {};
  var ctx = null;
  var enabled = TAP.storage ? TAP.storage.getSetting("sound", "on") === "on" : true;

  function getCtx() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ctx = new AC(); } catch (e) { return null; }
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function tone(c, freq, dur, type, vol, slideTo, delay) {
    var t = c.currentTime + (delay || 0);
    var osc = c.createOscillator();
    var gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  var sounds = {
    jump: function (c) { tone(c, 300, 0.12, "square", 0.06, 620); },
    hit: function (c) { tone(c, 200, 0.3, "sawtooth", 0.08, 40); },
    score: function (c) { tone(c, 880, 0.06, "square", 0.03); },
    success: function (c) {
      tone(c, 660, 0.08, "square", 0.05);
      tone(c, 990, 0.12, "square", 0.05, 0, 0.08);
    }
  };

  TAP.sound = {
    play: function (name) {
      if (!enabled) return;
      try {
        var c = getCtx();
        if (c && sounds[name]) sounds[name](c);
      } catch (e) {}
    },
    unlock: function () { if (enabled) getCtx(); },
    isEnabled: function () { return enabled; },
    toggle: function () {
      enabled = !enabled;
      if (TAP.storage) TAP.storage.setSetting("sound", enabled ? "on" : "off");
      if (enabled) getCtx();
      return enabled;
    }
  };
})();
