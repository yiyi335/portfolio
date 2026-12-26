/* ============================================================
   HTML 翻页版汇报查看器
   键盘 / 按钮 / 触摸滑动 / 缩略图 / 全屏 / iframe 内嵌
   ============================================================ */
(function () {
  "use strict";

  var body = document.body;
  var doc = document;
  var dir = body.getAttribute("data-dir") || "";
  var count = parseInt(body.getAttribute("data-count") || "0", 10);
  var title = body.getAttribute("data-title") || "汇报";
  if (!count) return;

  var isEmbed = false;
  try { isEmbed = window.self !== window.top; } catch (e) { isEmbed = true; }
  if (isEmbed) body.classList.add("is-embed");

  var img = doc.getElementById("slideImg");
  var progress = doc.getElementById("deckProgress");
  var strip = doc.getElementById("thumbStrip");
  var toast = doc.getElementById("deckToast");
  var curNum = doc.getElementById("curNum");
  var totalNum = doc.getElementById("totalNum");
  var embedCur = doc.getElementById("embedCur");
  var embedTotal = doc.getElementById("embedTotal");
  var prevBtns = Array.prototype.slice.call(doc.querySelectorAll(".js-prev"));
  var nextBtns = Array.prototype.slice.call(doc.querySelectorAll(".js-next"));
  var fsBtns = Array.prototype.slice.call(doc.querySelectorAll("[data-fullscreen]"));

  function pad(n) { return String(n).padStart(2, "0"); }
  function srcOf(i) { return dir + "/slide-" + pad(i + 1) + ".jpg"; }

  if (totalNum) totalNum.textContent = String(count);
  if (embedTotal) embedTotal.textContent = String(count);

  var index = 0;
  var thumbs = [];
  var toastTimer = null;

  /* ---------- 缩略图 ---------- */
  if (strip) {
    for (var i = 0; i < count; i++) {
      (function (n) {
        var btn = doc.createElement("button");
        btn.type = "button";
        btn.className = "thumb";
        btn.setAttribute("aria-label", "跳到第 " + (n + 1) + " 页");
        var timg = doc.createElement("img");
        timg.loading = "lazy";
        timg.decoding = "async";
        timg.alt = "";
        timg.src = srcOf(n);
        var num = doc.createElement("span");
        num.textContent = pad(n + 1);
        btn.appendChild(timg);
        btn.appendChild(num);
        btn.addEventListener("click", function () { show(n); });
        strip.appendChild(btn);
        thumbs.push(btn);
      })(i);
    }
  }

  function showToast(text) {
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add("is-on");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove("is-on"); }, 2200);
  }

  function preload(n) {
    if (n < 0 || n >= count) return;
    var p = new Image();
    p.src = srcOf(n);
  }

  function show(n, skipHash) {
    if (n < 0) n = 0;
    if (n > count - 1) n = count - 1;
    index = n;

    img.classList.remove("is-ready");
    img.onload = function () { img.classList.add("is-ready"); };
    img.onerror = function () { showToast("第 " + (n + 1) + " 页加载失败，请刷新重试"); };
    img.alt = title + " · 第 " + (n + 1) + " 页，共 " + count + " 页";
    img.src = srcOf(n);

    if (curNum) curNum.textContent = pad(n + 1);
    if (embedCur) embedCur.textContent = pad(n + 1);
    if (progress) progress.style.width = (((n + 1) / count) * 100).toFixed(2) + "%";

    thumbs.forEach(function (t, i) { t.classList.toggle("is-active", i === n); });
    if (thumbs[n]) {
      try { thumbs[n].scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" }); } catch (e) {}
    }

    prevBtns.forEach(function (b) { b.disabled = n === 0; });
    nextBtns.forEach(function (b) { b.disabled = n === count - 1; });

    preload(n + 1);
    preload(n - 1);

    if (!skipHash) {
      try { history.replaceState(null, "", "#p=" + (n + 1)); } catch (e) {}
    }
  }

  function go(delta) { show(index + delta); }

  /* 点击画面左右两侧翻页 */
  img.style.cursor = "pointer";
  img.title = "点击左右两侧翻页";
  img.addEventListener("click", function (e) {
    var r = img.getBoundingClientRect();
    go(e.clientX < r.left + r.width / 2 ? -1 : 1);
  });

  prevBtns.forEach(function (b) { b.addEventListener("click", function () { go(-1); }); });
  nextBtns.forEach(function (b) { b.addEventListener("click", function () { go(1); }); });

  /* ---------- 键盘 ---------- */
  doc.addEventListener("keydown", function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var key = e.key;
    if (key === "ArrowLeft" || key === "PageUp") { e.preventDefault(); go(-1); }
    else if (key === "ArrowRight" || key === "PageDown" || key === " ") { e.preventDefault(); go(1); }
    else if (key === "Home") { e.preventDefault(); show(0); }
    else if (key === "End") { e.preventDefault(); show(count - 1); }
    else if (key === "f" || key === "F") { e.preventDefault(); toggleFullscreen(); }
  });

  /* ---------- 触摸滑动 ---------- */
  var touchX = 0, touchY = 0;
  var viewer = doc.getElementById("viewer");
  if (viewer) {
    viewer.addEventListener("touchstart", function (e) {
      if (!e.touches || !e.touches.length) return;
      touchX = e.touches[0].clientX;
      touchY = e.touches[0].clientY;
    }, { passive: true });
    viewer.addEventListener("touchend", function (e) {
      if (!e.changedTouches || !e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - touchX;
      var dy = e.changedTouches[0].clientY - touchY;
      if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        go(dx < 0 ? 1 : -1);
      }
    }, { passive: true });
  }

  /* ---------- 全屏 ---------- */
  function isFullscreen() {
    return !!(doc.fullscreenElement || doc.webkitFullscreenElement);
  }
  function toggleFullscreen() {
    var el = doc.documentElement;
    if (isFullscreen()) {
      (doc.exitFullscreen || doc.webkitExitFullscreen || function () {}).call(doc);
    } else {
      var req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (req) {
        try {
          var r = req.call(el);
          if (r && r.catch) r.catch(function () { showToast("当前环境不允许全屏，可在新窗口打开"); });
        } catch (e) { showToast("当前环境不允许全屏，可在新窗口打开"); }
      } else {
        showToast("当前环境不允许全屏，可在新窗口打开");
      }
    }
  }
  fsBtns.forEach(function (b) { b.addEventListener("click", toggleFullscreen); });
  doc.addEventListener("fullscreenchange", function () {
    var on = isFullscreen();
    fsBtns.forEach(function (b) {
      b.setAttribute("aria-label", on ? "退出全屏" : "全屏");
      b.setAttribute("title", on ? "退出全屏" : "全屏");
    });
  });

  /* ---------- 初始页 ---------- */
  var start = 0;
  var m = /[#&?]p=(\d+)/.exec(window.location.hash || "");
  if (m) start = Math.min(count - 1, Math.max(0, parseInt(m[1], 10) - 1));
  show(start, true);
})();
