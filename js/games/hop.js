(function () {
  var W = 360, H = 520;
  var R = 9, T = 14;
  var GRAV = 1100, IMPULSE = 380, MAXV = 800, SPACING = 250;
  var FONT = "system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";
  var x, y, vy, dir, passed, barriers, camOff, camY, pops;

  function gapWidth() { return Math.max(90, 150 - passed * 2.5); }
  function hSpeed() { return Math.min(200, 110 + passed * 3); }

  function addBarrier(by) {
    var gw = gapWidth();
    barriers.push({
      y: by,
      gw: gw,
      gx: 20 + Math.random() * (W - 40 - gw),
      passed: false
    });
  }

  var game = {
    id: "drop",
    name: "DROP",
    hint: "Tap or press Space to jump.",
    width: W,
    height: H,
    score: 0,
    over: false,

    init: function () {
      game.score = 0;
      game.over = false;
      x = W / 2;
      y = 0;
      vy = 0;
      dir = Math.random() < 0.5 ? -1 : 1;
      passed = 0;
      barriers = [];
      pops = [];
      camOff = H * 0.3;
      camY = y - camOff;
      addBarrier(320);
    },

    tap: function () {
      vy = -IMPULSE;
      TAP.sound.play("jump");
    },

    update: function (dt) {
      var n = Math.max(1, Math.ceil(Math.abs(vy * dt) / 6));
      var h = dt / n;

      for (var s = 0; s < n; s++) {
        vy = Math.min(MAXV, vy + GRAV * h);
        y += vy * h;
        x += dir * hSpeed() * h;

        if (x < R) { x = R; dir = 1; vy = 0; }
        else if (x > W - R) { x = W - R; dir = -1; vy = 0; }

        for (var i = 0; i < barriers.length; i++) {
          var b = barriers[i];
          if (b.passed) continue;
          if (y - R > b.y + T / 2) {
            b.passed = true;
            passed++;
            var pts = 1 + Math.floor(Math.max(vy, 0) / 250);
            game.score += pts;
            TAP.sound.play("score");
            if (pts > 1) pops.push({ x: x, y: b.y, pts: pts, age: 0 });
          } else if (Math.abs(y - b.y) < R + T / 2) {
            if (x - R + 2 < b.gx || x + R - 2 > b.gx + b.gw) {
              game.over = true;
              TAP.sound.play("hit");
              return;
            }
          }
        }
      }

      var target = H * 0.3 - Math.min(Math.max(vy, 0) / MAXV, 1) * H * 0.14;
      camOff += (target - camOff) * Math.min(1, dt * 5);
      camY = y - camOff;

      var last = barriers[barriers.length - 1];
      while (last.y < camY + H + 300) {
        addBarrier(last.y + SPACING);
        last = barriers[barriers.length - 1];
      }
      while (barriers.length > 1 && barriers[0].y < camY - 60) barriers.shift();

      for (var p = pops.length - 1; p >= 0; p--) {
        pops[p].age += dt;
        if (pops[p].age > 0.8) pops.splice(p, 1);
      }
    },

    draw: function (c) {
      c.fillStyle = "#000";
      c.fillRect(0, 0, W, H);

      var sx = x, sy = y - camY;
      var len = (Math.max(vy, 0) / MAXV) * 50;
      if (len > 6) {
        c.strokeStyle = "#555";
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(sx, sy - R - len);
        c.lineTo(sx, sy - R);
        c.stroke();
      }

      c.fillStyle = "#bdbdbd";
      for (var i = 0; i < barriers.length; i++) {
        var b = barriers[i];
        var by = b.y - camY;
        if (by < -T || by > H + T) continue;
        c.fillRect(0, by - T / 2, b.gx, T);
        c.fillRect(b.gx + b.gw, by - T / 2, W - b.gx - b.gw, T);
      }

      c.textAlign = "center";
      c.font = "800 18px " + FONT;
      for (var p = 0; p < pops.length; p++) {
        var q = pops[p];
        c.globalAlpha = 1 - q.age / 0.8;
        c.fillStyle = "#fff";
        c.fillText("+" + q.pts, q.x, q.y - camY - q.age * 40);
      }
      c.globalAlpha = 1;

      c.fillStyle = "#fff";
      c.beginPath();
      c.arc(sx, sy, R, 0, Math.PI * 2);
      c.fill();
    }
  };

  TAP.createGame(game);
})();
