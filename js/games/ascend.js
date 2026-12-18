(function () {
  var W = 360, H = 520;
  var S = 20;
  var G = 1500, V = 650, MAXV = 1000;
  var PT = 6;
  var MAX_FALL = 25;
  var FONT = "system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";
  var x, y, vy, dir, grounded, cur, buffer, camY, camMax, platforms;
  var peak, apexY, doomed, lossText, lossAge;

  function speedFor(n) { return Math.min(170, 90 + n * 2); }
  function widthFor(n) { return Math.max(52, 120 - n * 2.2); }
  function gapFor(n) { return Math.min(120, 72 + n * 1.2); }

  function addPlatform(prev) {
    var n = prev.n + 1;
    var gap = gapFor(n);
    var w = widthFor(n);
    var t = (V + Math.sqrt(V * V - 2 * G * gap)) / G;
    var xj = prev.cx - prev.w / 2 + 8 + Math.random() * Math.max(0, prev.w - 16);
    var d = Math.random() < 0.5 ? -1 : 1;
    var land = xj + d * speedFor(prev.n) * t;
    if (land < 0) land = -land;
    if (land > W) land = 2 * W - land;
    var cx = land + (Math.random() - 0.5) * w * 0.4;
    cx = Math.max(w / 2 + 8, Math.min(W - w / 2 - 8, cx));
    platforms.push({ n: n, cx: cx, y: prev.y - gap, w: w });
  }

  function jump() {
    vy = -V;
    grounded = false;
    cur = null;
    buffer = 0;
    apexY = y;
    TAP.sound.play("jump");
  }

  var game = {
    id: "ascend",
    name: "ASCEND",
    hint: "Tap or press Space to jump to the next platform.",
    width: W,
    height: H,
    score: 0,
    over: false,

    init: function () {
      game.score = 0;
      game.over = false;
      platforms = [{ n: 0, cx: W / 2, y: 420, w: 150 }];
      camMax = 420 - H * 0.8;
      camY = camMax;
      x = W / 2;
      y = 420 - S / 2;
      vy = 0;
      dir = Math.random() < 0.5 ? -1 : 1;
      grounded = true;
      cur = platforms[0];
      buffer = 0;
      peak = 0;
      apexY = y;
      doomed = false;
      lossText = "";
      lossAge = 9;
      while (platforms[platforms.length - 1].y > camY - 120) {
        addPlatform(platforms[platforms.length - 1]);
      }
    },

    tap: function () { buffer = 0.08; },

    update: function (dt) {
      var hs = speedFor(game.score);
      if (buffer > 0) buffer -= dt;
      if (lossAge < 9) lossAge += dt;

      if (grounded) {
        x += dir * hs * dt;
        var left = cur.cx - cur.w / 2;
        var right = cur.cx + cur.w / 2;
        if (x < left) { x = left; dir = 1; }
        else if (x > right) { x = right; dir = -1; }
        if (buffer > 0) jump();
      } else {
        var prevBottom = y + S / 2;
        vy = Math.min(MAXV, vy + G * dt);
        y += vy * dt;
        x += dir * hs * dt;
        if (x < S / 2) { x = S / 2; dir = 1; }
        else if (x > W - S / 2) { x = W - S / 2; dir = -1; }
        if (y < apexY) apexY = y;

        if (vy > 0 && !doomed) {
          var bottom = y + S / 2;
          for (var i = 0; i < platforms.length; i++) {
            var p = platforms[i];
            if (prevBottom <= p.y + 1 && bottom >= p.y && Math.abs(x - p.cx) <= p.w / 2 + 4) {
              y = p.y - S / 2;
              vy = 0;
              grounded = true;
              cur = p;
              if (x < p.cx - p.w / 2) x = p.cx - p.w / 2;
              if (x > p.cx + p.w / 2) x = p.cx + p.w / 2;
              var old = game.score;
              game.score = p.n;
              if (p.n > peak) peak = p.n;
              if (p.n > old) {
                TAP.sound.play("score");
              } else if (p.n < old) {
                lossText = "-" + (old - p.n);
                lossAge = 0;
                TAP.sound.play("hit");
              }
              if (buffer > 0) jump();
              break;
            }
          }
        }

        if (!grounded && vy > 0 && !doomed) {
          var ab = apexY + S / 2, nb = y + S / 2, cnt = 0;
          for (var k = 0; k < platforms.length; k++) {
            if (platforms[k].y > ab + 2 && platforms[k].y < nb - 2) cnt++;
          }
          if (cnt > MAX_FALL) doomed = true;
        }
      }

      if (!doomed) {
        var up = y - H * 0.58;
        if (up < camY) camY += (up - camY) * Math.min(1, dt * 8);
        var dn = y - H * 0.7;
        if (dn > camY) camY += (dn - camY) * Math.min(1, dt * 12);
        if (camY > camMax) camY = camMax;
      }

      while (platforms[platforms.length - 1].y > camY - 120) {
        addPlatform(platforms[platforms.length - 1]);
      }

      if (y - camY > H + 30) {
        game.score = peak;
        game.over = true;
        TAP.sound.play("hit");
      }
    },

    draw: function (c) {
      c.fillStyle = "#000";
      c.fillRect(0, 0, W, H);

      c.fillStyle = "#bdbdbd";
      for (var i = 0; i < platforms.length; i++) {
        var p = platforms[i];
        var py = p.y - camY;
        if (py < -10 || py > H + 10) continue;
        c.fillRect(p.cx - p.w / 2, py, p.w, PT);
      }

      if (grounded) {
        var hs = speedFor(game.score);
        var sx = x, sy = y, sv = -V, sd = dir;
        c.fillStyle = "#666";
        for (var k = 0; k < 30; k++) {
          sv += G * 0.045;
          sy += sv * 0.045;
          sx += sd * hs * 0.045;
          if (sx < S / 2) { sx = S / 2; sd = 1; }
          else if (sx > W - S / 2) { sx = W - S / 2; sd = -1; }
          if (sy > y) break;
          c.fillRect(sx - 1.5, sy - camY - 1.5, 3, 3);
        }
      }

      c.fillStyle = "#fff";
      c.fillRect(x - S / 2, y - S / 2 - camY, S, S);

      if (lossAge < 1.2) {
        c.globalAlpha = 1 - lossAge / 1.2;
        c.textAlign = "center";
        c.font = "800 20px " + FONT;
        c.fillStyle = "#fff";
        c.fillText(lossText, x, y - camY - 24 - lossAge * 20);
        c.globalAlpha = 1;
      }
    }
  };

  TAP.createGame(game);
})();
