(function () {
  var W = 360, H = 520;
  var R = 9, T = 14;
  var GRAV = 900, IMPULSE = 330, MAXFALL = 380;
  var FLOOR = H * 0.72, CEIL = R + 6;
  var x, y, vx, vy, dir, time, barriers, marks;

  function gapWidth() { return Math.max(84, 150 - game.score * 2.5); }
  function hSpeed() { return Math.min(200, 100 + time * 2.5); }
  function scrollSpeed() { return Math.min(150, 70 + time * 1.8); }

  function addBarrier(y) {
    var gw = gapWidth();
    barriers.push({
      y: y,
      gw: gw,
      gx: 20 + Math.random() * (W - 40 - gw),
      passed: false
    });
  }

  var game = {
    id: "drop",
    name: "DROP",
    hint: "Tap or press Space to float up. Drop through the gaps.",
    width: W,
    height: H,
    score: 0,
    over: false,

    init: function () {
      game.score = 0;
      game.over = false;
      x = W / 2;
      y = 140;
      dir = Math.random() < 0.5 ? -1 : 1;
      vx = 0;
      vy = 0;
      time = 0;
      barriers = [];
      addBarrier(440);
      marks = [];
      for (var i = 0; i < 8; i++) marks.push({ x: i % 2 ? W - 8 : 4, y: i * 70 });
    },

    tap: function () {
      vy = -IMPULSE;
      TAP.sound.play("jump");
    },

    update: function (dt) {
      time += dt;
      var scroll = scrollSpeed() * dt;

      x += dir * hSpeed() * dt;
      if (x < R) { x = R; dir = 1; }
      if (x > W - R) { x = W - R; dir = -1; }

      vy += GRAV * dt;
      if (vy > MAXFALL) vy = MAXFALL;
      y += vy * dt;
      if (y < CEIL) { y = CEIL; if (vy < 0) vy = 0; }
      if (y > FLOOR) { y = FLOOR; if (vy > 0) vy = 0; }

      for (var i = barriers.length - 1; i >= 0; i--) {
        var b = barriers[i];
        b.y -= scroll;
        if (!b.passed && b.y + T / 2 < y - R) {
          b.passed = true;
          game.score++;
          TAP.sound.play("score");
        }
        if (b.y < -30) barriers.splice(i, 1);
      }

      var last = barriers[barriers.length - 1];
      if (!last || last.y < H - 180) addBarrier(H + 14);

      for (var m = 0; m < marks.length; m++) {
        marks[m].y -= scroll;
        if (marks[m].y < -10) marks[m].y += H + 20;
      }

      for (var k = 0; k < barriers.length; k++) {
        var c = barriers[k];
        if (y + R > c.y - T / 2 && y - R < c.y + T / 2) {
          if (x - R + 2 < c.gx || x + R - 2 > c.gx + c.gw) {
            game.over = true;
            TAP.sound.play("hit");
            break;
          }
        }
      }
    },

    draw: function (c) {
      c.fillStyle = "#000";
      c.fillRect(0, 0, W, H);

      c.fillStyle = "#444";
      for (var m = 0; m < marks.length; m++) {
        c.fillRect(marks[m].x, marks[m].y, 4, 14);
      }

      c.fillStyle = "#bdbdbd";
      for (var i = 0; i < barriers.length; i++) {
        var b = barriers[i];
        c.fillRect(0, b.y - T / 2, b.gx, T);
        c.fillRect(b.gx + b.gw, b.y - T / 2, W - b.gx - b.gw, T);
      }

      c.fillStyle = "#fff";
      c.beginPath();
      c.arc(x, y, R, 0, Math.PI * 2);
      c.fill();
    }
  };

  TAP.createGame(game);
})();
