(function () {
  var W = 400, H = 440;
  var L = 30, R = 370, TY = 230;
  var phase, mx, dir, speed, zw, zx, round, streak, timer, arm, result;
  var FONT = "system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";

  function newRound() {
    zw = Math.max(22, 110 - round * 3.5);
    speed = Math.min(560, 190 + round * 15);
    var margin = 24;
    zx = L + margin + zw / 2 + Math.random() * (R - L - 2 * margin - zw);
    dir = round % 2 === 0 ? 1 : -1;
    mx = dir === 1 ? L : R;
    phase = "move";
    arm = 0.25;
  }

  var game = {
    id: "pulse",
    name: "PULSE",
    hint: "Tap or press Space to stop the marker in the zone.",
    width: W,
    height: H,
    score: 0,
    over: false,

    init: function () {
      game.score = 0;
      game.over = false;
      round = 0;
      streak = 0;
      result = null;
      timer = 0;
      newRound();
    },

    tap: function () {
      if (phase !== "move" || arm > 0) return;
      var d = Math.abs(mx - zx);
      var half = zw / 2;

      if (d > half) {
        result = { label: "MISS", sub: "" };
        phase = "result";
        streak = 0;
        game.over = true;
        TAP.sound.play("hit");
        return;
      }

      var label, pts;
      if (d <= Math.max(3, half * 0.18)) {
        label = "PERFECT";
        pts = 3;
        streak++;
        var bonus = Math.min(streak - 1, 5);
        pts += bonus;
        TAP.sound.play("success");
        result = { label: label, sub: "+" + pts + (streak > 1 ? "  COMBO x" + streak : "") };
      } else if (d <= half * 0.55) {
        label = "GOOD";
        pts = 2;
        streak = 0;
        TAP.sound.play("score");
        result = { label: label, sub: "+" + pts };
      } else {
        label = "EDGE";
        pts = 1;
        streak = 0;
        TAP.sound.play("score");
        result = { label: label, sub: "+" + pts };
      }
      game.score += pts;
      phase = "result";
      timer = 0.7;
    },

    update: function (dt) {
      if (phase === "move") {
        if (arm > 0) arm -= dt;
        mx += dir * speed * dt;
        if (mx > R) { mx = R; dir = -1; }
        if (mx < L) { mx = L; dir = 1; }
      } else if (phase === "result" && !game.over) {
        timer -= dt;
        if (timer <= 0) {
          round++;
          newRound();
        }
      }
    },

    draw: function (c) {
      c.fillStyle = "#000";
      c.fillRect(0, 0, W, H);

      c.textAlign = "center";
      c.fillStyle = "#777";
      c.font = "600 14px " + FONT;
      c.fillText("ROUND " + (round + 1), W / 2, 40);

      c.fillStyle = "#666";
      c.fillRect(L, TY - 1, R - L, 2);
      c.fillRect(L - 2, TY - 14, 2, 28);
      c.fillRect(R, TY - 14, 2, 28);

      c.fillStyle = "#1c1c1c";
      c.fillRect(zx - zw / 2, TY - 35, zw, 70);
      c.strokeStyle = "#fff";
      c.lineWidth = 2;
      c.strokeRect(zx - zw / 2, TY - 35, zw, 70);
      c.fillStyle = "#777";
      c.fillRect(zx - 1, TY - 35, 2, 70);

      c.fillStyle = "#fff";
      c.fillRect(mx - 3, TY - 50, 6, 100);

      if (result && phase === "result") {
        c.fillStyle = "#fff";
        c.font = "800 34px " + FONT;
        c.fillText(result.label, W / 2, 130);
        if (result.sub) {
          c.fillStyle = "#aaa";
          c.font = "600 18px " + FONT;
          c.fillText(result.sub, W / 2, 162);
        }
      } else {
        c.fillStyle = "#777";
        c.font = "600 14px " + FONT;
        c.fillText("TAP TO STOP", W / 2, 360);
        if (streak > 1) {
          c.fillStyle = "#aaa";
          c.fillText("PERFECT STREAK " + streak, W / 2, 130);
        }
      }
    }
  };

  TAP.createGame(game);
})();
