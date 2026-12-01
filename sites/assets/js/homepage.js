// Kịch bản: pre (màn đen + "BEPHARCO GIỚI THIỆU") → play (video, dải đen mở) → menu (khung logo cuối thu về bên phải thành ảnh đầu của slide; header, lời chào, bốn mục hiện ra)
// → done (phần còn lại). Chạy mỗi lần mở hoặc F5.
(function () {
  var root = document.documentElement;
  var clip = document.getElementById("clip");
  var skipBtn = document.getElementById("skip");
  var replayBtn = document.getElementById("replay");
  var cap = document.getElementById("caption");
  var capTag = cap.querySelector(".cap-tag"), capText = cap.querySelector(".cap-text");

  var PREROLL_MS = 3600;

  // Chú thích theo giây của video đã dựng. Nội dung lấy từ Company Profile.
  var CAPS = [
    [2.2, 6.2, "1963", "Tiền thân là phòng Bào chế thuốc, Ban Dân Y Bến Tre"],
    [7.0, 9.6, "1997", "Huân chương Lao động hạng Nhất"],
    [9.8, 12.2, "2009", "Niêm yết, mã chứng khoán DBT"],
    [12.6, 15.6, "Hôm nay", "3 nhà máy · 7 chi nhánh · 34 tỉnh thành"],
    [16.0, 19.8, "Hệ thống kho", "14 kho đạt chuẩn GSP, GDP trải dài ba miền"],
    [20.2, 23.8, "Sứ mệnh", "Kết nối tri thức dược học, lâm sàng, sản xuất và phân phối"],
    [24.0, 27.0, "Sứ mệnh", "Phụng sự sức khỏe cộng đồng"]
  ];

  var slider = null; // điều khiển slide, gán ở cuối
  var timers = [], raf = 0, shown = -1;
  function stage(s) { root.dataset.intro = s; }
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function clearAll() { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); shown = -1; cap.classList.remove("on"); }

  function tick() {
    var t = clip.currentTime, k = -1;
    for (var i = 0; i < CAPS.length; i++) if (t >= CAPS[i][0] && t < CAPS[i][1]) k = i;
    if (k !== shown) {
      shown = k;
      if (k >= 0) { capTag.textContent = CAPS[k][2]; capText.textContent = CAPS[k][3]; }
      cap.classList.toggle("on", k >= 0);
    }
    raf = requestAnimationFrame(tick);
  }

  // Video vẫn chạy trong lúc thu nhỏ về ô slide và mờ dần, không dừng hình.
  function toMenu() {
    if (slider) slider.restart(); // luôn bắt đầu từ khung logo, nối liền với video
    stage("menu");
    skipBtn.hidden = true;
    later(function () { stage("done"); replayBtn.hidden = false; }, 4400);
  }

  function toDone() {
    clearAll();
    clip.pause();
    skipBtn.hidden = true;
    stage("done");
    replayBtn.hidden = false;
  }

  function play() {
    if (root.dataset.intro !== "pre") return;
    clip.currentTime = 0;
    var p = clip.play();
    if (p && p.catch) p.catch(toDone);
    later(function () { if (root.dataset.intro === "pre") toDone(); }, 8000);
  }

  function start() {
    clearAll();
    var big =window.matchMedia("(min-width: 900px)").matches && !(navigator.connection && navigator.connection.saveData);
    var src = big ? "images/intro-bepharco-4k.mp4" : "images/intro-bepharco-1080.mp4";
    if (clip.getAttribute("src") !== src) { clip.src = src; clip.load(); }
    replayBtn.hidden = true;
    skipBtn.hidden = false;
    stage("pre");
    var ready = new Promise(function (res) {
      if (clip.readyState >= 3) res();
      else { clip.addEventListener("canplay", res, { once: true }); later(res, 6000); }
    });
    var waited = new Promise(function (res) { later(res, PREROLL_MS); });
    Promise.all([ready, waited]).then(play);
  }

  // Dải đen mở chỉ khi khung hình đầu đã hiển thị, để hai hiệu ứng khớp nhau.
  clip.addEventListener("playing", function () {
    if (root.dataset.intro === "pre") { stage("play"); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
  });
  clip.addEventListener("ended", function () {
    cancelAnimationFrame(raf); cap.classList.remove("on");
    if (root.dataset.intro === "play") toMenu();
  });
  clip.addEventListener("error", toDone);
  skipBtn.addEventListener("click", toDone);
  replayBtn.addEventListener("click", function () { window.scrollTo(0, 0); start(); });

  // Slide ảnh trụ sở: tự trượt khi có từ 2 ảnh trở lên.
  (function () {
    var box = document.getElementById("slides");
    var ul = box.querySelector("ul");
    var n = ul.children.length;
    var dots = document.getElementById("dots");
    if (n < 2) { dots.hidden = true; return; }
    var i = 0, timer;
    for (var k = 0; k < n; k++) {
      var b = document.createElement("button");
      b.type = "button"; b.setAttribute("aria-label", "Xem ảnh " + (k + 1));
      (function (k) { b.addEventListener("click", function () { go(k); reset(); }); })(k);
      dots.appendChild(b);
    }
    function go(x) {
      i = (x + n) % n;
      ul.style.transform = "translateX(-" + i * 100 + "%)";
      [].forEach.call(dots.children, function (d, j) { d.setAttribute("aria-current", j === i ? "true" : "false"); });
    }
    function reset() { clearInterval(timer); timer = setInterval(function () { go(i + 1); }, 5500); }
    go(0); reset();
    slider = { restart: function () { go(0); reset(); } };
  })();

  if (root.dataset.intro === "pre") start();
})();
