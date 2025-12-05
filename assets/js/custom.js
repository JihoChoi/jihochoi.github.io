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
