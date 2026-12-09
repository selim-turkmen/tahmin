# Tahmin Oyunu — OPIM 410 dönem projesi

Xiang, Dorst & Gershman (2025), *On the Robustness and Provenance of the Gambler's Fallacy*, Deney 1b'nin Sabancı Üniversitesi öğrencileriyle replikasyonu.

- `index.html`: katılımcı sayfası (kod → açıklama → anlama kontrolü → 18 tur × 8 rulet dönüşü → 9. dönüş için olasılık çubuğu → renk seçimi)
- `hakkinda.html`: araştırma özeti (amaç, yöntem, hipotezler, analiz)
- `js/config.js`: tüm deney ayarları (tur sayısı, dönüş hızı, süre sınırı, Supabase bağlantısı)
- `supabase/schema.sql`: veritabanı şeması ve erişim kuralları (site yalnızca kayıt ekleyebilir)
- `supabase/analysis.sql`, `analysis/analysis.py`: P(tekrar), tek örneklem t-testi, Wilcoxon işaretli sıra testi; 1XX (istatistik almamış) ve 3XX (almış) grupları ayrıca karşılaştırılır

Kodlar: 1XX = istatistik almamış, 3XX = almış (her kod bir kez kullanılır). Test için `000` kullan; analizlere girmez. Bir telefonda yarım kalan oturumu silmek için adresin sonuna `#reset` ekle.
