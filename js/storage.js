(function () {
  var PREFIX = "tap.";

  function read(key) {
    try { return window.localStorage.getItem(PREFIX + key); }
    catch (e) { return null; }
  }

  function write(key, value) {
    try { window.localStorage.setItem(PREFIX + key, String(value)); return true; }
    catch (e) { return false; }
  }

  window.TAP = window.TAP || {};
  window.TAP.storage = {
    getBest: function (game) {
      var v = parseInt(read("best." + game), 10);
      return isNaN(v) ? 0 : v;
    },
    setBest: function (game, score) {
      if (score > this.getBest(game)) { write("best." + game, score); return true; }
      return false;
    },
    getSetting: function (name, fallback) {
      var v = read("setting." + name);
      return v === null ? fallback : v;
    },
    setSetting: function (name, value) {
      return write("setting." + name, value);
    }
  };
})();
