export const STANDALONE_RUNTIME_JS = `(function(){
  'use strict';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Top reading progress bar (GPU scaleX only)
  var progressBar = document.querySelector('[data-testid="standalone-progress-bar"]');
  if (progressBar) {
    var progressTicking = false;
    var updateProgress = function() {
      progressTicking = false;
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var ratio = Math.max(0, Math.min(1, window.scrollY / max));
      progressBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    };
    window.addEventListener('scroll', function() {
      if (!progressTicking) {
        progressTicking = true;
        requestAnimationFrame(updateProgress);
      }
    }, { passive: true });
    updateProgress();
  }

  // 2. StickySplit IntersectionObserver cross-fade
  var stickyBlocks = document.querySelectorAll('[data-block-type="sticky-split"]');
  stickyBlocks.forEach(function(block) {
    var steps = Array.prototype.slice.call(block.querySelectorAll('[data-step-index]'));
    var medias = Array.prototype.slice.call(block.querySelectorAll('[data-sticky-media-index]'));
    var badge = block.querySelector('[data-sticky-badge]');
    var setActive = function(idx) {
      steps.forEach(function(stepEl, i) {
        stepEl.setAttribute('data-step-active', i === idx ? 'true' : 'false');
      });
      medias.forEach(function(mediaEl, i) {
        mediaEl.setAttribute('data-media-active', i === idx ? 'true' : 'false');
      });
      if (badge && steps[idx]) {
        var tag = steps[idx].getAttribute('data-step-tag') || '';
        var prefix = String(idx + 1).padStart(2, '0') + ' / ' + String(steps.length).padStart(2, '0');
        badge.textContent = tag ? prefix + ' · ' + tag : prefix;
      }
    };
    steps.forEach(function(stepEl, idx) {
      stepEl.addEventListener('click', function() { setActive(idx); });
    });
    if ('IntersectionObserver' in window && steps.length > 1) {
      var io = new IntersectionObserver(function(entries) {
        var best = -1, ratio = 0;
        entries.forEach(function(e) {
          if (e.isIntersecting && e.intersectionRatio >= ratio) {
            var i = Number(e.target.getAttribute('data-step-index'));
            if (!isNaN(i)) { ratio = e.intersectionRatio; best = i; }
          }
        });
        if (best !== -1) setActive(best);
      }, { rootMargin: '-22% 0px -32% 0px', threshold: [0.2, 0.5, 0.8] });
      steps.forEach(function(s) { io.observe(s); });
    }
    setActive(0);
  });

  // 3. MetricStrip viewport spring counter
  var metricEls = document.querySelectorAll('[data-metric-raw]');
  var animateMetric = function(el) {
    if (el.getAttribute('data-metric-done') === '1') return;
    el.setAttribute('data-metric-done', '1');
    var raw = el.getAttribute('data-metric-raw') || '';
    if (reduced) { el.textContent = raw; return; }
    var m = raw.match(/^([^0-9.-]*)(-?[0-9][0-9,]*(?:\\.[0-9]+)?)(.*)$/);
    if (!m) { el.textContent = raw; return; }
    var prefix = m[1], numStr = m[2], suffix = m[3];
    var useCommas = numStr.indexOf(',') !== -1;
    var clean = numStr.replace(/,/g, '');
    var dot = clean.indexOf('.');
    var decimals = dot === -1 ? 0 : clean.length - dot - 1;
    var target = parseFloat(clean);
    if (!isFinite(target)) { el.textContent = raw; return; }
    var start = performance.now(), dur = 760;
    var step = function(now) {
      var t = Math.min(1, (now - start) / dur);
      var eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      var val = (target * eased).toFixed(decimals);
      if (useCommas) {
        var p = val.split('.');
        p[0] = p[0].replace(/\\B(?=(\\d{3})+(?!\\d))/g, ',');
        val = p.join('.');
      }
      el.textContent = t >= 1 ? raw : prefix + val + suffix;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window && metricEls.length > 0) {
    var mio = new IntersectionObserver(function(entries) {
      entries.forEach(function(e) {
        if (e.isIntersecting) { animateMetric(e.target); mio.unobserve(e.target); }
      });
    }, { threshold: 0.25 });
    metricEls.forEach(function(el) { mio.observe(el); });
  } else {
    metricEls.forEach(animateMetric);
  }

  // 4. CompareSlider pointer, touch & keyboard scrubber
  var sliders = document.querySelectorAll('[data-testid="compare-slider"]');
  sliders.forEach(function(slider) {
    var beforeLayer = slider.querySelector('[data-testid="compare-before-layer"]');
    var line = slider.querySelector('[data-compare-line]');
    var handle = slider.querySelector('[data-testid="compare-slider-handle"]');
    var readout = slider.parentElement && slider.parentElement.querySelector('[data-compare-readout]');
    var pct = parseFloat(slider.getAttribute('data-slider-position') || '50');
    if (!isFinite(pct)) pct = 50;
    var dragging = false;

    var render = function(next) {
      pct = Math.max(2, Math.min(98, next));
      slider.setAttribute('data-slider-position', pct.toFixed(1));
      if (beforeLayer) beforeLayer.style.clipPath = 'inset(0 ' + (100 - pct).toFixed(2) + '% 0 0)';
      if (line) line.style.left = pct + '%';
      if (handle) {
        handle.style.left = pct + '%';
        handle.setAttribute('aria-valuenow', String(Math.round(pct)));
      }
      if (readout) readout.textContent = Math.round(pct) + '% / ' + Math.round(100 - pct) + '%';
    };

    var fromClientX = function(clientX) {
      var rect = slider.getBoundingClientRect();
      if (rect.width <= 0) return;
      render(((clientX - rect.left) / rect.width) * 100);
    };

    slider.addEventListener('pointerdown', function(e) {
      dragging = true;
      if (slider.setPointerCapture) {
        try { slider.setPointerCapture(e.pointerId); } catch (_) {}
      }
      fromClientX(e.clientX);
    });
    slider.addEventListener('pointermove', function(e) {
      if (!dragging) return;
      fromClientX(e.clientX);
    });
    var endDrag = function(e) {
      if (!dragging) return;
      dragging = false;
      if (slider.releasePointerCapture) {
        try { slider.releasePointerCapture(e.pointerId); } catch (_) {}
      }
    };
    slider.addEventListener('pointerup', endDrag);
    slider.addEventListener('pointercancel', endDrag);

    if (handle) {
      handle.addEventListener('keydown', function(e) {
        var delta = e.shiftKey ? 10 : 5;
        if (e.key === 'ArrowLeft') { e.preventDefault(); render(pct - delta); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); render(pct + delta); }
        else if (e.key === 'Home') { e.preventDefault(); render(2); }
        else if (e.key === 'End') { e.preventDefault(); render(98); }
      });
    }
    render(pct);
  });

  // 5. BentoShowcase flicker-free Lightbox
  var lightbox = document.querySelector('[data-testid="standalone-lightbox"]');
  if (lightbox) {
    var lbImg = lightbox.querySelector('[data-lb-img]');
    var lbTitle = lightbox.querySelector('[data-lb-title]');
    var lbCaption = lightbox.querySelector('[data-lb-caption]');
    var lbClose = lightbox.querySelector('[data-lb-close]');
    var lbPrev = lightbox.querySelector('[data-lb-prev]');
    var lbNext = lightbox.querySelector('[data-lb-next]');
    var activeGroup = [];
    var activeIdx = 0;

    var renderLb = function() {
      var item = activeGroup[activeIdx];
      if (!item) return;
      if (lbImg) { lbImg.src = item.src; lbImg.alt = item.title; }
      if (lbTitle) lbTitle.textContent = String(activeIdx + 1).padStart(2, '0') + ' / ' + String(activeGroup.length).padStart(2, '0') + ' · ' + item.title;
      if (lbCaption) {
        lbCaption.textContent = item.caption || '';
        lbCaption.style.display = item.caption ? 'block' : 'none';
      }
    };
    var closeLb = function() {
      lightbox.hidden = true;
    };

    document.querySelectorAll('[data-block-type="bento-showcase"]').forEach(function(block) {
      var cards = Array.prototype.slice.call(block.querySelectorAll('[data-testid="bento-card"]'));
      var items = cards.map(function(c) {
        return {
          src: c.getAttribute('data-bento-src') || '',
          title: c.getAttribute('data-bento-title') || '',
          caption: c.getAttribute('data-bento-caption') || ''
        };
      });
      cards.forEach(function(card, idx) {
        card.addEventListener('click', function() {
          activeGroup = items;
          activeIdx = idx;
          renderLb();
          lightbox.hidden = false;
        });
      });
    });

    if (lbClose) lbClose.addEventListener('click', closeLb);
    if (lbPrev) lbPrev.addEventListener('click', function(e) {
      e.stopPropagation();
      if (!activeGroup.length) return;
      activeIdx = (activeIdx - 1 + activeGroup.length) % activeGroup.length;
      renderLb();
    });
    if (lbNext) lbNext.addEventListener('click', function(e) {
      e.stopPropagation();
      if (!activeGroup.length) return;
      activeIdx = (activeIdx + 1) % activeGroup.length;
      renderLb();
    });
    lightbox.addEventListener('click', function(e) {
      if (e.target === lightbox) closeLb();
    });
    window.addEventListener('keydown', function(e) {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') closeLb();
      else if (e.key === 'ArrowRight' && activeGroup.length > 1) { activeIdx = (activeIdx + 1) % activeGroup.length; renderLb(); }
      else if (e.key === 'ArrowLeft' && activeGroup.length > 1) { activeIdx = (activeIdx - 1 + activeGroup.length) % activeGroup.length; renderLb(); }
    });
  }

  // 6. Offline Auto-Glide Cinema Cruise
  var glideBtn = document.querySelector('[data-testid="auto-glide-trigger"]');
  var glideHud = document.querySelector('[data-testid="auto-glide-hud"]');
  var glidePause = document.querySelector('[data-testid="auto-glide-pause-toggle"]');
  var glideExit = document.querySelector('[data-testid="auto-glide-exit"]');
  if (glideBtn && glideHud) {
    var gliding = false, paused = false, speed = 1, rafId = 0, virtualY = 0, lastT = 0;
    var stopGlide = function() {
      gliding = false; paused = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      glideHud.hidden = true;
      glideBtn.hidden = false;
    };
    var loop = function(now) {
      if (!gliding || paused) return;
      var dt = Math.min(50, Math.max(0, now - lastT));
      lastT = now;
      var max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      virtualY += (128 * speed * dt) / 1000;
      if (virtualY >= max - 1) { window.scrollTo(0, max); stopGlide(); return; }
      window.scrollTo(0, virtualY);
      rafId = requestAnimationFrame(loop);
    };
    glideBtn.addEventListener('click', function() {
      var max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (max <= 4) return;
      virtualY = window.scrollY >= max - 6 ? 0 : window.scrollY;
      if (virtualY === 0) window.scrollTo(0, 0);
      gliding = true; paused = false; lastT = performance.now();
      glideBtn.hidden = true;
      glideHud.hidden = false;
      rafId = requestAnimationFrame(loop);
    });
    if (glidePause) glidePause.addEventListener('click', function() {
      if (!gliding) return;
      paused = !paused;
      glidePause.setAttribute('data-paused', paused ? 'true' : 'false');
      if (!paused) { virtualY = window.scrollY; lastT = performance.now(); rafId = requestAnimationFrame(loop); }
    });
    if (glideExit) glideExit.addEventListener('click', stopGlide);
    glideHud.querySelectorAll('[data-glide-speed]').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var next = parseFloat(btn.getAttribute('data-glide-speed') || '1');
        if (isFinite(next)) speed = next;
        glideHud.querySelectorAll('[data-glide-speed]').forEach(function(b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
      });
    });
    var onTakeover = function(e) {
      if (!gliding) return;
      if (e.target && glideHud.contains(e.target)) return;
      stopGlide();
    };
    window.addEventListener('wheel', onTakeover, { passive: true });
    window.addEventListener('touchstart', onTakeover, { passive: true });
    window.addEventListener('touchmove', onTakeover, { passive: true });
    window.addEventListener('keydown', function(e) {
      if (!gliding) return;
      if (e.code === 'Space') { e.preventDefault(); if (glidePause) glidePause.click(); }
      else if (['Escape','ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].indexOf(e.key) !== -1) stopGlide();
    });
  }

  // 7. AnnotatedSpotlight hotspot switching (mouse + keyboard)
  document.querySelectorAll('[data-block-type="spotlight"]').forEach(function(block) {
    var pins = Array.prototype.slice.call(block.querySelectorAll('[data-testid="spotlight-pin"]'));
    var pills = Array.prototype.slice.call(block.querySelectorAll('[data-testid="spotlight-index-pill"]'));
    var metaEl = block.querySelector('[data-spot-card-meta]');
    var titleEl = block.querySelector('[data-spot-card-title]');
    var bodyEl = block.querySelector('[data-spot-card-body]');
    if (!pins.length) return;
    var active = 0;
    var activate = function(idx) {
      active = (idx + pins.length) % pins.length;
      pins.forEach(function(p, i) {
        p.setAttribute('data-pin-active', i === active ? 'true' : 'false');
        p.setAttribute('aria-expanded', i === active ? 'true' : 'false');
      });
      pills.forEach(function(pill, i) {
        pill.setAttribute('aria-pressed', i === active ? 'true' : 'false');
      });
      var cur = pins[active];
      if (cur) {
        var badge = cur.getAttribute('data-spot-badge') || String(active + 1).padStart(2, '0');
        if (metaEl) metaEl.textContent = badge + ' / ' + String(pins.length).padStart(2, '0');
        if (titleEl) titleEl.textContent = cur.getAttribute('data-spot-title') || '';
        if (bodyEl) bodyEl.textContent = cur.getAttribute('data-spot-body') || '';
      }
    };
    pins.forEach(function(p, idx) {
      p.addEventListener('click', function() { activate(idx); });
      p.addEventListener('mouseenter', function() { activate(idx); });
    });
    pills.forEach(function(pill, idx) {
      pill.addEventListener('click', function() { activate(idx); });
    });
    block.addEventListener('keydown', function(e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); activate(active + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); activate(active - 1); }
    });
    activate(0);
  });

  // 8. InteractiveTimeline milestone switching
  document.querySelectorAll('[data-block-type="timeline"]').forEach(function(block) {
    var nodes = Array.prototype.slice.call(block.querySelectorAll('[data-testid="timeline-node"]'));
    var panels = Array.prototype.slice.call(block.querySelectorAll('[data-tl-panel-index]'));
    var progress = block.querySelector('[data-tl-progress]');
    if (!nodes.length) return;
    var active = 0;
    var activate = function(idx) {
      active = (idx + nodes.length) % nodes.length;
      nodes.forEach(function(n, i) { n.setAttribute('aria-selected', i === active ? 'true' : 'false'); });
      panels.forEach(function(p, i) { p.hidden = i !== active; });
      if (progress) {
        var ratio = (active + 1) / nodes.length;
        progress.style.transform = 'scaleY(' + ratio.toFixed(4) + ')';
      }
    };
    nodes.forEach(function(n, idx) {
      n.addEventListener('click', function() { activate(idx); });
    });
    block.addEventListener('keydown', function(e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); activate(active + 1); }
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); activate(active - 1); }
    });
    activate(0);
  });

  // 9. EditorialSwitch multi-perspective deck
  document.querySelectorAll('[data-block-type="switch-deck"]').forEach(function(block) {
    var tabs = Array.prototype.slice.call(block.querySelectorAll('[data-testid="switch-deck-tab"]'));
    var panels = Array.prototype.slice.call(block.querySelectorAll('[data-sw-panel-index]'));
    if (!tabs.length) return;
    var active = 0;
    var activate = function(idx) {
      active = (idx + tabs.length) % tabs.length;
      tabs.forEach(function(t, i) { t.setAttribute('aria-selected', i === active ? 'true' : 'false'); });
      panels.forEach(function(p, i) { p.hidden = i !== active; });
    };
    tabs.forEach(function(t, idx) {
      t.addEventListener('click', function() { activate(idx); });
    });
    block.addEventListener('keydown', function(e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); activate(active + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); activate(active - 1); }
    });
    activate(0);
  });
})();`;
