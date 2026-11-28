/* =========================================================
   Omar Mohamed — portfolio interactions
   Vanilla JavaScript, no libraries. Each block is numbered so
   you can delete one and the rest still works.
   ========================================================= */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;

/* ---------------------------------------------------------
   1. Intro: slide the headline up once the page is ready
   --------------------------------------------------------- */
window.addEventListener('load', () => document.body.classList.add('loaded'));
setTimeout(() => document.body.classList.add('loaded'), 700); // fallback

/* ---------------------------------------------------------
   2. Nav: blur after scrolling, hide when scrolling down
   --------------------------------------------------------- */
const nav = document.getElementById('nav');
let lastY = window.scrollY;

const onScroll = () => {
  const y = window.scrollY;
  nav.classList.toggle('scrolled', y > 30);
  nav.classList.toggle('hidden', y > 400 && y > lastY);
  lastY = y;
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------------------------------------------------------
   3. The availability pill appears once you leave the hero
   --------------------------------------------------------- */
const pill = document.getElementById('pill');
const updatePill = () => pill.classList.toggle('show', window.scrollY > 420);
window.addEventListener('scroll', updatePill, { passive: true });
updatePill();

/* ---------------------------------------------------------
   4. Thin lime line at the top = how far down the page you are
   --------------------------------------------------------- */
const bar = document.getElementById('progressBar');
const updateBar = () => {
  const max = document.body.scrollHeight - window.innerHeight;
  const percent = max > 0 ? (window.scrollY / max) * 100 : 0;
  bar.style.width = percent + '%';
};
window.addEventListener('scroll', updateBar, { passive: true });
window.addEventListener('resize', updateBar);
updateBar();

/* ---------------------------------------------------------
   5. Reveal blocks when they scroll into view
   --------------------------------------------------------- */
const revealItems = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window && !reduceMotion) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
  );
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('in'));
}

/* ---------------------------------------------------------
   6. Count the stats up from zero
   --------------------------------------------------------- */
const numbers = document.querySelectorAll('[data-count]');

const animateNumber = (el) => {
  const target = Number(el.dataset.count);
  const duration = 1500;
  const start = performance.now();

  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // slows down at the end
    el.textContent = Math.round(target * eased);
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

if ('IntersectionObserver' in window && !reduceMotion) {
  const numberObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateNumber(entry.target);
          numberObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );
  numbers.forEach((el) => numberObserver.observe(el));
} else {
  numbers.forEach((el) => (el.textContent = Number(el.dataset.count)));
}

/* ---------------------------------------------------------
   7. Soft light that follows the mouse
   --------------------------------------------------------- */
const glow = document.getElementById('cursorGlow');

if (glow && finePointer && !reduceMotion) {
  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 3;
  let currentX = targetX;
  let currentY = targetY;

  window.addEventListener('pointermove', (event) => {
    targetX = event.clientX;
    targetY = event.clientY;
    glow.classList.add('on');
  });

  const follow = () => {
    currentX += (targetX - currentX) * 0.08; // ease towards the cursor
    currentY += (targetY - currentY) * 0.08;
    glow.style.transform = `translate(${currentX}px, ${currentY}px)`;
    requestAnimationFrame(follow);
  };
  follow();
}

/* ---------------------------------------------------------
   8. Buttons lean towards the mouse a little (magnetic)
   --------------------------------------------------------- */
if (finePointer && !reduceMotion) {
  document.querySelectorAll('.magnetic').forEach((button) => {
    button.addEventListener('pointermove', (event) => {
      const box = button.getBoundingClientRect();
      const x = (event.clientX - box.left - box.width / 2) * 0.18;
      const y = (event.clientY - box.top - box.height / 2) * 0.3;
      button.style.transform = `translate(${x}px, ${y}px)`;
    });
    button.addEventListener('pointerleave', () => {
      button.style.transform = '';
    });
  });
}

/* ---------------------------------------------------------
   9. Services accordion: one open at a time
   --------------------------------------------------------- */
const accItems = document.querySelectorAll('.acc-item');

accItems.forEach((item) => {
  const head = item.querySelector('.acc-head');
  head.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');
    accItems.forEach((other) => other.classList.remove('open'));
    if (!isOpen) item.classList.add('open');
  });
});

/* ---------------------------------------------------------
   10. The hero photo drifts a little slower than the page
   --------------------------------------------------------- */
const heroPhoto = document.querySelector('.hero-photo');

if (heroPhoto && !reduceMotion && window.innerWidth > 860) {
  let ticking = false;

  const parallax = () => {
    const y = window.scrollY;
    if (y < window.innerHeight * 1.2) {
      heroPhoto.style.transform = `translate3d(0, ${y * 0.12}px, 0)`;
    }
    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        requestAnimationFrame(parallax);
        ticking = true;
      }
    },
    { passive: true }
  );
}

/* ---------------------------------------------------------
   11. Music button: one click starts the song, another pauses it.
       It never starts on its own.
   --------------------------------------------------------- */
const track = document.getElementById('track');
const musicBtn = document.getElementById('music');

if (track && musicBtn) {
  const label = musicBtn.querySelector('.music-label');

  const setMusicState = (playing) => {
    musicBtn.classList.toggle('playing', playing);
    musicBtn.setAttribute('aria-pressed', String(playing));
    musicBtn.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
    if (label) label.textContent = playing ? 'Pause' : 'Play music';
  };

  musicBtn.addEventListener('click', async () => {
    if (track.paused) {
      try {
        await track.play();
        setMusicState(true);
      } catch (error) {
        // The browser refused to play. Nothing breaks; the icon stays on play.
        setMusicState(false);
      }
    } else {
      track.pause();
      setMusicState(false);
    }
  });

  // Keep the icon honest if the browser pauses the song for its own reasons.
  track.addEventListener('play', () => setMusicState(true));
  track.addEventListener('pause', () => setMusicState(false));
}
