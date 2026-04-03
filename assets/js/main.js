// =============================================================================
// MAIN JS — World Police Summit 2026
// =============================================================================


// -----------------------------------------------------------------------------
// Lenis — smooth scroll
// Hooked into GSAP ticker so ScrollTrigger stays perfectly in sync
// -----------------------------------------------------------------------------

(function () {
  if (typeof Lenis === 'undefined') return;

  var lenis = new Lenis({
    duration: 1.2,
    easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
    smoothWheel: true,
    wheelMultiplier: 1.4,
    touchMultiplier: 1.5,
  });

  // Direct rAF loop — most reliable, zero startup delay
  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // Keep ScrollTrigger in sync if GSAP is loaded
  if (window.ScrollTrigger) {
    lenis.on('scroll', ScrollTrigger.update);
  }

  // Expose globally so other scripts can call lenis.scrollTo() if needed
  window.lenis = lenis;
})();


// -----------------------------------------------------------------------------
// Odometer — per-digit slide-up animation
// Each digit slides out upward and the new one slides in from below
// -----------------------------------------------------------------------------

class Odometer {
  /**
   * @param {HTMLElement} el - The .odometer container
   */
  constructor(el) {
    this.el        = el;
    this.current   = null;
    this.animating = {};       // Track which digit positions are mid-animation
    this._build(0);
  }

  // Build initial digit spans
  _build(value) {
    const str = this._pad(value);
    this.el.innerHTML = str
      .split('')
      .map(
        (d) =>
          `<span class="odometer__digit">` +
          `<span class="odometer__num" style="transform:translateY(0)">${d}</span>` +
          `</span>`
      )
      .join('');
    this.current = value;
  }

  // Update to a new value with slide animation
  update(value) {
    if (value === this.current) return;

    const newStr = this._pad(value);
    const oldStr = this._pad(this.current ?? 0);

    // Rebuild if digit count changes (e.g. 99 → 100 days)
    if (newStr.length !== oldStr.length) {
      this._build(value);
      return;
    }

    const digitEls = this.el.querySelectorAll('.odometer__digit');

    newStr.split('').forEach((newD, i) => {
      if (newD === oldStr[i] || this.animating[i]) return;

      this.animating[i] = true;
      const digitEl = digitEls[i];
      const oldNum  = digitEl.querySelector('.odometer__num');

      // New number starts below, invisible
      const newNum = document.createElement('span');
      newNum.className   = 'odometer__num';
      newNum.textContent = newD;
      newNum.style.transform  = 'translateY(100%)';
      newNum.style.transition = 'none';  // No transition on initial position
      digitEl.appendChild(newNum);

      // Force reflow so transition fires from the translateY(100%) state
      newNum.getBoundingClientRect();

      // Re-enable transition then animate both
      newNum.style.transition = '';
      newNum.style.transform  = 'translateY(0)';
      oldNum.style.transform  = 'translateY(-100%)';

      // Cleanup old element after animation completes
      const duration = parseFloat(
        getComputedStyle(newNum).transitionDuration
      ) * 1000 || 650;

      setTimeout(() => {
        oldNum.remove();
        this.animating[i] = false;
      }, duration);
    });

    this.current = value;
  }

  // Zero-pad: 2 digits normally, 3 if >= 100
  _pad(value) {
    const n = Math.max(0, Math.floor(value));
    return String(n).padStart(n >= 100 ? 3 : 2, '0');
  }
}


// -----------------------------------------------------------------------------
// Countdown Timer
// Target: 23 June 2026, 09:00 AM GST (UTC+4)
// Update the date below when the exact event time is confirmed
// -----------------------------------------------------------------------------

(function () {

  const TARGET = new Date('2026-06-23T09:00:00+04:00').getTime();

  const els = {
    days: document.getElementById('countdown-days'),
    hrs:  document.getElementById('countdown-hrs'),
    min:  document.getElementById('countdown-min'),
    sec:  document.getElementById('countdown-sec'),
  };

  if (!els.days || !els.hrs || !els.min || !els.sec) return;

  const odo = {
    days: new Odometer(els.days),
    hrs:  new Odometer(els.hrs),
    min:  new Odometer(els.min),
    sec:  new Odometer(els.sec),
  };

  function tick() {
    const diff = TARGET - Date.now();

    if (diff <= 0) {
      odo.days.update(0);
      odo.hrs.update(0);
      odo.min.update(0);
      odo.sec.update(0);
      clearInterval(timer);
      return;
    }

    const days = Math.floor(diff / 86400000);
    const hrs  = Math.floor((diff % 86400000) / 3600000);
    const min  = Math.floor((diff % 3600000)  / 60000);
    const sec  = Math.floor((diff % 60000)    / 1000);

    odo.days.update(days);
    odo.hrs.update(hrs);
    odo.min.update(min);
    odo.sec.update(sec);
  }

  // Run immediately, then every second
  tick();
  const timer = setInterval(tick, 1000);

})();


// -----------------------------------------------------------------------------
// Reveal animations
// -----------------------------------------------------------------------------

(function () {
  function initRevealAnimations() {
    const revealItems = document.querySelectorAll('.revealme');
    if (!revealItems.length) return;

    if (window.gsap && window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);

      revealItems.forEach(function (item, index) {
        window.gsap.set(item, {
          opacity: 0,
          y: 34
        });

        window.gsap.to(item, {
          opacity: 1,
          y: 0,
          duration: 1,
          delay: index * 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: item,
            start: 'top 84%',
            toggleActions: 'play none none none'
          }
        });
      });

      return;
    }

    revealItems.forEach(function (item) {
      item.classList.add('revealme--visible');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initRevealAnimations);
  } else {
    initRevealAnimations();
  }
})();


// -----------------------------------------------------------------------------
// Supported By slider
// -----------------------------------------------------------------------------

(function () {
  const sliderEl = document.getElementById('wps-supported-slider');
  if (!sliderEl || typeof window.Swiper === 'undefined') return;

  new window.Swiper(sliderEl, {
    loop: true,
    speed: 4200,
    allowTouchMove: true,
    grabCursor: true,
    slidesPerView: 'auto',
    spaceBetween: 18,
    centeredSlides: false,
    autoplay: {
      delay: 0,
      disableOnInteraction: false,
      pauseOnMouseEnter: true,
    },
    breakpoints: {
      640: {
        spaceBetween: 22,
      },
      1024: {
        spaceBetween: 28,
      }
    }
  });
})();


// -----------------------------------------------------------------------------
// Speaker sliders
// -----------------------------------------------------------------------------

(function () {
  function initSpeakerSlider(selector, paginationSelector, nextSelector, prevSelector) {
    const sliderEl = document.querySelector(selector);
    if (!sliderEl) return;

    const track = sliderEl.querySelector('.swiper-wrapper');
    const paginationEl = document.querySelector(paginationSelector);
    const nextBtn = document.querySelector(nextSelector);
    const prevBtn = document.querySelector(prevSelector);

    if (!track) return;

    // Capture originals before any cloning
    const originals = Array.from(track.children);
    const n = originals.length;
    if (!n) return;

    // ── Symmetric clone layout ────────────────────────────────────────────────
    // DOM order: [n leading clones] [n real slides] [n trailing clones]
    //
    // Leading clone[i]  = copy of real[i]   → same order, so going backward
    //   from real[0] (index n) to index n-1 reveals leading_clone[n-1] = real[n-1] ✓
    // Trailing clone[i] = copy of real[i]   → going forward past real[n-1]
    //   to index 2n reveals trailing_clone[0] = real[0] ✓
    //
    // After any transition we snap silently:
    //   index >= 2n  →  index -= n   (forward wraparound)
    //   index <  n   →  index += n   (backward wraparound)
    // ─────────────────────────────────────────────────────────────────────────
    if (!track.dataset.cloned) {
      // Append trailing clones first (real order: real[0]…real[n-1])
      originals.forEach(function (slide) {
        track.appendChild(slide.cloneNode(true));
      });
      // Prepend leading clones — insert in reverse so final DOM order matches real order
      for (var ci = n - 1; ci >= 0; ci--) {
        track.insertBefore(originals[ci].cloneNode(true), track.firstChild);
      }
      track.dataset.cloned = 'true';
    }

    // Start at the first REAL slide (skip the n leading clones)
    var index = n;
    var autoplay = null;
    var isTransitioning = false;
    var isDragging = false;
    var dragStartX = 0;
    var dragDeltaX = 0;
    var baseOffset = 0;
    var dragPointerId = null;
    var speakerEase = 'transform 1.2s cubic-bezier(0.16, 1, 0.3, 1)';

    function dotCount() {
      return window.innerWidth < 640 ? 4 : 3;
    }

    function slideGap() {
      if (window.innerWidth >= 992) return 18;
      if (window.innerWidth >= 640) return 16;
      return 14;
    }

    // Real slide index (0..n-1) for pagination display
    function realIndex() {
      return ((index - n) % n + n) % n;
    }

    function renderPagination() {
      if (!paginationEl) return;
      var active = realIndex() % dotCount();
      paginationEl.innerHTML = '';
      for (var i = 0; i < dotCount(); i++) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'swiper-pagination-bullet' + (i === active ? ' swiper-pagination-bullet-active' : '');
        dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
        (function (target) {
          dot.addEventListener('click', function () {
            if (isTransitioning) return;
            isTransitioning = true;
            index = n + target;
            updatePosition(true);
            restartAutoplay();
          });
        }(i));
        paginationEl.appendChild(dot);
      }
    }

    function visibleCount() {
      if (window.innerWidth >= 992) return 4;
      if (window.innerWidth >= 640) return 2;
      return 1;
    }

    function updateActiveStates() {
      var slides = Array.from(track.children);
      var count = visibleCount();
      slides.forEach(function (slide) {
        slide.classList.remove('is-active', 'is-near', 'is-edge');
      });
      for (var i = 0; i < count; i++) {
        var slide = slides[index + i];
        if (!slide) continue;
        if (count === 1) {
          slide.classList.add('is-active');
        } else if (count === 2) {
          slide.classList.add(i === 0 ? 'is-active' : 'is-near');
        } else {
          slide.classList.add(i === 1 || i === 2 ? 'is-active' : 'is-edge');
        }
      }
    }

    function updatePosition(animate) {
      var firstSlide = track.children[0];
      if (!firstSlide) return;
      var slideWidth = firstSlide.getBoundingClientRect().width;
      var offset = index * (slideWidth + slideGap());
      baseOffset = offset;
      track.style.transition = animate ? speakerEase : 'none';
      track.style.transform = 'translate3d(-' + offset + 'px, 0, 0)';
      updateActiveStates();
      renderPagination();
    }

    // After a transition, silently warp to the real-slide equivalent if we
    // drifted into clone territory. getBoundingClientRect() forces a repaint
    // so the no-transition frame is committed before any next animation starts.
    function snapIfNeeded() {
      var wrapped = false;
      if (index >= 2 * n) { index -= n; wrapped = true; }
      else if (index < n)  { index += n; wrapped = true; }
      if (wrapped) {
        var firstSlide = track.children[0];
        var slideWidth = firstSlide ? firstSlide.getBoundingClientRect().width : 0;
        baseOffset = index * (slideWidth + slideGap());
        track.style.transition = 'none';
        track.style.transform = 'translate3d(-' + baseOffset + 'px, 0, 0)';
        updateActiveStates();
        renderPagination();
        track.getBoundingClientRect(); // flush paint
      }
    }

    function next() {
      if (isTransitioning) return;
      isTransitioning = true;
      index += 1;
      updatePosition(true);
    }

    function prev() {
      if (isTransitioning) return;
      isTransitioning = true;
      index -= 1;
      updatePosition(true);
    }

    function restartAutoplay() {
      window.clearInterval(autoplay);
      autoplay = window.setInterval(next, 4200);
    }

    function dragThreshold() {
      var firstSlide = track.children[0];
      if (!firstSlide) return 48;
      return Math.min(120, Math.max(48, firstSlide.getBoundingClientRect().width * 0.16));
    }

    function onPointerMove(event) {
      if (!isDragging) return;
      dragDeltaX = event.clientX - dragStartX;
      track.style.transition = 'none';
      track.style.transform = 'translate3d(' + (-baseOffset + dragDeltaX) + 'px, 0, 0)';
    }

    function onPointerUp() {
      if (!isDragging) return;
      isDragging = false;
      sliderEl.classList.remove('is-dragging');
      if (dragPointerId !== null && sliderEl.hasPointerCapture && sliderEl.hasPointerCapture(dragPointerId)) {
        sliderEl.releasePointerCapture(dragPointerId);
      }
      var movedEnough = Math.abs(dragDeltaX) > dragThreshold();
      if (movedEnough && !isTransitioning) {
        if (dragDeltaX < 0) next();
        else prev();
      } else {
        updatePosition(true);
      }
      dragDeltaX = 0;
      dragPointerId = null;
      restartAutoplay();
    }

    // Only react to the track's OWN transform transition ending —
    // child slides bubble their own transitionend events (for scale/opacity)
    // which we must ignore to avoid false snap triggers.
    track.addEventListener('transitionend', function (event) {
      if (event.target !== track) return;
      if (event.propertyName !== 'transform' && event.propertyName !== '-webkit-transform') return;
      isTransitioning = false;
      snapIfNeeded();
    });

    if (nextBtn) {
      nextBtn.addEventListener('click', function () { next(); restartAutoplay(); });
    }
    if (prevBtn) {
      prevBtn.addEventListener('click', function () { prev(); restartAutoplay(); });
    }

    sliderEl.addEventListener('mouseenter', function () {
      if (isDragging) return;
      window.clearInterval(autoplay);
    });
    sliderEl.addEventListener('mouseleave', function () {
      if (isDragging) return;
      restartAutoplay();
    });

    sliderEl.addEventListener('pointerdown', function (event) {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      isDragging = true;
      dragStartX = event.clientX;
      dragDeltaX = 0;
      dragPointerId = event.pointerId;
      sliderEl.classList.add('is-dragging');
      window.clearInterval(autoplay);
      if (sliderEl.setPointerCapture) {
        sliderEl.setPointerCapture(event.pointerId);
      }
    });

    sliderEl.addEventListener('pointermove', onPointerMove);
    sliderEl.addEventListener('pointerup', onPointerUp);
    sliderEl.addEventListener('pointercancel', onPointerUp);

    window.addEventListener('resize', function () {
      // Keep index in the real zone on resize
      if (index < n) index = n;
      if (index >= 2 * n) index = 2 * n - 1;
      updatePosition(false);
    });

    updatePosition(false);
    restartAutoplay();
  }

  initSpeakerSlider('#wps-global-leaders-slider',   '#wps-global-pagination',   '#wps-global-next',   '#wps-global-prev');
  initSpeakerSlider('#wps-featured-speakers-slider', '#wps-featured-pagination', '#wps-featured-next', '#wps-featured-prev');
})();


// -----------------------------------------------------------------------------
// Stats Odometer — triggered when .stats section enters the viewport
// Hubspot-odometer style: each digit slot is a clipping window; inside sits a
// vertical strip of all 10 digits (0-9). Scrolling the strip with translateY
// physically rolls through intermediate digits — exactly like a real odometer.
// -----------------------------------------------------------------------------

(function () {

  // ── StatsOdometer ────────────────────────────────────────────────────────────
  //
  //  DOM per digit slot:
  //    <span class="stat-digit">           ← overflow:hidden clipping window (1em tall)
  //      <span class="stat-digit__strip">  ← 10em tall; translateY scrolls it
  //        <span class="stat-digit__num">0</span>
  //        <span class="stat-digit__num">1</span>
  //        …
  //        <span class="stat-digit__num">9</span>
  //      </span>
  //    </span>
  //
  //  To show digit N:  translateY(-N * 10%)
  //  Strip height = 10em → 10% = 1em = one row → correct digit is visible.
  //  CSS transition on the strip makes it roll smoothly through every digit
  //  between the old value and the new one — the true odometer effect.
  //
  class StatsOdometer {
    constructor(el, targetValue) {
      this.el           = el;
      this.current      = null;
      this.strips       = []; // [{ el: stripSpan, digit: currentDigitInt }]
      // Keep digit count fixed so the comma pattern never changes mid-animation
      this.targetDigits = String(Math.max(1, Math.floor(targetValue))).length;
    }

    // Zero-pad to targetDigits, then insert commas — length is always constant
    _fmt(n) {
      n = Math.max(0, Math.floor(n));
      return String(n)
        .padStart(this.targetDigits, '0')
        .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }

    // Build (or rebuild) the full DOM — no animation
    _build(value) {
      const str = this._fmt(value);
      this.el.innerHTML = '';
      this.strips = [];

      str.split('').forEach((ch) => {
        if (ch === ',') {
          const sep = document.createElement('span');
          sep.className   = 'stat-sep';
          sep.textContent = ',';
          this.el.appendChild(sep);
          return;
        }

        const d = parseInt(ch, 10);

        // Clipping window
        const slot = document.createElement('span');
        slot.className = 'stat-digit';

        // Scrolling strip: all 10 digits stacked
        const strip = document.createElement('span');
        strip.className = 'stat-digit__strip';
        for (let i = 0; i <= 9; i++) {
          const row = document.createElement('span');
          row.className   = 'stat-digit__num';
          row.textContent = i;
          strip.appendChild(row);
        }

        slot.appendChild(strip);
        this.el.appendChild(slot);

        // Position instantly (no transition) to show the correct digit
        strip.style.transition = 'none';
        strip.style.transform  = 'translateY(-' + (d * 10) + '%)';

        // Re-enable transition after browser has painted the initial position
        // so that the next update() call animates from here
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            strip.style.transition = '';
          });
        });

        this.strips.push({ el: strip, digit: d });
      });

      this.current = value;
    }

    // Scroll strips to new digit positions — CSS transition does all the work
    update(value) {
      value = Math.max(0, Math.floor(value));
      if (value === this.current) return;

      const newStr = this._fmt(value);
      const oldStr = this._fmt(this.current != null ? this.current : 0);

      // Should never happen with fixed targetDigits, but rebuild as fallback
      if (newStr.length !== oldStr.length) {
        this._build(value);
        return;
      }

      let si = 0;
      newStr.split('').forEach(function (ch) {
        if (ch === ',') return;
        const newD = parseInt(ch, 10);
        const s    = this.strips[si++];
        if (!s || newD === s.digit) return;
        // One style change — the CSS spring transition rolls through every
        // intermediate digit automatically, creating the odometer effect
        s.el.style.transform = 'translateY(-' + (newD * 10) + '%)';
        s.digit = newD;
      }, this);

      this.current = value;
    }
  }

  // ── Count-up runner ──────────────────────────────────────────────────────────
  // rAF loop for smooth per-frame updates; expo ease-out races to the target
  // then decelerates gracefully so the strip rolls fast at first and settles in.
  function runCounter(odom, target, delay, duration) {
    duration = duration || 2600;
    setTimeout(function () {
      var start = performance.now();

      // Exponential ease-out: rockets off then glides to a stop
      function easeOut(t) {
        return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
      }

      function frame(now) {
        var progress  = Math.min((now - start) / duration, 1);
        odom.update(Math.round(easeOut(progress) * target));
        if (progress < 1) {
          requestAnimationFrame(frame);
        } else {
          // Wait for the final CSS strip transition to finish, then stamp value
          setTimeout(function () { odom._build(target); }, 700);
        }
      }

      requestAnimationFrame(frame);
    }, delay);
  }

  // ── Viewport check ───────────────────────────────────────────────────────────
  function isInView(el) {
    var r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < window.innerHeight;
  }

  // ── Init ─────────────────────────────────────────────────────────────────────
  function initStats() {
    var valueEls = document.querySelectorAll('.stats__value');
    if (!valueEls.length) return;

    var counters = [];
    valueEls.forEach(function (el) {
      var target = parseInt(el.textContent.replace(/,/g, '').trim(), 10);
      if (!target || isNaN(target)) return;
      var odom = new StatsOdometer(el, target);
      odom._build(0);
      counters.push({ odom: odom, target: target });
    });

    // ── Split each stats__label into per-word clip spans ─────────────────────
    var labelEls = document.querySelectorAll('.stats__label');
    labelEls.forEach(function (label) {
      var words = label.textContent.trim().split(/\s+/);
      label.textContent = '';
      words.forEach(function (word, wi) {
        var clip = document.createElement('span');
        clip.className = 'stats__label-clip';
        var inner = document.createElement('span');
        inner.className = 'stats__label-word';
        inner.textContent = word;
        clip.appendChild(inner);
        label.appendChild(clip);
        // Regular space between clips so the line can wrap naturally
        if (wi < words.length - 1) {
          label.appendChild(document.createTextNode(' '));
        }
      });
    });

    var section = document.querySelector('.stats');
    if (!section) return;

    var fired = false;
    function triggerAnimation() {
      if (fired) return;
      fired = true;

      // 180 ms cascade so each stat rolls in one after another
      counters.forEach(function (c, i) {
        runCounter(c.odom, c.target, i * 180, 2600);
      });

      // Step 1: Snap all words to hidden (no transition) right now
      labelEls.forEach(function (label) {
        label.querySelectorAll('.stats__label-word').forEach(function (w) {
          w.style.transition = 'none';
          w.style.transform  = 'translateY(115%)';
          w.style.opacity    = '0';
        });
      });

      // Step 2: Force a reflow so the hidden state is committed
      section.getBoundingClientRect();

      // Step 3: Stagger the reveal — each word gets its own transition timeout
      labelEls.forEach(function (label, itemIndex) {
        var wordEls = label.querySelectorAll('.stats__label-word');
        wordEls.forEach(function (wordEl, wordIndex) {
          // Matches odometer cascade + 200ms offset + 90ms per-word stagger
          var delay = itemIndex * 180 + 200 + wordIndex * 90;
          setTimeout(function () {
            wordEl.style.transition = 'transform 0.72s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.45s ease';
            wordEl.style.transform  = 'translateY(0)';
            wordEl.style.opacity    = '1';
          }, delay);
        });
      });
    }

    // Use IntersectionObserver so the animation only fires when the
    // section actually scrolls into view — never on page load
    if (window.IntersectionObserver) {
      var io = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          io.disconnect();
          triggerAnimation();
        }
      }, { threshold: 0.2 });
      io.observe(section);
    } else {
      // Fallback for older browsers — scroll listener only, no rAF
      function onScroll() {
        if (!isInView(section)) return;
        window.removeEventListener('scroll', onScroll);
        triggerAnimation();
      }
      window.addEventListener('scroll', onScroll, { passive: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initStats);
  } else {
    initStats();
  }

  function initReportStats() {
    var valueEls = document.querySelectorAll('.wps-report__stat-value');
    if (!valueEls.length) return;

    var counters = [];

    valueEls.forEach(function (el) {
      var target = parseInt(el.getAttribute('data-target') || el.textContent, 10);
      if (isNaN(target) || target < 0) return;

      var odom = new StatsOdometer(el, target);
      odom._build(0);
      counters.push({ odom: odom, target: target });
    });

    var reportSection = document.querySelector('.wps-report');
    if (!reportSection) return;

    var animated = false;

    function checkAndAnimateReport() {
      if (animated) return;
      if (!isInView(reportSection)) return;

      animated = true;
      window.removeEventListener('scroll', checkAndAnimateReport);

      counters.forEach(function (item, i) {
        runCounter(item.odom, item.target, i * 160, 2600);
      });
    }

    window.addEventListener('scroll', checkAndAnimateReport, { passive: true });
    requestAnimationFrame(checkAndAnimateReport);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initReportStats);
  } else {
    initReportStats();
  }

})();


// -----------------------------------------------------------------------------
// Testimonials slider — crossfade between slides with dot pagination
// -----------------------------------------------------------------------------

(function () {

  function initTestimonials() {
    var slides      = Array.from(document.querySelectorAll('.wps-testimonials__slide'));
    var pagination  = document.getElementById('wps-t-pagination');
    var prevBtn     = document.getElementById('wps-t-prev');
    var nextBtn     = document.getElementById('wps-t-next');
    var progressRing = document.getElementById('wps-t-progress-ring');

    if (!slides.length) return;

    var current     = 0;
    var total       = slides.length;
    var autoplay    = null;
    var isAnimating = false;
    var DURATION    = 5500; // ms between auto-advances

    // ── Progress ring setup ───────────────────────────────────────────────────
    // r = 33, circumference = 2π × 33 ≈ 207.3
    var CIRCUMFERENCE = 2 * Math.PI * 33;

    function resetRing() {
      if (!progressRing) return;
      progressRing.style.transition = 'none';
      progressRing.style.strokeDashoffset = CIRCUMFERENCE;
    }

    function runRing() {
      if (!progressRing) return;
      // Force the reset frame to paint before starting the transition
      progressRing.getBoundingClientRect();
      progressRing.style.transition = 'stroke-dashoffset ' + DURATION + 'ms linear';
      progressRing.style.strokeDashoffset = '0';
    }

    function pauseRing() {
      if (!progressRing) return;
      // Freeze the ring at its current visual position
      var computed = window.getComputedStyle(progressRing).strokeDashoffset;
      progressRing.style.transition = 'none';
      progressRing.style.strokeDashoffset = computed;
    }

    function resumeRing(remainingMs) {
      if (!progressRing) return;
      progressRing.getBoundingClientRect();
      progressRing.style.transition = 'stroke-dashoffset ' + remainingMs + 'ms linear';
      progressRing.style.strokeDashoffset = '0';
    }

    // ── Build pagination dots ─────────────────────────────────────────────────
    function buildDots() {
      if (!pagination) return;
      pagination.innerHTML = '';
      for (var i = 0; i < total; i++) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'wps-testimonials__dot' + (i === 0 ? ' is-active' : '');
        dot.setAttribute('aria-label', 'Go to testimonial ' + (i + 1));
        (function (idx) {
          dot.addEventListener('click', function () { goTo(idx); restartAutoplay(); });
        }(i));
        pagination.appendChild(dot);
      }
    }

    function updateDots() {
      if (!pagination) return;
      Array.from(pagination.children).forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === current);
      });
    }

    // ── Cross-fade to target index ────────────────────────────────────────────
    function goTo(idx) {
      if (isAnimating || idx === current) return;
      isAnimating = true;

      slides[current].classList.remove('is-active');

      setTimeout(function () {
        slides[idx].classList.add('is-active');
        current = idx;
        updateDots();
        // Restart progress ring for the new slide
        resetRing();
        runRing();
        setTimeout(function () { isAnimating = false; }, 580);
      }, 60);
    }

    function next() { goTo((current + 1) % total); }
    function prev() { goTo((current - 1 + total) % total); }

    // ── Autoplay ──────────────────────────────────────────────────────────────
    var autoplayStart = 0;

    function startAutoplay() {
      autoplayStart = Date.now();
      autoplay = setInterval(function () {
        next();
      }, DURATION);
    }

    function restartAutoplay() {
      clearInterval(autoplay);
      resetRing();
      startAutoplay();
      runRing();
    }

    // ── Hover pause/resume ────────────────────────────────────────────────────
    var pausedAt = 0;

    var shell = document.querySelector('.wps-testimonials__shell');
    if (shell) {
      shell.addEventListener('mouseenter', function () {
        clearInterval(autoplay);
        pausedAt = Date.now();
        pauseRing();
      });
      shell.addEventListener('mouseleave', function () {
        var elapsed   = pausedAt - autoplayStart;
        var remaining = DURATION - elapsed;
        if (remaining <= 0) { restartAutoplay(); return; }
        // Resume ring for the remaining time
        resumeRing(remaining);
        autoplay = setTimeout(function () {
          next();
          startAutoplay();
          runRing();
        }, remaining);
      });
    }

    // ── Wire up buttons ───────────────────────────────────────────────────────
    if (nextBtn) {
      nextBtn.addEventListener('click', function () { next(); restartAutoplay(); });
    }
    if (prevBtn) {
      prevBtn.addEventListener('click', function () { prev(); restartAutoplay(); });
    }

    // ── Init ──────────────────────────────────────────────────────────────────
    buildDots();
    resetRing();
    startAutoplay();
    runRing();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTestimonials);
  } else {
    initTestimonials();
  }

})();

// =============================================================================
// TITLE ANIMATION — .title-animation
// Scroll-scrub word reveal using GSAP ScrollTrigger + SplitType.
// Apply class="title-animation" to any heading to enable.
// =============================================================================
(function () {
  function initTitleAnimation() {
    var titles = document.querySelectorAll('.title-animation');
    if (!titles.length) return;

    if (!window.gsap || !window.ScrollTrigger || !window.SplitType) {
      console.warn('title-animation: requires GSAP, ScrollTrigger, and SplitType.');
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    titles.forEach(function (el) {
      // Split the element text into individual word spans
      var split = new SplitType(el, { types: 'words' });

      // Animate each word from dim → full opacity, scrubbed to scroll
      gsap.fromTo(
        split.words,
        { opacity: 0.1 },
        {
          opacity: 1,
          stagger: 0.4,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            end: 'top center',
            scrub: true,
          }
        }
      );
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTitleAnimation);
  } else {
    initTitleAnimation();
  }
})();


// =============================================================================
// BANNER POSTER — fade out once Vimeo video starts playing
// Uses postMessage API (no extra SDK needed)
// =============================================================================
(function () {
  const poster = document.querySelector('.banner__poster');
  const iframe = document.getElementById('bannerIframe');
  if (!poster || !iframe) return;

  let hidden = false;

  function hidePoster() {
    if (hidden) return;
    hidden = true;
    poster.classList.add('is-hidden');
    // Remove from DOM after transition so it doesn't block anything
    poster.addEventListener('transitionend', function () {
      poster.remove();
    }, { once: true });
  }

  // Listen for Vimeo player postMessage events
  window.addEventListener('message', function (e) {
    if (!e.data || typeof e.data !== 'string') return;
    try {
      const data = JSON.parse(e.data);
      // Vimeo fires event:"ready" then event:"playProgress"
      if (data.event === 'ready' || data.event === 'play' || data.event === 'playProgress') {
        hidePoster();
      }
    } catch (_) {}
  });

  // Fallback: hide poster after 4 s even if postMessage never fires
  setTimeout(hidePoster, 4000);
})();
