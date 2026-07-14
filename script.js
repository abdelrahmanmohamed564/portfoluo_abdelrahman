/**
 * Premium Portfolio — Vanilla JavaScript
 * Abdelrahman Mohamed
 */

(function () {
  'use strict';

  /* ==========================================================
     Constants & State
     ========================================================== */
  const TITLES = [
    'Artificial Intelligence Engineer',
    'Specialized in Machine Learning',
    'Data Analyst',
    'Predictive Modeling',
  ];

  const THEME_KEY = 'portfolio-theme';
  const TYPE_SPEED = 75;
  const DELETE_SPEED = 45;
  const PAUSE = 2200;

  let sliderIndex = 0;
  let sliderTimer = null;
  let countersStarted = false;
  let skillsAnimated = false;

  /* ==========================================================
     DOM References
     ========================================================== */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const loader = $('#loader');
  const header = $('#header');
  const navToggle = $('#nav-toggle');
  const navMenu = $('#nav-menu');
  const navLinks = $$('.nav-link');
  const themeToggle = $('#theme-toggle');
  const scrollProgress = $('#scroll-progress');
  const backToTop = $('#back-to-top');
  const typewriter = $('#typewriter');
  const cursorGlow = $('#cursor-glow');
  const mouseGradient = $('#mouse-gradient');
  const particlesContainer = $('#particles');
  const contactForm = $('#contact-form');
  const formStatus = $('#form-status');
  const sliderTrack = $('#slider-track');
  const sliderPrev = $('#slider-prev');
  const sliderNext = $('#slider-next');
  const sliderDots = $('#slider-dots');

  /* ==========================================================
     Loader
     ========================================================== */
  function initLoader() {
    document.body.classList.add('no-scroll');

    window.addEventListener('load', () => {
      setTimeout(() => {
        loader.classList.add('hidden');
        document.body.classList.remove('no-scroll');
      }, 1400);
    });
  }

  /* ==========================================================
     Theme Toggle
     ========================================================== */
  function getTheme() {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored) return stored;
    return 'dark';
  }

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
  }

  function initTheme() {
    setTheme(getTheme());

    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      setTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  /* ==========================================================
     Typewriter Effect
     ========================================================== */
  function initTypewriter() {
    if (!typewriter) return;

    let titleIdx = 0;
    let charIdx = 0;
    let deleting = false;

    function tick() {
      const current = TITLES[titleIdx];

      if (deleting) {
        typewriter.textContent = current.substring(0, charIdx - 1);
        charIdx--;
      } else {
        typewriter.textContent = current.substring(0, charIdx + 1);
        charIdx++;
      }

      let delay = deleting ? DELETE_SPEED : TYPE_SPEED;

      if (!deleting && charIdx === current.length) {
        delay = PAUSE;
        deleting = true;
      } else if (deleting && charIdx === 0) {
        deleting = false;
        titleIdx = (titleIdx + 1) % TITLES.length;
        delay = 500;
      }

      setTimeout(tick, delay);
    }

    setTimeout(tick, 1000);
  }

  /* ==========================================================
     Navigation
     ========================================================== */
  function closeMenu() {
    navMenu.classList.remove('open');
    navToggle.classList.remove('active');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('no-scroll');
  }

  function initNav() {
    navToggle.addEventListener('click', () => {
      const open = navMenu.classList.toggle('open');
      navToggle.classList.toggle('active', open);
      navToggle.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('no-scroll', open);
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (href && href.startsWith('#')) {
          e.preventDefault();
          const target = document.querySelector(href);
          if (target) target.scrollIntoView({ behavior: 'smooth' });
        }
        closeMenu();
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }

  function updateActiveNav() {
    const scrollY = window.scrollY + 120;
    let current = '';

    $$('section[id]').forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (scrollY >= top && scrollY < top + height) {
        current = section.id;
      }
    });

    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
  }

  /* ==========================================================
     Scroll Handlers
     ========================================================== */
  function handleScroll() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    scrollProgress.style.width = `${progress}%`;
    header.classList.toggle('scrolled', scrollTop > 40);
    backToTop.classList.toggle('visible', scrollTop > 500);
    updateActiveNav();
  }

  function initBackToTop() {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ==========================================================
     Scroll Reveal
     ========================================================== */
  function initReveal() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    $$('.reveal-up, .reveal-left, .reveal-right, .reveal-zoom').forEach((el) => {
      observer.observe(el);
    });
  }

  /* ==========================================================
     Counter Animation
     ========================================================== */
  function animateCounters() {
    if (countersStarted) return;
    countersStarted = true;

    $$('.stat-number').forEach((counter) => {
      const target = parseInt(counter.dataset.target, 10);
      const duration = 2000;
      const start = performance.now();

      function update(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        counter.textContent = Math.floor(eased * target);

        if (progress < 1) {
          requestAnimationFrame(update);
        } else {
          counter.textContent = target;
        }
      }

      requestAnimationFrame(update);
    });
  }

  function initCounterObserver() {
    const statsSection = $('.stats-grid');
    if (!statsSection) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          animateCounters();
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(statsSection);
  }

  /* ==========================================================
     Skill Bar Animation
     ========================================================== */
  function animateSkillBars() {
    if (skillsAnimated) return;
    skillsAnimated = true;

    $$('.skill-item').forEach((item, i) => {
      const progress = item.dataset.progress;
      const fill = item.querySelector('.skill-fill');

      setTimeout(() => {
        fill.style.width = `${progress}%`;
      }, i * 100);
    });
  }

  function initSkillObserver() {
    const skillsSection = $('#skills');
    if (!skillsSection) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          animateSkillBars();
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(skillsSection);
  }

  /* ==========================================================
     Testimonial Slider
     ========================================================== */
  function getSlides() {
    return sliderTrack ? sliderTrack.children.length : 0;
  }

  function goToSlide(index) {
    const total = getSlides();
    if (!total) return;

    sliderIndex = ((index % total) + total) % total;
    sliderTrack.style.transform = `translateX(-${sliderIndex * 100}%)`;

    $$('.slider-dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === sliderIndex);
    });
  }

  function startSliderAuto() {
    stopSliderAuto();
    sliderTimer = setInterval(() => goToSlide(sliderIndex + 1), 5000);
  }

  function stopSliderAuto() {
    if (sliderTimer) clearInterval(sliderTimer);
  }

  function initSlider() {
    if (!sliderTrack) return;

    const total = getSlides();

    for (let i = 0; i < total; i++) {
      const dot = document.createElement('button');
      dot.className = `slider-dot${i === 0 ? ' active' : ''}`;
      dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
      dot.addEventListener('click', () => {
        goToSlide(i);
        startSliderAuto();
      });
      sliderDots.appendChild(dot);
    }

    sliderPrev.addEventListener('click', () => {
      goToSlide(sliderIndex - 1);
      startSliderAuto();
    });

    sliderNext.addEventListener('click', () => {
      goToSlide(sliderIndex + 1);
      startSliderAuto();
    });

    sliderTrack.parentElement.addEventListener('mouseenter', stopSliderAuto);
    sliderTrack.parentElement.addEventListener('mouseleave', startSliderAuto);

    startSliderAuto();
  }

  /* ==========================================================
     Particles
     ========================================================== */
  function initParticles() {
    if (!particlesContainer) return;

    for (let i = 0; i < 30; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      p.style.left = `${Math.random() * 100}%`;
      p.style.animationDuration = `${6 + Math.random() * 10}s`;
      p.style.animationDelay = `${Math.random() * 8}s`;
      p.style.width = p.style.height = `${2 + Math.random() * 4}px`;
      particlesContainer.appendChild(p);
    }
  }

  /* ==========================================================
     Cursor Glow & Mouse Gradient
     ========================================================== */
  function initMouseEffects() {
    if (window.matchMedia('(pointer: coarse)').matches) return;

    document.body.classList.add('cursor-active');

    document.addEventListener('mousemove', (e) => {
      cursorGlow.style.left = `${e.clientX}px`;
      cursorGlow.style.top = `${e.clientY}px`;
      mouseGradient.style.setProperty('--mx', `${e.clientX}px`);
      mouseGradient.style.setProperty('--my', `${e.clientY}px`);
    });
  }

  /* ==========================================================
     Parallax
     ========================================================== */
  function initParallax() {
    const shapes = $$('.parallax');
    if (!shapes.length) return;

    window.addEventListener(
      'scroll',
      () => {
        const scrollY = window.scrollY;
        shapes.forEach((shape) => {
          const speed = parseFloat(shape.dataset.speed) || 0.03;
          shape.style.transform = `translateY(${scrollY * speed * 100}px)`;
        });
      },
      { passive: true }
    );
  }

  /* ==========================================================
     Ripple Buttons
     ========================================================== */
  function initRipple() {
    $$('.ripple').forEach((btn) => {
      btn.addEventListener('click', function (e) {
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const ripple = document.createElement('span');
        ripple.className = 'ripple-effect';
        ripple.style.width = ripple.style.height = `${size}px`;
        ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
        this.appendChild(ripple);
        ripple.addEventListener('animationend', () => ripple.remove());
      });
    });
  }

  /* ==========================================================
     Contact Form
     ========================================================== */
  function initContactForm() {
    if (!contactForm) return;

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = contactForm.name.value.trim();
      const email = contactForm.email.value.trim();
      const subject = contactForm.subject.value.trim();
      const message = contactForm.message.value.trim();

      formStatus.className = 'form-status';

      if (!name || !email || !subject || !message) {
        formStatus.textContent = 'Please fill in all fields.';
        formStatus.classList.add('error');
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        formStatus.textContent = 'Please enter a valid email address.';
        formStatus.classList.add('error');
        return;
      }

      const body = `Name: ${name}%0D%0AEmail: ${email}%0D%0A%0D%0A${encodeURIComponent(message)}`;
      window.location.href = `mailto:abdelrahman194283@gmail.com?subject=${encodeURIComponent(subject)}&body=${body}`;

      formStatus.textContent = 'Opening your email client...';
      formStatus.classList.add('success');

      setTimeout(() => {
        contactForm.reset();
        formStatus.textContent = '';
      }, 3000);
    });
  }

  /* ==========================================================
     Initialize
     ========================================================== */
  function init() {
    initLoader();
    initTheme();
    initTypewriter();
    initNav();
    initBackToTop();
    initReveal();
    initCounterObserver();
    initSkillObserver();
    initSlider();
    initParticles();
    initMouseEffects();
    initParallax();
    initRipple();
    initContactForm();

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
