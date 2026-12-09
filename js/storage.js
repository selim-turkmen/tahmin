/* Veri katmanı.
   - Supabase ayarlıysa: her kayıt Supabase REST API'sine gönderilir. Gönderilemeyen
     kayıtlar cihazda kuyrukta bekler ve bağlantı gelince tekrar denenir.
   - Ayarlı değilse (DEMO): kayıtlar yalnızca bu cihazda tutulur. */
window.Store = (function () {
  "use strict";
  var cfg = (window.EXP_CONFIG && window.EXP_CONFIG.supabase) || {};
  var base = (cfg.url || "").replace(/\/+$/, "");
  var key = cfg.key || "";
  var live = !!(base && key);

  var LS_QUEUE = "tg_queue_v2";
  var LS_DEMO = "tg_demo_v2";

  function lsGet(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage kapalı olabilir */ } }

  var queue = lsGet(LS_QUEUE, []);
  var demo = lsGet(LS_DEMO, []);
  var lastError = null;
  var listeners = [];
  var flushing = false, retryTimer = null, backoff = 1000;

  function emit() { listeners.forEach(function (fn) { try { fn(); } catch (e) {} }); }

  function headers() {
    var h = { "apikey": key, "Content-Type": "application/json", "Prefer": "return=minimal" };
    // Eski tip anon anahtar (JWT) ise Authorization başlığı da gerekir.
    if (key.indexOf("eyJ") === 0) h["Authorization"] = "Bearer " + key;
    return h;
  }

  function post(path, body) {
    return fetch(base + "/rest/v1/" + path, {
      method: "POST", headers: headers(), body: JSON.stringify(body), keepalive: true
    });
  }

  /* Katılımcıyı kaydeder; kodun daha önce kullanılıp kullanılmadığını da kontrol eder. */
  function register(row) {
    if (!live) {
      // Demo modunda da her kod bir kez: bu cihazda daha önce girildiyse reddet.
      var used = demo.some(function (d) { return d.table === "participants" && d.row.code === row.code; });
      if (used) return Promise.resolve({ ok: false, reason: "taken" });
      demo.push({ table: "participants", row: row });
      lsSet(LS_DEMO, demo);
      return Promise.resolve({ ok: true });
    }
    return post("participants", row).then(function (r) {
      if (r.ok) return { ok: true };
      if (r.status === 409) return { ok: false, reason: "taken" };
      return r.text().then(function (txt) {
        return { ok: false, reason: "server", detail: r.status + (txt ? " " + txt.slice(0, 120) : "") };
      });
    }, function () { return { ok: false, reason: "network" }; });
  }

  /* Bir kaydı gönderim kuyruğuna ekler (path: "trials", "rpc/complete_session"…). */
  function enqueue(path, row) {
    if (!live) {
      demo.push({ table: path, row: row });
      lsSet(LS_DEMO, demo);
      emit();
      return;
    }
    queue.push({ path: path, body: row });
    lsSet(LS_QUEUE, queue);
    emit();
    flush();
  }

  function schedule() {
    if (retryTimer || !queue.length) return;
    retryTimer = setTimeout(function () { retryTimer = null; flush(); }, backoff);
    backoff = Math.min(backoff * 2, 15000);
  }

  function flush() {
    if (!live || flushing || !queue.length) return;
    flushing = true;
    var item = queue[0];
    post(item.path, item.body).then(function (r) {
      // 409 = bu kayıt zaten kaydedilmiş (tekrar denemede olur) → başarılı say.
      if (r.ok || r.status === 409) {
        queue.shift(); lsSet(LS_QUEUE, queue);
        lastError = null; backoff = 1000;
        flushing = false; emit();
        flush();
        return;
      }
      return r.text().then(function (txt) {
        lastError = r.status + (txt ? " " + txt.slice(0, 120) : "");
        flushing = false; emit(); schedule();
      });
    }, function () {
      lastError = "network";
      flushing = false; emit(); schedule();
    });
  }

  window.addEventListener("online", function () { backoff = 1000; flush(); });
  if (queue.length) setTimeout(flush, 500);

  return {
    live: live,
    register: register,
    enqueue: enqueue,
    pending: function () { return queue.length; },
    lastError: function () { return lastError; },
    onChange: function (fn) { listeners.push(fn); },
    demoDump: function () { return demo.slice(); },
    demoReset: function () { demo = []; lsSet(LS_DEMO, demo); }
  };
})();
