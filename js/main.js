(function () {
  var W = 96, H = 56;
  var WHITE = "#fff", GREY = "#666";

  function setup(canvas) {
    var dpr = window.devicePixelRatio || 1;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    var ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = WHITE;
    ctx.lineWidth = 2;
    return ctx;
  }

  var previews = {
    hop: function (c) {
      c.fillStyle = GREY; c.fillRect(0, 44, W, 2);
      c.fillStyle = WHITE; c.fillRect(18, 28, 14, 14);
      c.fillRect(66, 32, 8, 12);
    },
    drop: function (c) {
      c.fillStyle = GREY;
      c.fillRect(0, 12, 34, 6); c.fillRect(62, 12, 34, 6);
      c.fillRect(0, 38, 20, 6); c.fillRect(48, 38, 48, 6);
      c.fillStyle = WHITE; c.beginPath(); c.arc(48, 26, 5, 0, 6.283); c.fill();
    },
    pulse: function (c) {
      c.fillStyle = GREY; c.fillRect(8, 27, 80, 2);
      c.strokeRect(54, 20, 16, 16);
      c.fillStyle = WHITE; c.fillRect(36, 18, 4, 20);
    },
    ascend: function (c) {
      c.fillStyle = GREY;
      c.fillRect(10, 46, 28, 4); c.fillRect(54, 32, 28, 4); c.fillRect(22, 18, 28, 4);
      c.fillStyle = WHITE; c.fillRect(62, 22, 10, 10);
    },
    switch: function (c) {
      c.fillStyle = GREY; c.fillRect(0, 17, W, 2); c.fillRect(0, 37, W, 2);
      c.fillStyle = WHITE; c.fillRect(20, 11, 12, 12);
      c.fillRect(66, 31, 10, 12);
    }
  };

  var canvases = document.querySelectorAll("canvas[data-preview]");
  for (var i = 0; i < canvases.length; i++) {
    var name = canvases[i].getAttribute("data-preview");
    if (previews[name]) previews[name](setup(canvases[i]));
  }

  var labels = document.querySelectorAll("[data-best]");
  for (var j = 0; j < labels.length; j++) {
    var game = labels[j].getAttribute("data-best");
    var best = window.TAP && window.TAP.storage ? window.TAP.storage.getBest(game) : 0;
    if (best > 0) labels[j].textContent = "Best: " + best;
  }
})();
