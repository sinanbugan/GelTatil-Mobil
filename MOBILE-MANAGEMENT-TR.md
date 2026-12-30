# Mobil yönetim ekranları

Tekne sahibi ve Süper Admin oturumları Gelen Rezervasyonlar ekranında açılır. Misafirlerin arama, rezervasyon, yemek planı ve sepet menüleri korunur; yönetici alt menüsünde gösterilmez.

Alt menü: Gelen Rezervasyonlar, Tekne Yönetimi, Müşteri için Rezervasyon, Hesabım.

## Tekne yönetimi

Önce tekne listesinden seçim yapılır. Tekne bilgileri, Hazırlanabilen yemekler ve Müsaitlik engelle birbirinden ayrı tablarda açılır. Bilgiler ve özellikler aynı formdan kaydedilir. Özellikler yönetilen teknenin API yanıtından alınır; pasif tekneler de düzenlenebilir. Yeni tekne sağ üstteki butondan ayrı sayfa olarak açılır.

Yemek tabında ortak tarif listesinde çoklu seçim ve menü kaydı bulunur. Yemek tarifi ekle butonu alttan açılan bir form getirir. Malzemeler ürün grubu listesinden seçilir; miktar grubun adet/gram/ml birimiyle girilir. Yeni tarif tekneye özel endpoint aracılığıyla ortak tarif tablosuna ve seçilen teknenin menüsüne aynı işlemde kaydedilir.

## Rezervasyonlar

Gelen rezervasyonlar tekne ve durum filtresiyle sayfalanır. Detay ayrı ekran olup yemek planı, taslak/onaylanmış/ödenmiş sepet ayrımı ve eksik malzeme karşılaştırmasını salt okunur gösterir.

Müşteri için rezervasyon ayrı ekrandır: tekne, müşteri e-postası, takvimden başlangıç/bitiş ve misafir sayısı. API tarih çakışmasını denetler. Ödeme alınmadan tarihler ayrılır ve web davet bağlantısı paylaşılır. Oluşturulan davetler listelenir; yenileme ve onay pencereli iptal bulunur.

Süper Admin: Hesabım > Yönetim üzerinden kullanıcı yönetimi, tekne sahibi ekleme, ürün, marka, kategori, malzeme grubu ve tarif ekleme ayrı ekranlarda açılır. Tekne sahibine bu işlemler gösterilmez. Nihai rol ve sahiplik kontrolleri API tarafından yapılır.

## Doğrulama

- npm run typecheck başarılı.
- Expo iOS, Android ve web export başarılı; üretim URL'si http://api.geltatil.com korundu.
- Yerel test API'si ile tekne sahibi ve Süper Admin girişinde varsayılan Gelen Rezervasyonlar doğrulandı.
- Tekne seçiminin bilgi alanlarını doldurduğu, yemek tabının diğer formları gizlediği ve tarif formunun ayrı açıldığı doğrulandı.
- Yerel test DB'sinde deneme tarifi oluşturuldu; hem ortak listeye hem tekne menüsüne bağlandığı görüldü.
- Gelen rezervasyon detayında yemek ve eksik malzeme karşılaştırması doğrulandı.
- Süper Admin ürün ekleme formunun ayrı ekran olarak açıldığı doğrulandı.

Bu değişiklikler kaynak kodu ve JS paketlerindedir. Kurulu APK/IPA veya TestFlight sürümü otomatik değişmez; cihaz dağıtımı için yeni EAS build gerekir. API'de mevcut web yönetim uçları kullanılır; bu çalışma yeni migration gerektirmez.

## Görselli yemek seçimi

Mobil başlıkta web ile aynı GelTatil ikon dosyası kullanılır. Hazırlanabilen yemekler görselli, checkbox içeren kartlardır. Checkbox seçimi değiştirir; kart tarifi ayrı sayfada açar. Menü kaydet butonu mevcut seçimleri API'ye gönderir. Detayda tarifin kişi sayısı, ürün gruplarına bağlı malzemeleri ve hazırlanış metni gösterilir. Eksik açıklama veya malzeme bilgisi uydurulmaz. Demo fotoğraflar imagegen ile üretilmiş temsili sunumlardır; gerçek tarif fotoğrafı varsa önceliklidir. Fotoğraf seçimindeki ad kontrolü yalnızca görsel sunum içindir; malzeme/ürün eşleştirmesiyle ilişkisi yoktur.

Checkbox true/false durumu, detay açmanın seçimden bağımsızlığı, Menemen tarifinin 2 kişilik / 4 adet yumurta / 300 g domates / 100 g biber verileri ve hazırlanışı yerel API ile doğrulandı. TypeScript, Android ve iOS export başarılı.
