import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

test('the public site delegates property links to the Google Play signed Homey app', async () => {
  const file = new URL('../public/.well-known/assetlinks.json', import.meta.url);
  const statements = JSON.parse(await readFile(file, 'utf8'));

  assert.deepEqual(statements, [{
    relation: ['delegate_permission/common.handle_all_urls'],
    target: {
      namespace: 'android_app',
      package_name: 'com.maltainmo.homey',
      // Play Console's app signing certificate.
      sha256_cert_fingerprints: [
        'F8:92:02:2A:DD:83:B3:2B:74:6D:67:5E:41:33:22:58:9A:97:6F:ED:D2:48:1F:04:77:19:80:AC:1B:40:50:68',
      ],
    },
  }]);
});
