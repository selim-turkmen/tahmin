/* =====================================================================
   TAHMİN OYUNU — DENEY AYARLARI
   OPIM 410 dönem projesi: Xiang, Dorst & Gershman (2025), Deney 1b
   replikasyonu. Deneyle ilgili her şey bu dosyadan değiştirilebilir.
   ===================================================================== */
window.EXP_CONFIG = {

  /* --- Veritabanı (Supabase) ---------------------------------------
     İkisi de boşsa site DEMO modunda çalışır: veriler sunucuya gitmez,
     sonunda ekranda JSON olarak gösterilir.                           */
  supabase: {
    url: "https://gulahqhimlgcptjrkqte.supabase.co",
    key: "sb_publishable_Gjz9sdQW7ycELtzB9oGlsA_18RN7kY3"
  },

  /* --- Katılımcı kodu ----------------------------------------------
     1XX = istatistik dersi ALMAMIŞ, 3XX = ALMIŞ. 000 = test kodu (analize
     girmez). Kod veritabanında anahtardır; her kod bir kez girilebilir. */
  codePattern: "^(000|[13][0-9]{2})$",

  /* --- Görev (Deney 1b) ---------------------------------------------
     Her turda çark drawsPerTrial kez döner, katılımcı bir sonraki
     sonucu tahmin eder. Sonuçlar her katılımcı ve her tur için ayrı ayrı
     üretilir; her dönüş bağımsızdır, P(kırmızı) = 0,5 (orijinaldeki gibi). */
  task: {
    trials: 18,
    drawsPerTrial: 8,
    pRed: 0.5,
    spinMs: 450,          // bir dönüşün süresi (21 Ara 2026'ya kadar 800)
    gapMs: 150,           // sonuç göründükten sonra bir sonraki dönüşe kadar (önce 250)
    extraTurns: 1,        // her dönüşte fazladan tam tur sayısı (önce 2)
    afterAnswerMs: 700,   // tahminden sonra yeni tura geçmeden önce
    showOutcome: false    // 9. sonuç gösterilsin mi? Orijinalde geri bildirim yok.
  },

  /* --- Olasılık çubuğu ----------------------------------------------
     snapToCenter: parmakla kaydırırken %50'ye bu kadar (birim) yaklaşan
     değer %50'ye yapışır. Böylece dokunurken titreyen parmak çubuğu
     %50'den ayırmaz, uzaklaşıp geri gelen de kolayca %50'yi bulur.
     0 = kapalı. Klavyeyle oynatmaya uygulanmaz.
     tapTolerancePx: topuza basıp parmağını bu kadar pikselden az oynatan
     kişi yalnızca "dokunmuş" sayılır, değer yerinde kalır (onay yine
     açılır). Çubuğun başka bir yerine bilerek dokunmak değeri oraya taşır. */
  slider: {
    snapToCenter: 3,
    tapTolerancePx: 12
  },

  /* --- Karar süresi --------------------------------------------------
     0 = süre sınırı yok (orijinal deneyde yok). Örn. 15 yazarsan her
     tahmin için 15 sn verilir, son alarmSeconds saniyede ekran kırmızıya
     döner, süre biterse o tur tahminsiz kaydedilir.                    */
  timer: {
    decisionSeconds: 0,
    alarmSeconds: 5
  },

  /* --- Son ekrandaki kısa bilgilendirme (debriefing) ----------------- */
  debrief: true
};
