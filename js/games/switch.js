(function () {
  var W = 360, H = 520;
  var LANES = [110, 250];
  var LANE_W = 92, OB_W = 74;
  var PY = 430, PS = 26;
  var SLIDE = 2000;
  var px, lane, speed, time, obstacles, moved, need, nextLane, travel;

  function rand(a, b) { return a + Math.random() * (b - a); }

  function factor() { return Math.max(0.3, 0.55 - time * 0.004); }

  function spawn() {
    var h = rand(28, 52 + Math.min(24, game.score));
    var l = nextLane;
    obstacles.push({ x: LANES[l], y: -h, h: h, passed: false });
    nextLane = Math.random() < 0.6 ? 1 - l : l;
    if (nextLane !== l) need = h + speed * factor() + Math.random() * speed * 0.25;
    else need = h + 70 + Math.random() * 60;
    moved = 0;
  }

  var game = {
    id: "switch",
    name: "SWITCH",
    hint: "Tap or press Space to switch lanes.",
    width: W,
    height: H,
    score: 0,
    over: false,

    init: function () {
      game.score = 0;
      game.over = false;
      lane = 0;
      px = LANES[0];
      time = 0;
      speed = 220;
      obstacles = [];
      moved = 0;
      need = 220;
      travel = 0;
      nextLane = Math.random() < 0.5 ? 0 : 1;
    },

    tap: function () {
      lane = 1 - lane;
      TAP.sound.play("jump");
    },

    update: function (dt) {
      time += dt;
      speed = Math.min(520, 220 + time * 6);
      var move = speed * dt;
      travel += move;

      var target = LANES[lane];
      var step = SLIDE * dt;
      if (px < target) px = Math.min(target, px + step);
      else if (px > target) px = Math.max(target, px - step);

      moved += move;
      if (moved >= need) spawn();

      for (var i = obstacles.length - 1; i >= 0; i--) {
        var o = obstacles[i];
        o.y += move;
        if (!o.passed && o.y > PY + PS / 2) {
          o.passed = true;
          game.score++;
          TAP.sound.play("score");
        }
        if (o.y > H + 10) { obstacles.splice(i, 1); continue; }

        var ax1 = px - PS / 2 + 3, ax2 = px + PS / 2 - 3;
        var ay1 = PY - PS / 2 + 3, ay2 = PY + PS / 2 - 3;
        var bx1 = o.x - OB_W / 2, bx2 = o.x + OB_W / 2;
        if (ax2 > bx1 && ax1 < bx2 && ay2 > o.y && ay1 < o.y + o.h) {
          game.over = true;
          TAP.sound.play("hit");
          return;
        }
      }
    },

    draw: function (c) {
      c.fillStyle = "#000";
      c.fillRect(0, 0, W, H);

      var off = travel % 60;
      for (var l = 0; l < 2; l++) {
        var lx = LANES[l];
        c.fillStyle = "#0d0d0d";
        c.fillRect(lx - LANE_W / 2, 0, LANE_W, H);
        c.strokeStyle = l === lane ? "#aaa" : "#444";
        c.lineWidth = 2;
        c.strokeRect(lx - LANE_W / 2 + 1, -2, LANE_W - 2, H + 4);
        c.fillStyle = "#2a2a2a";
        for (var yy = off - 60; yy < H; yy += 60) {
          c.fillRect(lx - 1, yy, 2, 20);
        }
      }

      c.fillStyle = "#bdbdbd";
      for (var i = 0; i < obstacles.length; i++) {
        var o = obstacles[i];
        c.fillRect(o.x - OB_W / 2, o.y, OB_W, o.h);
      }

      c.fillStyle = "#fff";
      c.fillRect(px - PS / 2, PY - PS / 2, PS, PS);
    }
  };

  TAP.createGame(game);
})();
