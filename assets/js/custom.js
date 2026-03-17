// preloader
setTimeout(function() {
  $(".preloader").css("display", "none");
}, 2000);

$(window).load(function() {
  $(".preloader").fadeOut(1000); // set duration in brackets
});

$(function() {
  new WOW().init();
  /* Hide mobile menu after clicking on a link
    -----------------------------------------------*/
  $(".navbar-collapse a").click(function() {
    $(".navbar-collapse").collapse("hide");
  });
});

$(document).on("click", "#down, #down a", function(e) {
  e.preventDefault();
  var navHeight = $(".navbar").outerHeight() || 70;
  $([document.documentElement, document.body]).animate(
    { scrollTop: $("#about").offset().top - navHeight },
    500
  );
});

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
