/**
 * High-Performance Scroll Reveal (IntersectionObserver Replacement for WOW.js)
 * Eliminates forced reflows caused by scroll event offsetTop polling.
 */
(function () {
    'use strict';



    function initScrollReveal() {
        const wowElements = document.querySelectorAll('.wow');
        if (!wowElements.length) return;

        if (!('IntersectionObserver' in window)) {
            // Fallback for legacy browsers without IntersectionObserver
            wowElements.forEach(el => {
                el.style.visibility = 'visible';
                el.classList.add('animated');
            });
            return;
        }

        const observerOptions = {
            root: null,
            rootMargin: '0px 0px -40px 0px',
            threshold: 0
        };

        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const el = entry.target;

                    // Respect data-wow-delay if present
                    const delay = el.getAttribute('data-wow-delay');
                    if (delay && !el.style.animationDelay) {
                        el.style.animationDelay = delay;
                        el.style.webkitAnimationDelay = delay;
                    }

                    // Respect data-wow-duration if present
                    const duration = el.getAttribute('data-wow-duration');
                    if (duration && !el.style.animationDuration) {
                        el.style.animationDuration = duration;
                        el.style.webkitAnimationDuration = duration;
                    }

                    el.style.visibility = 'visible';
                    el.classList.add('animated');

                    // Stop observing once animated
                    obs.unobserve(el);
                }
            });
        }, observerOptions);

        wowElements.forEach(el => observer.observe(el));
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initScrollReveal);
    } else {
        initScrollReveal();
    }
})();
