/**
 * Loads every <div data-section="..."> container's HTML fragment in parallel,
 * then runs the initializers that need the sections present in the DOM.
 * The container list lives in index.html only — add a section there.
 */
(function () {
    async function loadSection(container) {
        const url = container.dataset.section;
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            container.innerHTML = await response.text();
        } catch (error) {
            console.error(`Failed to load section ${url}:`, error);
        }
    }

    async function initSections() {
        const containers = document.querySelectorAll('[data-section]');
        await Promise.all(Array.from(containers, loadSection));

        // Scroll animations for the freshly injected markup
        if (typeof WOW !== 'undefined') new WOW().init();

        // Publications render from JSON (needs #publications-container in DOM)
        if (window.publicationsRenderer) await window.publicationsRenderer.init();

        // Smooth scroll + scroll-spy nav (needs all anchor targets in DOM)
        if (typeof window.initMainNav === 'function') window.initMainNav();

        // Hero effects (need home.html injected)
        if (typeof window.initHomeParallax === 'function') window.initHomeParallax();
        if (typeof window.initMouseRipple === 'function') window.initMouseRipple();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSections);
    } else {
        initSections();
    }
})();
