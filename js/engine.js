(function () {
  var TAP = window.TAP = window.TAP || {};

  TAP.createGame = function (game) {
    var canvas = document.getElementById("game-canvas");
    var stage = document.getElementById("stage");
    var overlay = document.getElementById("overlay");
    var ovTitle = document.getElementById("overlay-title");
    var ovText = document.getElementById("overlay-text");
    var ovButton = document.getElementById("overlay-button");
    var scoreEl = document.getElementById("score");
    var bestEl = document.getElementById("best");
    var soundBtn = document.getElementById("sound-toggle");
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = game.width * dpr;
    canvas.height = game.height * dpr;
    stage.style.width = "min(100%, calc(68vh * " + (game.width / game.height) + "))";

    var state = "ready";
    var last = 0;
    var rafId = 0;
    var canRestart = true;
    var shownScore = -1;

    function render() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      game.draw(ctx);
    }

    function showScore() {
      if (game.score !== shownScore) {
        shownScore = game.score;
        scoreEl.textContent = game.score;
      }
    }

    function showOverlay(title, text, label) {
      ovTitle.textContent = title;
      ovText.textContent = text;
      ovButton.textContent = label;
      overlay.hidden = false;
    }

    function begin() {
      TAP.sound.unlock();
      game.init();
      shownScore = -1;
      showScore();
      overlay.hidden = true;
      state = "playing";
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      last = performance.now();
      rafId = requestAnimationFrame(loop);
    }

    function loop(now) {
      rafId = 0;
      if (state !== "playing") return;
      var dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      game.update(dt);
      showScore();
      render();
      if (game.over) { finish(); return; }
      rafId = requestAnimationFrame(loop);
    }

    function finish() {
      state = "over";
      canRestart = false;
      var prev = TAP.storage.getBest(game.id);
      var isNew = game.score > prev && game.score > 0;
      if (isNew) TAP.storage.setBest(game.id, game.score);
      bestEl.textContent = TAP.storage.getBest(game.id);
      setTimeout(function () {
        if (state !== "over") return;
        showOverlay("Game over", "Score " + game.score + (isNew ? ". New personal best." : ""), "Restart");
        canRestart = true;
      }, 500);
    }

    function pause() {
      if (state !== "playing") return;
      state = "paused";
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      showOverlay("Paused", "", "Resume");
    }

    function resume() {
      if (state !== "paused") return;
      overlay.hidden = true;
      state = "playing";
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      last = performance.now();
      rafId = requestAnimationFrame(loop);
    }

    ovButton.addEventListener("click", function () {
      if (state === "paused") resume();
      else if (state === "ready" || (state === "over" && canRestart)) begin();
    });

    canvas.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      if (state === "playing") game.tap();
    });
    canvas.addEventListener("contextmenu", function (e) { e.preventDefault(); });

    document.addEventListener("keydown", function (e) {
      if (e.code !== "Space") return;
      if (e.target && e.target.id === "sound-toggle") return;
      e.preventDefault();
      if (e.repeat) return;
      if (state === "playing") game.tap();
      else if (state === "paused") resume();
      else if (state === "ready" || (state === "over" && canRestart)) begin();
    });
    document.addEventListener("keyup", function (e) {
      if (e.code !== "Space") return;
      if (e.target && e.target.id === "sound-toggle") return;
      e.preventDefault();
    });

    document.addEventListener("visibilitychange", function () { if (document.hidden) pause(); });
    window.addEventListener("blur", pause);

    function syncSound() {
      var on = TAP.sound.isEnabled();
      soundBtn.textContent = "Sound: " + (on ? "On" : "Off");
      soundBtn.setAttribute("aria-pressed", on ? "true" : "false");
    }
    soundBtn.addEventListener("click", function () { TAP.sound.toggle(); syncSound(); });
    syncSound();

    bestEl.textContent = TAP.storage.getBest(game.id);
    game.init();
    showScore();
    render();
    showOverlay(game.name, game.hint, "Start");
  };
})();
