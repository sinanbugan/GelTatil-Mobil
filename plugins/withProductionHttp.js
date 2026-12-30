// Android denies cleartext by default. Keep this exception limited to the current API hostname.
const {withAndroidManifest, withDangerousMod} = require('expo/config-plugins');
const fs = require('node:fs');
const path = require('node:path');
module.exports = function withProductionHttp(config) {
  config = withAndroidManifest(config, result => {
    result.modResults.manifest.application[0].$['android:networkSecurityConfig'] = '@xml/boatvacation_network_security';
    return result;
  });
  return withDangerousMod(config, ['android', async result => {
    const folder = path.join(result.modRequest.platformProjectRoot, 'app/src/main/res/xml');
    fs.mkdirSync(folder, {recursive:true});
    fs.writeFileSync(path.join(folder, 'boatvacation_network_security.xml'), `<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
  <base-config cleartextTrafficPermitted="false" />
  <domain-config cleartextTrafficPermitted="true">
    <domain includeSubdomains="false">api.geltatil.com</domain>
  </domain-config>
</network-security-config>
`);
    return result;
  }]);
};
