// Initialize Lucide Icons & Page Logic
document.addEventListener("DOMContentLoaded", () => {
    const run = (fn) => { try { fn(); } catch (e) { console.warn('init error:', e); } };
    run(() => { if (window.lucide) lucide.createIcons(); });
    run(initNavbar);
    run(initMobileMenu);
    run(initFoldSimulator);
    run(initCalculator);
    run(initForm);
    run(initWireframeToggle);
    run(initColorThemeSelector);
    run(initFeaturesColorSelector);
    run(initFeaturesAccordion);
    run(initVideoPlayer);
    run(initReviewsCarousel);
    run(initAccessoriesCarousel);
    run(initBreathScroll);
    run(initNewsletterForm);
    run(initScrollAnimations);
    run(initStatsCountUp);
    run(initHeroParallax);
    run(initTitleReveal);
    run(initMagnetic);
    run(initFeaturesSequence);
    run(initTechCarousel);
});

// Tech features carousel — paginate one card at a time
function initTechCarousel() {
    const track = document.getElementById('tech-carousel-track');
    const prevBtn = document.querySelector('.tech-carousel-prev');
    const nextBtn = document.querySelector('.tech-carousel-next');
    if (!track || !prevBtn || !nextBtn) return;
    const scrollByCard = (dir) => {
        const card = track.querySelector('.tech-card');
        if (!card) return;
        const gap = 24;
        const amount = (card.getBoundingClientRect().width + gap) * dir;
        track.scrollBy({ left: amount, behavior: 'smooth' });
    };
    prevBtn.addEventListener('click', () => scrollByCard(-1));
    nextBtn.addEventListener('click', () => scrollByCard(1));
}

// Features module staged reveal: text -> bike image -> green hotspot dots.
function initFeaturesSequence() {
    const container = document.querySelector('.bike-diagram-container');
    if (!container) return;
    const titleBlock = document.querySelector('.features-title-block');
    const hotspots = container.querySelectorAll('.hotspot');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Stagger the dots as they come in.
    hotspots.forEach((h, i) => { h.style.transitionDelay = reduce ? '0ms' : (i * 110) + 'ms'; });

    const target = titleBlock || container;
    const obs = new IntersectionObserver((entries, o) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            o.unobserve(entry.target);
            const imgDelay = reduce ? 0 : 480;
            const dotsDelay = reduce ? 0 : 1000;
            setTimeout(() => container.classList.add('img-in'), imgDelay);
            setTimeout(() => container.classList.add('dots-in'), dotsDelay);
        });
    }, { root: null, rootMargin: '0px 0px -12% 0px', threshold: 0.2 });

    obs.observe(target);
}

// Hero parallax — background drifts slower than the page and the
// headline lifts + fades slightly for depth. rAF-throttled.
function initHeroParallax() {
    const hero = document.getElementById('hero-section');
    const text = document.querySelector('.hero-text-block');
    if (!hero) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const isMobile = () => window.matchMedia('(max-width: 768px)').matches;

    let ticking = false;
    function apply() {
        ticking = false;
        const y = window.scrollY;
        const vh = window.innerHeight;
        if (y > vh) return; // only while hero is on screen
        const bgShift = y * 0.18;
        hero.style.setProperty('--hero-bg-y', 'calc(50% + ' + bgShift.toFixed(1) + 'px)');
        if (text && !isMobile()) {
            const p = Math.min(1, y / (vh * 0.9));
            text.style.transform = 'translateY(' + (y * 0.22).toFixed(1) + 'px)';
            text.style.opacity = (1 - p * 0.85).toFixed(3);
        }
    }
    window.addEventListener('scroll', () => {
        if (!ticking) { window.requestAnimationFrame(apply); ticking = true; }
    }, { passive: true });
    apply();
}

// Split section titles into masked words so they rise on reveal.
// Ties into the existing .reveal-active class set by initScrollAnimations.
function initTitleReveal() {
    const titles = document.querySelectorAll(
        '.section-title, .personaliza-title, .reviews-headline'
    );
    titles.forEach(el => {
        if (el.dataset.split === '1') return;
        const frag = document.createDocumentFragment();
        let wordIndex = 0;
        el.childNodes.forEach(node => {
            if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'BR') {
                frag.appendChild(document.createElement('br'));
                return;
            }
            const text = node.textContent || '';
            text.split(/(\s+)/).forEach(chunk => {
                if (chunk.trim() === '') {
                    if (chunk.length) frag.appendChild(document.createTextNode(' '));
                    return;
                }
                const mask = document.createElement('span');
                mask.className = 'tw-mask';
                const inner = document.createElement('span');
                inner.className = 'tw';
                inner.textContent = chunk;
                inner.style.transitionDelay = (wordIndex * 70) + 'ms';
                wordIndex++;
                mask.appendChild(inner);
                frag.appendChild(mask);
            });
        });
        el.textContent = '';
        el.appendChild(frag);
        el.dataset.split = '1';
    });
}

// Magnetic hover — CTA + header icons drift toward the cursor.
function initMagnetic() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(hover: none)').matches) return;
    const els = document.querySelectorAll('.btn-primary-lime, .nav-icon-btn, .hero-scroll-cue');
    els.forEach(el => {
        el.classList.add('magnetic');
        const strength = el.classList.contains('btn-primary-lime') ? 0.35 : 0.25;
        el.addEventListener('mousemove', (e) => {
            const r = el.getBoundingClientRect();
            const x = e.clientX - (r.left + r.width / 2);
            const y = e.clientY - (r.top + r.height / 2);
            el.style.transform = 'translate(' + (x * strength).toFixed(1) + 'px,' + (y * strength).toFixed(1) + 'px)';
        });
        el.addEventListener('mouseleave', () => {
            el.style.transform = '';
        });
    });
}

// Dynamic specifications count-up animation
function initStatsCountUp() {
    const stats = document.querySelectorAll('.stat-number[data-target]');
    if (!stats.length) return;

    const options = {
        threshold: 0.5,
        rootMargin: '0px 0px -5% 0px'
    };

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCount(entry.target);
                obs.unobserve(entry.target);
            }
        });
    }, options);

    stats.forEach(stat => observer.observe(stat));

    function animateCount(el) {
        const target = parseFloat(el.getAttribute('data-target'));
        const prefix = el.getAttribute('data-prefix') || '';
        const suffix = el.getAttribute('data-suffix') || '';
        const decimals = parseInt(el.getAttribute('data-decimals')) || 0;
        
        let start = 0;
        const duration = 1500; // 1.5 seconds animation
        const startTime = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Ease-out quadratic function
            const easeProgress = progress * (2 - progress);
            const currentVal = start + (target - start) * easeProgress;
            
            el.textContent = prefix + currentVal.toFixed(decimals) + suffix;

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }

        requestAnimationFrame(update);
    }
}

// Breath section — simple auto-advancing image carousel with dots
function initBreathScroll() {
    const section = document.getElementById('breath-section');
    const slides = document.querySelectorAll('.breath-slide');
    const dots = document.querySelectorAll('.b-dot');
    if (!section || slides.length < 2) return;

    const N = slides.length;
    let idx = 0;
    let timer = null;
    const DELAY = 2000;

    function show(i) {
        idx = (i + N) % N;
        slides.forEach((s, k) => s.classList.toggle('active', k === idx));
        dots.forEach((d, k) => d.classList.toggle('active', k === idx));
    }

    function start() {
        if (timer) return;
        timer = setInterval(() => show(idx + 1), DELAY);
    }
    function stop() {
        clearInterval(timer);
        timer = null;
    }

    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            show(parseInt(dot.dataset.idx, 10));
            stop();
            start(); // restart the timer from this image
        });
    });

    show(0);
    start();
}

// Newsletter subscribe — show thank-you message
function initNewsletterForm() {
    const form = document.querySelector('.newsletter-form');
    const thanks = document.getElementById('newsletter-thanks');
    if (!form || !thanks) return;
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!form.reportValidity()) return;
        thanks.classList.add('visible');
        form.reset();
    });
}

// Mobile hamburger menu
function initMobileMenu() {
    const burger = document.getElementById('nav-burger');
    const menu = document.getElementById('mobile-menu');
    const backdrop = document.getElementById('mobile-menu-backdrop');
    const links = document.querySelectorAll('.mobile-nav-link');
    if (!burger || !menu) return;

    function setOpen(open) {
        menu.classList.toggle('open', open);
        if (backdrop) backdrop.classList.toggle('open', open);
        document.body.classList.toggle('menu-open', open);
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
        menu.setAttribute('aria-hidden', open ? 'false' : 'true');
        const icon = burger.querySelector('i');
        if (icon) {
            icon.setAttribute('data-lucide', open ? 'x' : 'menu');
            if (typeof lucide !== 'undefined') lucide.createIcons();
        }
    }

    burger.addEventListener('click', () => setOpen(!menu.classList.contains('open')));
    if (backdrop) backdrop.addEventListener('click', () => setOpen(false));
    links.forEach(link => link.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') setOpen(false);
    });
    // Close the panel if the viewport grows back to desktop
    window.addEventListener('resize', () => {
        if (window.innerWidth > 860) setOpen(false);
    });
}

// Navbar scroll effect
function initNavbar() {
    const header = document.getElementById('main-header');
    const navLinks = document.querySelectorAll('.nav-link');
    
    // Toggle scrolled class on scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        // Simple active nav state logic
        let fromTop = window.scrollY + 100;
        navLinks.forEach(link => {
            let section = document.querySelector(link.hash);
            if (section) {
                if (
                    section.offsetTop <= fromTop &&
                    section.offsetTop + section.offsetHeight > fromTop
                ) {
                    link.classList.add('active');
                } else {
                    link.classList.remove('active');
                }
            }
        });
    });
}

// Fold Simulator
function initFoldSimulator() {
    const steps = document.querySelectorAll('.fold-step');
    const bikeWrapper = document.querySelector('.bike-animation-wrapper');
    const toggleBtn = document.getElementById('btn-toggle-fold');
    
    if (!steps.length || !bikeWrapper || !toggleBtn) return;
    
    let currentStep = 1;
    let isFolded = false;

    function setStep(stepNum) {
        currentStep = stepNum;
        
        // Update active class on text steps
        steps.forEach(step => {
            const stepId = parseInt(step.getAttribute('data-step'));
            if (stepId === stepNum) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        });

        // Clear existing step classes on visual
        bikeWrapper.classList.remove('step-2', 'step-3');
        
        // Apply class for simulation styling
        if (stepNum === 2) {
            bikeWrapper.classList.add('step-2');
        } else if (stepNum === 3) {
            bikeWrapper.classList.add('step-3');
        }
    }

    // Step clicks
    steps.forEach(step => {
        step.addEventListener('click', () => {
            const stepNum = parseInt(step.getAttribute('data-step'));
            setStep(stepNum);
            
            if (stepNum === 3) {
                isFolded = true;
                toggleBtn.textContent = "Desplegar Bicicleta";
            } else {
                isFolded = false;
                toggleBtn.textContent = "Plegar Bicicleta";
            }
        });
    });

    // Toggle button click
    toggleBtn.addEventListener('click', () => {
        if (isFolded) {
            setStep(1);
            isFolded = false;
            toggleBtn.textContent = "Plegar Bicicleta";
        } else {
            setStep(3);
            isFolded = true;
            toggleBtn.textContent = "Desplegar Bicicleta";
        }
    });
}

// Calculator Logic (Cowboy inspired)
function initCalculator() {
    const range = document.getElementById('distance-range');
    if (!range) return;
    const valDisplay = document.getElementById('distance-val');
    
    const resultTime = document.getElementById('result-time');
    const resultCo2 = document.getElementById('result-co2');
    const resultCalories = document.getElementById('result-calories');

    function updateMetrics() {
        const distance = parseInt(range.value);
        valDisplay.textContent = distance;

        // Calculations (Estimates)
        // 1. Time saved: 3 minutes saved per kilometer vs traffic congestion
        const timeSaved = Math.round(distance * 3);
        
        // 2. CO2 emissions saved: ~120g CO2 per km vs typical urban car
        const co2Saved = (distance * 0.12 * 5).toFixed(1); // Weekly basis (5 days)
        
        // 3. Calories burned: ~32 kcal burned per km
        const calories = Math.round(distance * 32);

        // Update displays
        resultTime.textContent = `${timeSaved} MIN`;
        resultCo2.textContent = `${co2Saved} KG`;
        if (resultCalories) resultCalories.textContent = `${calories} KCAL`;
    }

    if (range) {
        range.addEventListener('input', updateMetrics);
        updateMetrics(); // Initial call
    }
}

// Contact form simulation
function initForm() {
    const form = document.getElementById('test-ride-form');
    const successMsg = document.getElementById('form-success');

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Hide the form and show success message smoothly
            form.style.display = 'none';
            successMsg.style.display = 'flex';
            successMsg.style.opacity = '0';
            setTimeout(() => {
                successMsg.style.opacity = '1';
                successMsg.style.transition = 'opacity 0.4s ease';
            }, 50);
        });
    }
}

// Wireframe Mode Toggle Logic
function initWireframeToggle() {
    const toggleBtn = document.getElementById('toggle-wireframe-btn');
    const body = document.body;
    
    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            const isWireframe = body.classList.toggle('wireframe-mode');
            toggleBtn.classList.toggle('active', isWireframe);
            
            // Update button label and icon inside HTML dynamically
            const labelSpan = toggleBtn.querySelector('span');
            const iconI = toggleBtn.querySelector('i');
            
            if (isWireframe) {
                labelSpan.textContent = 'Ver Diseño';
                toggleBtn.style.background = '#0066cc';
                if (iconI) iconI.setAttribute('data-lucide', 'eye');
            } else {
                labelSpan.textContent = 'Ver Wireframe';
                toggleBtn.style.background = '';
                if (iconI) iconI.setAttribute('data-lucide', 'grid');
            }
            
            // Re-render icons if data-lucide was changed
            if (typeof lucide !== 'undefined') {
                lucide.createIcons();
            }
        });
    }
}

// Interactive Color Theme Selector (Cowboy / VanMoof customizer feel)
function initColorThemeSelector() {
    const colorDots = document.querySelectorAll('.color-dot');
    const body = document.body;
    
    colorDots.forEach(dot => {
        dot.addEventListener('click', () => {
            // Remove active status from all dots
            colorDots.forEach(d => d.classList.remove('active'));
            
            // Add active status to clicked dot
            dot.classList.add('active');
            
            // Get selected color value
            const theme = dot.getAttribute('data-color');
            
            // Reset theme classes on body
            body.classList.remove('sage-theme', 'coal-theme', 'sand-theme');
            
            // Apply selected theme class
            body.classList.add(`${theme}-theme`);
        });
    });
}

// Features Interactive color dot selector
function initFeaturesColorSelector() {
    const scope = document.querySelector('.color-section');
    if (!scope) return;
    const currentImg = scope.querySelector('.bike-slide-current .features-bike-img');
    const prevImg = scope.querySelector('.bike-slide-prev .bike-slide-img');
    const nextImg = scope.querySelector('.bike-slide-next .bike-slide-img');
    const auras = scope.querySelectorAll('.color-aura');
    const colorLabel = scope.querySelector('.color-name-label');
    if (!currentImg) return;

    const colors = [
        { img: 'assets/bike-navy-new.png', theme: 'navy', name: 'Azul Navy' },
        { img: 'assets/bike-red-new.png', theme: 'red', name: 'Rojo' },
        { img: 'assets/bike-grey-new.png', theme: 'grey', name: 'Gris' },
        { img: 'assets/bike-blue-new.png', theme: 'blue', name: 'Celeste' }
    ];
    let idx = 0;
    let visitedOther = false;
    let realColors = false;

    function render(animate, dir) {
        const c = colors[idx];
        const p = colors[(idx - 1 + colors.length) % colors.length];
        const n = colors[(idx + 1) % colors.length];
        const incomingShiftClass = dir < 0 ? 'aura-shift-prev' : 'aura-shift-next';
        const outgoingShiftClass = dir < 0 ? 'aura-shift-next' : 'aura-shift-prev';
        const apply = () => {
            currentImg.src = c.img;
            if (prevImg) prevImg.src = p.img;
            if (nextImg) nextImg.src = n.img;
            const activeAuraClass = (c.theme === 'navy' && !realColors) ? 'color-aura-intro' : `color-aura-${c.theme}`;
            auras.forEach(aura => {
                const willBeActive = aura.classList.contains(activeAuraClass);
                aura.classList.toggle('active', willBeActive);
                if (willBeActive) {
                    aura.classList.add(incomingShiftClass);
                    requestAnimationFrame(() => requestAnimationFrame(() => {
                        aura.classList.remove(incomingShiftClass);
                    }));
                } else {
                    aura.classList.remove('aura-shift-prev', 'aura-shift-next');
                }
            });
            if (colorLabel) colorLabel.textContent = c.name;
        };
        if (animate) {
            currentImg.style.opacity = '0';
            auras.forEach(aura => { if (aura.classList.contains('active')) aura.classList.add(outgoingShiftClass); });
            setTimeout(() => { apply(); currentImg.style.opacity = '1'; }, 220);
        } else {
            apply();
        }
    }

    const prevBtn = scope.querySelector('.color-carousel-prev');
    const nextBtn = scope.querySelector('.color-carousel-next');
    function goTo(newIdx, dir) {
        idx = newIdx;
        if (idx !== 0) {
            visitedOther = true;
        } else if (visitedOther) {
            realColors = true;
        }
        render(true, dir);
    }
    if (prevBtn) prevBtn.addEventListener('click', () => goTo((idx - 1 + colors.length) % colors.length, -1));
    if (nextBtn) nextBtn.addEventListener('click', () => goTo((idx + 1) % colors.length, 1));

    render(false);
}

// Features hotspots -> tap-to-expand accordion on mobile (desktop keeps hover)
function initFeaturesAccordion() {
    const hotspots = document.querySelectorAll('.features-section .hotspot');
    if (!hotspots.length) return;
    const mq = window.matchMedia('(max-width: 900px)');
    const hsList = [...hotspots];

    // Open one tech (close the rest), then bring its description into view
    function openHotspot(hs, scroll) {
        hotspots.forEach(h => h.classList.remove('hs-open'));
        hs.classList.add('hs-open');
        syncDots();
        if (scroll) {
            window.requestAnimationFrame(() => {
                const y = hs.getBoundingClientRect().top + window.pageYOffset - 90;
                window.scrollTo({ top: y, behavior: 'smooth' });
            });
        }
    }

    hotspots.forEach(hs => {
        hs.addEventListener('click', () => {
            if (!mq.matches) return; // desktop: leave hover behavior untouched
            const wasOpen = hs.classList.contains('hs-open');
            hotspots.forEach(h => h.classList.remove('hs-open'));
            if (!wasOpen) hs.classList.add('hs-open');
            syncDots();
        });
    });

    // Tappable dots overlaid on the bike (mobile) -> jump to that tech's text
    const DOT_POS = {
        handlepost:  { top: 20,   left: 67 },
        qlock:       { top: 38,   left: 68 },
        fbl2:        { top: 52,   left: 49 },
        doubletruss: { top: 27,   left: 33.5 },
        magnetix:    { top: 71.5, left: 18 }
    };
    let dots = [];
    const imgContainer = document.querySelector('.features-section .bike-img-shadow-container');
    if (imgContainer) {
        const layer = document.createElement('div');
        layer.className = 'bike-mobile-dots';
        hsList.forEach((hs, i) => {
            const key = hs.getAttribute('data-key');
            const pos = DOT_POS[key];
            if (!pos) return;
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'bike-mobile-dot';
            btn.style.top = pos.top + '%';
            btn.style.left = pos.left + '%';
            const titleEl = hs.querySelector('.hotspot-title');
            btn.setAttribute('aria-label', titleEl ? titleEl.textContent.trim() : key);
            btn.dataset.key = key;
            btn.addEventListener('click', () => openHotspot(hs, true));
            layer.appendChild(btn);
            dots.push(btn);
        });
        imgContainer.appendChild(layer);
    }

    function syncDots() {
        dots.forEach(d => {
            const hs = hsList.find(h => h.getAttribute('data-key') === d.dataset.key);
            d.classList.toggle('is-active', hs && hs.classList.contains('hs-open'));
        });
    }

    // Mobile: start fully closed — a tech opens only when its row or dot is tapped
    function syncDefault() {
        hotspots.forEach(h => h.classList.remove('hs-open'));
        syncDots();
    }
    syncDefault();
    mq.addEventListener('change', syncDefault);
}

// Video lightbox — opens the product video in a modal overlay
function initVideoPlayer() {
    const playerWrapper = document.getElementById('video-player-wrapper');
    const lightbox = document.getElementById('video-lightbox');
    const frame = document.getElementById('video-lightbox-frame');
    const closeBtn = document.getElementById('video-lightbox-close');
    if (!playerWrapper || !lightbox || !frame) return;

    const VIDEO_ID = '4Y_IZ2JsfI0';

    function open() {
        frame.innerHTML = `<iframe src="https://www.youtube.com/embed/${VIDEO_ID}?autoplay=1&rel=0" title="Tern Link B7" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function close() {
        lightbox.classList.remove('open');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        frame.innerHTML = ''; // stop playback
    }

    playerWrapper.addEventListener('click', open);
    if (closeBtn) closeBtn.addEventListener('click', close);
    lightbox.addEventListener('click', (e) => {
        if (e.target.dataset.close) close();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox.classList.contains('open')) close();
    });
}

// Reviews carousel — paginated pairs of cards
function initReviewsCarousel() {
    const slides = document.querySelectorAll('.reviews-pager .reviews-page');
    const dots = document.querySelectorAll('.reviews-dots .r-dot');
    if (!slides.length) return;

    let idx = 0;
    let timer;

    function show(i) {
        idx = (i + slides.length) % slides.length;
        slides.forEach((s, n) => s.classList.toggle('active', n === idx));
        dots.forEach((d, n) => d.classList.toggle('active', n === idx));
    }

    function restart() {
        clearInterval(timer);
        timer = setInterval(() => show(idx + 1), 6000);
    }

    dots.forEach((d, n) => d.addEventListener('click', () => { show(n); restart(); }));

    const prev = document.getElementById('rev-prev');
    const next = document.getElementById('rev-next');
    if (prev) prev.addEventListener('click', () => { show(idx - 1); restart(); });
    if (next) next.addEventListener('click', () => { show(idx + 1); restart(); });

    const region = document.querySelector('.reviews-pager');
    if (region) {
        region.addEventListener('mouseenter', () => clearInterval(timer));
        region.addEventListener('mouseleave', restart);
    }

    restart();
}

// Accessories horizontal carousel arrows
function initAccessoriesCarousel() {    const track = document.querySelector('.accessories-grid');
    const prev = document.getElementById('acc-prev');
    const next = document.getElementById('acc-next');
    if (!track || !prev || !next) return;

    function step() {
        const card = track.querySelector('.accessory-card');
        const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap || 20) || 20;
        return card ? card.getBoundingClientRect().width + gap : track.clientWidth * 0.8;
    }

    function update() {
        const max = track.scrollWidth - track.clientWidth - 2;
        prev.disabled = track.scrollLeft <= 2;
        next.disabled = track.scrollLeft >= max;
    }

    prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
}

// Intersection Observer Scroll Animations
function initScrollAnimations() {
    const fadeHeaders = document.querySelectorAll(
        '.benefits-title-block, .features-title-block, .personaliza-title-block, .reviews-title-block'
    );
    const staggerGrids = document.querySelectorAll(
        '.benefits-grid-4col, .features-stats-grid, .accessories-grid, .reviews-grid'
    );
    const singleBlocks = document.querySelectorAll(
        '.video-card, #breath-section'
    );

    fadeHeaders.forEach(el => el.classList.add('scroll-reveal-title'));
    staggerGrids.forEach(el => el.classList.add('scroll-reveal-stagger'));
    singleBlocks.forEach(el => el.classList.add('scroll-reveal-block'));

    // Pre-set incremental delays on grid children so they cascade in softly
    staggerGrids.forEach(grid => {
        Array.from(grid.children).forEach((child, i) => {
            child.style.transitionDelay = (i * 90) + 'ms';
        });
    });

    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -10% 0px',
        threshold: 0.12
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = entry.target;
                const delay = target.classList.contains('scroll-reveal-title') ? 0 : 120;
                setTimeout(() => {
                    target.classList.add('reveal-active');
                }, delay);
                observer.unobserve(target);
            }
        });
    }, observerOptions);

    fadeHeaders.forEach(el => observer.observe(el));
    staggerGrids.forEach(el => observer.observe(el));
    singleBlocks.forEach(el => observer.observe(el));
}


