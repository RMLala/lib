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
  assert.match(workflow, /Compiler Release API29 non signée pour contrôle CI/);
  assert.match(workflow, /liberte-release-api29/);
  assert.match(workflow, /--print-certs/);
  assert.match(workflow, /19:DA:91:12:B3:20:B4:E2:51:3A:8E:E6:42:BE:9B:CD:53:8A:4A:51:74:8A:3F:70:9B:21:A8:43:61:B4:AF:E1/);
  assert.doesNotMatch(workflow, /assembleApi23|assembleApi29Debug|liberte-debug-api|liberte-release-api23/i);
  assert(workflow.includes('pull_request:\n    branches: [main]'), 'Missing PR trigger on main');
  assert(workflow.includes("if: github.event_name != 'pull_request'"), 'Release signing must skip PRs');
  for (const secret of ['KEYSTORE_BASE64','KEYSTORE_PASSWORD','KEY_ALIAS','KEY_PASSWORD']) {
    assert(workflow.includes(secret), 'Missing ' + secret);
  }
});

test('Signed Release artifacts are produced only from main or an explicit manual run',()=>{
 assert.match(workflow,/release-api29:\s*\n\s+if: github\.ref == 'refs\/heads\/main' \|\| github\.event_name == 'workflow_dispatch'/);
});
