/* refuse to load inside another site's frame */
if (window.top !== window.self) { try { window.top.location = window.self.location.href; } catch (e) { document.documentElement.style.display = 'none'; } }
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
    while (ul.firstChild) { ul.removeChild(ul.firstChild); }
    (gaps.length ? gaps : ['Nothing urgent. Keep reviewing every quarter.']).forEach(function (g) {
      var li = document.createElement('li'); li.textContent = g; ul.appendChild(li);
    });
    quiz.querySelector('.qr-gaps-title').textContent = gaps.length ? 'Your fix list' : 'Your result';
    var summary = 'I scored ' + score + ' out of ' + qs.length + ' on your security check.' +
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

/* Ask Axe widget */
(function () {
  var box = document.getElementById('ask');
  var btn = document.querySelector('.float-ask');
  var faq = window.AXE_FAQ || [];
  if (!box || !btn || !faq.length) { return; }
  var log = box.querySelector('.ask-log');
  var chips = box.querySelector('.ask-chips');
  var form = box.querySelector('.ask-form');
  var input = document.getElementById('ask-in');
  var wa = (document.querySelector('.float-wa') || {}).href || '';
  var waBase = wa.split('?')[0];
  var started = false;

  function say(text, who, link) {
    var p = document.createElement('div');
    p.className = 'ask-msg ' + who;
    p.textContent = text;
    if (link) {
      var a = document.createElement('a');
      a.href = link[0]; a.textContent = link[1];
      if (link[0].indexOf('http') === 0) { a.target = '_blank'; a.rel = 'noopener'; }
      else { a.addEventListener('click', toggle); }
      p.appendChild(document.createElement('br')); p.appendChild(a);
    }
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
  }

  function answer(text) {
    var words = text.toLowerCase().replace(/[^a-z0-9\/\- ]/g, ' ').split(/\s+/).filter(Boolean);
    var stop = ['do', 'does', 'what', 'who', 'where', 'how', 'can', 'could', 'you', 'your', 'we', 'our', 'us', 'i', 'my', 'me', 'the', 'a', 'an', 'is', 'are', 'it', 'to', 'for', 'of', 'and', 'or', 'in', 'on', 'with', 'help', 'need', 'want', 'please', 'have', 'get'];
    words = words.filter(function (w) { return stop.indexOf(w) === -1; });
    var best = null, top = 0;
    if (!words.length) { say(faq[5].a, 'bot', faq[5].link); return; }
    faq.forEach(function (f) {
      var score = 0;
      words.forEach(function (w) { if (f.k.indexOf(w) > -1) { score += (w.length > 4 ? 2 : 1); } });
      if (score > top) { top = score; best = f; }
    });
    if (best && top >= 2) { say(best.a, 'bot', best.link); }
    else {
      say('I do not have a ready answer for that one. Send it to us on WhatsApp and the engineer will reply.', 'bot',
        [waBase + '?text=' + encodeURIComponent('Hi Axe Solutions. I have a question: ' + text), 'Send this question on WhatsApp']);
    }
  }

  function ask(text) { say(text, 'me'); setTimeout(function () { answer(text); }, 250); }

  function toggle() {
    var open = box.hidden;
    box.hidden = !open;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open && !started) {
      started = true;
      say('Hi. Ask me about our services, packages or how we work. Pick a question or type your own.', 'bot');
      [0, 2, 4, 14].forEach(function (i) {
        var c = document.createElement('button');
        c.type = 'button'; c.textContent = faq[i].q;
        c.addEventListener('click', function () { ask(faq[i].q); });
        chips.appendChild(c);
      });
    }
    if (open) { input.focus(); }
  }

  btn.addEventListener('click', toggle);
  box.querySelector('.ask-close').addEventListener('click', toggle);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = input.value.trim();
    if (v) { ask(v); input.value = ''; }
  });
})();

/* Contact form: hand the enquiry to the visitor's own WhatsApp or email app */
(function () {
  var form = document.getElementById('lead-form');
  if (!form) { return; }
  var via = 'wa';
  form.querySelectorAll('button[type=submit]').forEach(function (b) {
    b.addEventListener('click', function () { via = b.getAttribute('data-via'); });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    function v(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }
    var lines = ['New website enquiry', 'Name: ' + v('f-name'), 'Email: ' + v('f-email')];
    if (v('f-org')) { lines.push('Organisation: ' + v('f-org')); }
    if (v('f-phone')) { lines.push('Phone: ' + v('f-phone')); }
    lines.push('', v('f-msg'));
    var text = lines.join('\n');
    var url = via === 'email'
      ? 'mailto:' + form.getAttribute('data-email') + '?subject=' + encodeURIComponent('Website enquiry from ' + v('f-name')) + '&body=' + encodeURIComponent(text)
      : form.getAttribute('data-wa') + '?text=' + encodeURIComponent(text);
    if (via === 'email') { window.location.href = url; } else { window.open(url, '_blank', 'noopener'); }
    form.querySelector('.form-done').hidden = false;
  });
})();

document.querySelectorAll('.quiz-qs').forEach(function (f) { f.addEventListener('submit', function (e) { e.preventDefault(); }); });

/* scroll progress bar and count-up numbers */
(function () {
  var bar = document.querySelector('.progress i');
  if (bar) {
    var tick = false;
    var upd = function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, window.scrollY / h) : 0) + ')';
      tick = false;
    };
    window.addEventListener('scroll', function () { if (!tick) { tick = true; window.requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nums = document.querySelectorAll('[data-count]');
  if (!nums.length || reduce || !('IntersectionObserver' in window)) { return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) { return; }
      var el = en.target, to = parseInt(el.getAttribute('data-count'), 10), from = parseInt(el.getAttribute('data-from') || '0', 10), t0 = null;
      io.unobserve(el);
      var step = function (ts) {
        if (!t0) { t0 = ts; }
        var p = Math.min(1, (ts - t0) / 1300), e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(from + (to - from) * e);
        if (p < 1) { window.requestAnimationFrame(step); }
      };
      window.requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  nums.forEach(function (n) { io.observe(n); });
})();
