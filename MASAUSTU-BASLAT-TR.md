# GelTatil mobil 1.1.2

API: http://api.geltatil.com
Android sürüm kodu: 3. iOS build numarası: 2.

npm ci ardından npm start ile geliştirme sunucusu açılır.
Android APK: npm run build:android
iOS App Store/TestFlight IPA: EAS_NO_VCS=1 npx eas-cli@latest build --platform ios --profile production

Bu sürümün güncel APK/IPA dosyaları outputs/ klasörüne kaydedildi. IPA App Store dağıtım içindir; doğrudan cihaza kurulmaz. TestFlight'a yükleme ayrı bir adımdır.
