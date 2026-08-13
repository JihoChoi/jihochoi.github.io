/**
 * Ambient mouse light effect for the home section background.
 * A large, soft light bloom that lazily drifts toward the mouse —
 * no rings, no clutter. Just a gentle glow across the whole bg.
 */
window.initMouseRipple = function () {
    const canvas = document.getElementById('home-ripple-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const home = document.getElementById('home');

    let W, H;

    // Mouse & two independently-lagged glow centers
    const mouse = { x: -1, y: -1, active: false };
    const near  = { x: 0, y: 0 }; // follows faster  — tighter inner glow
    const far   = { x: 0, y: 0 }; // follows slower  — wide ambient halo

    function resize() {
        W = canvas.width  = home.offsetWidth;
        H = canvas.height = home.offsetHeight;
        // Start both glows at center so they don't fly in from top-left
        if (!mouse.active) {
            near.x = far.x = W / 2;
            near.y = far.y = H / 2;
        }
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    document.addEventListener('mousemove', function (e) {
        const rect = home.getBoundingClientRect();
        if (e.clientX < rect.left || e.clientX > rect.right ||
            e.clientY < rect.top  || e.clientY > rect.bottom) {
            mouse.active = false;
            return;
        }
        mouse.active = true;
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    }, { passive: true });

    // How quickly opacity transitions in/out
    let alpha = 0;
    let rafId = null;
    let loopActive = false;

    function draw() {
        ctx.clearRect(0, 0, W, H);

        if (mouse.active) {
            near.x += (mouse.x - near.x) * 0.055;
            near.y += (mouse.y - near.y) * 0.055;
            far.x  += (mouse.x - far.x)  * 0.025;
            far.y  += (mouse.y - far.y)  * 0.025;
            alpha  += (1 - alpha) * 0.06;
        } else {
            alpha *= 0.94;
        }

        if (alpha >= 0.005) {
            const a = alpha;

            // Wide, soft blue halo (matches the blue top-left of the hero bg)
            const R1 = Math.min(W, H) * 0.62;
            const g1 = ctx.createRadialGradient(far.x, far.y, 0, far.x, far.y, R1);
            g1.addColorStop(0,   `rgba(84,  152, 255, ${(0.26 * a).toFixed(3)})`);
            g1.addColorStop(0.45, `rgba(120, 180, 250, ${(0.12 * a).toFixed(3)})`);
            g1.addColorStop(1,   'rgba(120, 180, 250, 0)');
            ctx.fillStyle = g1;
            ctx.fillRect(0, 0, W, H);

            // Tighter aqua-green inner bloom (matches the green bottom-right of the bg)
            const R2 = Math.min(W, H) * 0.32;
            const g2 = ctx.createRadialGradient(near.x, near.y, 0, near.x, near.y, R2);
            g2.addColorStop(0,   `rgba(74,  202, 160, ${(0.26 * a).toFixed(3)})`);
            g2.addColorStop(0.5, `rgba(120, 214, 178, ${(0.12 * a).toFixed(3)})`);
            g2.addColorStop(1,   'rgba(120, 214, 178, 0)');
            ctx.fillStyle = g2;
            ctx.fillRect(0, 0, W, H);
        }

        if (loopActive) rafId = requestAnimationFrame(draw);
    }

    function startLoop() {
        if (loopActive) return;
        loopActive = true;
        rafId = requestAnimationFrame(draw);
    }

    function stopLoop() {
        loopActive = false;
        if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
        ctx.clearRect(0, 0, W, H);
        alpha = 0;
    }

    // Run only while home section is visible
    const observer = new IntersectionObserver(function (entries) {
        entries[0].isIntersecting ? startLoop() : stopLoop();
    }, { threshold: 0.01 });

    observer.observe(home);
};
