/* 
  Nathisha M - Professional Portfolio Script
  Interactivity: Navigation, Scroll Spy, Reveal-on-Scroll, Contact Form & EmailJS
*/

import emailjs from '@emailjs/browser';

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initScrollSpyAndNavbar();
  initScrollReveal();
  initContactForm();
  initCursorGlitter();
});

/**
 * Mobile Hamburger Menu toggling
 */
function initMobileMenu() {
  const hamburger = document.getElementById('hamburger-menu');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navMenu.classList.toggle('active');
    });

    // Close menu when a navigation link is clicked
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
      });
    });
  }
}

/**
 * Scrollspy navbar active highlighting
 */
function initScrollSpyAndNavbar() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  const header = document.querySelector('.header');

  // Change header appearance on scroll
  const handleHeaderShadow = () => {
    if (window.scrollY > 50) {
      header.style.boxShadow = 'var(--shadow-md)';
      header.style.height = '70px';
    } else {
      header.style.boxShadow = 'none';
      header.style.height = '80px';
    }
  };

  // Detect active section on scroll
  const handleScrollSpy = () => {
    let scrollY = window.pageYOffset;

    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 100; // Offset for sticky header
      const sectionId = current.getAttribute('id');

      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          }
        });
      }
    });
  };

  window.addEventListener('scroll', () => {
    handleHeaderShadow();
    handleScrollSpy();
  });

  // Run once initially to set starting state
  handleHeaderShadow();
  handleScrollSpy();
}

/**
 * Intersection Observer for element reveal on scroll
 */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal');

  const observerOptions = {
    root: null, // Viewport
    threshold: 0.1, // Trigger when 10% of element is visible
    rootMargin: '0px 0px -50px 0px' // Slightly trigger before reaching viewport bottom
  };

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        // Once revealed, no need to track it further
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  revealElements.forEach(element => {
    // Add default reveal class to hide elements initially if JS is active
    element.classList.add('reveal');
    revealObserver.observe(element);
  });
}

/**
 * Contact Form validation and EmailJS delivery
 */
function initContactForm() {
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');

  if (!contactForm || !formStatus) return;

  const nameInput = document.getElementById('form-name');
  const emailInput = document.getElementById('form-email');
  const subjectInput = document.getElementById('form-subject');
  const messageInput = document.getElementById('form-message');
  const submitBtn = document.getElementById('contact-submit-btn') || contactForm.querySelector('button[type="submit"]');

  if (!nameInput || !emailInput || !subjectInput || !messageInput || !submitBtn) return;

  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID?.trim() || '';
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID?.trim() || '';
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY?.trim() || '';

  if (publicKey) {
    emailjs.init({ publicKey });
  }

  const defaultButtonHtml = submitBtn.innerHTML;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  let isSubmitting = false;
  let statusTimeoutId = null;

  const fields = [nameInput, emailInput, subjectInput, messageInput];
  fields.forEach(field => {
    field.addEventListener('input', () => {
      field.classList.remove('input-error');
    });
  });

  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (isSubmitting) return;

    fields.forEach(field => field.classList.remove('input-error'));

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const subject = subjectInput.value.trim();
    const message = messageInput.value.trim();

    if (!validateForm({ name, email, subject, message })) {
      return;
    }

    if (!serviceId || !templateId || !publicKey) {
      showStatus(
        'Contact form is not configured yet. Please email nathisha1551@gmail.com directly.',
        'error'
      );
      return;
    }

    setLoadingState(true);
    clearStatus();

    try {
      await emailjs.send(serviceId, templateId, {
        name,
        email,
        subject,
        message,
      });

      contactForm.reset();
      showStatus(
        'Thank you! Your message has been sent successfully. I will get back to you soon.',
        'success'
      );
    } catch (err) {
      console.error('EmailJS delivery error:', err);
      showStatus(
        'Failed to send your message. Please try again later or email nathisha1551@gmail.com directly.',
        'error'
      );
    } finally {
      setLoadingState(false);
    }
  });

  function validateForm({ name, email, subject, message }) {
    const missingFields = [];

    if (!name) {
      nameInput.classList.add('input-error');
      missingFields.push({ input: nameInput, label: 'full name' });
    }
    if (!email) {
      emailInput.classList.add('input-error');
      missingFields.push({ input: emailInput, label: 'email address' });
    }
    if (!subject) {
      subjectInput.classList.add('input-error');
      missingFields.push({ input: subjectInput, label: 'subject' });
    }
    if (!message) {
      messageInput.classList.add('input-error');
      missingFields.push({ input: messageInput, label: 'message' });
    }

    if (missingFields.length > 0) {
      const errorMessage =
        missingFields.length === 1
          ? `Please enter your ${missingFields[0].label}.`
          : 'Please fill in all required fields.';
      showStatus(errorMessage, 'error');
      missingFields[0].input.focus();
      return false;
    }

    if (!emailRegex.test(email)) {
      emailInput.classList.add('input-error');
      showStatus('Please enter a valid email address.', 'error');
      emailInput.focus();
      return false;
    }

    return true;
  }

  function setLoadingState(loading) {
    isSubmitting = loading;
    submitBtn.disabled = loading;
    submitBtn.setAttribute('aria-busy', String(loading));

    if (loading) {
      submitBtn.innerHTML = '<span class="btn-spinner" aria-hidden="true"></span> Sending Message...';
    } else {
      submitBtn.innerHTML = defaultButtonHtml;
    }
  }

  function clearStatus() {
    if (statusTimeoutId) {
      clearTimeout(statusTimeoutId);
      statusTimeoutId = null;
    }
    formStatus.textContent = '';
    formStatus.className = 'form-status';
  }

  function showStatus(text, type) {
    clearStatus();
    formStatus.textContent = text;
    formStatus.className = `form-status ${type}`;

    statusTimeoutId = setTimeout(() => {
      clearStatus();
    }, 8000);
  }
}

/**
 * Glittering cursor sprinkling trail matched to the portfolio background palette
 */
function initCursorGlitter() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
  if (prefersReducedMotion || isCoarsePointer) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'cursor-glitter-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const colors = [
    '#4f46e5', // --accent
    '#6366f1', // indigo
    '#818cf8', // soft indigo
    '#a5b4fc', // lavender mist
    '#c7d2fe', // --accent-border
    '#94a3b8', // --text-muted slate
    '#ffffff', // crisp light glint
  ];

  const particles = [];
  const maxParticles = 120;
  let animationFrameId = null;
  let lastX = null;
  let lastY = null;

  const resizeCanvas = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const spawnParticle = (x, y, burst = false) => {
    const angle = Math.random() * Math.PI * 2;
    const speed = burst ? 0.6 + Math.random() * 1.8 : 0.25 + Math.random() * 0.9;

    particles.push({
      x: x + (Math.random() - 0.5) * 10,
      y: y + (Math.random() - 0.5) * 10,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed + (burst ? -0.4 : 0.2),
      size: 2.2 + Math.random() * 4.2,
      life: 1,
      decay: 0.018 + Math.random() * 0.018,
      rotation: Math.random() * Math.PI,
      rotationSpeed: (Math.random() - 0.5) * 0.12,
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.18 + Math.random() * 0.18,
      isStar: Math.random() > 0.35,
      color: colors[Math.floor(Math.random() * colors.length)],
    });

    if (particles.length > maxParticles) {
      particles.splice(0, particles.length - maxParticles);
    }
  };

  const drawSparkle = (p, alpha) => {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color === '#ffffff' ? '#a5b4fc' : p.color;
    ctx.shadowBlur = 6;

    if (p.isStar) {
      const outer = p.size;
      const inner = p.size * 0.32;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 === 0 ? outer : inner;
        const angle = (i * Math.PI) / 4;
        const px = Math.cos(angle) * r;
        const py = Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  };

  const animate = () => {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.985;
      p.vy += 0.035;
      p.rotation += p.rotationSpeed;
      p.twinklePhase += p.twinkleSpeed;
      p.life -= p.decay;

      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }

      const twinkle = 0.55 + 0.45 * Math.sin(p.twinklePhase);
      const alpha = Math.max(0, p.life * twinkle);
      drawSparkle(p, alpha);
    }

    if (particles.length > 0) {
      animationFrameId = requestAnimationFrame(animate);
    } else {
      animationFrameId = null;
    }
  };

  const startLoop = () => {
    if (!animationFrameId) {
      animationFrameId = requestAnimationFrame(animate);
    }
  };

  window.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;

    const x = event.clientX;
    const y = event.clientY;

    if (lastX !== null && lastY !== null) {
      const dx = x - lastX;
      const dy = y - lastY;
      const dist = Math.hypot(dx, dy);

      if (dist < 3) return;

      const steps = Math.min(4, Math.max(1, Math.floor(dist / 14)));
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        spawnParticle(lastX + dx * t, lastY + dy * t);
        if (Math.random() > 0.45) {
          spawnParticle(lastX + dx * t, lastY + dy * t);
        }
      }
    } else {
      spawnParticle(x, y);
    }

    lastX = x;
    lastY = y;
    startLoop();
  });

  window.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') return;
    for (let i = 0; i < 6; i++) {
      spawnParticle(event.clientX, event.clientY, true);
    }
    startLoop();
  });

  window.addEventListener('pointerleave', () => {
    lastX = null;
    lastY = null;
  });
}
