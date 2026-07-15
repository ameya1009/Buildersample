// ===================================================================
// MAIN.JS — App initialization, navigation, misc interactions
// ===================================================================

// ── Loading Screen ───────────────────────────────────────────────
function initLoader() {
  const loader    = document.querySelector('.loader');
  const bar       = document.querySelector('.loader-bar');
  const pct       = document.querySelector('.loader-percent');

  if (!loader) return;

  let progress = 0;
  const interval = setInterval(() => {
    // Simulate realistic asset loading curve
    const increment = progress < 60 ? 3 : progress < 85 ? 1.5 : 0.7;
    progress = Math.min(progress + increment + Math.random() * 2, 99);
    bar.style.width = progress + '%';
    if (pct) pct.textContent = Math.round(progress) + '%';
  }, 50);

  window.addEventListener('load', () => {
    clearInterval(interval);
    bar.style.width = '100%';
    if (pct) pct.textContent = '100%';

    setTimeout(() => {
      loader.classList.add('done');
    }, 600);
  });

  // Safety fallback
  setTimeout(() => {
    clearInterval(interval);
    bar.style.width = '100%';
    setTimeout(() => loader.classList.add('done'), 300);
  }, 4000);
}

// ── Navigation ───────────────────────────────────────────────────
function initNavbar() {
  const navbar    = document.querySelector('.navbar');
  const hamburger = document.querySelector('.hamburger');
  const navLinks  = document.querySelector('.nav-links');
  const closeBtn  = document.querySelector('.nav-close');
  const links     = document.querySelectorAll('.nav-link');

  if (!navbar) return;

  // Scroll behavior
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
    updateActiveLink();
  }, { passive: true });

  // Mobile menu
  hamburger?.addEventListener('click', () => {
    navLinks?.classList.toggle('open');
    document.body.style.overflow = navLinks?.classList.contains('open') ? 'hidden' : '';
  });

  closeBtn?.addEventListener('click', () => {
    navLinks?.classList.remove('open');
    document.body.style.overflow = '';
  });

  // Close on link click (mobile)
  links.forEach(link => {
    link.addEventListener('click', () => {
      navLinks?.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // Active link on scroll
  function updateActiveLink() {
    const sections = document.querySelectorAll('section[id], div[id]');
    const scrollY  = window.scrollY + 120;

    sections.forEach(section => {
      const top    = section.offsetTop;
      const height = section.offsetHeight;
      const id     = section.getAttribute('id');
      const link   = document.querySelector(`.nav-link[href="#${id}"]`);

      if (link) {
        link.classList.toggle('active', scrollY >= top && scrollY < top + height);
      }
    });
  }
}

// ── Smooth Anchor Scrolling ──────────────────────────────────────
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const id = link.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

// ── Portfolio Filter Tabs ────────────────────────────────────────
function initPortfolioFilter() {
  const tabs  = document.querySelectorAll('.filter-tab');
  const cards = document.querySelectorAll('.proj-card');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const filter = tab.dataset.filter;

      cards.forEach(card => {
        const show = filter === 'all' || card.dataset.cat === filter;

        if (show) {
          card.style.opacity    = '0';
          card.style.transform  = 'scale(0.94)';
          card.style.display    = '';
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              card.style.opacity   = '1';
              card.style.transform = 'scale(1)';
              card.style.transition = 'opacity 0.4s, transform 0.4s';
            });
          });
        } else {
          card.style.opacity   = '0';
          card.style.transform = 'scale(0.9)';
          card.style.transition = 'opacity 0.3s, transform 0.3s';
          setTimeout(() => { card.style.display = 'none'; }, 300);
        }
      });
    });
  });
}

// ── Contact Form ─────────────────────────────────────────────────
function initContactForm() {
  const form    = document.querySelector('.contact-form');
  const success = document.querySelector('.form-success');

  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();

    const btn = form.querySelector('.form-btn');
    btn.textContent = 'Sending…';
    btn.disabled = true;

    // Simulate async submit
    setTimeout(() => {
      form.style.display = 'none';
      success?.classList.add('show');
    }, 1800);
  });
}

// ── Parallax Hero ────────────────────────────────────────────────
function initParallax() {
  const heroBg = document.querySelector('.hero-bg');
  if (!heroBg) return;

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    if (scrollY < window.innerHeight * 1.5) {
      heroBg.style.transform = `scale(1) translateY(${scrollY * 0.3}px)`;
    }
  }, { passive: true });
}

// ── Enter Building button ────────────────────────────────────────
function initEnterBuilding() {
  const btn = document.getElementById('enter-building');
  if (!btn) return;

  btn.addEventListener('click', () => {
    const walkthrough = document.getElementById('tour');
    if (walkthrough) {
      walkthrough.scrollIntoView({ behavior: 'smooth' });
    }
  });
}

// ── Cursor Glow ──────────────────────────────────────────────────
function initCursorGlow() {
  // Only on non-touch devices
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const glow = document.createElement('div');
  glow.className = 'cursor-glow';
  glow.style.cssText = `
    position: fixed;
    width: 300px;
    height: 300px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(200,150,62,0.06) 0%, transparent 70%);
    pointer-events: none;
    z-index: 0;
    transform: translate(-50%, -50%);
    transition: opacity 0.3s;
    top: 0; left: 0;
  `;
  document.body.appendChild(glow);

  let mouseX = 0, mouseY = 0;
  let glowX  = 0, glowY  = 0;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function lerp(a, b, t) { return a + (b - a) * t; }

  function update() {
    glowX = lerp(glowX, mouseX, 0.06);
    glowY = lerp(glowY, mouseY, 0.06);
    glow.style.left = glowX + 'px';
    glow.style.top  = glowY + 'px';
    requestAnimationFrame(update);
  }

  update();
}

// ── Testimonials Carousel ────────────────────────────────────────
function initTestimonials() {
  const track  = document.querySelector('.testimonial-track');
  const prevBtn = document.querySelector('.testimonial-prev');
  const nextBtn = document.querySelector('.testimonial-next');
  const dots    = document.querySelectorAll('.testimonial-dot');

  if (!track) return;

  let current = 0;
  const cards = Array.from(track.querySelectorAll('.testimonial-card'));

  function goTo(idx) {
    current = (idx + cards.length) % cards.length;
    track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  prevBtn?.addEventListener('click', () => goTo(current - 1));
  nextBtn?.addEventListener('click', () => goTo(current + 1));
  dots.forEach((dot, i) => dot.addEventListener('click', () => goTo(i)));

  // Auto-advance
  setInterval(() => goTo(current + 1), 5000);
}

// ── Cookie / Marquee duplicate trick ────────────────────────────
function initMarquee() {
  const track = document.querySelector('.featured-track');
  if (!track) return;

  // Clone items for seamless loop
  const items = Array.from(track.children);
  items.forEach(item => {
    const clone = item.cloneNode(true);
    track.appendChild(clone);
  });
}

// ── Initialize all ───────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initNavbar();
  initSmoothScroll();
  initParallax();
  initEnterBuilding();
  initPortfolioFilter();
  initContactForm();
  initTestimonials();
  initMarquee();
  initCursorGlow();

  // Particles
  if (window.ParticleSystem) {
    new window.ParticleSystem('hero-canvas');
  }

  // Scroll reveal
  if (window.ScrollReveal) {
    new window.ScrollReveal();
  }

  // Room walkthrough
  if (window.RoomWalkthrough) {
    window.tour = new window.RoomWalkthrough();
  }

  // 3D Tilt on project & service cards
  if (window.TiltEffect) {
    new window.TiltEffect('.project-card');
    new window.TiltEffect('.value-card');
  }
});
