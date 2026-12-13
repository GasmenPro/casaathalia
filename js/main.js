/* =========================================================================
   Casa Athalia: behaviour
   Reads content from window.CASA (js/data.js). No dependencies except
   Pannellum, which is loaded on demand only if a 360° panorama exists.
   ========================================================================= */
(function () {
  "use strict";

  var DATA = window.CASA;
  /* Photo for the current Day/Sunset/Night mode (items may define modePhotos). */
  function photoFor(item) {
    var m = document.documentElement.getAttribute("data-mode");
    return (item.modePhotos && item.modePhotos[m]) || item.photo;
  }
  var $ = function (s, root) { return (root || document).querySelector(s); };
  var $$ = function (s, root) { return Array.prototype.slice.call((root || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var isMobile = window.matchMedia("(max-width: 767px)");
  var IMG_DIR = "assets/img/";
  var PANO_DIR = "assets/pano/";
  var PANNELLUM = "https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/";

  function imgSrc(name) { return IMG_DIR + name + ".webp"; }

  function makeImg(name, alt, w, h, lazy) {
    var img = document.createElement("img");
    img.src = imgSrc(name);
    img.setAttribute("data-name", name);
    img.alt = alt || "";
    if (w) img.width = w;
    if (h) img.height = h;
    if (lazy !== false) img.loading = "lazy";
    img.decoding = "async";
    img.draggable = false;
    return img;
  }

  function svgEl(tag, attrs) {
    var el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) el.setAttribute(k, attrs[k]);
    return el;
  }

  function scrollToEl(el) {
    if (!el) return;
    el.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
  }

  /* -------------------------------------------- missing-image fallback
     .webp → .jpg → soft beige placeholder with the file name.        */
  function placeholder(name) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">' +
      '<rect width="400" height="300" fill="#E9DFD0"/>' +
      '<text x="200" y="154" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" fill="#5E5750">' +
      (name || "image") + '</text></svg>';
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  document.addEventListener("error", function (e) {
    var img = e.target;
    if (!img || img.tagName !== "IMG") return;
    var name = img.getAttribute("data-name");
    if (!name) return;
    var src = img.getAttribute("src") || "";
    if (/\.webp$/i.test(src)) { img.src = src.replace(/\.webp$/i, ".jpg"); return; }
    if (src.indexOf("data:") === 0) return;
    img.classList.add("is-missing");
    img.src = placeholder(name + ".webp");
  }, true);

  /* ================================================================ HEADER */
  var header = $("#siteHeader");
  var hero = $("#top");

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      header.classList.toggle("is-solid", !entries[0].isIntersecting);
    }, { rootMargin: "-" + (header.offsetHeight || 84) + "px 0px 0px 0px" }).observe(hero);

    var navLinks = $$(".nav-links a");
    var sectionObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) {
          var on = a.getAttribute("href") === "#" + en.target.id;
          a.classList.toggle("is-active", on);
          if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["top", "villa", "walkthrough", "spaces", "floorplan", "gallery", "location"].forEach(function (id) {
      var s = document.getElementById(id); if (s) sectionObs.observe(s);
    });
  }

  /* Smooth anchor scrolling (offset handled by scroll-padding-top). */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute("href");
    if (id === "#") { e.preventDefault(); return; }
    var target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    if (!menuSheet.hidden) closeMenu(false);
    scrollToEl(target);
    if (history.replaceState) history.replaceState(null, "", id);
  });

  /* ------------------------------------------------------------ focus trap */
  function trapFocus(container, e) {
    if (e.key !== "Tab") return;
    var f = $$('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])', container)
      .filter(function (el) { return el.offsetParent !== null || el === document.activeElement; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ----------------------------------------------------------- mobile menu */
  var menuBtn = $("#menuBtn"), menuSheet = $("#menuSheet"), menuClose = $("#menuClose");
  function openMenu() {
    menuSheet.hidden = false;
    menuBtn.setAttribute("aria-expanded", "true");
    document.body.classList.add("no-scroll");
    menuClose.focus();
  }
  function closeMenu(restoreFocus) {
    menuSheet.hidden = true;
    menuBtn.setAttribute("aria-expanded", "false");
    document.body.classList.remove("no-scroll");
    if (restoreFocus !== false) menuBtn.focus();
  }
  menuBtn.addEventListener("click", openMenu);
  menuClose.addEventListener("click", function () { closeMenu(); });
  menuSheet.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
    trapFocus(menuSheet, e);
  });

  /* ================================================================== HERO */
  var MODES = ["day", "sunset", "night"];
  var modeBtns = $$(".mode-switch [role=radio]");
  var heroImgs = $$(".hero-img");

  function loadHeroImg(img) {
    var ds = img.getAttribute("data-src");
    if (ds) { img.src = ds; img.removeAttribute("data-src"); }
  }
  function setMode(mode, save) {
    if (MODES.indexOf(mode) < 0) mode = "day";
    document.documentElement.setAttribute("data-mode", mode);
    heroImgs.forEach(function (img) {
      var on = img.getAttribute("data-mode-img") === mode;
      if (on) loadHeroImg(img);
      img.classList.toggle("is-on", on);
      img.setAttribute("aria-hidden", on ? "false" : "true");
    });
    modeBtns.forEach(function (b) {
      var on = b.getAttribute("data-mode") === mode;
      b.setAttribute("aria-checked", on ? "true" : "false");
      b.tabIndex = on ? 0 : -1;
    });
    if (save) { try { localStorage.setItem("casa-mode", mode); } catch (e) { /* storage blocked */ } }
    var tc = document.querySelector('meta[name="theme-color"]');
    if (tc) tc.setAttribute("content", { day: "#FBF9F5", sunset: "#F7EEE6", night: "#111418" }[mode]);
    document.dispatchEvent(new CustomEvent("casa:mode", { detail: mode }));
  }
  /* Theme change spreads out in a circle from the chosen button
     (View Transitions API; plain cross-fade where unsupported).   */
  var switching = false;
  function whenLoaded(img) {
    loadHeroImg(img);
    if (img.complete && img.naturalWidth) return Promise.resolve();
    return new Promise(function (resolve) {
      var done = function () { resolve(); };
      img.addEventListener("load", done, { once: true });
      img.addEventListener("error", done, { once: true });
      setTimeout(done, 900);
    });
  }
  function switchMode(mode, btn) {
    var html = document.documentElement;
    if (mode === html.getAttribute("data-mode") || switching) return;
    if (!document.startViewTransition || reduceMotion.matches) { setMode(mode, true); return; }
    var r = btn.getBoundingClientRect();
    var x = r.left + r.width / 2, y = r.top + r.height / 2;
    var radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    var target = heroImgs.filter(function (img) { return img.getAttribute("data-mode-img") === mode; })[0];
    switching = true;
    whenLoaded(target).then(function () {
      var vt = document.startViewTransition(function () {
        html.classList.add("vt-instant");
        setMode(mode, true);
      });
      vt.ready.then(function () {
        html.animate(
          { clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + radius + "px at " + x + "px " + y + "px)"] },
          { duration: 1100, easing: "cubic-bezier(.65,0,.25,1)", pseudoElement: "::view-transition-new(root)" }
        );
      }).catch(function () {});
      vt.finished.finally(function () { html.classList.remove("vt-instant"); switching = false; });
    });
  }

  modeBtns.forEach(function (b, i) {
    b.addEventListener("click", function () { switchMode(b.getAttribute("data-mode"), b); });
    b.addEventListener("keydown", function (e) {
      var d = (e.key === "ArrowRight" || e.key === "ArrowDown") ? 1 : (e.key === "ArrowLeft" || e.key === "ArrowUp") ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      var next = modeBtns[(i + d + modeBtns.length) % modeBtns.length];
      next.focus();
      switchMode(next.getAttribute("data-mode"), next);
    });
  });
  setMode(document.documentElement.getAttribute("data-mode"), false);

  /* Hero opening: start once the fonts are ready so the lines rise cleanly. */
  (function () {
    var go = function () { document.documentElement.classList.add("hero-go"); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
    setTimeout(go, 1500);
  })();
  window.addEventListener("load", function () {
    var idle = window.requestIdleCallback || function (fn) { setTimeout(fn, 1200); };
    idle(function () { heroImgs.forEach(loadHeroImg); });
  });

  /* ======================================================== REVEAL MOTION */
  var reveals = $$(".reveal");
  reveals.forEach(function (el) {
    if (!el.children.length || el.classList.contains("wordmark")) el.classList.add("reveal-self");
    Array.prototype.forEach.call(el.children, function (c, i) { c.style.setProperty("--i", i); });
  });
  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); revealObs.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { revealObs.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ============================================================= PARALLAX */
  var parallaxEls = $$("[data-parallax]");
  var afternoonBg = $("#afternoonBg");
  var ticking = false;
  function parallax() {
    ticking = false;
    if (reduceMotion.matches) return;
    var vh = window.innerHeight;
    parallaxEls.forEach(function (el) {
      var r = el.parentNode.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var delta = (r.top + r.height / 2) - vh / 2;
      var f = parseFloat(el.getAttribute("data-parallax")) || 1;
      el.style.transform = "translate3d(0," + ((f - 1) * delta).toFixed(1) + "px,0)";
    });
    if (afternoonBg) {
      var s = afternoonBg.parentNode.getBoundingClientRect();
      if (s.bottom > 0 && s.top < vh) {
        var d = (s.top + s.height / 2) - vh / 2;
        afternoonBg.style.transform = "translate3d(0," + (-0.1 * d).toFixed(1) + "px,0)";
      }
    }
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(parallax); }
  }, { passive: true });
  window.addEventListener("resize", parallax);
  parallax();

  /* =========================================================== WALKTHROUGH */
  var walk = (function () {
    var section = $("#walkthrough");
    var flatWrap = $("#walkFlat");
    var panoWrap = $("#walkPano");
    var pillsWrap = $("#scenePills");
    var progressFill = $("#progressFill");
    var live = $("#sceneLive");
    var tourBtn = $("#tourBtn");
    var fsBtn = $("#fsBtn");
    var minimap = $("#minimap");
    var scenes = DATA.scenes;
    var idx = 0;
    var inited = false;
    var flatScenes = [];      // { el, layer, img, offset, loaded }
    var pills = [];
    var panoAvail = {};
    var viewer = null;
    var touring = false, tourTimer = null, rotateRaf = null;
    var mmDot, mmPulse, mmRooms = {};

    function sceneIndex(id) {
      for (var i = 0; i < scenes.length; i++) if (scenes[i].id === id) return i;
      return -1;
    }

    /* ---- flat fallback ---- */
    function hotspotButton(h) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "hotspot";
      b.innerHTML = '<span class="hotspot-dot" aria-hidden="true"></span><span class="hotspot-label"></span>';
      b.lastChild.textContent = h.label;
      b.addEventListener("click", function (e) {
        e.stopPropagation(); stopTour();
        /* step toward the dot: zoom origin = the hotspot's position in the stage */
        var st = flatWrap.getBoundingClientRect(), r = b.querySelector(".hotspot-dot").getBoundingClientRect();
        go(sceneIndex(h.target), { x: r.left + r.width / 2 - st.left, y: r.top + r.height / 2 - st.top });
      });
      b.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
      return b;
    }

    function buildFlat() {
      scenes.forEach(function (s, i) {
        var el = document.createElement("div");
        el.className = "flat-scene";
        el.setAttribute("aria-hidden", "true");
        var layer = document.createElement("div");
        layer.className = "flat-layer";
        var img = document.createElement("img");
        img.alt = s.alt || s.label;
        img.setAttribute("data-name", photoFor(s));
        img.width = 1600; img.height = 1200;
        img.draggable = false;
        layer.appendChild(img);
        s.hotspots.forEach(function (h) {
          var b = hotspotButton(h);
          b.style.left = h.x + "%";
          b.style.top = h.y + "%";
          layer.appendChild(b);
        });
        el.appendChild(layer);
        flatWrap.appendChild(el);
        flatScenes[i] = { el: el, layer: layer, img: img, offset: null, loaded: false };
      });
    }

    function ensureLoaded(i) {
      var f = flatScenes[i];
      if (f && !f.loaded) { f.img.src = imgSrc(photoFor(scenes[i])); f.loaded = true; }
    }
    /* Swap mode-specific photos (e.g. Entrance by day / sunset / night). */
    document.addEventListener("casa:mode", function () {
      flatScenes.forEach(function (f, i) {
        var s = scenes[i];
        if (!f || !s.modePhotos) return;
        var name = photoFor(s);
        f.img.setAttribute("data-name", name);
        f.img.classList.remove("is-missing");
        if (f.loaded) f.img.src = imgSrc(name);
      });
    });

    function bounds() {
      var w = flatWrap.clientWidth;
      return { min: -(w * 1.3 - w), max: 0 };
    }
    function setOffset(f, x) {
      var b = bounds();
      f.offset = Math.max(b.min, Math.min(b.max, x));
      f.layer.style.transform = "translate3d(" + f.offset.toFixed(1) + "px,0,0)";
    }

    /* drag-to-pan with inertia */
    function bindDrag() {
      var dragging = false, startX = 0, startOff = 0, lastX = 0, lastT = 0, vel = 0, raf = null, pid = null;
      flatWrap.addEventListener("pointerdown", function (e) {
        if (e.button !== 0) return;
        var f = flatScenes[idx];
        dragging = true; pid = e.pointerId;
        startX = lastX = e.clientX; lastT = performance.now(); vel = 0;
        startOff = f.offset || 0;
        cancelAnimationFrame(raf);
        flatWrap.classList.add("is-dragging");
      });
      flatWrap.addEventListener("pointermove", function (e) {
        if (!dragging || e.pointerId !== pid) return;
        var dx = e.clientX - startX;
        if (Math.abs(dx) > 4 && !flatWrap.hasPointerCapture(pid)) {
          try { flatWrap.setPointerCapture(pid); } catch (err) { /* ignore */ }
          stopTour();
        }
        var now = performance.now();
        vel = (e.clientX - lastX) / Math.max(1, now - lastT);
        lastX = e.clientX; lastT = now;
        setOffset(flatScenes[idx], startOff + dx);
      });
      function end(e) {
        if (!dragging || (e && e.pointerId !== pid)) return;
        dragging = false;
        flatWrap.classList.remove("is-dragging");
        if (reduceMotion.matches) return;
        var f = flatScenes[idx];
        var v = vel * 16;
        (function step() {
          v *= 0.94;
          if (Math.abs(v) < 0.2) return;
          setOffset(f, f.offset + v);
          raf = requestAnimationFrame(step);
        })();
      }
      flatWrap.addEventListener("pointerup", end);
      flatWrap.addEventListener("pointercancel", end);
    }

    /* ---- Pannellum (upgrade when panoramas exist) ---- */
    function checkPano(id) {
      return new Promise(function (resolve) {
        if (location.protocol === "file:") return resolve(false); // WebGL can't read local files
        if ((DATA.panoramas || []).indexOf(id) < 0) return resolve(false);
        var im = new Image();
        im.onload = function () { resolve(true); };
        im.onerror = function () { resolve(false); };
        im.src = PANO_DIR + id + ".jpg";
      });
    }
    function loadPannellum() {
      return new Promise(function (resolve, reject) {
        if (window.pannellum) return resolve();
        var css = document.createElement("link");
        css.rel = "stylesheet"; css.href = PANNELLUM + "pannellum.css";
        document.head.appendChild(css);
        var js = document.createElement("script");
        js.src = PANNELLUM + "pannellum.js";
        js.onload = function () { resolve(); };
        js.onerror = reject;
        document.head.appendChild(js);
      });
    }
    function tooltip(div, args) {
      div.appendChild(hotspotButton(args));
    }
    function initPannellum(firstId) {
      var cfg = { default: { firstScene: firstId, sceneFadeDuration: 400, autoLoad: true }, scenes: {} };
      scenes.forEach(function (s) {
        if (!panoAvail[s.id]) return;
        cfg.scenes[s.id] = {
          type: "equirectangular",
          panorama: PANO_DIR + s.id + ".jpg",
          hfov: 100, showControls: false, compass: false, mouseZoom: false,
          hotSpots: s.hotspots.map(function (h) {
            return { pitch: h.pitch || 0, yaw: h.yaw || 0, cssClass: "casa-hs", createTooltipFunc: tooltip, createTooltipArgs: h };
          })
        };
      });
      viewer = window.pannellum.viewer(panoWrap, cfg);
      panoWrap.addEventListener("pointerdown", stopTour);
      panoWrap.addEventListener("touchstart", stopTour, { passive: true });
    }

    /* ---- UI ---- */
    function buildPills() {
      scenes.forEach(function (s, i) {
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = s.label;
        b.setAttribute("aria-current", "false");
        b.addEventListener("click", function () { stopTour(); go(i); });
        pillsWrap.appendChild(b);
        pills.push(b);
      });
    }

    function buildMinimap() {
      var svg = svgEl("svg", { viewBox: "14 14 736 404", "aria-hidden": "false", role: "group", "aria-label": "Mini map of the villa" });
      DATA.rooms.forEach(function (r) {
        if (r.x == null) return;
        var target = sceneIndex(r.scene);
        var rect = svgEl("rect", { x: r.x, y: r.y, width: r.w, height: r.h, class: "mm-room", tabindex: "0", role: "button", "aria-label": "Go to " + r.name });
        rect.addEventListener("click", function () { stopTour(); go(target); });
        rect.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); stopTour(); go(target); }
        });
        svg.appendChild(rect);
        mmRooms[r.id] = r;
        if (r.id === "pool") svg.appendChild(svgEl("rect", { x: r.x + 18, y: r.y + 18, width: r.w - 36, height: r.h - 36, class: "mm-water" }));
      });
      mmDot = svgEl("g", { class: "mm-marker" });
      mmPulse = svgEl("circle", { r: 12, class: "mm-pulse" });
      mmDot.appendChild(mmPulse);
      mmDot.appendChild(svgEl("circle", { r: 12, class: "mm-dot" }));
      svg.appendChild(mmDot);
      minimap.appendChild(svg);
    }
    function updateMinimap(roomId) {
      var r = mmRooms[roomId];
      if (!r || !mmDot) return;
      var cx = r.x + r.w / 2, cy = r.y + r.h / 2;
      mmDot.style.transform = "translate(" + cx + "px," + cy + "px)"; /* glides via CSS */
      $$(".mm-room", minimap).forEach(function (el, k) {
        el.classList.toggle("is-current", el.getAttribute("aria-label") === "Go to " + r.name);
      });
    }

    /* ---- scene change motion ----
       Hotspot: the old view pushes in toward the dot while the new one settles,
       so it feels like walking forward. Pills / keys: a gentle settle.       */
    /* Phase 1 runs before the .is-on swap so both scenes start from the right state. */
    function stepPrepare(from, to, origin) {
      if (origin) {
        from.el.style.transformOrigin = origin.x + "px " + origin.y + "px";
        from.el.classList.add("is-stepping");
        setTimeout(function () { from.el.classList.remove("is-stepping"); from.el.style.transformOrigin = ""; }, 1000);
      }
      to.el.classList.add(origin ? "is-arriving" : "is-settling");
    }
    /* Phase 2: commit the start frame, then let the new scene ease in. */
    function stepRun(to) {
      void to.el.offsetWidth;
      to.el.classList.remove("is-arriving", "is-settling");
    }

    /* ---- scene change ---- */
    function go(i, origin) {
      if (i < 0) return;
      if (!inited) init();
      var prevIdx = idx;
      idx = (i + scenes.length) % scenes.length;
      var animate = !reduceMotion.matches && prevIdx !== idx && flatScenes[prevIdx] && flatScenes[prevIdx].el.classList.contains("is-on");
      var s = scenes[idx];
      var usePano = !!(viewer && panoAvail[s.id]);

      panoWrap.hidden = !usePano;
      flatWrap.style.visibility = usePano ? "hidden" : "visible";
      if (usePano && viewer.getScene() !== s.id) viewer.loadScene(s.id);

      ensureLoaded(idx);
      ensureLoaded((idx + 1) % scenes.length);
      if (animate) stepPrepare(flatScenes[prevIdx], flatScenes[idx], origin);
      flatScenes.forEach(function (f, k) {
        var on = k === idx;
        f.el.classList.toggle("is-on", on);
        f.el.setAttribute("aria-hidden", on ? "false" : "true");
        $$("button", f.el).forEach(function (b) { b.tabIndex = on ? 0 : -1; });
      });
      var f = flatScenes[idx];
      if (f.offset === null) setOffset(f, bounds().min / 2);
      if (animate) stepRun(f);

      pills.forEach(function (b, k) { b.setAttribute("aria-current", k === idx ? "true" : "false"); });
      var p = pills[idx];
      if (p) pillsWrap.scrollTo({ left: p.offsetLeft - pillsWrap.clientWidth / 2 + p.offsetWidth / 2, behavior: reduceMotion.matches ? "auto" : "smooth" });
      progressFill.style.width = ((idx + 1) / scenes.length * 100) + "%";
      updateMinimap(s.room);
      live.textContent = "Now viewing: " + s.label;
    }

    /* ---- tour ---- */
    function autoRotateFlat() {
      var dir = -1, last = performance.now();
      cancelAnimationFrame(rotateRaf);
      (function step(now) {
        if (!touring) return;
        var f = flatScenes[idx], b = bounds();
        var dt = Math.min(64, now - last); last = now;
        if (f && f.offset !== null) {
          var nx = f.offset + dir * dt * 0.02;
          if (nx <= b.min || nx >= b.max) dir *= -1;
          setOffset(f, nx);
        }
        rotateRaf = requestAnimationFrame(step);
      })(last);
    }
    function startTour() {
      touring = true;
      tourBtn.setAttribute("aria-pressed", "true");
      tourBtn.querySelector("span").textContent = "Pause";
      if (viewer && !reduceMotion.matches) viewer.startAutoRotate(-3);
      if (!reduceMotion.matches) autoRotateFlat();
      clearInterval(tourTimer);
      tourTimer = setInterval(function () {
        go(idx + 1);
        if (viewer && panoAvail[scenes[idx].id] && !reduceMotion.matches) viewer.startAutoRotate(-3);
      }, 6000);
    }
    function stopTour() {
      if (!touring) return;
      touring = false;
      clearInterval(tourTimer);
      cancelAnimationFrame(rotateRaf);
      if (viewer) viewer.stopAutoRotate();
      tourBtn.setAttribute("aria-pressed", "false");
      tourBtn.querySelector("span").textContent = "Tour";
    }
    tourBtn.addEventListener("click", function () { touring ? stopTour() : startTour(); });

    /* ---- full screen ---- */
    var fsEnabled = document.fullscreenEnabled || document.webkitFullscreenEnabled;
    if (!fsEnabled) fsBtn.hidden = true;
    function fsElement() { return document.fullscreenElement || document.webkitFullscreenElement; }
    fsBtn.addEventListener("click", function () {
      if (fsElement()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else (section.requestFullscreen || section.webkitRequestFullscreen).call(section);
    });
    function onFs() {
      var on = fsElement() === section;
      fsBtn.querySelector("span").textContent = on ? "Exit" : "Full screen";
      setTimeout(function () { flatScenes.forEach(function (f) { if (f.offset !== null) setOffset(f, f.offset); }); }, 50);
    }
    document.addEventListener("fullscreenchange", onFs);
    document.addEventListener("webkitfullscreenchange", onFs);

    /* ---- keyboard ---- */
    section.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (e.target.closest && e.target.closest(".mode-switch")) return;
      e.preventDefault();
      stopTour();
      var onPill = pills.indexOf(document.activeElement) >= 0;
      go(idx + (e.key === "ArrowRight" ? 1 : -1));
      if (onPill) pills[idx].focus();
    });

    window.addEventListener("resize", function () {
      flatScenes.forEach(function (f) { if (f.offset !== null) setOffset(f, f.offset); });
    });

    /* ---- lazy init ---- */
    function init() {
      if (inited) return;
      inited = true;
      buildFlat();
      buildPills();
      buildMinimap();
      bindDrag();
      go(idx);
      Promise.all(scenes.map(function (s) { return checkPano(s.id); })).then(function (res) {
        var any = false;
        res.forEach(function (ok, i) { panoAvail[scenes[i].id] = ok; any = any || ok; });
        if (!any) return;
        var first = scenes[idx].id;
        if (!panoAvail[first]) first = scenes.filter(function (s) { return panoAvail[s.id]; })[0].id;
        loadPannellum().then(function () {
          initPannellum(first);
          go(idx);
        }).catch(function () { /* stay on flat fallback */ });
      });
    }
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { init(); io.disconnect(); }
      }, { rootMargin: "300px 0px" });
      io.observe(section);
    } else init();

    return {
      open: function (sceneId) {
        var i = sceneIndex(sceneId);
        stopTour();
        go(i < 0 ? 0 : i);
        scrollToEl(section);
        setTimeout(function () { section.focus({ preventScroll: true }); }, 600);
      }
    };
  })();

  /* ================================================================ SPACES */
  (function () {
    var track = $("#spacesTrack");
    var prev = $("#spacesPrev"), next = $("#spacesNext");
    DATA.spaces.forEach(function (s) {
      var li = document.createElement("li");
      var b = document.createElement("button");
      b.type = "button";
      b.className = "space-card";
      b.setAttribute("aria-label", s.label + ", open in the walkthrough");
      b.appendChild(makeImg(s.photo, s.alt, 380, 540));
      var label = document.createElement("span");
      label.className = "space-label";
      label.setAttribute("aria-hidden", "true");
      label.textContent = s.label;
      b.appendChild(label);
      b.addEventListener("click", function () { walk.open(s.scene); });
      li.appendChild(b);
      track.appendChild(li);
    });

    function step() {
      var card = track.querySelector("li");
      return card ? card.offsetWidth + parseFloat(getComputedStyle(track).columnGap || 24) : 400;
    }
    function update() {
      var max = track.scrollWidth - track.clientWidth - 2;
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max;
    }
    prev.addEventListener("click", function () { track.scrollBy({ left: -step(), behavior: reduceMotion.matches ? "auto" : "smooth" }); });
    next.addEventListener("click", function () { track.scrollBy({ left: step(), behavior: reduceMotion.matches ? "auto" : "smooth" }); });
    track.addEventListener("scroll", function () { requestAnimationFrame(update); }, { passive: true });
    window.addEventListener("resize", update);
    update();

    /* mouse drag-to-scroll (touch uses native swipe) */
    var down = false, startX = 0, startLeft = 0, moved = false;
    track.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true; moved = false; startX = e.clientX; startLeft = track.scrollLeft;
    });
    window.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 5) { moved = true; track.classList.add("is-dragging"); }
      if (moved) track.scrollLeft = startLeft - dx;
    });
    window.addEventListener("pointerup", function () {
      if (!down) return;
      down = false;
      if (moved) {
        var snapTo = Math.round(track.scrollLeft / step()) * step();
        track.classList.remove("is-dragging");
        track.scrollTo({ left: snapTo, behavior: "smooth" });
      }
    });
    track.addEventListener("click", function (e) {
      if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; }
    }, true);
  })();

  /* ============================================================ FLOOR PLAN */
  (function () {
    var card = $("#planCard");
    var rooms = DATA.rooms;
    var current = null;
    var groups = {}, chipBtns = {};
    var imgA = $("#roomImgA");
    var imgB = makeImg("", "", 400, 300, false);
    imgB.removeAttribute("src");
    imgB.setAttribute("aria-hidden", "true");
    imgA.parentNode.appendChild(imgB);
    var front = imgA, back = imgB;

    var svg = svgEl("svg", { viewBox: "0 0 764 496", role: "group", "aria-label": "Floor plan of Casa Athalia" });
    var wallsG = svgEl("g", { "aria-hidden": "true", class: "plan-walls" });

    rooms.forEach(function (r) {
      if (r.x == null) return;
      var label = r.name + ", " + r.sub.toLowerCase();
      var g = svgEl("g", { class: "plan-room", role: "button", tabindex: "0", "aria-label": label, "aria-pressed": "false", "data-room": r.id });
      g.appendChild(svgEl("rect", { class: "fill", x: r.x, y: r.y, width: r.w, height: r.h }));
      if (r.id === "pool") g.appendChild(svgEl("rect", { class: "water", x: r.x + 18, y: r.y + 18, width: r.w - 36, height: r.h - 36, rx: 2 }));
      var cx = r.x + r.w / 2, cy = r.y + r.h / 2;
      var name = svgEl("text", { class: "plan-name", x: cx, y: cy + 1, "text-anchor": "middle" });
      name.textContent = r.name;
      var sub = svgEl("text", { class: "plan-sub", x: cx, y: cy + 17, "text-anchor": "middle" });
      sub.textContent = r.sub;
      g.appendChild(name); g.appendChild(sub);
      g.appendChild(svgEl("rect", { class: "focus", x: r.x + 8, y: r.y + 8, width: r.w - 16, height: r.h - 16, rx: 4 }));
      wallsG.appendChild(svgEl("rect", { x: r.x, y: r.y, width: r.w, height: r.h, fill: "none", "stroke-width": 6 }));
      bind(g, r.id);
      svg.appendChild(g);
      groups[r.id] = g;
    });
    svg.appendChild(wallsG);

    /* Beachfront strip with SVG waves */
    var beach = rooms.filter(function (r) { return r.id === "beachfront"; })[0];
    if (beach) {
      var bg = svgEl("g", { class: "plan-room plan-beach", role: "button", tabindex: "0", "aria-label": "Beachfront, sea view", "aria-pressed": "false", "data-room": "beachfront" });
      bg.appendChild(svgEl("rect", { class: "hit", x: 192, y: 432, width: 380, height: 44, rx: 22 }));
      var wave = "q5 -5 10 0 t10 0 t10 0 t10 0 t10 0 t10 0";
      bg.appendChild(svgEl("path", { d: "M222 455 " + wave }));
      bg.appendChild(svgEl("path", { d: "M482 455 " + wave }));
      var bt = svgEl("text", { x: 382, y: 459, "text-anchor": "middle" });
      bt.textContent = "Beachfront · Sea view";
      bg.appendChild(bt);
      bg.appendChild(svgEl("rect", { class: "focus", x: 196, y: 436, width: 372, height: 36, rx: 18 }));
      bind(bg, "beachfront");
      svg.appendChild(bg);
      groups.beachfront = bg;
    }
    card.appendChild(svg);

    function bind(el, id) {
      el.addEventListener("click", function () { select(id); });
      el.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(id); }
      });
    }

    /* chips */
    var chips = $("#roomChips");
    rooms.forEach(function (r) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = r.name;
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function () { select(r.id); });
      chips.appendChild(b);
      chipBtns[r.id] = b;
    });

    function select(id, force) {
      var r = rooms.filter(function (x) { return x.id === id; })[0];
      if (!r || (current === id && !force)) return;
      var first = current === null;
      current = id;
      Object.keys(groups).forEach(function (k) { groups[k].setAttribute("aria-pressed", k === id ? "true" : "false"); });
      Object.keys(chipBtns).forEach(function (k) { chipBtns[k].setAttribute("aria-pressed", k === id ? "true" : "false"); });
      $("#roomEyebrow").textContent = r.eyebrow;
      $("#roomName").textContent = r.name;
      $("#roomDesc").textContent = r.desc;
      if (first) {
        front.alt = r.alt;
        if (front.getAttribute("data-name") !== photoFor(r)) { front.setAttribute("data-name", photoFor(r)); front.src = imgSrc(photoFor(r)); }
        return;
      }
      if (front.getAttribute("data-name") === photoFor(r)) return;
      back.classList.remove("is-missing");
      back.setAttribute("data-name", photoFor(r));
      back.alt = r.alt;
      var swap = function () {
        back.classList.add("is-on"); back.removeAttribute("aria-hidden");
        front.classList.remove("is-on"); front.setAttribute("aria-hidden", "true"); front.alt = "";
        var t = front; front = back; back = t;
      };
      back.onload = swap;
      back.src = imgSrc(photoFor(r));
      if (back.complete && back.naturalWidth) { back.onload = null; swap(); }
    }

    $("#walkInBtn").addEventListener("click", function () {
      var r = rooms.filter(function (x) { return x.id === current; })[0];
      if (r) walk.open(r.scene);
    });

    select(DATA.defaultRoom || "pool");
    document.addEventListener("casa:mode", function () { if (current) select(current, true); });
  })();

  /* ======================================================= GALLERY + LIGHTBOX */
  (function () {
    var wrap = $("#masonry");
    var designCols = DATA.gallery;
    var items = [];
    designCols.forEach(function (col) { col.forEach(function (it) { items.push(it); }); });
    var buttons = [];

    items.forEach(function (it, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "m-item";
      b.style.aspectRatio = "252 / " + it.h;
      b.setAttribute("aria-label", "Open photo " + (i + 1) + " of " + items.length + ": " + it.alt);
      b.appendChild(makeImg(it.img, it.alt, 504, it.h * 2));
      b.addEventListener("click", function () { open(i); });
      buttons.push(b);
    });

    var cols3 = window.matchMedia("(max-width: 1199px)");
    var cols2 = window.matchMedia("(max-width: 767px)");
    var lastN = 0;
    function layout() {
      var n = cols2.matches ? 2 : cols3.matches ? 3 : 4;
      if (n === lastN) return;
      lastN = n;
      wrap.textContent = "";
      var colEls = [], heights = [];
      for (var c = 0; c < n; c++) {
        var d = document.createElement("div"); d.className = "m-col";
        wrap.appendChild(d); colEls.push(d); heights.push(0);
      }
      if (n === 4) {
        var k = 0;
        designCols.forEach(function (col, ci) { col.forEach(function () { colEls[ci].appendChild(buttons[k++]); }); });
      } else {
        buttons.forEach(function (b, i) {
          var min = heights.indexOf(Math.min.apply(null, heights));
          colEls[min].appendChild(b);
          heights[min] += items[i].h + 16;
        });
      }
    }
    layout();
    [cols3, cols2].forEach(function (mq) {
      if (mq.addEventListener) mq.addEventListener("change", layout); else mq.addListener(layout);
    });

    /* lightbox: the photo grows out of its thumbnail and shrinks back into it on close */
    var lb = $("#lightbox"), fig = $("#lbFigure"), counter = $("#lbCounter");
    var backdrop = document.createElement("div");
    backdrop.className = "lb-backdrop";
    lb.insertBefore(backdrop, lb.firstChild);
    var lbImg = makeImg(items[0].img, "", null, null, false);
    lbImg.removeAttribute("src");
    fig.appendChild(lbImg);
    var cur = 0, returnTo = null, busy = false;
    var EASE_OUT = "cubic-bezier(.2,.8,.2,1)";
    var END = { transform: "translate(0px, 0px) scale(1)", clipPath: "inset(0px 0px round 8px)" };

    function decoded(img) {
      return (img.decode ? img.decode() : Promise.resolve()).catch(function () {});
    }
    /* Start frame that makes the big photo sit exactly over the cropped thumbnail. */
    function frameFrom(rect) {
      var to = lbImg.getBoundingClientRect();
      if (!to.width || !rect.width) return null;
      var sc = Math.max(rect.width / to.width, rect.height / to.height);
      var dx = (rect.left + rect.width / 2) - (to.left + to.width / 2);
      var dy = (rect.top + rect.height / 2) - (to.top + to.height / 2);
      var ix = Math.max(0, (to.width - rect.width / sc) / 2);
      var iy = Math.max(0, (to.height - rect.height / sc) / 2);
      return {
        transform: "translate(" + dx + "px, " + dy + "px) scale(" + sc + ")",
        clipPath: "inset(" + iy + "px " + ix + "px round " + (8 / sc) + "px)"
      };
    }
    function lockScroll(on) {
      if (on) document.body.style.paddingRight = (window.innerWidth - document.documentElement.clientWidth) + "px";
      else document.body.style.paddingRight = "";
      document.body.classList.toggle("no-scroll", on);
    }

    function show(i, dir) {
      cur = (i + items.length) % items.length;
      lbImg.classList.remove("is-missing");
      lbImg.setAttribute("data-name", items[cur].img);
      lbImg.alt = items[cur].alt;
      counter.textContent = (cur + 1) + " / " + items.length;
      if (dir && !reduceMotion.matches) {
        lbImg.style.opacity = "0";
        lbImg.src = imgSrc(items[cur].img);
        decoded(lbImg).then(function () {
          lbImg.style.opacity = "";
          lbImg.animate(
            [{ opacity: 0, transform: "translateX(" + (dir * 48) + "px)" }, { opacity: 1, transform: "translateX(0)" }],
            { duration: 520, easing: EASE_OUT }
          );
        });
      } else {
        lbImg.src = imgSrc(items[cur].img);
      }
    }
    function open(i) {
      if (busy) return;
      returnTo = buttons[i];
      show(i);
      lockScroll(true);
      lb.hidden = false;
      $("#lbClose").focus();
      if (reduceMotion.matches) return;
      busy = true;
      lb.classList.add("is-moving");
      lbImg.style.visibility = "hidden";
      decoded(lbImg).then(function () {
        lbImg.style.visibility = "";
        var from = frameFrom(buttons[i].getBoundingClientRect());
        backdrop.animate({ opacity: [0, 1] }, { duration: 500, easing: "ease-out" });
        var a = from
          ? lbImg.animate([from, END], { duration: 700, easing: EASE_OUT })
          : lbImg.animate({ opacity: [0, 1] }, { duration: 400 });
        setTimeout(function () { lb.classList.remove("is-moving"); }, 380);
        a.onfinish = a.oncancel = function () { busy = false; };
      });
    }
    function close() {
      if (lb.hidden || busy) return;
      var thumb = buttons[cur];
      returnTo = thumb;
      var finish = function () {
        lb.hidden = true;
        lb.classList.remove("is-moving");
        lbImg.getAnimations().forEach(function (x) { x.cancel(); });
        backdrop.getAnimations().forEach(function (x) { x.cancel(); });
        lockScroll(false);
        busy = false;
        if (returnTo) returnTo.focus({ preventScroll: true });
      };
      if (reduceMotion.matches) { finish(); return; }
      busy = true;
      lb.classList.add("is-moving");
      var r = thumb.getBoundingClientRect();
      var onScreen = r.bottom > 0 && r.top < window.innerHeight;
      var to = onScreen ? frameFrom(r) : null;
      var a = to
        ? lbImg.animate([END, to], { duration: 560, easing: "cubic-bezier(.45,0,.2,1)", fill: "forwards" })
        : lbImg.animate([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(.96)" }], { duration: 300, fill: "forwards" });
      backdrop.animate({ opacity: [1, 0] }, { duration: 520, easing: "ease-in-out", fill: "forwards" });
      a.onfinish = finish;
    }
    $("#lbClose").addEventListener("click", close);
    $("#lbPrev").addEventListener("click", function () { show(cur - 1, -1); });
    $("#lbNext").addEventListener("click", function () { show(cur + 1, 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target === backdrop || e.target === fig) close(); });
    lb.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(cur - 1, -1);
      else if (e.key === "ArrowRight") show(cur + 1, 1);
      trapFocus(lb, e);
    });
    var sx = null;
    fig.addEventListener("pointerdown", function (e) { sx = e.clientX; });
    fig.addEventListener("pointerup", function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    });
  })();

  /* ================================================================ FOOTER */
  (function () {
    var c = DATA.contact;
    $("#year").textContent = new Date().getFullYear();
    var cl = $("#contactList");
    cl.textContent = "";
    c.lines.forEach(function (line) {
      var li = document.createElement("li");
      if (/@/.test(line)) { var a = document.createElement("a"); a.href = "mailto:" + line; a.textContent = line; li.appendChild(a); }
      else if (/^\+?[\d\s()-]{7,}$/.test(line)) { var t = document.createElement("a"); t.href = "tel:" + line.replace(/[^\d+]/g, ""); t.textContent = line; li.appendChild(t); }
      else li.textContent = line;
      cl.appendChild(li);
    });
    $("#visitAddress").textContent = c.address;
    $("#mapsLink").href = c.mapsUrl;
    $("#directionsBtn").href = c.directionsUrl;
    $("#locCoords").textContent = c.coords;
    var sl = $("#socialList");
    DATA.social.forEach(function (s) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = s.href; a.textContent = s.label;
      if (s.href !== "#") { a.target = "_blank"; a.rel = "noopener"; }
      li.appendChild(a); sl.appendChild(li);
    });
  })();
})();
