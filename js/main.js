/* ============================================================
   杨可洢 · 个人作品集 — 主脚本
   主题切换 / 滚动显现 / 卡通形象互动 / 四段式导航高亮
   ============================================================ */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 主题切换 ---------- */
  var THEME_KEY = "ky-theme";

  function currentTheme() {
    return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function applyTheme(theme) {
    if (theme === "dark") root.setAttribute("data-theme", "dark");
    else root.removeAttribute("data-theme");
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
    Array.prototype.forEach.call(doc.querySelectorAll("[data-theme-toggle]"), function (btn) {
      var isDark = theme === "dark";
      btn.setAttribute("aria-label", isDark ? "切换到浅色模式" : "切换到深色模式");
      btn.setAttribute("title", isDark ? "切换到浅色模式" : "切换到深色模式");
      btn.setAttribute("aria-pressed", String(isDark));
    });
  }

  Array.prototype.forEach.call(doc.querySelectorAll("[data-theme-toggle]"), function (btn) {
    btn.addEventListener("click", function () {
      applyTheme(currentTheme() === "dark" ? "light" : "dark");
    });
  });
  applyTheme(currentTheme());

  /* ---------- 顶部导航滚动状态 ---------- */
  var header = doc.querySelector(".site-header");
  function onScrollHeader() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  onScrollHeader();
  window.addEventListener("scroll", onScrollHeader, { passive: true });

  /* ---------- 年份 ---------- */
  Array.prototype.forEach.call(doc.querySelectorAll("[data-year]"), function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- 滚动显现 ---------- */
  var revealEls = Array.prototype.slice.call(doc.querySelectorAll(".reveal"));
  if (revealEls.length) {
    if ("IntersectionObserver" in window && !reduceMotion) {
      var revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: "0px 0px -36px 0px" });
      revealEls.forEach(function (el) { revealObserver.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add("is-in"); });
    }
  }

  /* ---------- 卡通形象：气泡轮播 + 点击互动 + 鼠标视差 ---------- */
  var stage = doc.querySelector("[data-stage]");
  var mascot = doc.querySelector("[data-mascot]");
  var speech = doc.querySelector("[data-speech]");
  var speechText = doc.querySelector("[data-speech-text]");
  var bob = doc.querySelector("[data-bob]");
  var parallax = doc.querySelector("[data-parallax]");

  if (stage && speech && speechText) {
    var lines = [
      "你好，我是杨可洢的虚拟分身。",
      "这里有 11 个作品，都按四步整理。",
      "点我一下，换个说法。"
    ];
    var clickLines = [
      "依据 → 作品 → 证据 → 复盘，一个都不少。",
      "先看作品，再看我怎么复盘。",
      "选型、排期、薪酬、销售助手、票据核验、酒店用品、顾客声音、猫王音响、咖啡对比、VOC 问卷工具、晚辅小程序，都是真做过的事。",
      "第七个作品把 3,647 条顾客评价，变成了三件优先事项。",
      "第八个作品用 FCB 框架，把 30 条评价整理成三条改进建议。",
      "第九个作品对比了库迪和瑞幸：一样的平价咖啡，顾客的不满却不在同一件事上。",
      "第十个作品把顾客评论做成了问卷工具：先打标签，再四轮走到一张带分支的问卷。",
      "第十一个作品为晚托机构独立开发了晚辅和背单词两个小程序：从拍照识作业到老师确认发送，周末的词库还能接着用。",
      "第四个作品有个好玩的销售助手，能直接点开试。",
      "票据那个只做了一小段：看清、比对、标出来，剩下的交回财务。",
      "慢慢看，每个案例都能翻到原始材料。"
    ];
    var lineIndex = 0;
    var clickIndex = 0;
    var swapTimer = null;

    function setSpeech(text) {
      if (speechText.textContent === text) return;
      speech.classList.add("is-swap");
      window.setTimeout(function () {
        speechText.textContent = text;
        speech.classList.remove("is-swap");
      }, 260);
    }

    function startCycle() {
      if (reduceMotion) return;
      window.clearInterval(swapTimer);
      swapTimer = window.setInterval(function () {
        lineIndex = (lineIndex + 1) % lines.length;
        setSpeech(lines[lineIndex]);
      }, 4200);
    }
    startCycle();

    function hop() {
      if (!bob) return;
      bob.classList.remove("is-hop");
      void bob.offsetWidth;
      bob.classList.add("is-hop");
      window.setTimeout(function () { bob.classList.remove("is-hop"); }, 700);
    }

    function poke() {
      hop();
      setSpeech(clickLines[clickIndex % clickLines.length]);
      clickIndex += 1;
      window.clearInterval(swapTimer);
      window.setTimeout(function () {
        lineIndex = 0;
        startCycle();
      }, 5200);
    }

    if (mascot) {
      mascot.addEventListener("click", poke);
      mascot.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          poke();
        }
      });
    }

    if (parallax && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
      stage.addEventListener("mousemove", function (e) {
        var rect = stage.getBoundingClientRect();
        var x = (e.clientX - rect.left) / rect.width - 0.5;
        var y = (e.clientY - rect.top) / rect.height - 0.5;
        parallax.style.setProperty("--px", (x * 9).toFixed(2) + "px");
        parallax.style.setProperty("--py", (y * 6).toFixed(2) + "px");
        parallax.style.setProperty("--pr", (x * 1.8).toFixed(2) + "deg");
      });
      stage.addEventListener("mouseleave", function () {
        parallax.style.setProperty("--px", "0px");
        parallax.style.setProperty("--py", "0px");
        parallax.style.setProperty("--pr", "0deg");
      });
    }
  }

  /* ---------- 作品详情：四段式导航高亮 ---------- */
  var subnav = doc.querySelector("[data-subnav]");
  var parts = Array.prototype.slice.call(doc.querySelectorAll("[data-part]"));
  if (subnav && parts.length) {
    var links = Array.prototype.slice.call(subnav.querySelectorAll('a[href^="#"]'));
    var ticking = false;

    function updateActive() {
      ticking = false;
      var marker = 170;
      var activeId = parts[0].id;
      parts.forEach(function (part) {
        if (part.getBoundingClientRect().top <= marker) activeId = part.id;
      });
      var nearBottom = window.innerHeight + window.scrollY >= doc.documentElement.scrollHeight - 4;
      if (nearBottom) activeId = parts[parts.length - 1].id;
      links.forEach(function (link) {
        var on = link.getAttribute("href") === "#" + activeId;
        link.classList.toggle("is-active", on);
        if (on) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    }

    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateActive);
    }

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    updateActive();
  }
})();
