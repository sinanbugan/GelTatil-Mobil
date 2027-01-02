#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

metro_port="${BOATVACATION_METRO_PORT:-8081}"
lan_ip="${BOATVACATION_LAN_IP:-}"
if [[ -z "$lan_ip" ]]; then
  lan_ip="$(node -e '
    const interfaces = require("node:os").networkInterfaces();
    const ordered = [...(interfaces.en0 || []), ...(interfaces.en1 || []), ...Object.values(interfaces).flat()];
    const address = ordered.find(entry => entry && entry.family === "IPv4" && !entry.internal);
    if (address) process.stdout.write(address.address);
  ')"
fi
if [[ ! "$lan_ip" =~ ^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  echo 'Bilgisayarın Wi-Fi IP adresini BOATVACATION_LAN_IP ile belirt.' >&2
  exit 1
fi
if [[ ! "$metro_port" =~ ^[1-9][0-9]{0,4}$ || "$metro_port" -gt 65535 ]]; then
  echo 'BOATVACATION_METRO_PORT için geçerli bir port belirt.' >&2
  exit 1
fi

export EXPO_PUBLIC_API_URL="${EXPO_PUBLIC_API_URL:-https://api.geltatil.com}"
export REACT_NATIVE_PACKAGER_HOSTNAME="$lan_ip"
export EXPO_NO_TELEMETRY=1
export __UNSAFE_EXPO_HOME_DIRECTORY="${__UNSAFE_EXPO_HOME_DIRECTORY:-$PWD/.local/expo}"
if ! curl --noproxy '*' -fsS --max-time 4 "${EXPO_PUBLIC_API_URL%/}/health" >/dev/null 2>&1; then
  echo "API’ye ulaşılamadı: $EXPO_PUBLIC_API_URL. Sunucu bağlantısını kontrol et." >&2
  exit 1
fi

if [[ "${BOATVACATION_WATCH:-0}" != "1" ]]; then export CI=1; fi
echo "Mobil API adresi: $EXPO_PUBLIC_API_URL"
node -e 'require("qrcode").toString(process.argv[1],{type:"terminal",small:true}).then(console.log).catch(error=>{console.error(error);process.exitCode=1;})' "exp://$lan_ip:$metro_port"
exec npm start -- --port "$metro_port"
