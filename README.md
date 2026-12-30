# BoatVacation Mobile

Expo / React Native uygulaması; turkuaz ve lacivert tasarım, DB üzerinden giriş ve kayıt, kullanıcı kodu, profil, bildirimler, rezervasyonlar, tekneye özel yemek planı ve paylaşımlı planlama içerir. Davetliler sadece yemek ekler ve kendi eklediklerini çıkarır; sepet ve ödeme yetkileri rezervasyon sahibindedir.

Ürün grupları üzerinden azalan öneriler, kategoriler, markalar, kalıcı sepet, malzeme karşılaştırması ve nakit/kart/havale demo ödemesi bulunur. Sepet düzenleme ve ödeme rezervasyondan önceki gün Türkiye saatiyle 18:00’da kapanır; ödeme 72 saat kala açılır. Tekne sahipleri filo ve tekne menülerini, yöneticiler kullanıcıları yönetebilir.

## Telefonda açma

1. Telefon ve Mac aynı Wi-Fi ağında olmalı. Telefonda SDK 58 uyumlu Expo Go kullanın.
2. API projesinde `BOATVACATION_BIND=0.0.0.0 bash scripts/start-local.sh` çalıştırın.
3. Bu klasörde `npm ci` ardından `bash scripts/start-mobile.sh` çalıştırın. QR kodunu okutun.

Demo misafir: `guest@boatvacation.local` / `12345678`.

API portu 5100, Expo portu 8081. Ağ adresini `BOATVACATION_LAN_IP`, farklı API’yi `EXPO_PUBLIC_API_URL` ile belirleyebilirsiniz. API ve Expo sunucuları açık kalmalıdır. `npm run web` tarayıcı önizlemesini açar; API CORS listesine bu önizlemenin origin adresini ekleyin.

## Kontroller ve paketler

`npm run typecheck` tip kontrolü; `npm run bundle` iOS, Android ve web JavaScript paketlerini üretir. Export çıktısı imzalı APK/IPA değildir. Fiziksel cihazda Expo Go testi ve mağaza dağıtımı için ayrıca cihaz/derleme ortamı gerekir.

## Google girişi

Akış uygulanmıştır fakat OAuth istemci kimlikleri verilmeden çalışmaz. API’de `Authentication__Google__ClientId` web istemcisini, `Authentication__Google__AdditionalClientIds__0` ve devamı izin verilen native istemcileri tanımlar. Mobil `.env.example` içindeki iOS/Android kimliklerini ve Google’da kayıtlı dönüş adresini ayarlayın. Native Google girişi development build gerektirir; Expo Go içinde etkin değildir. Şifreli giriş Expo Go’da çalışır. Kart alanları yalnız demo içindir, kart bilgileri API’ye gönderilmez veya kaydedilmez.

## Market görünümü

Ürünleri gör önce kategori kartlarını açar. Kategori seçildiğinde iki sütunlu ürünler, yatay kategori ve ürün grubu filtreleri, ürün/marka araması gösterilir. Artı düğmesi sepete ekler; adetli ürünlerde azalt/artır kontrolleri bulunur. Kategori ve ürün görselleri, katalogda fotoğraf olmadığı için temsili emojilerdir.

## Ana sayfa ve sponsorlu tekneler

Tam genişlikte kapak görseli ve üzerine oturan arama kartı, açılır konum seçimi, yan yana tarihler, misafir sayacı ve sabit alt menü bulunur. Aşağı kaydırıldığında API `/boats/featured` üzerinden en fazla 8 tekne gösterilir. Aktif sponsorlu kayıtlar önce, öncelik sırasına göre listelenir. Diğer alanlar aktif teknelerle tamamlanır. Gerçek fotoğrafı olmayan teknelerde temsili koy görseli etiketi görünür.

API `BoatPromotions` tablosu: `BoatId`, `StartsOn`, `EndsOn`, `Priority`. Türkiye tarihine göre başlangıç/bitiş günleri dahildir. Sadece SuperAdmin `PUT /api/boats/{id}/promotion` ile `{startsOn:"2026-12-24",endsOn:"2027-01-24",priority:10}` kaydı oluşturabilir; `DELETE` tanıtımı kaldırır. Mevcut tekne sahipleri kendi kendilerine tanıtım etkinleştiremez. Ücret tahsilatı ve yönetim formu henüz eklenmedi; yönetim API üzerinden yapılır. Sponsorlu kayıt yoksa normal öne çıkan tekneler gösterilir.

## Tekne filtreleri

Ana sayfa tekne listesinden ve arama sonuçlarından Filtreler paneli açılır. Tekne tipi ve kiralama türünde çoklu seçim, günlük fiyat, konaklama/seyir kapasitesi, kabin, tuvalet, uzunluk ve yıl aralıkları; süper sahip, anında rezervasyon, 4 üzeri puan, evcil hayvan ve lüks filtreleri sunulur. Aralıklar minimum/maksimum girişleriyle belirlenir. Canlı ilan sayısı API’den gelir. Temizleme arama tarihi ve konumunu korur.

`BoatFeatures` tablosu `BoatId` ile tekneye bire birdir. Fiziksel özellikler yalnız sahibi veya yönetici tarafından `PUT /api/boats/{id}/features` ile değiştirilebilir; mobil Tekne yönetimi formuna da eklenmiştir. Puan ve SuperOwner yalnız yöneticiye açık `PUT /api/boats/{id}/verification` üzerinden `{superOwner,rating}` ile yönetilir; gerçek değerlendirme sistemi henüz yoktur. Eski tekne adlarında belirtilmiş tipler migration ile taşınır, bilinmeyen ölçü/puanlar NULL kalır. Pozitif fiziksel filtre bilinmeyen değerleri eşleştirmez. Arama `GET /api/boats/search`, sonuç `{items,total}`; en fazla 100 satır, toplam sayı sınırsızdır. PostgreSQL ve SQLite migration’ları hazırdır.

## Tekne detayı ve takvim

Ana sayfadaki tekne kartının tamamı tıklanabilir; tarih seç/müsaitlik ara düğmesi kaldırılmıştır. Kart ve arama sonuçları tekne detayını açar. Rezerve et düğmesi bir yıllık müsaitlik takvimini getirir. `/api/boats/{id}/availability` yalnız dolu tarih aralıklarını döndürür; müşteri, rezervasyon kimliği ve ödeme bilgilerini paylaşmaz. Geçmiş ve dolu geceler seçilemez. Çıkış günü konaklamaya dahil değildir; dolu aralığın başladığı gün, önceki rezervasyon için çıkış olarak seçilebilir. Dolu gece üzerinden aralık seçimi ve 90 geceden uzun konaklama engellenir. Devam etmeden önce müsaitlik yeniden çekilir, rezervasyon kaydı ayrıca sunucuda çakışma denetimine tabidir. Misafir girişinden sonra tekne/tarih seçimi korunur.

## Günlük yemek planı

Yemek Planı ekranında yalnız ilgili rezervasyonun günleri ve Sabah/Öğle/Akşam sekmeleri bulunur. Seçilen günün ilgili öğünü gösterilir. Öğün planla, tekne menüsünü kategorisiz iki sütunlu listede açar. Ekle düğmesi adet kontrolüne dönüşür; her tıklama doğrudan DB’ye kaydedilir, ayrıca onay adımı yoktur. Paylaşılan kullanıcılar sadece kendi eklediklerini azaltabilir. Malzeme listesi ayrı ekrandır; ilk malzemeyle etkinleşir, tüm günlerin gereksinim/sepet/eksik karşılaştırmasını içerir ve markete yönlendirir. Yemek fotoğrafı yoksa temsili simge gösterilir.
