(function () {
  var W = 360, H = 520;
  var R = 9, T = 14;
  var GRAV = 1400, IMPULSE = 400, MAXV = 900;
  var SPACING = 200;
  var FOLLOW = H * 0.5;
  var x, y, vy, dir, camY, time, passed, barriers, lastCx;

  function gapWidth() { return Math.max(84, 150 - passed * 2.5); }
  function hSpeed() { return Math.min(200, 100 + time * 2.5); }
  function panSpeed() { return Math.min(130, 60 + time * 1.5); }

  function addBarrier(by) {
    var gw = gapWidth();
    var half = gw / 2;
    var c = lastCx + (Math.random() * 2 - 1) * 100;
    c = Math.max(20 + half, Math.min(W - 20 - half, c));
    lastCx = c;
    barriers.push({ y: by, gw: gw, gx: c - half, passed: false });
  }

  var game = {
    id: "drop",
    name: "DROP",
    hint: "Tap or press Space to hop up.",
    width: W,
    height: H,
    score: 0,
    over: false,

    init: function () {
      game.score = 0;
      game.over = false;
      x = W / 2;
      y = 120;
      vy = 0;
      dir = Math.random() < 0.5 ? -1 : 1;
      camY = 0;
      time = 0;
      passed = 0;
      barriers = [];
      lastCx = W / 2;
      addBarrier(380);
    },

    tap: function () {
      vy = -IMPULSE;
      TAP.sound.play("jump");
    },

    update: function (dt) {
      time += dt;
      var n = Math.max(1, Math.ceil(Math.abs(vy * dt) / 6));
      var h = dt / n;

      for (var s = 0; s < n; s++) {
        vy = Math.min(MAXV, vy + GRAV * h);
        y += vy * h;
        x += dir * hSpeed() * h;

        if (x < R) { x = R; dir = 1; }
        else if (x > W - R) { x = W - R; dir = -1; }

        if (y - R < camY) {
          y = camY + R;
          if (vy < 0) vy = 0;
        }

        for (var i = 0; i < barriers.length; i++) {
          var b = barriers[i];
          if (b.passed) continue;
          if (y - R > b.y + T / 2) {
            b.passed = true;
            passed++;
            game.score++;
            TAP.sound.play("score");
          } else if (Math.abs(y - b.y) < R + T / 2) {
            if (x - R + 2 < b.gx || x + R - 2 > b.gx + b.gw) {
              game.over = true;
              TAP.sound.play("hit");
              return;
            }
          }
        }
      }

      camY += panSpeed() * dt;
      if (y - camY > FOLLOW) camY = y - FOLLOW;

      var last = barriers[barriers.length - 1];
      while (last.y < camY + H + 200) {
        addBarrier(last.y + SPACING);
        last = barriers[barriers.length - 1];
      }
      while (barriers.length > 1 && barriers[0].y < camY - 60) barriers.shift();
    },

    draw: function (c) {
      c.fillStyle = "#000";
      c.fillRect(0, 0, W, H);

      c.fillStyle = "#444";
      for (var k = Math.floor(camY / 70); k * 70 < camY + H; k++) {
        c.fillRect(k % 2 ? W - 8 : 4, k * 70 - camY, 4, 14);
      }

      c.fillStyle = "#bdbdbd";
      for (var i = 0; i < barriers.length; i++) {
        var b = barriers[i];
        var by = b.y - camY;
        if (by < -T || by > H + T) continue;
        c.fillRect(0, by - T / 2, b.gx, T);
        c.fillRect(b.gx + b.gw, by - T / 2, W - b.gx - b.gw, T);
      }

      c.fillStyle = "#fff";
      c.fillRect(0, 0, W, 3);

      c.beginPath();
      c.arc(x, y - camY, R, 0, Math.PI * 2);
      c.fill();
    }
  };

  TAP.createGame(game);
})();
