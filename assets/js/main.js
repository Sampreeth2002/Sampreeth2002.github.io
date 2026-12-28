(function () {
  "use strict";

  var root = document.documentElement;
  var pinned = matchMedia("(min-width: 60.01rem) and (min-height: 40rem)");
  var values = []; // { el, name, now, goal }
  var frame = 0;

  function all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function clamp(n) { return Math.max(0, Math.min(1, n)); }
  function top(el) { return el.getBoundingClientRect().top; }

  function track(el, name) {
    var v = { el: el, name: name, now: null, goal: 0 };
    values.push(v);
    return v;
  }

  // Progress of an element's top edge travelling from one viewport height to another.
  function between(el, from, to, vh) { return clamp((from * vh - top(el)) / ((from - to) * vh)); }

  var hero = document.querySelector(".hero");
  var work = document.querySelector(".work");
  var scene = document.querySelector(".scene");
  var slides = document.querySelector(".slides");
  var band = document.querySelector(".band");
  var steps = document.querySelector(".steps");

  var panels = all(".panel").map(function (el) {
    return { el: el, enter: track(el, "--in"), cover: track(el, "--out"), draw: track(el, "--draw"), y: 0, h: 0 };
  });
  var simple = [];
  function add(sel, from, to) {
    all(sel).forEach(function (el) { simple.push({ el: el, from: from, to: to, v: track(el, "--p") }); });
  }
  add(".small", 0.98, 0.4);
  add(".say", 0.85, 0.35);
  add(".path", 0.95, 0.5);
  add(".contact", 0.8, 0.2);
  var heroV = hero && track(hero, "--p");
  var bandV = band && track(band, "--p");
  var stepsV = steps && track(steps, "--p");
  var sceneV = scene && track(scene, "--p");
  var travel = 0;

  // Panels are sticky and scaled, so their resting positions come from layout, not from their rects.
  function measure() {
    if (work && panels.length) {
      var gap = parseFloat(getComputedStyle(work).rowGap) || 0;
      var y = parseFloat(getComputedStyle(work).paddingTop) || 0;
      panels.forEach(function (p) {
        p.h = p.el.offsetHeight;
        p.y = y;
        p.stick = pinned.matches ? parseFloat(getComputedStyle(p.el).top) || 0 : 0;
        y += p.h + gap;
      });
    }
    if (scene) {
      travel = pinned.matches ? Math.max(0, slides.scrollWidth - root.clientWidth) : 0;
      scene.style.setProperty("--travel", travel + "px");
    }
    aim();
  }

  function aim() {
    var vh = window.innerHeight;
    if (heroV) heroV.goal = clamp(window.scrollY / (hero.offsetTop + hero.offsetHeight));

    if (panels.length) {
      var base = top(work);
      panels.forEach(function (p, i) {
        var y = base + p.y;
        var next = panels[i + 1];
        p.enter.goal = clamp((vh - y) / (vh * 0.7));
        if (pinned.matches) {
          p.draw.goal = clamp((vh * 0.6 - y) / (vh * 0.8 - p.stick));
          p.cover.goal = next ? clamp((vh - (base + next.y)) / (vh - next.stick)) : 0;
        } else {
          p.draw.goal = clamp((vh * 0.85 - y) / (vh * 0.65));
          p.cover.goal = 0;
        }
        p.el.classList.toggle("live", y < vh && p.cover.goal < 1 && y + p.h > -vh);
      });
    }

    simple.forEach(function (s) { s.v.goal = between(s.el, s.from, s.to, vh); });

    // The end of the page can stop short of the finishing line, so finish there.
    if (window.scrollY + vh >= root.scrollHeight - 4) simple.forEach(function (s) { s.v.goal = 1; });

    if (bandV) bandV.goal = clamp((vh - top(band)) / (vh + band.offsetHeight));
    if (stepsV) stepsV.goal = clamp((vh * 0.75 - top(steps)) / steps.offsetHeight);
    if (sceneV) sceneV.goal = travel ? clamp(-top(scene) / travel) : 0;

    if (!frame) frame = requestAnimationFrame(tick);
  }

  // Ease towards the goal so mouse-wheel steps look continuous.
  function tick() {
    var moving = false;
    values.forEach(function (v) {
      if (v.now === v.goal) return;
      v.now = v.now === null || Math.abs(v.goal - v.now) < 0.0008 ? v.goal : v.now + (v.goal - v.now) * 0.16;
      if (v.now !== v.goal) moving = true;
      v.el.style.setProperty(v.name, v.now.toFixed(4));
    });
    frame = moving ? requestAnimationFrame(tick) : 0;
  }

  // Tabbing to a link in a covered panel brings that panel back into view.
  function uncover(e) {
    panels.forEach(function (p) {
      if (pinned.matches && p.cover.goal > 0.2 && p.el.contains(e.target)) {
        window.scrollTo({ top: window.scrollY + top(work) + p.y - p.stick, behavior: "auto" });
      }
    });
  }

  function start() {
    root.classList.add("motion");
    window.addEventListener("scroll", aim, { passive: true });
    window.addEventListener("resize", measure);
    window.addEventListener("load", measure);
    document.addEventListener("focusin", uncover);
    measure();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  }

  function stop() {
    root.classList.remove("motion");
    window.removeEventListener("scroll", aim);
    window.removeEventListener("resize", measure);
    window.removeEventListener("load", measure);
    document.removeEventListener("focusin", uncover);
    cancelAnimationFrame(frame);
    frame = 0;
    values.forEach(function (v) { v.now = null; v.el.style.removeProperty(v.name); });
    if (scene) scene.style.removeProperty("--travel");
  }

  var button = document.getElementById("motion");
  function label() { button.textContent = root.classList.contains("motion") ? "Turn animations off" : "Turn animations on"; }
  if (button) {
    button.hidden = false;
    label();
    button.addEventListener("click", function () {
      var on = !root.classList.contains("motion");
      try { localStorage.setItem("motion", on ? "on" : "off"); } catch (e) { /* storage blocked */ }
      if (on) start(); else stop();
      label();
      button.scrollIntoView({ block: "center", behavior: "auto" });
    });
  }

  if (root.classList.contains("motion")) start();

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
