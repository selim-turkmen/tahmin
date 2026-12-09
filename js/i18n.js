/* Katılımcının gördüğü tüm metinler. {n} gibi alanlar otomatik doldurulur.
   Not: Bitişteki bilgilendirmeye kadar deneyin amacını (kumarbaz yanılgısı) açık etme. */
window.STRINGS = {
  tr: {
    appTitle: "Tahmin Oyunu",
    welcomeTitle: "Tahmin Oyunu",
    welcomeBody: [
      "Sabancı Üniversitesi OPIM 410 dersi için yürütülen kısa bir karar verme çalışmasına hoş geldin.",
      "Katılım gönüllüdür. Adın ya da kişisel bilgilerin istenmez; yalnızca sana verilen kod ve tahminlerin kaydedilir. Toplam süre yaklaşık 5 dakika."
    ],
    codeLabel: "Katılımcı kodun",
    codeHint: "Araştırmacının sana verdiği 3 haneli kod.",
    start: "Başla",
    checking: "Kontrol ediliyor…",
    errFormat: "Geçersiz kod. Lütfen araştırmacının verdiği kodu gir.",
    errTaken: "Bu kod daha önce kullanılmış. Lütfen araştırmacıya haber ver.",
    errNetwork: "Sunucuya ulaşılamadı. İnternet bağlantını kontrol edip tekrar dene.",
    errServer: "Sunucu hatası ({detail}). Lütfen araştırmacıya haber ver.",
    resumeText: "{code} koduyla yarım kalmış bir oturumun var.",
    resumeGo: "Kaldığım yerden devam et",
    resumeNew: "Bu oturum benim değil",
    codeChip: "Kod {code}",
    demoBadge: "Demo modu: veriler sunucuya gönderilmiyor",
    sec: "sn",

    introTitle: "Nasıl oynanır?",
    intro: [
      "Bu çalışmada bir rulet çarkı kullanacağız. Çarkta 18 kırmızı ve 18 siyah bölme var; yeşil bölme yok.",
      "Her turda çark art arda 8 kez dönecek ve sonuçlar ekranda sırayla gösterilecek. Çark her dönüşte aynıdır: hiçbir bölme kapanmaz, eklenmez ya da değişmez.",
      "8 dönüş bitince, çarkın 9. dönüşte hangi renkte duracağını tahmin edeceksin.",
      "Toplam 18 tur var. Tahminlerinin doğru olup olmadığı gösterilmeyecek."
    ],
    introGo: "Anladım",

    checkTitle: "Kısa bir kontrol",
    checkLead: "Başlamadan önce kuralların anlaşıldığından emin olalım.",
    q1: "Çarkta kaç kırmızı ve kaç siyah bölme var?",
    q1a: ["18 kırmızı, 18 siyah", "20 kırmızı, 16 siyah", "Bilmiyorum, söylenmedi"],
    q2: "Bir dönüşten sonra çarkta ne değişir?",
    q2a: ["Hiçbir şey; çark her dönüşte aynı bölmelerle döner", "Gelen rengin bölmesi kapanır", "Az gelen renge yeni bölme eklenir"],
    q3: "Her turda ne yapacaksın?",
    q3a: ["8 dönüşü izleyip 9. dönüşün rengini tahmin edeceğim", "Her dönüşten önce renk tahmin edeceğim", "8 dönüşte kaç kırmızı geldiğini sayacağım"],
    checkGo: "Devam",
    checkMissing: "Lütfen üç soruyu da yanıtla.",
    checkWrong: "Yanıtlardan en az biri hatalı. Açıklamayı bir kez daha okuyup tekrar dene.",
    taskGo: "Oyunu başlat",
    checkOk: "Hepsi doğru. Hazırsan başlayalım.",

    trial: "Tur {n} / {total}",
    spinN: "Dönüş {n} / {total}",
    watch: "Çarkı izle…",
    prompt: "9. dönüşte top hangi renkte duracak?",
    red: "Kırmızı",
    black: "Siyah",
    recorded: "Tahminin kaydedildi.",
    timeout: "Süre doldu.",
    cameRed: "9. dönüş: kırmızı",
    cameBlack: "9. dönüş: siyah",

    endTitle: "Teşekkürler!",
    endBody: "Katılımın tamamlandı.",
    debriefTitle: "Çalışma hakkında",
    debrief: [
      "Bu çalışma, insanların rastgele olayların sonuçlarını nasıl tahmin ettiğini inceliyor.",
      "Çarkın her dönüşü bir öncekinden bağımsızdı: önceki sonuçlar ne olursa olsun, 9. dönüşte kırmızı ya da siyah gelme olasılığı her zaman %50 idi.",
      "Lütfen çalışmanın ayrıntılarını henüz katılmamış arkadaşlarınla paylaşma."
    ],
    saving: "Yanıtların kaydediliyor, lütfen sayfayı kapatma… ({n} kayıt bekliyor)",
    saved: "Tüm yanıtların kaydedildi. Sayfayı kapatabilirsin.",
    saveErr: "Bazı yanıtlar henüz gönderilemedi ({detail}). Sayfayı açık tut, tekrar deneniyor.",
    demoSaved: "Demo modu: veriler bu cihazda tutuldu.",
    demoData: "Demo verisi (JSON)",
    copy: "Kopyala",
    copied: "Kopyalandı"
  },

  en: {
    appTitle: "The Prediction Game",
    welcomeTitle: "The Prediction Game",
    welcomeBody: [
      "Welcome to a short decision-making study run for the OPIM 410 course at Sabancı University.",
      "Participation is voluntary. We don't ask for your name or any personal details; only the code you were given and your predictions are recorded. It takes about 5 minutes."
    ],
    codeLabel: "Your participant code",
    codeHint: "The 3-digit code the researcher gave you.",
    start: "Start",
    checking: "Checking…",
    errFormat: "Invalid code. Please enter the code the researcher gave you.",
    errTaken: "This code has already been used. Please let the researcher know.",
    errNetwork: "Couldn't reach the server. Check your internet connection and try again.",
    errServer: "Server error ({detail}). Please let the researcher know.",
    resumeText: "You have an unfinished session with code {code}.",
    resumeGo: "Continue where I left off",
    resumeNew: "This isn't my session",
    codeChip: "Code {code}",
    demoBadge: "Demo mode: no data is sent to the server",
    sec: "s",

    introTitle: "How it works",
    intro: [
      "In this study we use a roulette wheel. The wheel has 18 red and 18 black pockets and no green pocket.",
      "In each round the wheel spins 8 times in a row and the results are shown one after another. The wheel is the same on every spin: no pocket is closed, added or changed.",
      "After the 8 spins, you'll predict which colour the wheel will land on in the 9th spin.",
      "There are 18 rounds. You won't be told whether your predictions were right."
    ],
    introGo: "Got it",

    checkTitle: "A quick check",
    checkLead: "Before we start, let's make sure the rules are clear.",
    q1: "How many red and black pockets does the wheel have?",
    q1a: ["18 red, 18 black", "20 red, 16 black", "I don't know, it wasn't said"],
    q2: "What changes on the wheel after a spin?",
    q2a: ["Nothing; the wheel spins with the same pockets every time", "The pocket of the colour that came up is closed", "A pocket is added for the colour that came up less"],
    q3: "What will you do in each round?",
    q3a: ["Watch 8 spins and predict the colour of the 9th", "Predict the colour before every spin", "Count how many reds came up in 8 spins"],
    checkGo: "Continue",
    checkMissing: "Please answer all three questions.",
    checkWrong: "At least one answer is wrong. Please read the instructions again and retry.",
    taskGo: "Start the game",
    checkOk: "All correct. Let's start when you're ready.",

    trial: "Round {n} / {total}",
    spinN: "Spin {n} / {total}",
    watch: "Watch the wheel…",
    prompt: "Which colour will the ball land on in the 9th spin?",
    red: "Red",
    black: "Black",
    recorded: "Your prediction was recorded.",
    timeout: "Time ran out.",
    cameRed: "9th spin: red",
    cameBlack: "9th spin: black",

    endTitle: "Thank you!",
    endBody: "You've completed the study.",
    debriefTitle: "About this study",
    debrief: [
      "This study looks at how people predict the outcomes of random events.",
      "Every spin of the wheel was independent of the previous ones: whatever the earlier results were, the chance of red or black on the 9th spin was always 50%.",
      "Please don't share the details of the study with friends who haven't taken part yet."
    ],
    saving: "Saving your answers, please keep this page open… ({n} pending)",
    saved: "All your answers are saved. You can close this page.",
    saveErr: "Some answers couldn't be sent yet ({detail}). Keep this page open; retrying.",
    demoSaved: "Demo mode: data was kept on this device.",
    demoData: "Demo data (JSON)",
    copy: "Copy",
    copied: "Copied"
  }
};
