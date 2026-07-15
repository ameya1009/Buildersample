// ===================================================================
// WALKTHROUGH.JS — 3D Room Journey Engine
// ===================================================================

class RoomWalkthrough {
  constructor() {
    this.scenes    = Array.from(document.querySelectorAll('.room-scene'));
    this.navBtns   = Array.from(document.querySelectorAll('.room-nav-btn'));
    this.indicators = Array.from(document.querySelectorAll('.room-indicator'));
    this.progress   = document.querySelector('.tour-progress');
    this.door       = document.querySelector('.door-transition');

    this.current  = -1;
    this.transitioning = false;
    this.observer = null;

    if (this.scenes.length === 0) return;

    this.init();
  }

  init() {
    // Set all scenes to entering state initially
    this.scenes.forEach((s, i) => {
      s.dataset.state = 'entering';
    });

    // IntersectionObserver for scroll-driven room entry
    this.observer = new IntersectionObserver(
      (entries) => this.onIntersect(entries),
      {
        threshold: 0.55,
        rootMargin: '0px',
      }
    );

    this.scenes.forEach(s => this.observer.observe(s));

    // Nav button clicks
    this.navBtns.forEach((btn, i) => {
      btn.addEventListener('click', () => this.goToRoom(i));
    });

    // Side indicator clicks
    this.indicators.forEach((ind, i) => {
      ind.addEventListener('click', () => this.goToRoom(i));
    });

    // Keyboard navigation
    document.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'PageDown') this.nextRoom();
      if (e.key === 'ArrowUp'   || e.key === 'PageUp')   this.prevRoom();
    });
  }

  onIntersect(entries) {
    entries.forEach(entry => {
      const idx = this.scenes.indexOf(entry.target);
      if (entry.isIntersecting) {
        this.activateRoom(idx);
      } else {
        // Determine exit direction
        const rect = entry.boundingClientRect;
        if (rect.top < 0) {
          // Scrolled past → exiting state (zoom in)
          entry.target.dataset.state = 'exiting';
        } else {
          // Below viewport → entering state
          entry.target.dataset.state = 'entering';
        }
        this.updateUI();
      }
    });
  }

  activateRoom(idx) {
    if (idx === this.current) return;

    const prev = this.current;
    this.current = idx;

    // Update states
    this.scenes.forEach((s, i) => {
      if (i < idx)      s.dataset.state = 'exiting';
      else if (i === idx) s.dataset.state = 'active';
      else              s.dataset.state = 'entering';
    });

    this.updateUI();
    this.updateProgress();
    this.playRoomAmbience(idx);
  }

  goToRoom(idx) {
    if (idx < 0 || idx >= this.scenes.length) return;
    this.scenes[idx].scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  nextRoom() {
    const next = Math.min(this.current + 1, this.scenes.length - 1);
    this.goToRoom(next);
  }

  prevRoom() {
    const prev = Math.max(this.current - 1, 0);
    this.goToRoom(prev);
  }

  updateUI() {
    // Nav buttons
    this.navBtns.forEach((btn, i) => {
      btn.classList.toggle('active', i === this.current);
    });

    // Side indicators
    this.indicators.forEach((ind, i) => {
      ind.classList.toggle('active', i === this.current);
    });
  }

  updateProgress() {
    if (!this.progress) return;
    const pct = this.scenes.length <= 1
      ? 100
      : (this.current / (this.scenes.length - 1)) * 100;
    this.progress.style.width = pct + '%';
  }

  playRoomAmbience(idx) {
    // Placeholder for audio — could add room-specific sounds
    // document.getElementById('ambient-audio')?.play()
  }

  // Door transition effect
  doorClose(cb) {
    if (!this.door) { cb(); return; }
    this.door.classList.add('closing');
    setTimeout(() => {
      cb();
      this.door.classList.remove('closing');
      this.door.classList.add('opening');
      setTimeout(() => {
        this.door.classList.remove('opening');
      }, 800);
    }, 600);
  }
}

// ===================================================================
// 3D TILT EFFECT on room content panels
// ===================================================================
class TiltEffect {
  constructor(selector) {
    this.els = Array.from(document.querySelectorAll(selector));
    this.els.forEach(el => this.bind(el));
  }

  bind(el) {
    el.addEventListener('mousemove', e => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width  - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      el.style.transform = `perspective(800px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg) translateZ(4px)`;
    });

    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
      el.style.transition = 'transform 0.6s cubic-bezier(0.4,0,0.2,1)';
    });

    el.addEventListener('mouseenter', () => {
      el.style.transition = 'transform 0.1s';
    });
  }
}

// ===================================================================
// COUNTER ANIMATION
// ===================================================================
function animateCounter(el, target, duration = 2000, suffix = '') {
  const start   = 0;
  const startTs = performance.now();

  function step(ts) {
    const elapsed = ts - startTs;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out quad
    const ease = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(start + (target - start) * ease);
    el.textContent = current.toLocaleString() + suffix;
    if (progress < 1) requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

// ===================================================================
// SCROLL REVEAL
// ===================================================================
class ScrollReveal {
  constructor() {
    this.els = Array.from(document.querySelectorAll('.reveal, .reveal-left, .reveal-right'));
    this.counters = Array.from(document.querySelectorAll('[data-count]'));
    this.countersAnimated = new Set();

    if (this.els.length === 0 && this.counters.length === 0) return;

    this.observer = new IntersectionObserver(
      entries => this.onIntersect(entries),
      { threshold: 0.15 }
    );

    this.els.forEach(el => this.observer.observe(el));
    this.counters.forEach(el => this.observer.observe(el));
  }

  onIntersect(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Reveal animations
        if (entry.target.classList.contains('reveal') ||
            entry.target.classList.contains('reveal-left') ||
            entry.target.classList.contains('reveal-right')) {
          entry.target.classList.add('revealed');
        }

        // Counter animations
        if (entry.target.dataset.count && !this.countersAnimated.has(entry.target)) {
          this.countersAnimated.add(entry.target);
          const target  = parseInt(entry.target.dataset.count);
          const suffix  = entry.target.dataset.suffix || '';
          animateCounter(entry.target, target, 2000, suffix);
        }
      }
    });
  }
}

// Export
window.RoomWalkthrough = RoomWalkthrough;
window.TiltEffect      = TiltEffect;
window.ScrollReveal    = ScrollReveal;
window.animateCounter  = animateCounter;
