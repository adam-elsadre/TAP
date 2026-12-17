(function () {
  var W = 400, H = 440, GROUND = 370;
  var GRAVITY = 2200, JUMP = 760;
  var PX = 70, SIZE = 28;
  var py, vy, onGround, buffer, time, speed, obstacles, sinceSpawn, gapNeeded, marks;

  function rand(a, b) { return a + Math.random() * (b - a); }

  function spawn() {
    var s = game.score, r = Math.random(), w, h;
    if (s >= 10 && r < 0.25) { w = rand(46, 60); h = rand(30, 40); }
    else if (s >= 5 && r < 0.5) { w = rand(22, 28); h = rand(50, 60); }
    else { w = rand(20, 26); h = rand(30, 48); }
    obstacles.push({ x: W + 10, w: w, h: h, passed: false });
    sinceSpawn = 0;
    gapNeeded = w + speed * 0.75 + Math.random() * speed * 0.9;
  }

  var game = {
    id: "hop",
    name: "HOP",
    hint: "Tap or press Space to jump.",
    width: W,
    height: H,
    score: 0,
    over: false,

    init: function () {
      game.score = 0;
      game.over = false;
      py = GROUND - SIZE;
      vy = 0;
      onGround = true;
      buffer = 0;
      time = 0;
      speed = 220;
      obstacles = [];
      sinceSpawn = 0;
      gapNeeded = 100;
      marks = [20, 110, 200, 290, 380];
    },

    tap: function () { buffer = 0.12; },

    update: function (dt) {
      time += dt;
      speed = Math.min(480, 220 + time * 7);
      var move = speed * dt;

      if (buffer > 0) buffer -= dt;
      if (onGround && buffer > 0) {
        vy = -JUMP;
        onGround = false;
        buffer = 0;
        TAP.sound.play("jump");
      }
      if (!onGround) {
        vy += GRAVITY * dt;
        py += vy * dt;
        if (py >= GROUND - SIZE) { py = GROUND - SIZE; vy = 0; onGround = true; }
      }

      for (var i = obstacles.length - 1; i >= 0; i--) {
        var o = obstacles[i];
        o.x -= move;
        if (!o.passed && o.x + o.w < PX) {
          o.passed = true;
          game.score++;
          TAP.sound.play("score");
        }
        if (o.x + o.w < -10) obstacles.splice(i, 1);
      }

      sinceSpawn += move;
      if (sinceSpawn >= gapNeeded) spawn();

      for (var m = 0; m < marks.length; m++) {
        marks[m] -= move;
        if (marks[m] < -20) marks[m] += W + 40;
      }

      var ax1 = PX + 4, ax2 = PX + SIZE - 4, ay1 = py + 4, ay2 = py + SIZE - 2;
      for (var k = 0; k < obstacles.length; k++) {
        var b = obstacles[k];
        var bx1 = b.x + 2, bx2 = b.x + b.w - 2, by1 = GROUND - b.h + 2;
        if (ax2 > bx1 && ax1 < bx2 && ay2 > by1 && ay1 < GROUND) {
          game.over = true;
          TAP.sound.play("hit");
          break;
        }
      }
    },

    draw: function (c) {
      c.fillStyle = "#000";
      c.fillRect(0, 0, W, H);

      c.fillStyle = "#fff";
      c.fillRect(0, GROUND, W, 2);

      c.fillStyle = "#555";
      for (var m = 0; m < marks.length; m++) {
        c.fillRect(marks[m], GROUND + 16, 16, 2);
        c.fillRect(marks[m] + 50, GROUND + 34, 8, 2);
      }

      c.fillStyle = "#bdbdbd";
      for (var i = 0; i < obstacles.length; i++) {
        var o = obstacles[i];
        c.fillRect(o.x, GROUND - o.h, o.w, o.h);
      }

      var rot = 0;
      if (!onGround) rot = ((vy + JUMP) / (2 * JUMP)) * (Math.PI / 2);
      c.save();
      c.translate(PX + SIZE / 2, py + SIZE / 2);
      c.rotate(rot);
      c.fillStyle = "#fff";
      c.fillRect(-SIZE / 2, -SIZE / 2, SIZE, SIZE);
      c.restore();
    }
  };

  TAP.createGame(game);
})();
