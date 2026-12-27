const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const gradle = fs.readFileSync(path.join(root, 'android/app/build.gradle'), 'utf8');
const workflow = fs.readFileSync(path.join(root, '.github/workflows/android-release.yml'), 'utf8');

test('Release delivery is restricted to signed API29; Debug and API23 artifacts are not published', () => {
  assert.match(gradle, /api29[\s\S]*minSdkVersion 29/);
  assert.match(gradle, /signingConfig signingConfigs\.release/);
  assert.match(workflow, /assembleApi29Release/);
  assert.match(workflow, /liberte-release-api29/);
  assert.doesNotMatch(workflow, /assembleApi23|assembleApi29Debug|liberte-debug-api|liberte-release-api23/i);
  assert(workflow.includes('pull_request:\n    branches: [main]'), 'Missing PR trigger on main');
  assert(workflow.includes("if: github.event_name != 'pull_request'"), 'Release signing must skip PRs');
  for (const secret of ['KEYSTORE_BASE64','KEYSTORE_PASSWORD','KEY_ALIAS','KEY_PASSWORD']) {
    assert(workflow.includes(secret), `Missing ${secret}`);
  }
});
