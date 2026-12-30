# GelTatil mobil: yeni API alan adı

API kökü: http://api.geltatil.com
Sürüm: 1.1.2; Android versionCode 3; iOS buildNumber 2.
Expo projesi ve com.boatvacation.app uygulama kimliği korunmuştur.

## Derlemeler

Android APK: EAS_NO_VCS=1 npx eas-cli@latest build --platform android --profile preview
iOS App Store/TestFlight IPA: EAS_NO_VCS=1 npx eas-cli@latest build --platform ios --profile production

Kurulabilir dosyalar masaüstündeki GelTatil-Mobile/outputs klasöründedir. Android APK doğrudan kurulabilir. IPA App Store dağıtımı için imzalanır; doğrudan cihaza kurulmaz.

TestFlight yüklemesi ayrı bir işlemdir; bu güncellemede otomatik yükleme yapılmaz. IPA oluştuktan sonra proje klasöründen:

EAS_NO_VCS=1 npx eas-cli@latest submit --platform ios --path outputs/GelTatil-iOS-1.1.2-2.ipa

## Ağ ayarı

Android cleartext ve iOS ATS HTTP izinleri yalnızca api.geltatil.com alan adına tanımlıdır. API HTTPS'e geçtiğinde EXPO_PUBLIC_API_URL ve eas.json profilleri güncellenip HTTP istisnaları kaldırılarak yeniden derlenmelidir.

Native Android/iOS istekleri CORS'a tabi değildir. Web tarayıcısında test/yayın için API'nin ilgili web origin'ine izin vermesi gerekir. Gerçek ödeme altyapısı hâlâ demo modundadır.
