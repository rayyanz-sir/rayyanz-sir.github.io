/**
 * Rayyan Zulfaisal — Creative Media Portfolio
 * Bournemouth University | JavaScript Interactions
 */

(function () {
    'use strict';

    // ============================================================
    // DOM ELEMENTS
    // ============================================================
    const header = document.getElementById('header');
    const themeToggle = document.getElementById('theme-toggle');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    const contactForm = document.getElementById('contact-form');
    const allNavLinks = document.querySelectorAll('.nav-link');
    const skillBars = document.querySelectorAll('.software-item__fill');

    // ============================================================
    // THEME TOGGLE (Light / Dark Mode)
    // ============================================================
    const getPreferredTheme = () => {
        const stored = localStorage.getItem('theme');
        if (stored) return stored;
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    };

    const applyTheme = (theme) => {
        if (theme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'dark');
        } else {
            document.documentElement.removeAttribute('data-theme');
        }
        localStorage.setItem('theme', theme);
    };

    // Apply on load
    applyTheme(getPreferredTheme());

    themeToggle.addEventListener('click', () => {
        const current = document.documentElement.hasAttribute('data-theme') ? 'dark' : 'light';
        const next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next);
    });

    // Listen for OS-level theme changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (!localStorage.getItem('theme')) {
            applyTheme(e.matches ? 'dark' : 'light');
        }
    });

    // ============================================================
    // MOBILE MENU TOGGLE
    // ============================================================
    mobileMenuBtn.addEventListener('click', () => {
        const isActive = navLinks.classList.toggle('active');
        mobileMenuBtn.classList.toggle('active');
        mobileMenuBtn.setAttribute('aria-expanded', isActive);
    });

    // Close mobile menu when a nav link is clicked
    allNavLinks.forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            mobileMenuBtn.classList.remove('active');
            mobileMenuBtn.setAttribute('aria-expanded', 'false');
        });
    });

    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!navLinks.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
            navLinks.classList.remove('active');
            mobileMenuBtn.classList.remove('active');
            mobileMenuBtn.setAttribute('aria-expanded', 'false');
        }
    });

    // ============================================================
    // HEADER SCROLL EFFECT
    // ============================================================
    let lastScrollY = 0;

    const handleScroll = () => {
        const scrollY = window.scrollY;

        // Add subtle shadow when scrolled
        if (scrollY > 10) {
            header.style.boxShadow = 'var(--shadow-sm)';
        } else {
            header.style.boxShadow = 'none';
        }

        // Animate skill bars when they become visible
        animateSkillBarsOnScroll();

        lastScrollY = scrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    // ============================================================
    // SCROLL-BASED SKILL BAR ANIMATION
    // ============================================================
    let skillBarsAnimated = false;

    const animateSkillBarsOnScroll = () => {
        if (skillBarsAnimated || skillBars.length === 0) return;

        const firstBar = skillBars[0];
        const rect = firstBar.getBoundingClientRect();
        const windowHeight = window.innerHeight;

        // Trigger when bars are 20% into the viewport from the bottom
        if (rect.top < windowHeight * 0.8) {
            skillBars.forEach(bar => {
                const targetWidth = bar.style.width;
                // Reset and animate
                bar.style.width = '0%';
                // Force reflow
                void bar.offsetWidth;
                bar.style.width = targetWidth;
            });
            skillBarsAnimated = true;
        }
    };

    // Check on load too (in case skill bars are already visible)
    window.addEventListener('load', animateSkillBarsOnScroll);

    // ============================================================
    // SMOOTH SCROLL FOR ANCHOR LINKS (enhanced)
    // ============================================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#') return;

            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                const headerHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 72;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ============================================================
    // CONTACT FORM HANDLING
    // ============================================================
    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const formData = new FormData(contactForm);
            const data = {};
            formData.forEach((value, key) => {
                data[key] = value;
            });

            // Basic validation
            const name = data.name?.trim();
            const email = data.email?.trim();
            const message = data.message?.trim();

            if (!name || !email || !message) {
                showFormMessage('Please fill in all required fields.', 'error');
                return;
            }

            if (!isValidEmail(email)) {
                showFormMessage('Please enter a valid email address.', 'error');
                return;
            }

            // Simulate form submission (replace with actual API endpoint)
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';
            submitBtn.disabled = true;

            // In production, replace this with a real fetch/axios call to your backend
            setTimeout(() => {
                showFormMessage(
                    'Thanks for reaching out, ' + name.split(' ')[0] + '! I\'ll get back to you within 48 hours.',
                    'success'
                );
                contactForm.reset();
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }, 1200);
        });
    }

    const isValidEmail = (email) => {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    };

    const showFormMessage = (msg, type) => {
        // Remove any existing message
        const existing = contactForm.querySelector('.form-message');
        if (existing) existing.remove();

        const messageEl = document.createElement('div');
        messageEl.className = 'form-message form-message--' + type;
        messageEl.textContent = msg;
        messageEl.setAttribute('role', 'alert');

        // Insert after the submit button
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        submitBtn.insertAdjacentElement('afterend', messageEl);

        // Auto-remove after 6 seconds
        setTimeout(() => {
            messageEl.style.opacity = '0';
            messageEl.style.transition = 'opacity 300ms ease-out';
            setTimeout(() => messageEl.remove(), 300);
        }, 6000);
    };

    // ============================================================
    // INTERSECTION OBSERVER — Reveal on Scroll
    // ============================================================
    const revealElements = document.querySelectorAll(
        '.skill-card, .project-card, .testimonial-card, .achievement-card, .audio-card, .timeline__item, .mood-card'
    );

    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.style.opacity = '1';
                        entry.target.style.transform = 'translateY(0)';
                        revealObserver.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.1,
                rootMargin: '0px 0px -30px 0px'
            }
        );

        revealElements.forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(20px)';
            el.style.transition = 'opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
            revealObserver.observe(el);
        });
    } else {
        // Fallback: just make them visible for older browsers
        revealElements.forEach(el => {
            el.style.opacity = '1';
        });
    }

    // ============================================================
    // ACTIVE NAV LINK HIGHLIGHT ON SCROLL
    // ============================================================
    const sections = document.querySelectorAll('section[id]');

    const updateActiveNavLink = () => {
        const scrollY = window.pageYOffset;
        const headerHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 72;

        let currentSection = '';

        sections.forEach(section => {
            const sectionTop = section.offsetTop - headerHeight - 100;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
                currentSection = sectionId;
            }
        });

        allNavLinks.forEach(link => {
            link.classList.remove('nav-link--active');
            if (link.getAttribute('href') === '#' + currentSection) {
                link.classList.add('nav-link--active');
            }
        });
    };

    window.addEventListener('scroll', updateActiveNavLink, { passive: true });

    // ============================================================
    // KEYBOARD SUPPORT — Escape closes mobile menu
    // ============================================================
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navLinks.classList.contains('active')) {
            navLinks.classList.remove('active');
            mobileMenuBtn.classList.remove('active');
            mobileMenuBtn.setAttribute('aria-expanded', 'false');
            mobileMenuBtn.focus();
        }
    });

    // ============================================================
    // INITIALIZATION LOG
    // ============================================================
    console.log(
        '%c🚀 Rayyan Zulfaisal Portfolio Ready %c| %cBournemouth University',
        'font-weight: bold; color: #2B7A78;',
        '',
        'color: #6B6B6B; font-style: italic;'
    );

})();