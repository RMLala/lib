const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
const read = p => fs.readFileSync(path.join(root,p),'utf8');
const htmlPaths=['Liberte_Premium_1.6.24.html','www/index.html','android/app/src/main/assets/public/index.html'];

test('Liberté V3: all three published HTML variants contain the actual app and support', () => {
  for(const p of htmlPaths){
    const html=read(p);
    assert.ok(html.length>10000,p+': application HTML missing or truncated');
    assert.match(html,/appforgeAboutSupport/,p+': About & Support missing');
    assert.match(html,/AppForge Studio/,p+': branding missing');
    assert.match(html,/Made in Madagascar/,p+': origin missing');
    assert.match(html,/lalainaadclick@gmail\.com/,p+': support email missing');
    assert.doesNotMatch(html,/id=["']version-history["']/i,p+': forbidden version-history section');
    assert.doesNotMatch(html,/manifest\.webmanifest|serviceWorker\.register/i,p+': PWA output is not part of Liberté delivery');
  }
});
test('Liberté V3: native biometric methods and PIN fallback semantics remain present', () => {
  const java=read('native/android/LibertyDevicePlugin.java');
  const html=read('www/index.html');
  assert.match(java,/void biometricAvailability\(PluginCall call\)/);
  assert.match(java,/void authenticateBiometric\(PluginCall call\)/);
  assert.match(java,/BIOMETRIC_WEAK/);
  assert.match(java,/Utiliser le PIN/);
  assert.match(java,/FragmentActivity/);
  assert.match(java,/isFinishing\(\) \|\| fragmentActivity\.isDestroyed\(\)/);
  assert.match(java,/Lifecycle\.State\.STARTED/);
  assert.match(java,/startBiometricAuthentication\(call, true\)/);
  assert.match(html,/nativeCall\('authenticateBiometric'/);
});
test('Liberté Cloud sync uses a license token without client account fields',()=>{
  const html=read('www/index.html');
  assert.match(html,/licenseAccessActive=true/);
  assert.match(html,/\/v1\/cloud\/token/);
  assert.match(html,/\/v1\/cloud\/snapshot/);
  assert.match(html,/cloudTokenExpiresAt/);
  assert.match(html,/afCloudRead/);
  assert.match(html,/initializeCloud\(\)/);
  assert.doesNotMatch(html,/afCloudEmail|afCloudPassword|afCloudOrg|\/v1\/auth\/login|organizations\//i);
});
test('Android Drive backup uses native sharing and file selection, without OAuth',()=>{
  const java=read('native/android/DataExportPlugin.java'),html=read('www/index.html');
  assert.match(java,/void share\(PluginCall call\)/);
  assert.match(java,/Intent\.ACTION_SEND/);
  assert.match(java,/Intent\.createChooser/);
  assert.match(java,/void restore\(PluginCall call\)/);
  assert.match(java,/Intent\.ACTION_OPEN_DOCUMENT/);
  assert.match(html,/DataExport','share'/);
  assert.match(html,/DataExport','restore'/);
  assert.match(html,/BACKUP_ENCRYPTED_FORMAT/);
  assert.match(html,/AES-256-GCM/);
  assert.match(html,/object-fit:cover/);
});
test('Liberté V3: version, API29-only delivery, 168-hour trial and four-digit PIN are configured',()=>{
  const pkg=JSON.parse(read('package.json'));
  assert.equal(pkg.version,'1.6.24');
  assert.equal(pkg.androidVersionCode,2026122901);
  const workflow=read('.github/workflows/android-release.yml');
  assert.ok(workflow.includes('assembleApi29Release'),'missing API29 Release build');
  assert.ok(!/assembleApi(?:23|29)Debug|liberte-debug-api/i.test(workflow),'Debug APK generation or publication is forbidden');
  for(const p of htmlPaths){
    const html=read(p);
    assert.match(html,/7 jours \(168 h\)/,p+': 7-day trial messaging missing');
    assert.doesNotMatch(html,/72 h|72-hour trial/i,p+': obsolete 72-hour trial messaging remains');
    assert.match(html,/Nouveau PIN \(4 chiffres\)/,p+': four-digit PIN guidance missing');
    assert.ok(html.includes('maxlength="4"'),p+': new PIN fields must be four digits');
    assert.ok(html.includes('!/^\\d{4}$/.test(a)'),p+': new PIN must be exactly four digits');
  }
});

test('Expired or revoked licence stays locked with data export only and is revalidated on resume',()=>{
 for(const p of htmlPaths){
  const html=read(p);
  assert.match(html,/afLicenseGateBackup/);
  assert.match(html,/saveBackupLocalBtn/);
  assert.doesNotMatch(html,/afLicenseGateClose|Continuer hors ligne/);
  assert.match(html,/\/v1\/status/);
  assert.match(html,/recheckLicenseOnResume/);
  assert.match(html,/licenseCheckInProgress/);
  assert.ok(html.includes('proof.revoked'));
  assert.ok(html.includes('proof.revoked=true'));
  assert.ok(html.includes('offlineGraceValid'));
  assert.ok(html.includes('serverUnavailable'));
  assert.match(html,/48\*60\*60\*1000/);
  assert.match(html,/tolérance hors ligne de 48 heures/);
  assert.doesNotMatch(html,/lastChecked\|\|0\)\s*>\s*24\s*\*\s*3600000/);
 }
});

test('License gate purchase button and biometric error feedback work without ReferenceError or hidden status',()=>{
 for(const p of htmlPaths){
  const html=read(p);
  assert.match(html,/function openLicenseRequest\(value\)[\s\S]*function setLicenseGate\(show\)/,p+': openLicenseRequest must be defined before setLicenseGate');
  assert.doesNotMatch(html,/accent-color:var\(--accent\)/,p+': undefined --accent CSS variable');
  assert.match(html,/document\.getElementById\('biometricStatus'\)\.textContent=statusMsg/,p+': biometric failure must update #biometricStatus');
 }
});

