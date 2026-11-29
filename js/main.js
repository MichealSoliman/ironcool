(function () {
    "use strict";

    // Hide spinner immediately if present
    const existingSpinner = document.getElementById('spinner');
    if (existingSpinner) {
        existingSpinner.classList.remove('show');
        existingSpinner.style.display = 'none';
    }

    // Throttle Utility (Prevents layout thrashing on frequent events)
    function throttle(func, limit) {
        let inThrottle = false;
        return function (...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // Scroll Progress Bar Initialization
    let progressBar = null;
    let docHeight = 0;

    function initScrollProgress() {
        if (!progressBar) {
            progressBar = document.createElement("div");
            progressBar.id = "scroll-progress";
            progressBar.style.cssText = "position:fixed;top:0;right:0;left:0;width:100%;height:3px;background:linear-gradient(90deg,#667eea,#764ba2);z-index:9999;transform-origin:right top;transform:scaleX(0);will-change:transform;";
            document.body.appendChild(progressBar);
        }
    }

    function updateDocHeight() {
        // Read dimensions asynchronously when the browser is idle to prevent Forced Synchronous Reflow
        if ('requestIdleCallback' in window) {
            requestIdleCallback(function () {
                const scrollHeight = document.documentElement.scrollHeight || document.body.scrollHeight;
                const clientHeight = window.innerHeight || document.documentElement.clientHeight;
                docHeight = Math.max(scrollHeight - clientHeight, 1);
            }, { timeout: 1000 });
        } else {
            setTimeout(function () {
                const scrollHeight = document.documentElement.scrollHeight || document.body.scrollHeight;
                const clientHeight = window.innerHeight || document.documentElement.clientHeight;
                docHeight = Math.max(scrollHeight - clientHeight, 1);
            }, 200);
        }
    }

    // Single Throttled Scroll Listener (Combines Top Nav Shadow, Sticky Navbar, Back to Top, and Progress Bar)
    let isNavShadow = null;
    let isSticky = null;
    let isBackToTopVisible = null;
    let isScrollToTopBtnVisible = null;

    function handleScroll() {
        // Single Read Phase (Batch DOM reads before scheduling writes)
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const shouldNavShadow = scrollTop > 10;
        const shouldBeSticky = scrollTop > 45;
        const shouldBeVisible = scrollTop > 100;
        const shouldScrollBtnVisible = scrollTop > 300;

        requestAnimationFrame(() => {
            // Write Phase 1: Top Nav Shadow (from index.html line 451)
            if (shouldNavShadow !== isNavShadow) {
                isNavShadow = shouldNavShadow;
                const nav = document.querySelector("nav");
                if (nav) {
                    if (isNavShadow) {
                        nav.classList.add("shadow-md", "bg-gray-900");
                    } else {
                        nav.classList.remove("shadow-md", "bg-gray-900");
                    }
                }
            }

            // Write Phase 2: Sticky Navbar
            if (shouldBeSticky !== isSticky) {
                isSticky = shouldBeSticky;
                const navbar = document.querySelector('.navbar');
                if (navbar) {
                    if (isSticky) {
                        navbar.classList.add('sticky-top', 'shadow-sm');
                    } else {
                        navbar.classList.remove('sticky-top', 'shadow-sm');
                    }
                }
            }

            // Write Phase 3: Back To Top Button (.back-to-top)
            if (shouldBeVisible !== isBackToTopVisible) {
                isBackToTopVisible = shouldBeVisible;
                const backToTop = document.querySelector('.back-to-top');
                if (backToTop) {
                    if (isBackToTopVisible) {
                        backToTop.classList.add('active');
                        backToTop.style.display = 'block';
                    } else {
                        backToTop.classList.remove('active');
                        backToTop.style.display = 'none';
                    }
                }
            }

            // Write Phase 4: Scroll To Top Button (#scrollToTopBtn - from index.html line 2758)
            if (shouldScrollBtnVisible !== isScrollToTopBtnVisible) {
                isScrollToTopBtnVisible = shouldScrollBtnVisible;
                const scrollToTopBtn = document.getElementById("scrollToTopBtn");
                if (scrollToTopBtn) {
                    if (isScrollToTopBtnVisible) {
                        scrollToTopBtn.classList.remove("d-none");
                    } else {
                        scrollToTopBtn.classList.add("d-none");
                    }
                }
            }

            // Write Phase 5: Scroll Progress Bar (Compositor GPU transform)
            if (progressBar && docHeight > 0) {
                const scale = Math.min(Math.max(scrollTop / docHeight, 0), 1);
                progressBar.style.transform = `scaleX(${scale})`;
            }
        });
    }

    // Attach passive, throttled listeners (100ms interval)
    window.addEventListener('scroll', throttle(handleScroll, 100), { passive: true });
    window.addEventListener('resize', throttle(updateDocHeight, 150), { passive: true });
    window.addEventListener('load', updateDocHeight, { passive: true });

    // Dropdown on mouse hover (Initialized once on page load)
    function initDropdownHover() {
        const dropdowns = document.querySelectorAll('.dropdown');
        dropdowns.forEach(dropdown => {
            const toggle = dropdown.querySelector('.dropdown-toggle');
            const menu = dropdown.querySelector('.dropdown-menu');

            dropdown.addEventListener('mouseenter', () => {
                if (window.innerWidth >= 992) {
                    dropdown.classList.add('show');
                    if (toggle) toggle.setAttribute('aria-expanded', 'true');
                    if (menu) menu.classList.add('show');
                }
            });
            dropdown.addEventListener('mouseleave', () => {
                if (window.innerWidth >= 992) {
                    dropdown.classList.remove('show');
                    if (toggle) toggle.setAttribute('aria-expanded', 'false');
                    if (menu) menu.classList.remove('show');
                }
            });
        });
    }
    window.addEventListener('load', initDropdownHover);

    // Facts counter using IntersectionObserver (Replaces Waypoints & legacy CounterUp)
    function initCounterObserver() {
        const counters = document.querySelectorAll('[data-toggle="counter-up"], .counter');
        if (!counters.length) return;

        const counterObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const el = entry.target;
                    observer.unobserve(el);

                    // READ phase: textContent instead of layout-dependent innerText
                    const rawText = (el.textContent || '').replace(/,/g, '').trim();
                    const targetVal = parseFloat(el.getAttribute('data-target') || rawText) || 0;
                    if (targetVal === 0) return;

                    const duration = 2000;
                    const startTime = performance.now();

                    function updateCount(currentTime) {
                        const elapsed = currentTime - startTime;
                        const progress = Math.min(elapsed / duration, 1);
                        const easeProgress = progress * (2 - progress);
                        const currentVal = Math.floor(easeProgress * targetVal);

                        // WRITE phase inside rAF
                        el.textContent = currentVal.toLocaleString('en-US');

                        if (progress < 1) {
                            requestAnimationFrame(updateCount);
                        } else {
                            el.textContent = targetVal.toLocaleString('en-US');
                        }
                    }

                    requestAnimationFrame(updateCount);
                }
            });
        }, { threshold: 0.2 });

        counters.forEach(c => counterObserver.observe(c));
    }

    // Back to top button click (Smooth GPU scroll without jQuery forced layout animation)
    const backToTopBtn = document.querySelector('.back-to-top');
    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', function (e) {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // DOMReady Initializations - Chunked to Minimize Main-Thread Work
    document.addEventListener("DOMContentLoaded", function () {
        initScrollProgress();
        initCounterObserver();

        const deferNonCritical = function () {
            updateDocHeight();
            initScrollAnimations();
            initCardInteractions();
            initSmoothScrolling();
            initLazyLoading();
            initAccessibility();
        };

        if ('requestIdleCallback' in window) {
            requestIdleCallback(deferNonCritical, { timeout: 1500 });
        } else {
            setTimeout(deferNonCritical, 100);
        }
    });

    // Scroll-triggered animations
    function initScrollAnimations() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: "0px 0px -50px 0px"
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const delay = entry.target.dataset.delay || 0;
                    setTimeout(() => {
                        entry.target.classList.add("animate");
                    }, delay);
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        document.querySelectorAll(".fade-in-card").forEach(card => observer.observe(card));

        const sectionTitle = document.querySelector(".section-title");
        if (sectionTitle) {
            observer.observe(sectionTitle);
        }
    }

    // Enhanced card interactions
    function initCardInteractions() {
        const cards = document.querySelectorAll(".ac-card");

        cards.forEach((card, index) => {
            card.addEventListener("mouseenter", function () {
                this.style.transform = "translateY(-15px) scale(1.02)";
                this.style.transition = "all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)";
                this.style.boxShadow = "0 20px 40px rgba(0, 0, 0, 0.2), 0 0 20px rgba(102, 126, 234, 0.3)";

                const icon = this.querySelector(".card-icon");
                if (icon) {
                    icon.style.transform = "scale(1.2) rotate(5deg)";
                    icon.style.transition = "all 0.3s ease";
                }
            });

            card.addEventListener("mouseleave", function () {
                this.style.transform = "translateY(0) scale(1)";
                this.style.boxShadow = "0 5px 20px rgba(0, 0, 0, 0.15)";

                const icon = this.querySelector(".card-icon");
                if (icon) {
                    icon.style.transform = "scale(1) rotate(0deg)";
                }
            });

            card.addEventListener("click", function (e) {
                const rect = this.getBoundingClientRect();
                const size = Math.max(rect.width, rect.height);
                const x = e.clientX - rect.left - size / 2;
                const y = e.clientY - rect.top - size / 2;

                requestAnimationFrame(() => {
                    const ripple = document.createElement("div");
                    ripple.classList.add("ripple");
                    ripple.style.width = ripple.style.height = size + "px";
                    ripple.style.left = x + "px";
                    ripple.style.top = y + "px";
                    this.appendChild(ripple);

                    setTimeout(() => {
                        ripple.remove();
                    }, 600);
                });
            });

            card.style.animationDelay = (index * 0.2) + "s";
        });

        document.querySelectorAll(".btn-card").forEach(button => {
            button.addEventListener("click", function (e) {
                e.preventDefault();
                addLoadingEffect(this);
            });
        });
    }

    // Smooth scrolling for anchor links
    function initSmoothScrolling() {
        document.querySelectorAll("a[href^=\"#\"]").forEach(anchor => {
            anchor.addEventListener("click", function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute("href"));
                if (target) {
                    target.scrollIntoView({
                        behavior: "smooth",
                        block: "start"
                    });
                }
            });
        });
    }

    // Button loading effect
    function addLoadingEffect(button) {
        const originalText = button.innerHTML;
        button.innerHTML = "<span class=\"loading-spinner\"></span> جاري التحميل...";
        button.disabled = true;

        setTimeout(() => {
            button.innerHTML = originalText;
            button.disabled = false;
        }, 2000);
    }

    // Lazy loading for images
    function initLazyLoading() {
        const images = document.querySelectorAll("img[data-src]");
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove("lazy");
                    imageObserver.unobserve(img);
                }
            });
        });

        images.forEach(img => imageObserver.observe(img));
    }

    // Accessibility improvements
    function initAccessibility() {
        document.querySelectorAll(".ac-card").forEach(card => {
            card.setAttribute("tabindex", "0");
            card.setAttribute("role", "button");

            card.addEventListener("keydown", function (e) {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    this.click();
                }
            });
        });

        // Phase 1: Read-only phase (batch DOM reads before writes)
        const cardLabels = [];
        document.querySelectorAll(".btn-card").forEach(button => {
            const titleEl = button.closest(".ac-card")?.querySelector(".card-title");
            cardLabels.push({
                button: button,
                label: titleEl ? titleEl.textContent.trim() : null
            });
        });

        // Phase 2: Write-only phase (apply DOM attributes without reading layout)
        cardLabels.forEach(item => {
            if (item.label) {
                item.button.setAttribute("aria-label", `اعرف المزيد عن ${item.label}`);
            }
        });
    }

})();
