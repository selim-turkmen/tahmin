/* Tahmin Oyunu — deney akışı (Xiang, Dorst & Gershman 2025, Deney 1b replikasyonu).
   Giriş (kod) → açıklama → anlama kontrolü → 18 tur × (8 dönüş izle → 9. için olasılık çubuğu → renk seçimi) → bitiş. */
(function () {
  "use strict";
  var C = window.EXP_CONFIG, S = window.STRINGS, Store = window.Store, T = C.task;
  var LS_SESSION = "tg_session_v2";

  function $(s) { return document.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function lsGet(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function now() { return new Date().toISOString(); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  var lang = "tr";
  var state = null;      // oturum durumu (her adımda cihaza kaydedilir)
  var guard = false;     // oturum sürerken sayfadan çıkışta uyar
  var resumeCode = null;

  /* ---------- Metinler ---------- */
  function t(key, vars) {
    var s = (S[lang] && S[lang][key] != null) ? S[lang][key] : (S.tr[key] != null ? S.tr[key] : key);
    if (typeof s === "string" && vars) s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
    return s;
  }
  function applyI18n() {
    document.documentElement.lang = lang;
    document.title = t("appTitle");
    $$("[data-i]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i")); });
    $$("[data-ip]").forEach(function (el) {
      el.textContent = "";
      [].concat(t(el.getAttribute("data-ip"))).forEach(function (p) {
        var e = document.createElement("p"); e.textContent = p; el.appendChild(e);
      });
    });
    $$(".lang button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang)); });
    if (resumeCode) $("#resume-text").textContent = t("resumeText", { code: resumeCode });
    if (state && !$("#s-check").hidden) Check.render();
    if (state && !$("#s-task").hidden) Task.relabel();
  }

  function show(id) {
    $$(".screen").forEach(function (s) { s.hidden = s.id !== id; });
    window.scrollTo(0, 0);
  }
  function save() { if (state) lsSet(LS_SESSION, state); }

  /* ---------- Rastgelelik: her dönüş bağımsız, P(kırmızı) = T.pRed ---------- */
  function rand01() {
    try {
      var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296;
    } catch (e) { return Math.random(); }
  }
  function draw() { return rand01() < T.pRed ? "R" : "B"; }
  function makeSequences() {
    var seqs = [], next = "";
    for (var i = 0; i < T.trials; i++) {
      var s = "";
      for (var j = 0; j < T.drawsPerTrial; j++) s += draw();
      seqs.push(s); next += draw();      // 9. dönüşün sonucu (yalnızca showOutcome açıksa gösterilir)
    }
    return { seqs: seqs, next: next };
  }
  function terminal(seq) {               // son rengin art arda kaç kez geldiği
    var last = seq[seq.length - 1], len = 0;
    for (var i = seq.length - 1; i >= 0 && seq[i] === last; i--) len++;
    return { color: last === "R" ? "red" : "black", len: len };
  }

  /* ---------- Karar sayacı (config.timer.decisionSeconds > 0 ise) ---------- */
  var Timer = (function () {
    var t0 = 0, iv = null, cb = null, running = false, total = 0, alarmAt = 0;
    var box = $("#timer"), fill = $("#timer-fill"), num = $("#timer-num");
    function enabled() { return C.timer && C.timer.decisionSeconds > 0; }
    function tick() {
      var rem = Math.max(0, total - (performance.now() - t0));
      fill.style.transform = "scaleX(" + (rem / total).toFixed(4) + ")";
      num.textContent = String(Math.ceil(rem / 1000));
      document.body.classList.toggle("alarm", rem <= alarmAt);
      if (rem <= 0) { var f = cb; stop(); if (f) f(); }
    }
    function start(onTimeout) {
      stop();
      t0 = performance.now(); running = true;
      if (!enabled()) return;
      total = C.timer.decisionSeconds * 1000;
      alarmAt = C.timer.alarmSeconds * 1000;
      cb = onTimeout;
      box.classList.add("on");
      tick();
      iv = setInterval(tick, 100);
    }
    function stop() {
      if (!running) return 0;
      clearInterval(iv); running = false; cb = null;
      document.body.classList.remove("alarm");
      box.classList.remove("on");
      return Math.round(performance.now() - t0);
    }
    return { start: start, stop: stop };
  })();

  /* ---------- Rulet çarkı (SVG) ---------- */
  function wheelSVG(id) {
    var N = 36, r1 = 58, r2 = 88, out = "", i;
    function P(r, a) { var d = a * Math.PI / 180; return (r * Math.sin(d)).toFixed(2) + " " + (-r * Math.cos(d)).toFixed(2); }
    var defs = '<defs>' +
      '<radialGradient id="' + id + 'w" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#6b4527"/><stop offset="1" stop-color="#2a170b"/></radialGradient>' +
      '<linearGradient id="' + id + 'b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1d48c"/><stop offset=".5" stop-color="#b8913f"/><stop offset="1" stop-color="#6e5222"/></linearGradient>' +
      '</defs>';
    out += '<circle r="99" fill="#24140a"/><circle r="96" fill="url(#' + id + 'w)"/>';
    out += '<circle r="' + (r2 + 1.5) + '" fill="none" stroke="url(#' + id + 'b)" stroke-width="3"/>';
    for (i = 0; i < N; i++) {
      var a0 = i * 10, a1 = a0 + 10;
      out += '<path d="M' + P(r1, a0) + 'L' + P(r2, a0) + 'A' + r2 + ' ' + r2 + ' 0 0 1 ' + P(r2, a1) +
        'L' + P(r1, a1) + 'A' + r1 + ' ' + r1 + ' 0 0 0 ' + P(r1, a0) + 'Z" fill="' + (i % 2 ? "#161616" : "#b3172c") + '"/>';
    }
    for (i = 0; i < N; i++) out += '<path d="M' + P(r1, i * 10) + 'L' + P(r2, i * 10) + '" stroke="#d6b56b" stroke-width=".7"/>';
    out += '<circle r="' + r1 + '" fill="url(#' + id + 'w)" stroke="url(#' + id + 'b)" stroke-width="2"/>';
    out += '<circle r="44" fill="none" stroke="rgba(214,181,107,.35)" stroke-width=".8"/>';
    for (i = 0; i < 4; i++) {
      var a = i * 45;
      out += '<path d="M' + P(34, a) + 'L' + P(34, a + 180) + '" stroke="url(#' + id + 'b)" stroke-width="3.2" stroke-linecap="round"/>';
      out += '<circle cx="' + P(34, a).split(" ")[0] + '" cy="' + P(34, a).split(" ")[1] + '" r="3.6" fill="#e6c77d"/>';
      out += '<circle cx="' + P(34, a + 180).split(" ")[0] + '" cy="' + P(34, a + 180).split(" ")[1] + '" r="3.6" fill="#e6c77d"/>';
    }
    out += '<circle r="13" fill="url(#' + id + 'b)" stroke="#5a4520" stroke-width="1"/><circle r="4.5" fill="#f3e2b0"/>';
    return '<svg viewBox="-100 -100 200 200" aria-hidden="true">' + defs + out + '</svg>';
  }

  /* Defne çelengi (bitiş ekranı) */
  function laurelSVG() {
    var R = 46, out = "", k;
    function leaf(x, y, rot) {
      return '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="4.6" ry="11" transform="rotate(' +
        rot.toFixed(1) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"/>';
    }
    for (k = 0; k < 8; k++) {                  // sol dal; sağ dal aynalanır
      var d = 112 + k * 17, th = d * Math.PI / 180, t2 = (d + 8) * Math.PI / 180;
      var ox = (R + 6) * Math.cos(th), oy = (R + 6) * Math.sin(th);
      var ix = (R - 6) * Math.cos(t2), iy = (R - 6) * Math.sin(t2);
      out += leaf(ox, oy, d - 30) + leaf(-ox, oy, -(d - 30));
      out += leaf(ix, iy, d + 38) + leaf(-ix, iy, -(d + 38));
    }
    function arc(s) {
      var a0 = 105 * Math.PI / 180, a1 = 245 * Math.PI / 180;
      return '<path d="M' + (s * R * Math.cos(a0)).toFixed(1) + ' ' + (R * Math.sin(a0)).toFixed(1) +
        ' A' + R + ' ' + R + ' 0 0 ' + (s > 0 ? 1 : 0) + ' ' + (s * R * Math.cos(a1)).toFixed(1) + ' ' + (R * Math.sin(a1)).toFixed(1) + '"/>';
    }
    return '<svg viewBox="-66 -62 132 124" aria-hidden="true">' +
      '<g fill="none" stroke="#a8873f" stroke-width="2" stroke-linecap="round">' + arc(1) + arc(-1) + '</g>' +
      '<g fill="#cfac62">' + out + '</g></svg>';
  }

  /* ---------- Giriş ---------- */
  function onStart(e) {
    e.preventDefault();
    var input = $("#code"), err = $("#code-err"), btn = $("#start");
    var code = input.value.trim();
    err.textContent = "";
    if (!new RegExp(C.codePattern).test(code)) { err.textContent = t("errFormat"); input.focus(); return; }
    btn.disabled = true; btn.textContent = t("checking");
    var sq = makeSequences();
    Store.register({
      code: code,
      lang: lang,
      sequences: sq.seqs.join(","),
      next_outcomes: sq.next,
      user_agent: navigator.userAgent.slice(0, 300),
      screen: window.innerWidth + "x" + window.innerHeight,
      client_started_at: now()
    }).then(function (res) {
      btn.disabled = false; btn.textContent = t("start");
      if (!res.ok) {
        err.textContent = res.reason === "taken" ? t("errTaken") : res.reason === "network" ? t("errNetwork") : t("errServer", { detail: res.detail });
        return;
      }
      state = { v: 2, code: code, lang: lang, seqs: sq.seqs, next: sq.next, step: "intro", trial: 0, checks: 0, plays: [] };
      save();
      begin();
    });
  }

  function begin() {
    lang = state.lang || lang;
    applyI18n();
    var chip = $("#code-chip"); chip.textContent = t("codeChip", { code: state.code }); chip.hidden = false;
    guard = true;
    document.body.classList.add("in-session");
    keepAwake();
    route();
  }
  function route() {
    if (state.step === "intro") return Intro.enter();
    if (state.step === "check") return Check.enter();
    if (state.step === "ready") return show("s-ready");
    if (state.step === "task") return Task.enter();
    finish();
  }
  function go(step) { state.step = step; save(); route(); }

  /* ---------- Açıklama ---------- */
  var Intro = {
    enter: function (note) {
      var n = $("#intro-note");
      n.hidden = !note; n.textContent = note || "";
      show("s-intro");
    }
  };
  $("#intro-go").addEventListener("click", function () { go("check"); });

  /* ---------- Anlama kontrolü (orijinal deneydeki gibi) ---------- */
  var Check = (function () {
    var order = {};                        // seçeneklerin karışık sırası (doğru cevap = 0. eleman)
    function shuffle(n) {
      var a = []; for (var i = 0; i < n; i++) a.push(i);
      for (var j = n - 1; j > 0; j--) { var k = Math.floor(rand01() * (j + 1)), x = a[j]; a[j] = a[k]; a[k] = x; }
      return a;
    }
    function render() {
      $$(".q-card").forEach(function (fs) {
        var q = fs.getAttribute("data-q"), opts = t(q + "a"), box = fs.querySelector(".opts");
        var picked = (fs.querySelector("input:checked") || {}).value;
        if (!order[q]) order[q] = shuffle(opts.length);
        fs.querySelector("legend").textContent = t(q);
        box.textContent = "";
        order[q].forEach(function (idx) {
          var lab = document.createElement("label"), inp = document.createElement("input"), sp = document.createElement("span");
          inp.type = "radio"; inp.name = q; inp.value = String(idx);
          if (picked === String(idx)) inp.checked = true;
          sp.textContent = opts[idx];
          lab.appendChild(inp); lab.appendChild(sp); box.appendChild(lab);
        });
      });
    }
    function submit(e) {
      e.preventDefault();
      var err = $("#check-err"), answers = {}, missing = false, wrong = false;
      $$(".q-card").forEach(function (fs) {
        var q = fs.getAttribute("data-q"), c = fs.querySelector("input:checked");
        if (!c) { missing = true; return; }
        answers[q] = c.value;
        if (c.value !== "0") wrong = true;
      });
      if (missing) { err.textContent = t("checkMissing"); return; }
      err.textContent = "";
      state.checks++;
      save();
      if (wrong) { order = {}; go("intro"); Intro.enter(t("checkWrong")); return; }
      go("ready");
    }
    $("#check-form").addEventListener("submit", submit);
    return {
      render: render,
      enter: function () {
        $$("#check-form input").forEach(function (i) { i.checked = false; });
        $("#check-err").textContent = "";
        render();
        show("s-check");
      }
    };
  })();
  $("#task-go").addEventListener("click", function () { go("task"); });

  /* ---------- Görev: 8 dönüş izle → olasılık çubuğu → renk seçimi ---------- */
  var Task = (function () {
    var sec = $("#s-task"), rotor = $("#rotor"), ball = $("#ball"), hist = $("#hist"), status = $("#t-status");
    var choices = $("#choices"), judge = $("#judge"), slider = $("#slider"), judgeGo = $("#judge-go"), judgeHint = $("#judge-hint");
    var rot = 0, locked = true, run = 0;
    var cur = null;   // bu turun çubuk yanıtı: { moved, pBlack, ms, timedOut }
    rotor.innerHTML = wheelSVG("rw");
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function pct(n) { return lang === "tr" ? "%" + n : n + "%"; }
    function renderSlider() {
      var v = parseInt(slider.value, 10);
      $("#p-red").textContent = pct(100 - v);
      $("#p-black").textContent = pct(v);
      slider.style.setProperty("--v", v + "%");
      slider.setAttribute("aria-valuetext", t("red") + " " + pct(100 - v) + ", " + t("black") + " " + pct(v));
    }
    // Çubuğa dokunmak (ya da tıklamak, klavyeyle odaklanıp tuşa basmak) yanıtı etkinleştirir;
    // hareket ettirmek zorunlu değil. Böylece %50'de bırakmak isteyen çubuğu oynatmak zorunda kalmaz.
    function onTouch() {
      if (!cur || cur.done || slider.disabled) return;
      cur.moved = true;
      judgeGo.disabled = false;
      judgeHint.textContent = t("judgeHint");
    }
    // %50'ye yapışma: parmakla kaydırırken %50'ye SNAP birimden yakın değer %50 olur.
    // Klavyede uygulanmaz (yoksa ok tuşuyla %50'den çıkılamazdı).
    // Dokunma payı: topuza basıp parmağını TAP_PX pikselden az oynatan kişi "dokunmuş" sayılır,
    // değer yerinde kalır. Çubuğun başka bir yerine bilerek dokunmak değeri yine oraya taşır.
    var SC = C.slider || {}, SNAP = SC.snapToCenter || 0, TAP_PX = SC.tapTolerancePx || 0;
    var pointerOn = false, wasCenter = true, onThumb = false, startX = 0, lastX = 0, startVal = 50;
    function xOf(e) { var p = e.touches && e.touches[0] ? e.touches[0] : e; return p.clientX || 0; }
    function thumbX() {
      var r = slider.getBoundingClientRect(), th = 44;
      return r.left + th / 2 + (parseInt(slider.value, 10) / 100) * (r.width - th);
    }
    function snap() {
      var v = parseInt(slider.value, 10);
      if (pointerOn && onThumb && TAP_PX > 0 && Math.abs(lastX - startX) < TAP_PX) { slider.value = startVal; v = startVal; }
      else if (pointerOn && SNAP > 0 && v !== 50 && Math.abs(v - 50) <= SNAP) { slider.value = 50; v = 50; }
      if (v === 50 && !wasCenter && pointerOn && navigator.vibrate) { try { navigator.vibrate(8); } catch (e) {} }
      wasCenter = v === 50;
    }
    function onSlide() {
      if (!cur || cur.done) return;
      onTouch();
      snap();
      renderSlider();
    }
    function pointerStart(e) {
      if (!pointerOn) {                     // pointerdown ile touchstart/mousedown aynı dokunuşta ikisi birden gelir
        pointerOn = true;
        startX = lastX = xOf(e);
        startVal = parseInt(slider.value, 10);
        onThumb = Math.abs(startX - thumbX()) <= 30;
      }
      onTouch();
    }
    function pointerMove(e) { if (pointerOn) lastX = xOf(e); }
    function pointerEnd() { if (pointerOn && cur && !cur.done) { snap(); renderSlider(); } pointerOn = false; }
    ["pointerdown", "mousedown", "touchstart"].forEach(function (ev) {
      slider.addEventListener(ev, pointerStart, ev === "touchstart" ? { passive: true } : false);
    });
    ["pointermove", "mousemove", "touchmove"].forEach(function (ev) {
      slider.addEventListener(ev, pointerMove, ev === "touchmove" ? { passive: true } : false);
    });
    ["pointerup", "pointercancel", "mouseup", "touchend", "touchcancel"].forEach(function (ev) {
      slider.addEventListener(ev, pointerEnd, ev.indexOf("touch") === 0 ? { passive: true } : false);
    });
    slider.addEventListener("keydown", function () { pointerOn = false; onTouch(); });
    slider.addEventListener("input", onSlide);
    slider.addEventListener("change", onSlide);
    slider.setAttribute("aria-label", t("judgeQ"));

    function renderHist(seq, shown, nextColor) {
      var html = "", n = T.drawsPerTrial;
      for (var i = 0; i < n; i++) {
        var c = i < shown ? seq[i] : "";
        html += '<i class="' + c + (i === shown - 1 ? " fresh" : "") + '"></i>';
      }
      var q = shown >= n;
      html += '<i class="nine' + (q ? " ask" : "") + (nextColor ? " " + nextColor + " fresh" : "") + '">' + (q && !nextColor ? "?" : "") + "</i>";
      hist.innerHTML = html;
    }
    function spinTo(color) {
      return new Promise(function (res) {
        var want = color === "R" ? 0 : 1, idx = [];
        for (var i = 0; i < 36; i++) if (i % 2 === want) idx.push(i);
        var k = idx[Math.floor(rand01() * idx.length)];
        var a = k * 10 + 3 + rand01() * 4;                   // cebin ortasına yakın
        var target = (360 - a) % 360, curA = ((rot % 360) + 360) % 360;
        var ms = reduce ? 250 : T.spinMs;
        var turns = T.extraTurns == null ? 2 : T.extraTurns;
        rot += (reduce ? 0 : 360 * turns) + ((target - curA + 360) % 360);
        ball.classList.remove("show");
        rotor.style.transition = "transform " + ms + "ms cubic-bezier(.15,.55,.2,1)";
        rotor.style.transform = "rotate(" + rot.toFixed(2) + "deg)";
        setTimeout(function () { ball.classList.add("show"); res(); }, ms);
      });
    }
    function setLocked(v) {
      locked = v;
      choices.classList.toggle("locked", v);
      $$(".choice").forEach(function (b) { b.disabled = v; if (!v) b.classList.remove("picked"); });
    }

    function trial() {
      var i = state.trial;
      if (i >= T.trials) return go("done");
      var my = ++run, seq = state.seqs[i];
      state.plays[i] = (state.plays[i] || 0) + 1; save();
      cur = null;
      sec.classList.remove("deciding");
      judge.hidden = true; choices.hidden = true;
      setLocked(true);
      $$(".choice").forEach(function (b) { b.classList.remove("picked"); });
      $("#t-round").textContent = t("trial", { n: i + 1, total: T.trials });
      status.textContent = t("watch");
      renderHist(seq, 0);
      var p = Promise.resolve();
      seq.split("").forEach(function (c, k) {
        p = p.then(function () {
          if (my !== run) throw 0;
          $("#t-spin").textContent = t("spinN", { n: k + 1, total: T.drawsPerTrial });
          return spinTo(c);
        }).then(function () { renderHist(seq, k + 1); return wait(T.gapMs); });
      });
      p.then(function () {
        if (my !== run) return;
        $("#t-spin").textContent = "";
        ball.classList.remove("show");
        startJudge();
      }, function () {});
    }

    /* 1. adım: olasılık çubuğu (0 = kesin kırmızı, 100 = kesin siyah) */
    function startJudge() {
      cur = { moved: false, pBlack: null, ms: null, timedOut: false, done: false };
      slider.value = 50; slider.disabled = false; wasCenter = true; pointerOn = false;
      judgeGo.disabled = true; judgeGo.hidden = false;
      judgeHint.textContent = t("judgeMove");
      renderSlider();
      sec.classList.add("deciding");
      status.textContent = t("judgeQ");
      judge.hidden = false; choices.hidden = true;
      Timer.start(function () { judgeDone(true); });
    }
    function judgeDone(timedOut) {
      if (!cur || cur.done) return;
      if (!timedOut && !cur.moved) return;
      cur.done = true;
      cur.ms = Timer.stop();
      cur.timedOut = !!timedOut;
      cur.pBlack = cur.moved ? parseInt(slider.value, 10) : null;   // süre dolarsa ve çubuk hiç oynatılmadıysa boş
      slider.disabled = true; judgeGo.hidden = true;
      judgeHint.textContent = cur.moved ? "" : t("timeout");
      // 2. adım: renk seçimi
      status.textContent = t("prompt");
      choices.hidden = false;
      setLocked(false);
      Timer.start(function () { answer(null, true); });
    }
    judgeGo.addEventListener("click", function () { judgeDone(false); });

    function answer(choice, timedOut) {
      if (locked || !cur || !cur.done) return;
      setLocked(true);
      var ms = Timer.stop(), i = state.trial, seq = state.seqs[i], st = terminal(seq), pb = cur.pBlack;
      Store.enqueue("trials", {
        code: state.code,
        trial: i + 1,
        sequence: seq,
        n_red: seq.split("R").length - 1,
        last_color: st.color,
        streak_len: st.len,
        p_black: pb,
        p_repeat: pb == null ? null : (st.color === "black" ? pb : 100 - pb),
        slider_ms: cur.ms,
        slider_timed_out: cur.timedOut,
        prediction: choice,
        repeat: choice ? choice === st.color : null,
        timed_out: !!timedOut,
        decision_ms: ms,
        plays: state.plays[i] || 1,
        client_ts: now()
      });
      state.trial = i + 1; save();
      $$(".choice").forEach(function (b) { b.classList.toggle("picked", b.getAttribute("data-c") === choice); });
      var after;
      if (T.showOutcome) {
        var nx = state.next[i];
        status.textContent = "";
        after = spinTo(nx).then(function () {
          renderHist(seq, T.drawsPerTrial, nx);
          status.textContent = t(nx === "R" ? "cameRed" : "cameBlack");
          return wait(T.afterAnswerMs + 600);
        });
      } else {
        status.textContent = t(timedOut ? "timeout" : "recorded");
        after = wait(T.afterAnswerMs);
      }
      after.then(trial);
    }

    $$(".choice").forEach(function (b) {
      b.addEventListener("click", function () { answer(b.getAttribute("data-c"), false); });
    });

    return {
      enter: function () { show("s-task"); trial(); },
      relabel: function () { if (cur) { renderSlider(); if (!cur.done) status.textContent = t("judgeQ"); } slider.setAttribute("aria-label", t("judgeQ")); }
    };
  })();

  /* ---------- Bitiş ---------- */
  function finish() {
    Store.enqueue("rpc/complete_session", { p_code: state.code, p_check_attempts: state.checks });
    lsDel(LS_SESSION);
    guard = false;
    document.body.classList.remove("in-session");
    show("s-end");
    $("#laurel").innerHTML = laurelSVG();
    $("#debrief").hidden = !C.debrief;
    if (!Store.live) {
      var dump = $("#demo-dump");
      dump.hidden = false;
      $("#dump").textContent = JSON.stringify(Store.demoDump().filter(function (d) {
        return (d.row.code || d.row.p_code) === state.code;
      }), null, 2);
    }
    renderSave();
  }
  function renderSave() {
    var el = $("#save-status");
    if ($("#s-end").hidden) return;
    if (!Store.live) { el.textContent = t("demoSaved"); return; }
    var n = Store.pending(), err = Store.lastError();
    el.textContent = n === 0 ? t("saved") : (err && err !== "network" ? t("saveErr", { detail: err }) : t("saving", { n: n }));
  }
  Store.onChange(renderSave);

  $("#copy").addEventListener("click", function () {
    var btn = this;
    if (navigator.clipboard) navigator.clipboard.writeText($("#dump").textContent).then(function () {
      btn.textContent = t("copied"); setTimeout(function () { btn.textContent = t("copy"); }, 1500);
    }, function () {});
  });

  /* ---------- Yardımcılar ---------- */
  var wakeLock = null;
  function keepAwake() {
    try {
      if (navigator.wakeLock && !wakeLock) navigator.wakeLock.request("screen").then(function (l) {
        wakeLock = l; l.addEventListener("release", function () { wakeLock = null; });
      }, function () {});
    } catch (e) {}
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden && guard) keepAwake(); });

  window.addEventListener("beforeunload", function (e) {
    if (guard || (Store.live && Store.pending() > 0)) { e.preventDefault(); e.returnValue = ""; }
  });

  /* ---------- Başlangıç ---------- */
  if (location.hash === "#reset") {             // test için: yarım oturumu (ve demo verisini) siler
    lsDel(LS_SESSION);
    if (!Store.live) Store.demoReset();
    try { history.replaceState(null, "", location.pathname); } catch (e) {}
  }

  $("#emblem").innerHTML = wheelSVG("ew");
  $("#intro-wheel").innerHTML = wheelSVG("iw");
  $("#ready-wheel").innerHTML = wheelSVG("yw");
  $("#demo-badge").hidden = Store.live;
  $$(".lang button").forEach(function (b) {
    b.addEventListener("click", function () { lang = b.getAttribute("data-lang"); applyI18n(); $("#code-err").textContent = ""; });
  });
  $("#code").addEventListener("input", function () { this.value = this.value.replace(/\D/g, "").slice(0, 3); });
  $("#code-form").addEventListener("submit", onStart);

  var saved = lsGet(LS_SESSION);
  if (saved && saved.v === 2 && saved.code && saved.step !== "done") {
    lang = saved.lang || lang;
    resumeCode = saved.code;
    $("#resume").hidden = false;
    $("#code-form").hidden = true;
    $("#resume-go").addEventListener("click", function () { state = saved; begin(); });
    $("#resume-new").addEventListener("click", function () {
      lsDel(LS_SESSION); resumeCode = null; $("#resume").hidden = true; $("#code-form").hidden = false;
    });
  }
  applyI18n();
})();
