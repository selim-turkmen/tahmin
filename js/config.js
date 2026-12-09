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
    spinMs: 800,          // bir dönüşün süresi
    gapMs: 250,           // sonuç göründükten sonra bir sonraki dönüşe kadar
    afterAnswerMs: 700,   // tahminden sonra yeni tura geçmeden önce
    showOutcome: false    // 9. sonuç gösterilsin mi? Orijinalde geri bildirim yok.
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
