const film = document.querySelector('.screening video');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let started = false;
new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) {
    film.pause();
  } else if (entry.intersectionRatio >= 0.65 && !started && !reducedMotion.matches) {
    started = true;
    film.play().catch(error => {
      if (error.name === 'NotAllowedError') {
        // Leave the sound enabled for the viewer's first press of Play.
        film.controls = true;
      }
    });
  }
}, { threshold: [0, 0.65] }).observe(film);
