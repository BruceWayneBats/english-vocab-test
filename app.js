/* Интерфейс тренажёра: главный экран, прохождение, итоги, словарь. */
(function () {
  'use strict';

  var E = window.VocabEngine;
  var STORE = 'eng-vocab-test-v1';
  var LENS = [{ v: 'all', t: 'Весь словарь' }, { v: '50', t: '50 вопросов' }, { v: '20', t: '20 вопросов' }];
  var KIND = { en2ru: 'Перевод', ru2en: 'Обратный перевод', gap: 'Вставка', ctx: 'В контексте' };

  var state = load();
  var view = 'test';
  var screen = state.run && state.run.done ? 'result' : 'home';
  var dict = { q: '', sec: 'all' };
  var demo = null;

  /* — утилиты — */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function plural(n, f) {
    var a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return f[2];
    if (b > 1 && b < 5) return f[1];
    if (b === 1) return f[0];
    return f[2];
  }
  function pad(n, w) { var s = String(n); while (s.length < w) s = '0' + s; return s; }
  function fmtTime(ms) {
    var s = Math.round(ms / 1000), m = Math.floor(s / 60);
    s -= m * 60;
    return m ? m + ' мин ' + s + ' с' : s + ' с';
  }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }

  /* — сохранение — */
  function fresh() { return { v: E.version, settings: { sec: 'all', len: 'all' }, run: null, weak: {} }; }
  function load() {
    try {
      var raw = localStorage.getItem(STORE);
      if (!raw) return fresh();
      var s = JSON.parse(raw);
      if (!s || s.v !== E.version) return fresh();
      var f = fresh();
      if (s.settings) f.settings = s.settings;
      if (s.weak) f.weak = s.weak;
      if (s.run && s.run.qs && s.run.qs.length) f.run = s.run;
      return f;
    } catch (e) { return fresh(); }
  }
  function save() { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {} }

  /* — запуск и прохождение — */
  function runOpts() {
    var sec = state.settings.sec, len = state.settings.len;
    return { sections: sec === 'all' ? null : [sec], limit: len === 'all' ? 0 : +len };
  }
  function startRun(kind, o) {
    var qs = E.buildQuiz(o);
    if (!qs.length) return;
    state.run = { kind: kind, o: o, qs: qs, i: 0, picked: [], elapsed: 0, tick: Date.now(), done: false };
    save();
    view = 'test';
    screen = 'quiz';
    window.scrollTo(0, 0);
    render();
  }
  function resume() {
    var run = state.run;
    if (!run || run.done) return;
    run.tick = Date.now();
    screen = 'quiz';
    window.scrollTo(0, 0);
    render();
  }
  function score(run) {
    var ok = 0;
    for (var k = 0; k < run.qs.length; k++) if (run.picked[k] === run.qs[k].answer) ok++;
    return ok;
  }
  function answered(run) {
    var n = 0;
    for (var k = 0; k < run.picked.length; k++) if (run.picked[k] != null) n++;
    return n;
  }
  function tick() {
    var run = state.run, now = Date.now();
    run.elapsed += now - run.tick;
    run.tick = now;
  }
  function answer(i) {
    var run = state.run;
    if (!run || run.done || run.picked[run.i] != null) return;
    if (i < 0 || i >= run.qs[run.i].options.length) return;
    tick();
    run.picked[run.i] = i;
    save();
    renderQuiz();
    var nb = $('nextBtn');
    if (nb) nb.focus();
  }
  function next() {
    var run = state.run;
    if (!run || run.done || run.picked[run.i] == null) return;
    if (run.i + 1 >= run.qs.length) { finish(); return; }
    run.i++;
    save();
    renderQuiz();
    window.scrollTo(0, 0);
    var card = $('quizCard');
    if (card) card.focus({ preventScroll: true });
  }
  function finish() {
    var run = state.run, wrong = {}, right = {};
    tick();
    run.done = true;
    run.qs.forEach(function (q, k) {
      var m = run.picked[k] === q.answer ? right : wrong;
      m[q.entryId] = (m[q.entryId] || 0) + 1;
    });
    Object.keys(wrong).forEach(function (id) { state.weak[id] = (state.weak[id] || 0) + 1; });
    if (run.kind !== 'all') {
      Object.keys(right).forEach(function (id) { if (!wrong[id]) delete state.weak[id]; });
    }
    save();
    screen = 'result';
    window.scrollTo(0, 0);
    render();
  }
  function weakIds() { return Object.keys(state.weak).filter(function (id) { return E.byId[id]; }); }

  /* — общие куски разметки — */
  function sentenceHtml(s, mode) {
    var mid = mode === 'blank'
      ? '<span class="blank" aria-label="пропуск"></span>'
      : '<mark class="hl">' + esc(s.form) + '</mark>';
    return esc(s.pre) + mid + esc(s.post);
  }
  function promptHtml(q, revealed) {
    var h = '<div class="prompt">';
    if (q.type === 'en2ru') {
      h += '<p class="ask">Выберите перевод</p><p class="word">' + esc(q.word) + '</p>';
    } else if (q.type === 'ru2en') {
      h += '<p class="ask">Как это будет по-английски?</p><p class="word">' + esc(q.senseRu) + '</p>';
    } else if (q.type === 'gap') {
      h += '<p class="ask">Какое слово стоит на месте пропуска?</p>' +
        '<p class="sentence">' + sentenceHtml(q.sentence, revealed ? 'fill' : 'blank') + '</p>' +
        '<p class="note">Форма слова в предложении может отличаться.</p>';
    } else {
      h += '<p class="ask">Что означает <b>' + esc(q.word) + '</b> в этом предложении?</p>' +
        '<p class="sentence">' + sentenceHtml(q.sentence, 'fill') + '</p>';
    }
    return h + '</div>';
  }
  function optionsHtml(q, picked) {
    var h = '<div class="opts" role="group" aria-label="Варианты ответа">';
    q.options.forEach(function (t, i) {
      var cls = 'opt';
      if (picked != null) cls += i === q.answer ? ' is-ok' : i === picked ? ' is-bad' : ' is-mute';
      h += '<button type="button" class="' + cls + '" data-i="' + i + '"' + (picked == null ? '' : ' disabled') + '>' +
        '<span class="key">' + (i + 1) + '</span><span class="txt">' + esc(t) + '</span></button>';
    });
    return h + '</div>';
  }
  function explainHtml(q) {
    var x = q.explain, multi = x.senses.length > 1;
    var h = '<div class="explain" aria-live="polite"><p class="explain-head"><b>' + esc(x.word) + '</b><span>' + esc(x.ru) + '</span></p>';
    if (x.senses.some(function (s) { return s.pre != null; })) {
      h += '<ul class="explain-list">';
      x.senses.forEach(function (s) {
        if (s.pre == null) return;
        h += '<li>' + (multi ? '<span class="tr">' + esc(s.ru) + '</span>' : '') +
          '<span class="ex">' + esc(s.pre) + '<mark class="hl">' + esc(s.form) + '</mark>' + esc(s.post) + '</span></li>';
      });
      h += '</ul>';
    }
    return h + '</div>';
  }
  function cardHtml(q, picked, head, id) {
    var h = '<article class="card"' + (id ? ' id="' + id + '"' : '') + ' tabindex="-1">' + head;
    if (picked != null) {
      h += '<span class="stamp ' + (picked === q.answer ? 'ok' : 'bad') + '">' + (picked === q.answer ? 'Верно' : 'Ошибка') + '</span>';
    }
    h += promptHtml(q, picked != null) + optionsHtml(q, picked);
    if (picked != null) h += explainHtml(q);
    return h + '<span class="hole" aria-hidden="true"></span></article>';
  }
  function chip(v, t, on, kind) {
    return '<button type="button" class="chip' + (on ? ' is-on' : '') + '" data-' + kind + '="' + esc(v) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(t) + '</button>';
  }

  /* — шапка — */
  function renderHeader() {
    var tabs = document.querySelectorAll('.tab');
    for (var i = 0; i < tabs.length; i++) {
      var on = tabs[i].getAttribute('data-nav') === view;
      tabs[i].classList.toggle('is-active', on);
      if (on) tabs[i].setAttribute('aria-current', 'page'); else tabs[i].removeAttribute('aria-current');
    }
    var run = state.run;
    var show = view === 'test' && screen === 'quiz' && run && !run.done;
    $('ribbon').hidden = !show;
    if (!show) return;
    var done = answered(run);
    $('rbNo').textContent = run.i + 1;
    $('rbTotal').textContent = run.qs.length;
    $('rbBar').style.width = (done / run.qs.length * 100) + '%';
    $('rbOk').textContent = score(run);
    $('rbBad').textContent = done - score(run);
  }

  /* — главный экран — */
  function renderHome() {
    if (!demo) demo = { q: E.demoQuestion(), picked: null };
    var o = runOpts();
    var n = Math.min(E.countQuestions(o), o.limit || Infinity);
    var run = state.run, weak = weakIds();
    var h = '<div class="home"><div class="home-text">';
    h += '<p class="eyebrow">Полякова · Методическое пособие 9–11</p>';
    h += '<h1>' + E.count + ' английских слов одним тестом</h1>';
    h += '<p class="lead">Вопросы и варианты перемешиваются при каждом запуске, а среди вариантов попадаются похожие слова. Ответ виден сразу, ошибки собираются в конце.</p>';
    h += '<div class="setup">';
    h += '<div class="setup-row"><span class="setup-label">Раздел</span><div class="chips">' + chip('all', 'Все разделы', state.settings.sec === 'all', 'sec');
    E.sections.forEach(function (s) { h += chip(s.id, s.title, state.settings.sec === s.id, 'sec'); });
    h += '</div></div>';
    h += '<div class="setup-row"><span class="setup-label">Длина</span><div class="chips">';
    LENS.forEach(function (l) { h += chip(l.v, l.t, String(state.settings.len) === l.v, 'len'); });
    h += '</div></div>';
    h += '<div class="setup-actions"><button type="button" class="btn" id="startBtn">Начать тест · ' + n + ' ' + plural(n, ['вопрос', 'вопроса', 'вопросов']) + '</button>';
    if (weak.length) h += '<button type="button" class="btn btn-quiet" id="weakBtn">Слабые места · ' + weak.length + '</button>';
    h += '</div>';
    if (run && !run.done) {
      h += '<p class="resume">Незаконченный тест: ' + answered(run) + ' из ' + run.qs.length +
        ' · <button type="button" class="link" id="resumeBtn">продолжить</button>' +
        ' · <button type="button" class="link" id="dropBtn">сбросить</button></p>';
    }
    h += '</div></div>';
    h += '<div class="home-demo"><p class="demo-cap">Пример карточки</p>' +
      cardHtml(demo.q, demo.picked, '<div class="card-head"><span class="card-no">№ 001</span><span class="card-kind">' + KIND[demo.q.type] + '</span></div>') +
      '<button type="button" class="link" id="demoNext">ещё пример</button></div>';
    h += '</div>';
    $('viewTest').innerHTML = h;
  }

  /* — прохождение — */
  function renderQuiz() {
    var run = state.run;
    if (!run || run.done) { screen = 'home'; render(); return; }
    var q = run.qs[run.i], picked = run.picked[run.i];
    var head = '<div class="card-head"><span class="card-no">№ ' + pad(run.i + 1, 3) + '</span><span class="card-kind">' + KIND[q.type] + '</span></div>';
    var h = '<div class="quiz">' + cardHtml(q, picked, head, 'quizCard');
    if (picked != null) {
      h += '<div class="next-row"><span class="kbd-hint">Enter — дальше</span><button type="button" class="btn" id="nextBtn">' +
        (run.i + 1 >= run.qs.length ? 'К результатам' : 'Дальше') + '</button></div>';
    } else {
      h += '<p class="kbd-hint center">1–4 — выбрать ответ</p>';
    }
    h += '</div>';
    $('viewTest').innerHTML = h;
    var card = $('quizCard');
    if (card) card.classList.add('in');
    renderHeader();
  }

  /* — итоги — */
  function renderResult() {
    var run = state.run;
    if (!run || !run.done) { screen = 'home'; renderHome(); return; }
    var total = run.qs.length, ok = score(run), pct = Math.round(ok / total * 100);
    var missed = [];
    run.qs.forEach(function (q, k) { if (run.picked[k] !== q.answer) missed.push({ q: q, picked: run.picked[k] }); });
    var verdict = pct >= 90 ? ['Отлично', 'ok'] : pct >= 75 ? ['Хорошо', 'ok'] : pct >= 55 ? ['Подтянуть слова', 'mid'] : ['Начать сначала', 'bad'];
    var ids = uniq(missed.map(function (m) { return m.q.entryId; }));
    var h = '<div class="result"><article class="card"><div class="card-head"><span class="card-no">Итог</span></div>';
    h += '<span class="stamp big ' + verdict[1] + '">' + verdict[0] + '</span>';
    h += '<div class="result-score"><b>' + ok + '</b><span>из ' + total + '</span></div>';
    h += '<p class="result-label">' + pct + '% верных ответов · ' + fmtTime(run.elapsed) + '</p>';
    h += '<div class="result-actions"><button type="button" class="btn" id="againBtn">Пройти ещё раз</button>';
    if (ids.length) h += '<button type="button" class="btn btn-quiet" id="mistakesBtn">Только ошибки · ' + ids.length + '</button>';
    h += '<button type="button" class="btn btn-quiet" id="toDictBtn">Открыть словарь</button></div>';
    h += '<span class="hole" aria-hidden="true"></span></article>';
    h += '<section class="mistakes"><h2 class="h2">' + (missed.length ? 'Ошибки · ' + missed.length : 'Ошибок нет') + '</h2>';
    missed.forEach(function (m) {
      var q = m.q;
      h += '<article class="miss"><p class="miss-word"><b>' + esc(q.explain.word) + '</b><span>' + esc(q.explain.ru) + '</span></p>';
      if (q.type === 'ctx') h += '<p class="miss-ctx">' + sentenceHtml(q.sentence, 'fill') + '</p>';
      h += '<p class="miss-yours">Ваш ответ: <span>' + esc(q.options[m.picked]) + '</span> · верно: <b>' + esc(q.options[q.answer]) + '</b></p></article>';
    });
    h += '</section></div>';
    $('viewTest').innerHTML = h;
  }

  /* — словарь — */
  function renderDict() {
    var h = '<div class="dict"><div class="dict-tools">';
    h += '<label class="search"><input type="search" id="dictSearch" placeholder="Слово или перевод" value="' + esc(dict.q) + '" autocomplete="off" spellcheck="false" aria-label="Поиск по словарю">' +
      '<button type="button" class="search-clear" id="dictClear"' + (dict.q ? '' : ' hidden') + ' aria-label="Очистить поиск">×</button></label>';
    h += '<div class="chips">' + chip('all', 'Все', dict.sec === 'all', 'dsec');
    E.sections.forEach(function (s) { h += chip(s.id, s.title, dict.sec === s.id, 'dsec'); });
    h += '</div></div><div id="dictList"></div></div>';
    $('viewDict').innerHTML = h;
    renderDictList();
  }
  function renderDictList() {
    var q = dict.q.trim().toLowerCase(), total = 0, shown = 0, h = '';
    E.sections.forEach(function (s) {
      if (dict.sec !== 'all' && dict.sec !== s.id) return;
      var items = s.items.map(function (it, i) { return E.byId[s.id + '-' + (i + 1)]; }).filter(function (e) {
        total++;
        if (!q) return true;
        var hay = (e.en + ' ' + e.ru + ' ' + e.senses.map(function (x) { return x.ex ? x.ex.pre + ' ' + x.ex.post : ''; }).join(' ')).toLowerCase();
        return hay.indexOf(q) >= 0;
      });
      if (!items.length) return;
      shown += items.length;
      h += '<section class="dict-sec"><h2 class="h2">' + esc(s.title) + (s.theme ? ' <small>' + esc(s.theme) + '</small>' : '') +
        '<span class="dict-n">' + items.length + '</span></h2>';
      items.forEach(function (e) {
        h += '<article class="entry"><h3 class="entry-en">' + esc(e.label) + '</h3><p class="entry-ru">' + esc(e.ru) + '</p>';
        e.ex.senses.forEach(function (x) {
          if (x.pre == null) return;
          h += '<p class="entry-ex">' + esc(x.pre) + '<mark class="hl">' + esc(x.form) + '</mark>' + esc(x.post) + '</p>';
        });
        h += '</article>';
      });
      h += '</section>';
    });
    var count = shown === total ? total + ' ' + plural(total, ['слово', 'слова', 'слов']) : 'Найдено ' + shown + ' из ' + total;
    $('dictList').innerHTML = '<p class="dict-count">' + count + '</p>' + (h || '<p class="empty">Ничего не нашлось. Попробуйте другое слово.</p>');
  }

  /* — сборка — */
  function render() {
    renderHeader();
    $('viewTest').hidden = view !== 'test';
    $('viewDict').hidden = view !== 'dict';
    if (view === 'dict') { renderDict(); return; }
    if (screen === 'quiz') renderQuiz();
    else if (screen === 'result') renderResult();
    else renderHome();
  }
  function navigate(v) {
    if (v !== 'test' && v !== 'dict') return;
    view = v;
    window.scrollTo(0, 0);
    render();
  }

  /* — события — */
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    var el;
    if ((el = t.closest('[data-nav]'))) { navigate(el.getAttribute('data-nav')); return; }
    if ((el = t.closest('.opt'))) {
      var i = +el.getAttribute('data-i');
      if (el.closest('.home-demo')) { demo.picked = i; renderHome(); } else { answer(i); }
      return;
    }
    if ((el = t.closest('[data-sec]'))) { state.settings.sec = el.getAttribute('data-sec'); save(); renderHome(); return; }
    if ((el = t.closest('[data-len]'))) { state.settings.len = el.getAttribute('data-len'); save(); renderHome(); return; }
    if ((el = t.closest('[data-dsec]'))) { dict.sec = el.getAttribute('data-dsec'); renderDict(); return; }
    var btn = t.closest('button');
    if (!btn) return;
    var run = state.run;
    switch (btn.id) {
      case 'startBtn': startRun('all', runOpts()); break;
      case 'weakBtn': startRun('weak', { only: weakIds(), title: 'Слабые места' }); break;
      case 'resumeBtn': resume(); break;
      case 'dropBtn': state.run = null; save(); render(); break;
      case 'nextBtn': next(); break;
      case 'againBtn': startRun(run.kind, run.o); break;
      case 'mistakesBtn':
        startRun('mistakes', {
          only: uniq(run.qs.filter(function (q, k) { return run.picked[k] !== q.answer; }).map(function (q) { return q.entryId; })),
          title: 'Работа над ошибками'
        });
        break;
      case 'toDictBtn': navigate('dict'); break;
      case 'demoNext': demo = { q: E.demoQuestion(true), picked: null }; renderHome(); break;
      case 'dictClear':
        dict.q = '';
        $('dictSearch').value = '';
        $('dictClear').hidden = true;
        renderDictList();
        $('dictSearch').focus();
        break;
    }
  });

  document.addEventListener('input', function (ev) {
    if (!ev.target || ev.target.id !== 'dictSearch') return;
    dict.q = ev.target.value;
    $('dictClear').hidden = !dict.q;
    renderDictList();
  });

  document.addEventListener('keydown', function (ev) {
    if (view !== 'test' || screen !== 'quiz') return;
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    var tag = ev.target && ev.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    var run = state.run;
    if (!run || run.done) return;
    if (run.picked[run.i] == null) {
      if (/^[1-4]$/.test(ev.key)) { ev.preventDefault(); answer(+ev.key - 1); }
    } else if (tag !== 'BUTTON') {
      if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'ArrowRight') { ev.preventDefault(); next(); }
    }
  });

  $('brandN').textContent = E.count;
  render();
})();
