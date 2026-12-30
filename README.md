# GelTatil Mobil

Expo / React Native uygulaması. Güncel sürüm: **1.1.4**, Android versionCode **5**. Paket kimliği: `com.boatvacation.app`.

Müşteri rezervasyon, yemek planı, ortak planlama ve market akışlarının yanında tekne sahibi/Süper Admin yönetimi bulunur. Yöneticiler Gelen Rezervasyonlar ekranında açılır; tekne yönetimi ve müşteri adına rezervasyon alt menüden ayrı ekranlara geçer. Tekne bilgileri, yemekler ve müsaitlik tabları ayrıdır. Yemekler checkbox içeren görselli kartlarla seçilir; tarif ve malzemeler ayrı ekranda gösterilir.

## Yerel geliştirme

```bash
npm ci
npm start
```

Varsayılan üretim API adresi `http://api.geltatil.com` olarak ayarlıdır. Yerel API için proje kökünde Git dışında tutulan `.env` dosyasına `EXPO_PUBLIC_API_URL=http://BILGISAYARIN_LAN_IP:5100` yazın. Gerçek telefonda localhost yerine bilgisayarın LAN IP adresi kullanılmalıdır. Telefon ile bilgisayar aynı ağda olmalıdır. Web önizlemesi için `npm run web`; API CORS ayarında önizleme origin'ine izin verin.

## Kontrol ve dağıtım

```bash
npm run typecheck
npm run bundle
npm run build:android
```

EAS `preview` profili Android APK üretir ve üretim API adresini kullanır. iOS dağıtımı için uygun Apple imzalaması gerekir. İmzalı APK/IPA, keystore, yerel oturum ve gizli ayarlar repoya eklenmez.

Yönetim akışı ve doğrulamalar: [MOBILE-MANAGEMENT-TR.md](MOBILE-MANAGEMENT-TR.md). Yayın ayarları: [BUILD-PRODUCTION-TR.md](BUILD-PRODUCTION-TR.md). Demo yemek görselleri yapay zekâ ile üretilmiş temsili sunumlardır.
