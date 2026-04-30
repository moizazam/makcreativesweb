document.addEventListener('DOMContentLoaded', () => {

  /* ─────────────────────────────────────────
     0.  LENIS SMOOTH SCROLL (Top Level)
  ───────────────────────────────────────── */
  let lenis;
  if (typeof Lenis !== 'undefined') {
    lenis = new Lenis({
      duration: 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smooth: true,
      smoothTouch: false,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }


  /* ─────────────────────────────────────────
     1.  THREE.JS — INTERACTIVE PARTICLE FIELD
  ───────────────────────────────────────── */

  const canvas = document.getElementById('three-canvas');

  if (canvas && typeof THREE !== 'undefined') {
    const scene    = new THREE.Scene();
    const camera   = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    camera.position.z = 4;

    // --- Particle Geometry ---
    const COUNT = 4000;
    const positions = new Float32Array(COUNT * 3);
    const colors    = new Float32Array(COUNT * 3);
    const sizes     = new Float32Array(COUNT);

    const c1 = new THREE.Color('#a855f7');
    const c2 = new THREE.Color('#22d3ee');
    const c3 = new THREE.Color('#ffffff');

    for (let i = 0; i < COUNT; i++) {
      const i3 = i * 3;
      positions[i3]     = (Math.random() - 0.5) * 20;
      positions[i3 + 1] = (Math.random() - 0.5) * 20;
      positions[i3 + 2] = (Math.random() - 0.5) * 20;

      const mix = Math.random();
      const col = mix < 0.4 ? c1 : mix < 0.7 ? c2 : c3;
      colors[i3]     = col.r;
      colors[i3 + 1] = col.g;
      colors[i3 + 2] = col.b;
      sizes[i] = Math.random() * 2.5 + 0.5;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color',    new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('size',     new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.PointsMaterial({
      size: 0.025,
      vertexColors: true,
      transparent: true,
      opacity: 0.35,
      sizeAttenuation: true,
    });


    const particles = new THREE.Points(geo, mat);
    scene.add(particles);

    // --- Mouse tracking ---
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    window.addEventListener('mousemove', (e) => {
      mouse.tx = (e.clientX / window.innerWidth  - 0.5) * 0.6;
      mouse.ty = (e.clientY / window.innerHeight - 0.5) * 0.6;
    });

    // --- Resize ---
    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // --- Additional 3D Objects: Rotating Torus ---
    const torusGeometry = new THREE.TorusGeometry(5, 0.2, 16, 100);
    const torusMaterial = new THREE.MeshBasicMaterial({
      color: 0x7321e4,
      transparent: true,
      opacity: 0.15,
      wireframe: true
    });

    const torus = new THREE.Mesh(torusGeometry, torusMaterial);
    torus.rotation.x = Math.PI / 2;
    scene.add(torus);

    // --- Additional 3D Objects: Floating Geometries ---

    const geoGroup = new THREE.Group();
    const geometries = [
      new THREE.IcosahedronGeometry(0.8, 0),
      new THREE.TorusKnotGeometry(0.5, 0.2, 100, 16),
      new THREE.OctahedronGeometry(0.7, 0),
      new THREE.TetrahedronGeometry(0.6, 0)
    ];

    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x7321e4,
      wireframe: true,
      transparent: true,
      opacity: 0.12
    });


    const floatingObjects = [];
    for (let i = 0; i < 6; i++) {
      const mesh = new THREE.Mesh(geometries[i % geometries.length], wireMat);
      mesh.position.set(
        (Math.random() - 0.5) * 15,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10
      );
      mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
      geoGroup.add(mesh);
      floatingObjects.push({
        mesh,
        rotSpeed: (Math.random() - 0.5) * 0.01,
        moveSpeed: (Math.random() - 0.5) * 0.005
      });
    }
    scene.add(geoGroup);

    // --- Animate torus and floating objects ---
    let scrollProgress = 0;
    if (lenis) {
      lenis.on('scroll', ({ scroll, limit }) => {
        if (limit > 0) {
          scrollProgress = scroll / limit; 
          torus.rotation.z = scrollProgress * Math.PI * 2;
          geoGroup.position.y = scrollProgress * 5; 
        }
      });
    }



    const clock = new THREE.Clock();
    function animateThree() {
      requestAnimationFrame(animateThree);
      const elapsed = clock.getElapsedTime();

      // Smooth mouse follow
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;

      // Particles
      particles.rotation.x = elapsed * 0.04 + mouse.y * 0.3;
      particles.rotation.y = elapsed * 0.06 + mouse.x * 0.3;

      // Torus
      torus.rotation.x = elapsed * 0.1 + mouse.y * 0.5;

      // Floating objects
      floatingObjects.forEach(obj => {
        obj.mesh.rotation.x += obj.rotSpeed;
        obj.mesh.rotation.y += obj.rotSpeed;
        obj.mesh.position.y += Math.sin(elapsed + obj.mesh.position.x) * 0.002;
      });

      renderer.render(scene, camera);
    }
    animateThree();

  }

  /* ─────────────────────────────────────────
     3.  PRELOADER
  ───────────────────────────────────────── */
  if (typeof gsap !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    const tl = gsap.timeline();
    tl.to('.loader-bar', {
      width: '100%',
      duration: 1.6,
      ease: 'power2.inOut'
    })
    .to('.loader-text', {
      y: -30, opacity: 0,
      duration: 0.5,
      ease: 'power3.in'
    }, '-=0.2')
    .to('#loader', {
      yPercent: -100,
      duration: 1,
      ease: 'power4.inOut',
      onComplete: () => { initAnimations(); }
    });
  } else {
    // GSAP fail fallback: hide loader immediately
    const loader = document.getElementById('loader');
    if (loader) loader.style.display = 'none';
    initAnimations();
  }

  /* ─────────────────────────────────────────
     4.  NAVBAR SCROLL EFFECT
  ───────────────────────────────────────── */
  const navbar = document.getElementById('navbar');
  if (navbar && lenis) {
    lenis.on('scroll', ({ scroll }) => {
      scroll > 60 ? navbar.classList.add('scrolled') : navbar.classList.remove('scrolled');
    });
  }


  /* ─────────────────────────────────────────
     5.  CUSTOM CURSOR
  ───────────────────────────────────────── */
  const cursorOuter = document.querySelector('.cursor-outer');
  const cursorInner = document.querySelector('.cursor-inner');

  if (cursorOuter && cursorInner) {
    let cx = 0, cy = 0;
    let ox = 0, oy = 0;

    window.addEventListener('mousemove', (e) => {
      cx = e.clientX; cy = e.clientY;
      if (typeof gsap !== 'undefined') {
        gsap.to(cursorInner, { x: cx, y: cy, duration: 0.1 });
      } else {
        cursorInner.style.left = cx + 'px';
        cursorInner.style.top = cy + 'px';
      }
    });


    // Outer cursor follows with lag
    function followCursor() {
      ox += (cx - ox) * 0.12;
      oy += (cy - oy) * 0.12;
      gsap.set(cursorOuter, { x: ox, y: oy });
      requestAnimationFrame(followCursor);
    }
    followCursor();

    // Hover effects on interactive elements
    const hoverEls = document.querySelectorAll('a, button, .btn, .skill-card, .portfolio-card, .bento-item');
    hoverEls.forEach(el => {
      el.addEventListener('mouseenter', () => cursorOuter.classList.add('hovering'));
      el.addEventListener('mouseleave', () => cursorOuter.classList.remove('hovering'));
    });
  }

  /* ─────────────────────────────────────────
     6.  HERO + SCROLL ANIMATIONS (after loader)
  ───────────────────────────────────────── */
  function initAnimations() {
    if (typeof gsap === 'undefined') return;


    // Hero entrance
    const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    heroTl
      .from('.badge',    { y: 20, opacity: 0, duration: 0.8 })
      .from('.hero h1',  { y: 40, opacity: 0, duration: 1 },   '-=0.5')
      .from('.hero p',   { y: 30, opacity: 0, duration: 0.8 }, '-=0.7')
      .from('.hero-btns',{ y: 20, opacity: 0, duration: 0.7 }, '-=0.6')
      .from('.hero-stats .stat', { y: 20, opacity: 0, stagger: 0.15, duration: 0.7 }, '-=0.4')
      .from('.hero-glow', { scale: 0.5, opacity: 0, duration: 2.5, ease: 'expo.out' }, '-=2');

    // Hero 3D tilt on mouse
    const heroSection = document.getElementById('home');
    const heroContent = document.querySelector('.hero-content');
    const heroBg      = document.querySelector('.hero-glow-container');

    if (heroSection && heroContent) {
      heroSection.addEventListener('mousemove', (e) => {
        const xPct = (e.clientX / window.innerWidth  - 0.5);
        const yPct = (e.clientY / window.innerHeight - 0.5);
        gsap.to(heroContent, {
          rotationY: xPct * 12, rotationX: -yPct * 12,
          transformPerspective: 1000,
          duration: 1, ease: 'power2.out'
        });
        if (heroBg) {
          gsap.to(heroBg, { x: xPct * 60, y: yPct * 40, duration: 1.2, ease: 'power2.out' });
        }
      });
      heroSection.addEventListener('mouseleave', () => {
        gsap.to(heroContent, { rotationY: 0, rotationX: 0, duration: 1.5, ease: 'elastic.out(1, 0.4)' });
        if (heroBg) gsap.to(heroBg, { x: 0, y: 0, duration: 1.5 });
      });
    }

    // Scroll reveals
    gsap.utils.toArray('.reveal-up').forEach((el, i) => {
      gsap.to(el, {
        scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none none' },
        y: 0, opacity: 1,
        duration: 0.9,
        delay: (i % 4) * 0.08,
        ease: 'power3.out'
      });
    });

    // Section headers
    gsap.utils.toArray('.section-header').forEach(header => {
      gsap.from(header, {
        scrollTrigger: { trigger: header, start: 'top 85%' },
        y: 35, opacity: 0,
        duration: 1, ease: 'power3.out'
      });
    });

    // CTA banner
    gsap.from('.cta-content', {
      scrollTrigger: { trigger: '.cta-banner', start: 'top 70%' },
      scale: 0.92, opacity: 0,
      duration: 1.2, ease: 'power3.out'
    });

    // Skill cards stagger
    gsap.utils.toArray('.skill-card').forEach((card, i) => {
      gsap.from(card, {
        scrollTrigger: { trigger: card, start: 'top 90%' },
        y: 30, opacity: 0, scale: 0.9,
        duration: 0.6, delay: i * 0.06,
        ease: 'back.out(1.5)'
      });
    });

    // Section Glow Activation
    gsap.utils.toArray('.section-glow').forEach(section => {
      ScrollTrigger.create({
        trigger: section,
        start: 'top 60%',
        end: 'bottom 40%',
        onEnter: () => section.classList.add('active'),
        onLeave: () => section.classList.remove('active'),
        onEnterBack: () => section.classList.add('active'),
        onLeaveBack: () => section.classList.remove('active')
      });
    });
  }


  /* ─────────────────────────────────────────
     7.  3D PORTFOLIO CARD TILT
  ───────────────────────────────────────── */
  document.querySelectorAll('.portfolio-card[data-tilt]').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const xPct = (x / rect.width  - 0.5);
      const yPct = (y / rect.height - 0.5);
      gsap.to(card, {
        rotationY: xPct * 18,
        rotationX: -yPct * 18,
        transformPerspective: 900,
        scale: 1.03,
        duration: 0.5,
        ease: 'power2.out'
      });
    });
    card.addEventListener('mouseleave', () => {
      gsap.to(card, {
        rotationY: 0, rotationX: 0, scale: 1,
        duration: 0.8, ease: 'elastic.out(1, 0.4)'
      });
    });
  });

  /* ─────────────────────────────────────────
     8.  MAGNETIC BUTTON EFFECT
  ───────────────────────────────────────── */
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width  / 2) * 0.25;
      const y = (e.clientY - rect.top  - rect.height / 2) * 0.25;
      gsap.to(btn, { x, y, duration: 0.4, ease: 'power2.out' });
    });
    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)' });
    });
  });

  /* ─────────────────────────────────────────
     9.  BENTO ITEM GLOW + MAGNETIC LIGHT FOLLOW
  ───────────────────────────────────────── */
  document.querySelectorAll('.bento-item').forEach(item => {
    // Add a light child for the special effect
    const light = document.createElement('div');
    light.className = 'bento-light';
    item.appendChild(light);

    item.addEventListener('mousemove', (e) => {
      const rect = item.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      // Update CSS variables for border glow
      item.style.setProperty('--mx', `${x}px`);
      item.style.setProperty('--my', `${y}px`);

      if (typeof gsap !== 'undefined') {
        // Animate the internal "magnetic light"
        gsap.to(light, {
          x: x, y: y,
          opacity: 1,
          scale: 1,
          duration: 0.6,
          ease: 'power2.out'
        });

        // Subtle tilt
        const xPct = (x / rect.width - 0.5);
        const yPct = (y / rect.height - 0.5);
        gsap.to(item, {
          rotationY: xPct * 8,
          rotationX: -yPct * 8,
          transformPerspective: 1000,
          duration: 0.6
        });
      } else {
        light.style.left = x + 'px';
        light.style.top = y + 'px';
        light.style.opacity = '1';
      }

    });

    item.addEventListener('mouseleave', () => {
      gsap.to(light, { opacity: 0, scale: 0, duration: 0.6 });
      gsap.to(item, { rotationY: 0, rotationX: 0, duration: 1, ease: 'elastic.out(1, 0.4)' });
    });
  });


  /* ─────────────────────────────────────────
     10. STAT COUNTER ANIMATION
  ───────────────────────────────────────── */
  document.querySelectorAll('.stat-num[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count, 10);
    if (typeof ScrollTrigger !== 'undefined' && typeof gsap !== 'undefined') {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        once: true,
        onEnter: () => {
          gsap.to({ val: 0 }, {
            val: target, duration: 2, ease: 'power2.out',
            onUpdate: function () {
              el.textContent = Math.round(this.targets()[0].val) + (el.dataset.suffix || '+');
            }
          });
        }
      });
    } else {
      el.textContent = target + (el.dataset.suffix || '+');
    }
  });


  /* ─────────────────────────────────────────
     11. BACK TO TOP + AI CHAT TOGGLE
  ───────────────────────────────────────── */
  const backToTop = document.getElementById('backToTop');
  const chatBot   = document.getElementById('chatBot');
  const chatIcon  = document.getElementById('chatIcon');
  const chatWindow = document.getElementById('chatWindow');

  if (lenis) {
    lenis.on('scroll', ({ scroll }) => {
      if (scroll > 500) {
        backToTop.classList.add('visible');
      } else {
        backToTop.classList.remove('visible');
      }
    });
  }

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      if (lenis) lenis.scrollTo(0, { duration: 1.5 });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  if (chatIcon && chatWindow) {
    chatIcon.addEventListener('click', () => {
      chatWindow.classList.toggle('active');
    });
    
    // Close chat when clicking outside
    document.addEventListener('click', (e) => {
      if (chatBot && !chatBot.contains(e.target)) {
        chatWindow.classList.remove('active');
      }
    });
  }

  /* ─────────────────────────────────────────
     12. MOBILE MENU TOGGLE
  ───────────────────────────────────────── */
  const menuBtn = document.getElementById('menuBtn');
  const navLinks = document.querySelector('.nav-links');

  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      const icon = menuBtn.querySelector('i');
      if (navLinks.classList.contains('active')) {
        icon.classList.replace('fa-bars', 'fa-times');
      } else {
        icon.classList.replace('fa-times', 'fa-bars');
      }
    });

    // Close menu when clicking links
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        menuBtn.querySelector('i').classList.replace('fa-times', 'fa-bars');
      });
    });
  }

  /* ─────────────────────────────────────────
     13. TESTIMONIAL CAROUSEL NAV
  ───────────────────────────────────────── */
  const slider = document.querySelector('.testimonials-slider');
  const prevBtn = document.getElementById('prevReview');
  const nextBtn = document.getElementById('nextReview');

  if (slider && prevBtn && nextBtn) {
    nextBtn.addEventListener('click', () => {
      slider.scrollBy({ left: slider.offsetWidth, behavior: 'smooth' });
    });

    prevBtn.addEventListener('click', () => {
      slider.scrollBy({ left: -slider.offsetWidth, behavior: 'smooth' });
    });
  }

  /* ─────────────────────────────────────────
     14. PORTFOLIO 3D CINEMATIC SLIDER
  ───────────────────────────────────────── */
  const pSlides = document.querySelectorAll('.portfolio-slide');
  const pPrev   = document.getElementById('pfolioPrev');
  const pNext   = document.getElementById('pfolioNext');
  
  let pActiveIndex = Math.floor(pSlides.length / 2); // Dynamic middle start

  function updatePortfolioSlider() {
    pSlides.forEach((slide, index) => {
      const distance = index - pActiveIndex;
      const absDistance = Math.abs(distance);
      
      // Calculate transforms
      let x = distance * 250; // Increased horizontal spacing for wider slides
      let z = absDistance * -250; // Deeper Z-depth for better 3D look
      let rot = distance * -30; // Sharper tilt
      let opacity = 1 - (absDistance * 0.4);
      let scale   = 1 - (absDistance * 0.15);

      if (absDistance > 2) opacity = 0; 

      slide.style.transform = `translateX(${x}px) translateZ(${z}px) rotateY(${rot}deg) scale(${scale})`;
      slide.style.opacity = opacity;
      slide.style.zIndex  = 100 - absDistance;
      slide.style.pointerEvents = (distance === 0) ? 'auto' : 'none'; // Only allow clicking active slide

      if (distance === 0) {
        slide.classList.add('active');
      } else {
        slide.classList.remove('active');
      }
    });
  }

  if (pPrev && pNext) {
    pPrev.addEventListener('click', () => {
      if (pActiveIndex > 0) {
        pActiveIndex--;
        updatePortfolioSlider();
      }
    });

    pNext.addEventListener('click', () => {
      if (pActiveIndex < pSlides.length - 1) {
        pActiveIndex++;
        updatePortfolioSlider();
      }
    });
  }

  // Initial call
  if (pSlides.length > 0) updatePortfolioSlider();

});
