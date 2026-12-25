/* =========================================================
   Omar Mohamed — portfolio interactions
   Vanilla JavaScript, no libraries. Each block is numbered so
   you can delete one and the rest still works.
   ========================================================= */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;

/* ---------------------------------------------------------
   0. Intro loader: the OM monogram's strokes draw first, the
      "Omar Mohamed" signature writes in beside it, then the black
      veil is cut away on a slant and the page is behind it.
      The mark, the signature, the veil and the brush are all inline
      in index.html so the overlay is painted before anything else;
      this only runs the timing. Tap to skip.
   --------------------------------------------------------- */
(() => {
  const intro = document.getElementById('intro');
  if (!intro) { document.body.classList.add('loaded'); return; }

  const root = document.documentElement;
  const FILL_MS = 1440;   // the outlines fill and take colour here
  const HOLD_MS = 2540;   // the wipe starts this long after the script starts
  const CAP_MS = 2840;    // never start the reveal later than this
  const OPEN_MS = 700;    // the diagonal wipe

  const start = performance.now();
  let opened = false;
  let openTimer = 0;
  let capTimer = 0;
  let fillTimer = 0;

  const fill = () => root.classList.add('sign-fill');

  const open = () => {
    if (opened) return;
    opened = true;
    clearTimeout(openTimer);
    clearTimeout(capTimer);
    clearTimeout(fillTimer);
    fill();
    document.body.classList.add('loaded');
    intro.classList.add('is-open');
    setTimeout(() => {
      intro.remove();
      root.classList.remove('sign-draw', 'sign-fill');
    }, (reduceMotion ? 0 : OPEN_MS) + 30);
  };

  const openWhenReady = () => {
    if (opened) return;
    clearTimeout(openTimer);
    openTimer = setTimeout(open, Math.max(0, HOLD_MS - (performance.now() - start)));
  };

  // tap or click anywhere on the overlay: straight out
  intro.addEventListener('pointerdown', () => {
    if (opened) return;
    opened = true;
    clearTimeout(openTimer);
    clearTimeout(capTimer);
    clearTimeout(fillTimer);
    intro.classList.add('is-skip');
    document.body.classList.add('loaded');
    setTimeout(() => intro.remove(), 220);
  });

  if (reduceMotion) {
    // the mark and the signature are already drawn: no writing, and out at once
    openTimer = setTimeout(open, 300);
    return;
  }

  // start the writing; the CSS animation does the rest, glyph by glyph
  root.classList.add('sign-draw');
  fillTimer = setTimeout(fill, FILL_MS);

  if (document.readyState === 'complete') {
    openWhenReady();
  } else {
    // wait for the page to be loaded and painted behind the overlay, but never
    // sit on it: the reveal starts at CAP_MS at the latest
    window.addEventListener('load', openWhenReady, { once: true });
    capTimer = setTimeout(open, CAP_MS);
  }
})();

// safety net: whatever happens to the intro, the hero must never stay hidden
setTimeout(() => document.body.classList.add('loaded'), 3400);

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

/* ---------------------------------------------------------
   8. Process: the lime path draws with the scroll, a comet rides
      the path, each step arrives as the tip reaches it
   --------------------------------------------------------- */
(() => {
  const proc = document.getElementById('process');
  if (!proc) return;
  const stage = proc.querySelector('.proc-stage');
  const path = proc.querySelector('.proc-path');
  const comet = proc.querySelector('.proc-comet');
  const steps = Array.from(proc.querySelectorAll('.proc-step'));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = matchMedia('(min-width: 1101px)');
  const len = path ? path.getTotalLength() : 0;

  if (path) {
    path.style.strokeDasharray = len + 'px';
    path.style.strokeDashoffset = len + 'px';
  }

  if (reduce) {
    proc.removeAttribute('data-anim');
    steps.forEach((s) => s.setAttribute('data-on', ''));
    if (path) path.style.strokeDashoffset = '0px';
    if (comet) comet.style.display = 'none';
    return;
  }

  proc.setAttribute('data-anim', '');

  const paint = () => {
    if (!wide.matches) {
      steps.forEach((s) => s.setAttribute('data-on', ''));
      return;
    }
    const r = stage.getBoundingClientRect();
    let p = (window.innerHeight * 0.82 - r.top) / (r.height * 0.92);
    p = Math.max(0, Math.min(1, p));
    if (path) path.style.strokeDashoffset = len * (1 - p) + 'px';
    if (path && comet) {
      const pt = path.getPointAtLength(len * p);
      comet.setAttribute('cx', pt.x.toFixed(1));
      comet.setAttribute('cy', pt.y.toFixed(1));
    }
    let nearest = -1;
    let best = 0.16;
    steps.forEach((s, i) => {
      const y = parseFloat(s.style.getPropertyValue('--y')) || 0;
      const t = (y / 100) * 0.95;
      if (p >= t) s.setAttribute('data-on', '');
      else s.removeAttribute('data-on');
      const d = Math.abs(p - t);
      if (d < best) { best = d; nearest = i; }
    });
    steps.forEach((s, i) => {
      if (i === nearest && p > 0.02) s.setAttribute('data-near', '');
      else s.removeAttribute('data-near');
    });
  };

  paint();
  window.addEventListener('scroll', paint, { passive: true });
  window.addEventListener('resize', paint);
  if (wide.addEventListener) wide.addEventListener('change', paint);
})();

/* ---------------------------------------------------------
   9. Language toggle: EN <-> AR, with dir and the Arabic face
   --------------------------------------------------------- */
(() => {
  const btn = document.getElementById('langBtn');
  if (!btn) return;
  const root = document.documentElement;
  const code = document.getElementById('langCode');
  const nodes = Array.from(document.querySelectorAll('[data-i18n]'));
  const en = new Map();
  nodes.forEach((el) => en.set(el, el.innerHTML));

  const AR = {
    'nav.work': 'العمل',
    'nav.services': 'الخدمات',
    'nav.process': 'العملية',
    'nav.about': 'عني',
    'nav.contact': 'تواصل',

    'hero.eyebrow': 'مرحبًا، أنا <strong>عمر محمد</strong>',
    'hero.title': '<span class="line"><span>مطوّر</span></span><span class="line"><span>مواقع</span></span><span class="line"><span>أبني تطبيقات</span></span><span class="line dim"><span>ويب.</span></span>',
    'hero.sub': 'أبني واجهات متجاوبة بـ HTML، CSS، JavaScript، وأتعمّق حاليًا في React. مقيم في أسيوط، مصر — ومعظم ما تراه أدناه عمل حقيقي يعمل على الإنترنت.',
    'hero.cta1': 'شاهد أعمالي <span class="arr">←</span>',
    'hero.cta2': 'كل المستودعات',
    'hero.email': 'البريد ↗',
    'hero.wa': 'واتساب ↗',

    'stat.repos': 'مستودع عام',
    'stat.repos.sub': 'كلها على GitHub',
    'stat.live': 'موقع منشور',
    'stat.live.sub': 'يعمل ويمكن فتحه الآن',
    'stat.since': 'أبني منذ',
    'stat.since.sub': 'أول مستودع، فبراير 2024',

    'work.title': 'أعمال مختارة',
    'work.edu.name': 'إيدو شيدول',
    'work.edu.sub': 'جدول جامعي، عربي من اليمين لليسار',
    'work.sha.name': 'ملعب الشرعاوي',
    'work.sha.sub': 'حجز ملعب، TypeScript',
    'work.lin.name': 'لينيا',
    'work.lin.sub': 'كتالوج أثاث، من اليمين لليسار',
    'work.repo.name': 'باحث المستودعات',
    'work.repo.sub': 'بحث GitHub بحالات حقيقية',
    'work.more': 'أربعة وثلاثون مستودعًا آخر، من صفحات هبوط إلى تجارب صغيرة.',
    'work.moreBtn': 'افتح GitHub <span class="arr">↗</span>',

    'services.title': 'ما أستطيع<br />أن أفعله من أجلك',
    'services.sub': 'نظرة سريعة على نوع العمل الذي أقبله الآن.',
    'svc1.title': 'تطوير الواجهات',
    'svc1.body': 'تحويل تصميم أو فكرة إلى صفحة تعمل فعليًا: HTML دلالي، CSS حديث، وجافاسكربت تتصرف كما يجب.',
    'svc2.title': 'تصميم متجاوب وواجهات عربية',
    'svc2.body': 'مواقع تصمد من شاشة ٣٢٠ بكسل حتى الشاشة العريضة، وتُقرأ بشكل صحيح من اليمين إلى اليسار.',
    'svc3.title': 'واجهات React',
    'svc3.body': 'مكوّنات وإدارة حالة وتطبيقات صغيرة. أعمل على هذا الآن — لوحة إيدو شيدول هي أول تطبيق حقيقي.',
    'svc4.title': 'إصلاح وتحسين',
    'svc4.body': 'لديك موقع إحساسه غير مظبوط؟ المسافات، نقاط الانكسار على الموبايل، حالات التحميل، أخطاء صغيرة — أحب هذا النوع من العمل.',

    'proc.eyebrow': '<strong>العملية</strong>',
    'proc.title': 'أربع خطوات،<br />من الفكرة إلى الإطلاق.',
    'proc.lede': 'سعر ثابت ورابط تجريبي تفتحه على هاتفك. لا يبدأ شيء قبل موافقتك.',
    'proc.cta': 'ابدأ بموجز المشروع <span class="arr">←</span>',
    'proc.s1.title': 'الموجز',
    'proc.s1.desc': 'مكالمة ٢٠ دقيقة أو رسالة صوتية. الصفحات، الموعد النهائي، وموقع واحد يعجبك.',
    'proc.s2.title': 'النطاق والسعر',
    'proc.s2.desc': 'صفحة واحدة، رقم ثابت واحد، مكتوب قبل أن يُبنى أي شيء.',
    'proc.s3.title': 'التنفيذ',
    'proc.s3.desc': 'رابط تجريبي من اليوم الثالث، يُحدَّث كل بضعة أيام، على هاتفك أنت.',
    'proc.s4.title': 'الإطلاق',
    'proc.s4.desc': 'أنشره، وأسلّمك المستودع، وأصلح أي عطل خلال أربعة عشر يومًا.',

    'about.lead': 'أحب اللحظة التي يتحوّل فيها تصميم فوضوي إلى شيء <em>يعمل ببساطة</em> — على اللابتوب، على الهاتف، وبالعربية.',
    'about.body': 'بدأت بقوالب HTML، CSS في ٢٠٢٤ واستمريت من هناك. الآن أبني صفحات كاملة وتطبيقات صغيرة: جداول، لوحات تحكم، مسارات حجز، وتنسيقات طباعة. أهتم بالتفاصيل التي لا تُلاحَظ إلا عند غيابها — المسافات، حالات التحميل، وما يحدث على شاشة صغيرة. وحاليًا أتعلّم React بجدية.',
    'chip.responsive': 'تصميم متجاوب',
    'chip.rtl': 'واجهات عربية RTL',
    'chip.react': 'React <span class="chip-note">أتعلمها</span>',
    'chip.ts': 'TypeScript <span class="chip-note">أساسيات</span>',
    'about.note': 'متاح للعمل الحر ولوظائف الواجهات المبتدئة. عن بُعد أو في أسيوط.',

    'contact.eyebrow': 'تواصل',
    'contact.title': 'لديك مشروع؟<br /><span class="dim">لنبنِه.</span>',
    'contact.wa': 'واتساب',
    'contact.sub': 'أو تجدني على <a href="https://github.com/omar-tech1" target="_blank" rel="noopener">GitHub</a>.',

    'footer.copy': '© 2026 عمر محمد',
    'footer.tag': 'مطوّر مواقع ·',
    'music.label': 'تشغيل الموسيقى',
    'pill.work': 'متاح للعمل',
    'work.seeAll': 'شاهد الكل <span>←</span>',
    'mq.html': 'HTML',
    'mq.css': 'CSS',
    'mq.js': 'JavaScript',
    'mq.react': 'React',
    'mq.responsive': 'تصميم متجاوب',
    'mq.rtl': 'واجهات عربية',
    'mq.git': 'Git، GitHub',
    'om.badge': 'اشتغل معايا'
  };

  // Latin runs inside Arabic get isolated so the waw never glues to them
  const isoText = (t) => t
    .replace(/\u0648(?=[A-Za-z])/g, '\u0648 ')
    .replace(/[A-Za-z][A-Za-z0-9+#.\/'&\u2019-]*(?:[ ][A-Za-z0-9+#.\/'&\u2019-]+)*/g, '<bdi dir="ltr">$&</bdi>')
    .replace(/<bdi dir="ltr">([^<]*?)([.,:;!?]+)<\/bdi>/g, '<bdi dir="ltr">$1</bdi>$2');
  const iso = (html) => html.split(/(<[^>]+>)/).map((part) => (part.charAt(0) === '<' ? part : isoText(part))).join('');

  const apply = (lang) => {
    const ar = lang === 'ar';
    root.lang = ar ? 'ar' : 'en';
    root.dir = ar ? 'rtl' : 'ltr';
    nodes.forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (ar && AR[key]) el.innerHTML = iso(AR[key]);
      else if (!ar && en.has(el)) el.innerHTML = en.get(el);
    });
    document.title = ar ? 'عمر محمد — مطوّر واجهات أمامية' : 'Omar Mohamed — Frontend Developer';
    const md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', ar
      ? 'مطوّر واجهات أمامية مقيم في أسيوط، مصر. HTML، CSS، JavaScript، React.'
      : 'Frontend developer based in Assiut, Egypt. HTML, CSS, JavaScript and React.');
    if (code) code.textContent = ar ? 'EN' : 'ع';
    btn.setAttribute('aria-pressed', ar ? 'true' : 'false');
    btn.setAttribute('aria-label', ar ? 'Switch to English' : 'Switch to Arabic');
    try { localStorage.setItem('omar-lang', lang); } catch (e) {}
  };

  btn.addEventListener('click', () => apply(root.lang === 'ar' ? 'en' : 'ar'));
  let saved = null;
  try { saved = localStorage.getItem('omar-lang'); } catch (e) {}
  if (saved === 'ar') apply('ar');
})();
