/* Движок теста: собирает вопросы с вариантами из словаря. Без DOM — работает и в браузере, и в Node. */
(function (root) {
  'use strict';

  var VERSION = '2026-12-25-1';
  var SECTIONS = root.VOCAB_SECTIONS || [];
  var TRAPS = root.VOCAB_TRAPS || [];

  var FUNC = {
    'nevertheless': 1, 'almost': 1, 'during': 1, 'usually': 1, 'after': 1, 'between': 1, 'towards': 1,
    'as long as': 1, 'so that': 1, 'early': 1, 'quite': 1, 'therefore': 1, 'until': 1, 'according to': 1,
    'even': 1, 'as well as': 1, 'always': 1, 'especially': 1, 'outwards': 1, 'as a matter of fact': 1
  };
  var ADJ = {
    'primary': 1, 'broad': 1, 'foreign': 1, 'latest': 1, 'former': 1, 'common': 1, 'important': 1,
    'essential': 1, 'necessary': 1, 'possible': 1, 'free': 1, 'hard': 1, 'distinct': 1, 'prominent': 1,
    'mild': 1, 'humid': 1, 'moderating': 1, 'mountainous': 1, 'insular': 1, 'legislative': 1,
    'executive': 1, 'judicial': 1, 'arbitrary': 1, 'each': 1, 'other': 1, 'only': 1
  };
  /* Служебные слова, которые не участвуют в сравнении переводов.
     «до» и «не» оставлены: для некоторых слов это весь перевод. */
  var STOP = {
    'to': 1, 'the': 1, 'a': 1, 'an': 1, 'of': 1, 'in': 1, 'on': 1, 'and': 1, 'or': 1,
    'в': 1, 'на': 1, 'по': 1, 'к': 1, 'с': 1, 'из': 1, 'за': 1, 'или': 1, 'и': 1,
    'а': 1, 'б': 1, 'что': 1, 'как': 1, 'для': 1, 'кто': 1, 'л': 1, 'чего': 1, 'чему': 1,
    'кого': 1, 'кому': 1, 'то': 1, 'же': 1, 'так': 1, 'все': 1, 'при': 1, 'от': 1, 'у': 1, 'о': 1,
    'об': 1, 'но': 1, 'да': 1, 'ни': 1, 'это': 1
  };

  function norm(s) {
    return String(s).toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9]+/g, ' ').trim();
  }
  function contentTokens(s) {
    return norm(s).split(' ').filter(function (t) { return t.length > 1 && !STOP[t]; });
  }
  function sharesTokens(a, b) {
    for (var i = 0; i < a.length; i++) if (b.indexOf(a[i]) >= 0) return true;
    return false;
  }
  /* Переводы «пересекаются», если один целиком входит в другой: такие варианты нельзя ставить рядом. */
  function overlap(a, b) {
    var A = contentTokens(a), B = contentTokens(b);
    var aInB = A.every(function (t) { return B.indexOf(t) >= 0; });
    var bInA = B.every(function (t) { return A.indexOf(t) >= 0; });
    return aInB || bInA;
  }
  function posOf(en) {
    var k = en.toLowerCase();
    if (/^to /.test(k)) return 'v';
    if (FUNC[k]) return 'f';
    if (ADJ[k]) return 'a';
    return 'n';
  }
  function hasCyr(s) { return /[а-яё]/i.test(s); }

  function parseExample(ex) {
    if (!ex) return null;
    var m = /___(\{([^}]*)\})?/.exec(ex);
    if (!m) return { pre: ex, post: '', form: null, blank: false };
    return { pre: ex.slice(0, m.index), post: ex.slice(m.index + m[0].length), form: m[2] || null, blank: true };
  }
  function defaultForm(w) {
    return w.replace(/^to /, '').replace(/\s*\([^)]*\)/g, '').trim();
  }

  /* — словарь в плоский список — */
  var entries = [];
  var byId = {};
  var byEn = {};
  var byW = {};

  SECTIONS.forEach(function (sec) {
    sec.items.forEach(function (it, i) {
      var en = it[0];
      var raw = it[1];
      var q = it[3] || null;
      var multi = typeof raw !== 'string';
      var rawSenses = multi ? raw : [[raw, it[2] || null, it[4] || null]];
      var senses = rawSenses.map(function (s) {
        var w = en, ru, ex, gapD;
        if (hasCyr(s[0])) { ru = s[0]; ex = s[1] || null; gapD = s[2] || null; }
        else { w = s[0]; ru = s[1]; ex = s[2] || null; gapD = s[3] || null; }
        return { w: w, ru: ru, ruQ: (!multi && q) ? q : ru, ex: parseExample(ex), gapD: gapD };
      });
      var seenW = {};
      var label = senses.map(function (s) { return s.w; }).filter(function (w) {
        if (seenW[w]) return false; seenW[w] = 1; return true;
      }).join(' / ');
      var ruFull = senses.map(function (s) { return s.ru; }).join('; ');
      var e = {
        id: sec.id + '-' + (i + 1), sec: sec.id, n: i + 1, en: en, label: label, pos: posOf(en),
        senses: senses, ru: ruFull, ruQ: q || ruFull,
        key: norm(en) + '|' + norm(ruFull),
        tokEn: contentTokens(en), tokRu: contentTokens(ruFull)
      };
      e.ex = explainOf(e);
      entries.push(e);
      byId[e.id] = e;
      (byEn[en] = byEn[en] || []).push(e);
      senses.forEach(function (s) { (byW[s.w] = byW[s.w] || []).push(e); });
    });
  });

  var trap = {};
  TRAPS.forEach(function (g) {
    g.forEach(function (a) {
      g.forEach(function (b) { if (a !== b) (trap[a] = trap[a] || {})[b] = 1; });
    });
  });

  function related(a, b) {
    var s = 0;
    if (a.sec === b.sec) s += 1.5;
    if (a.pos === b.pos) s += 1;
    if (trap[a.en] && trap[a.en][b.en]) s += 2.5;
    if (sharesTokens(a.tokEn, b.tokEn)) s += 2;
    if (sharesTokens(a.tokRu, b.tokRu)) s += 2;
    return s;
  }

  function shuffle(a, rnd) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* Слово по написанию: сначала точное совпадение, потом форма из значения (например, «to aim»). */
  function resolve(headword, near) {
    var list = byEn[headword] || byW[headword] || [];
    for (var i = 0; i < list.length; i++) if (list[i].sec === near.sec) return list[i];
    return list[0] || null;
  }

  /* Форма слова, под которой оно записано в словаре: у многозначных статей свои формы («aim» и «to aim»). */
  function senseWord(e, headword) {
    for (var i = 0; i < e.senses.length; i++) if (e.senses[i].w === headword) return e.senses[i].w;
    return headword;
  }

  /* Отвлекающие: чем сильнее слово похоже на нужное, тем выше шанс попасть в варианты.
     Рядом не ставятся слова, перевод которых целиком входит в правильный или наоборот. */
  function pickDistractors(target, refRu, n, rnd, byLabel) {
    var cands = [], rest = [];
    entries.forEach(function (e) {
      if (e.id === target.id || e.key === target.key) return;
      var s = related(target, e) + rnd() * 2.4;
      if (overlap(refRu, e.ruQ)) rest.push({ e: e, s: s }); else cands.push({ e: e, s: s });
    });
    cands.sort(function (a, b) { return b.s - a.s; });
    rest.sort(function (a, b) { return b.s - a.s; });
    var out = [], seen = {}, i;
    for (i = 0; i < cands.length && out.length < n; i++) {
      var text = byLabel ? cands[i].e.label : cands[i].e.ruQ;
      if (seen[text]) continue;
      seen[text] = 1;
      out.push(cands[i].e);
    }
    /* Страховка: если подходящих слов не хватило, добираем без проверки пересечений. */
    for (i = 0; i < rest.length && out.length < n; i++) {
      var t2 = byLabel ? rest[i].e.label : rest[i].e.ruQ;
      if (seen[t2]) continue;
      seen[t2] = 1;
      out.push(rest[i].e);
    }
    return out;
  }

  function explainOf(e) {
    return {
      word: e.label,
      ru: e.ru,
      senses: e.senses.map(function (s) {
        return { ru: s.ru, pre: s.ex ? s.ex.pre : null, form: s.ex ? (s.ex.form || defaultForm(s.w)) : null, post: s.ex ? s.ex.post : '' };
      })
    };
  }

  function pack(type, e, extra, opts) {
    var q = {
      id: e.id + ':' + type + (extra.senseIndex != null ? ':' + extra.senseIndex : ''),
      entryId: e.id, type: type, word: extra.word || e.label, ru: e.ru,
      senseRu: extra.senseRu || null, senseIndex: extra.senseIndex != null ? extra.senseIndex : null,
      sentence: extra.sentence || null,
      options: opts.map(function (o) { return o.t; }),
      answer: opts.findIndex(function (o) { return o.ok; }),
      explain: explainOf(e)
    };
    return q;
  }

  function makeEn2Ru(e, rnd, fixed) {
    var ds = fixed
      ? fixed.map(function (h) { return resolve(h, e); }).filter(Boolean)
      : pickDistractors(e, e.ruQ, 3, rnd, false);
    var opts = [{ t: e.ruQ, ok: true }].concat(ds.slice(0, 3).map(function (d) { return { t: d.ruQ, ok: false }; }));
    return pack('en2ru', e, {}, shuffle(opts, rnd));
  }

  function makeRu2En(e, rnd) {
    var i = Math.floor(rnd() * e.senses.length);
    var s = e.senses[i];
    var ds = pickDistractors(e, s.ruQ, 3, rnd, true);
    var opts = [{ t: e.label, ok: true }].concat(ds.map(function (d) { return { t: d.label, ok: false }; }));
    return pack('ru2en', e, { senseRu: s.ruQ, senseIndex: i }, shuffle(opts, rnd));
  }

  function gapSenses(e) {
    return e.senses.filter(function (s) { return s.ex && s.ex.blank && s.gapD && s.gapD.length >= 3; });
  }

  function makeGap(e, rnd) {
    var list = gapSenses(e);
    var s = list[Math.floor(rnd() * list.length)];
    var opts = [{ t: s.w, ok: true }], seen = {};
    seen[s.w] = 1;
    var heads = shuffle(s.gapD.slice(), rnd);
    for (var i = 0; i < heads.length && opts.length < 4; i++) {
      var d = resolve(heads[i], e);
      if (!d || d.id === e.id) continue;
      var t = senseWord(d, heads[i]);
      if (seen[t]) continue;
      seen[t] = 1;
      opts.push({ t: t, ok: false });
    }
    return pack('gap', e, {
      word: s.w,
      sentence: { pre: s.ex.pre, post: s.ex.post, form: s.ex.form || defaultForm(s.w) }
    }, shuffle(opts, rnd));
  }

  function makeCtx(e, i, rnd) {
    var s = e.senses[i];
    var opts = e.senses.map(function (x, k) { return { t: x.ruQ, ok: k === i }; });
    var need = 4 - opts.length;
    if (need > 0) {
      var cands = [];
      entries.forEach(function (d) {
        if (d.id === e.id || d.key === e.key) return;
        /* Берём одно значение чужого слова: склейка «возраст; век» среди вариантов только мешает. */
        var text = d.senses[Math.floor(rnd() * d.senses.length)].ruQ;
        if (e.senses.some(function (x) { return overlap(x.ruQ, text); })) return;
        cands.push({ t: text, s: related(e, d) + rnd() * 2.4 });
      });
      cands.sort(function (a, b) { return b.s - a.s; });
      var seen = {};
      e.senses.forEach(function (x) { seen[x.ruQ] = 1; });
      for (var k = 0; k < cands.length && need > 0; k++) {
        var t = cands[k].t;
        if (seen[t]) continue;
        seen[t] = 1;
        opts.push({ t: t, ok: false });
        need--;
      }
    }
    return pack('ctx', e, {
      word: s.w, senseRu: s.ru, senseIndex: i,
      sentence: { pre: s.ex.pre, post: s.ex.post, form: s.ex.form || defaultForm(s.w) }
    }, shuffle(opts, rnd));
  }

  function select(opts) {
    opts = opts || {};
    var seen = {};
    return entries.filter(function (e) {
      if (opts.sections && opts.sections.indexOf(e.sec) < 0) return false;
      if (opts.only && opts.only.indexOf(e.id) < 0) return false;
      if (seen[e.key]) return false;
      seen[e.key] = 1;
      return true;
    });
  }

  function countQuestions(opts) {
    var n = 0;
    select(opts).forEach(function (e) {
      n += 1;
      if (e.senses.length > 1) e.senses.forEach(function (s) { if (s.ex && s.ex.blank) n++; });
    });
    return n;
  }

  /* Один большой тест: каждому слову — вопрос на перевод, многозначным — ещё и на каждое значение в контексте. */
  function buildQuiz(opts) {
    opts = opts || {};
    var rnd = opts.rnd || Math.random;
    var pool = shuffle(select(opts), rnd);
    var W = { en2ru: 1, ru2en: 1, gap: 3 };
    var used = { en2ru: 0, ru2en: 0, gap: 0 };
    var qs = [];

    pool.forEach(function (e) {
      var avail = ['en2ru', 'ru2en'];
      if (gapSenses(e).length) avail.push('gap');
      var best = avail[0], bestScore = Infinity;
      avail.forEach(function (t) {
        var sc = used[t] / W[t] + rnd() * 0.01;
        if (sc < bestScore) { bestScore = sc; best = t; }
      });
      used[best]++;
      qs.push(best === 'gap' ? makeGap(e, rnd) : best === 'ru2en' ? makeRu2En(e, rnd) : makeEn2Ru(e, rnd));
      if (e.senses.length > 1) {
        e.senses.forEach(function (s, i) { if (s.ex && s.ex.blank) qs.push(makeCtx(e, i, rnd)); });
      }
    });

    shuffle(qs, rnd);
    if (opts.limit && qs.length > opts.limit) qs = qs.slice(0, opts.limit);
    return qs;
  }

  /* Пример карточки на главной: сначала простой перевод, по кнопке — случайный тип вопроса. */
  function demoQuestion(random) {
    var rnd = Math.random;
    if (!random) {
      return makeEn2Ru(resolve('to equip', { sec: 'p1' }), rnd, ['to produce', 'to build (built)', 'to develop']);
    }
    var any = entries[Math.floor(rnd() * entries.length)];
    var gapPool = entries.filter(function (e) { return gapSenses(e).length; });
    var roll = rnd();
    if (roll < 0.25) return makeEn2Ru(any, rnd);
    if (roll < 0.5) return makeRu2En(any, rnd);
    if (roll < 0.8) return makeGap(gapPool[Math.floor(rnd() * gapPool.length)], rnd);
    var multi = gapPool.filter(function (e) { return e.senses.length > 1; });
    var m = multi[Math.floor(rnd() * multi.length)];
    return makeCtx(m, Math.floor(rnd() * m.senses.length), rnd);
  }

  var api = {
    version: VERSION,
    sections: SECTIONS,
    entries: entries,
    byId: byId,
    byEn: byEn,
    resolve: resolve,
    count: entries.length,
    allQuestions: countQuestions({}),
    countQuestions: countQuestions,
    buildQuiz: buildQuiz,
    demoQuestion: demoQuestion,
    overlap: overlap
  };
  root.VocabEngine = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
