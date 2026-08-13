$(function() {
  new WOW().init();
  /* Hide mobile menu after clicking on a link
    -----------------------------------------------*/
  $(".navbar-collapse a").click(function() {
    $(".navbar-collapse").collapse("hide");
  });
});

// Hero down-chevron: scroll to the first content anchor (#about), offset by
// the nav. Delegated because the chevron is injected with home.html after load.
$(document).on("click", "#down, #down a", function(e) {
  e.preventDefault();
  var navHeight = $(".navbar").outerHeight() || 70;
  var top = $("#about").offset().top - navHeight;
  window.scrollTo({ top: Math.max(top, 0), behavior: "smooth" });
});

// Main navigation: smooth-scroll on click + scroll-spy highlighting.
// Sole owner of the `.current` class on the nav links. The last item ("More")
// also activates when the page is scrolled to the very bottom, since the short
// footer never reaches the normal highlight threshold on its own.
// Nav links are assumed to appear in the same top-to-bottom order as their
// target sections. Called from section-loader.js once all sections are in DOM.
window.initMainNav = function() {
  if (window.__mainNavBound) return; // idempotent across section reloads
  var nav = document.querySelector('.navbar');
  var links = Array.prototype.slice.call(
    document.querySelectorAll('.navbar-nav a[href^="#"]')
  );
  if (!links.length) return;

  function navHeight() {
    return (nav && nav.offsetHeight) || 70;
  }
  function targetOf(link) {
    return document.querySelector(link.getAttribute('href'));
  }
  function setCurrent(activeLink) {
    links.forEach(function(link) {
      link.classList.toggle('current', link === activeLink);
    });
  }

  // Smooth scroll to the target section, offset by the fixed navbar.
  links.forEach(function(link) {
    link.addEventListener('click', function(e) {
      var target = targetOf(link);
      if (!target) return;
      e.preventDefault();
      var top = target.getBoundingClientRect().top + window.pageYOffset - navHeight();
      window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
      if (history.pushState) {
        history.pushState(null, '', link.getAttribute('href'));
      }
    });
  });

  // Scroll-spy: highlight the section currently under the navbar,
  // or "More" once the page bottom is reached.
  var ticking = false;
  function update() {
    ticking = false;
    var scrollY = window.pageYOffset;

    if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 2) {
      setCurrent(links[links.length - 1]);
      return;
    }

    var trigger = scrollY + navHeight() + 20;
    var active = links[0];
    links.forEach(function(link) {
      var target = targetOf(link);
      if (target && target.getBoundingClientRect().top + scrollY <= trigger) {
        active = link;
      }
    });
    setCurrent(active);
  }
  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  window.__mainNavBound = true;
  update();
};

// Smooth parallax for home section background
// Called from section-loader.js after home section is injected into DOM
window.initHomeParallax = function() {
  var bg = document.querySelector('.home-parallax-bg');
  if (!bg) return;

  var home     = document.getElementById('home');
  var currentY = 0;
  var targetY  = 0;
  var rafId    = null;
  var SPEED    = 0.35;
  var LERP     = 0.08;

  function tick() {
    currentY += (targetY - currentY) * LERP;
    bg.style.transform = 'translateY(' + currentY.toFixed(2) + 'px)';
    if (Math.abs(targetY - currentY) > 0.2) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  window.addEventListener('scroll', function() {
    var scrollY = window.pageYOffset;
    if (scrollY > home.offsetHeight) return;
    targetY = scrollY * SPEED;
    if (!rafId) rafId = requestAnimationFrame(tick);
  }, { passive: true });
};
