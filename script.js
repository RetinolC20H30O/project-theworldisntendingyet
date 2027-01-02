(function () {
  var DURATION = 670; //ms
  var preloader = document.getElementById('preloader');
  var bar = preloader.querySelector('.bar');
  var pct = preloader.querySelector('.pct');
  var start = performance.now();

  document.body.style.overflow = 'hidden';

  (function tick(now) {
    var t = Math.min((now - start) / DURATION, 1);
    bar.style.width = t * 100 + '%';
    pct.textContent = Math.round(t * 100) + '%';
    if (t < 1) return requestAnimationFrame(tick);

    preloader.classList.add('hide');
    setTimeout(function () {
      preloader.remove();
      document.body.style.overflow = '';
    }, 600);
  })(start);
})();

var dialog = document.getElementById('mail-dialog');
var agree = document.getElementById('mail-agree');
var timer;

function lockAgree(seconds) {
  clearInterval(timer);
  agree.disabled = true;
  agree.textContent = 'Agree (' + seconds + ')';

  timer = setInterval(function () {
    seconds--;
    if (seconds > 0) {
      agree.textContent = 'Agree (' + seconds + ')';
    } else {
      clearInterval(timer);
      agree.disabled = false;
      agree.textContent = 'Agree';
    }
  }, 1000);
}

document.getElementById('mail-open').addEventListener('click', function (e) {
  e.preventDefault();
  dialog.showModal();
  lockAgree(5);
});

dialog.addEventListener('close', function () {
  clearInterval(timer);
});
document.getElementById('mail-cancel').addEventListener('click', function() {
  dialog.close();
})
document.getElementById('mail-agree').addEventListener('click', function() {
  dialog.close();
  window.location.href = 'mailto:hayasaka.minase@proton.me';
});

//slider
function initSlider(root) {
  const track = root.querySelector('.kc-track');
  const originals = [...track.children];
  const n = originals.length;
  const copy = c => { const x = c.cloneNode(true); x.setAttribute('aria-hidden', 'true'); x.tabIndex = -1; return x; };
  track.prepend(...originals.map(copy));
  track.append(...originals.map(copy));
  const cards = [...track.children];
  let active = n, timer;

  const pos = i => cards[i].offsetLeft - (track.clientWidth - cards[i].offsetWidth) / 2;
  const mark = i => { active = i; cards.forEach((c, k) => c.classList.toggle('is-active', k === i)); };
  const jump = i => { track.scrollTo({ left: pos(i), behavior: 'instant' }); mark(i); };
  const go = i => track.scrollTo({ left: pos(Math.max(0, Math.min(cards.length - 1, i))), behavior: 'smooth' });
  const nearest = () => cards.reduce((best, c, i) =>
    Math.abs(pos(i) - track.scrollLeft) < Math.abs(pos(best) - track.scrollLeft) ? i : best, 0);

  track.addEventListener('scroll', () => {
    mark(nearest());
    clearTimeout(timer);
    timer = setTimeout(() => { if (active < n || active >= 2 * n) jump(n + active % n); }, 150);
  }, { passive: true });

  root.querySelector('.kc-prev button').onclick = () => go(active - 1);
  root.querySelector('.kc-next button').onclick = () => go(active + 1);
  cards.forEach((c, i) => c.addEventListener('click', e => {
    if (i !== active || c.getAttribute('href') === '#') e.preventDefault();
    if (i !== active) go(i);
  }));

  new ResizeObserver(() => jump(active)).observe(track);
}
document.querySelectorAll('.kc').forEach(initSlider);
document.addEventListener('click', e => {
  const card = e.target.closest('.kc-card');
  document.querySelectorAll('.kc-card.is-open').forEach(c => {
    if (c!== card) c.classList.remove('is-open');
  });
  if (!card) return;
  if (card.getAttribute('href') === '#') {
    e.preventDefault();
    card.classList.toggle('is-open');
  } else if (!card.classList.contains('is-open')) {
    e.preventDefault();
    card.classList.add('is-open');
  }
});