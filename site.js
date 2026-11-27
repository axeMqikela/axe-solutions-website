(function () {
  // Mobile menu
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Reveal on scroll
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // "Ask for a quote" buttons prefill the contact form
  var msg = document.getElementById('f-msg');
  document.querySelectorAll('[data-topic]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (msg && !msg.value) { msg.value = 'I am interested in the ' + b.getAttribute('data-topic') + '.'; }
    });
  });

  // Security self-check
  var quiz = document.getElementById('quiz');
  if (!quiz) { return; }
  var qs = [].slice.call(quiz.querySelectorAll('.q'));
  var form = quiz.querySelector('.quiz-qs');
  var bar = quiz.querySelector('.quiz-bar i');
  var result = quiz.querySelector('.quiz-result');
  var answers = [];
  var waBase = quiz.querySelector('.qr-wa').getAttribute('href').split('?')[0];

  function show(i) {
    qs.forEach(function (q, n) { q.classList.toggle('on', n === i); });
    bar.style.width = (i / qs.length * 100) + '%';
  }

  function finish() {
    var score = answers.filter(function (a) { return a === 'yes'; }).length;
    var gaps = qs.filter(function (q, n) { return answers[n] !== 'yes'; }).map(function (q) { return q.getAttribute('data-short'); });
    var band, text;
    if (score >= 7) { band = 'In good shape'; text = 'The basics are covered. A security posture review would confirm it and check the finer settings.'; }
    else if (score >= 4) { band = 'Gaps worth closing'; text = 'You have some of the basics, but the gaps below are the ones attackers and auditors look for first.'; }
    else { band = 'Exposed'; text = 'Several basic protections are missing or unknown. These are quick to fix once someone owns them.'; }
    quiz.querySelector('.qr-score').textContent = score;
    quiz.querySelector('.hc-ring.big').style.setProperty('--p', (score / qs.length * 100) + '%');
    quiz.querySelector('.qr-band').textContent = band;
    quiz.querySelector('.qr-text').textContent = text;
    var ul = quiz.querySelector('.qr-gaps');
    ul.innerHTML = '';
    (gaps.length ? gaps : ['Nothing urgent. Keep reviewing every quarter.']).forEach(function (g) {
      var li = document.createElement('li'); li.textContent = g; ul.appendChild(li);
    });
    quiz.querySelector('.qr-gaps-title').textContent = gaps.length ? 'Your fix list' : 'Your result';
    var summary = 'I scored ' + score + ' out of ' + qs.length + ' on your Microsoft 365 security check.' +
      (gaps.length ? ' Gaps: ' + gaps.join(', ') + '.' : '') + ' Can we talk?';
    quiz.querySelector('.qr-wa').setAttribute('href', waBase + '?text=' + encodeURIComponent('Hi Axe Solutions. ' + summary));
    quiz.querySelector('.qr-call').onclick = function () { if (msg) { msg.value = summary; } };
    bar.style.width = '100%';
    form.hidden = true;
    result.hidden = false;
  }

  form.addEventListener('change', function (e) {
    if (e.target.type !== 'radio') { return; }
    var i = qs.indexOf(e.target.closest('.q'));
    answers[i] = e.target.value;
    setTimeout(function () { if (i + 1 < qs.length) { show(i + 1); } else { finish(); } }, 220);
  });

  quiz.querySelector('.qr-again').addEventListener('click', function () {
    answers = [];
    form.reset();
    result.hidden = true;
    form.hidden = false;
    show(0);
  });

  show(0);
})();
