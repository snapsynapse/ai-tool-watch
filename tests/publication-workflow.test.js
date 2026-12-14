'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const test = require('node:test');

const ROOT = path.join(__dirname, '..');
const build = fs.readFileSync(path.join(ROOT, '.github', 'workflows', 'build.yml'), 'utf8');
const pagesDeploy = build.slice(build.indexOf('  deploy:\n'));

test('the Pages deploy job verifies the fresh downloaded artifact', () => {
    assert.match(pagesDeploy, /name: Checkout verifier[\s\S]*actions\/checkout@v4/);
    assert.match(pagesDeploy, /name: Setup Node\.js[\s\S]*node-version: '20'/);
    assert.match(pagesDeploy, /actions\/download-artifact@v4[\s\S]*path: publication/);
    assert.match(pagesDeploy, /node scripts\/verify-publication-manifest\.js publication/);
    assert.match(pagesDeploy, /permissions:[\s\S]*contents: read[\s\S]*pages: write/);
    assert.match(pagesDeploy, /actions\/upload-pages-artifact@v3[\s\S]*path: publication/);
    assert.doesNotMatch(pagesDeploy, /node scripts\/build\.js/);
    // The PAICE.work FTP target was retired on 2026-10-11.
    assert.ok(!fs.existsSync(path.join(ROOT, '.github', 'workflows', 'deploy-ftp.yml')));
    assert.doesNotMatch(build, /deploy-ftp|FTP_/);
});

test('frozen publication is manual and cannot follow verifier completion', () => {
    assert.match(build, /^  workflow_dispatch:/m);
    assert.doesNotMatch(build, /^\s+(schedule|workflow_run):/m);
    assert.match(pagesDeploy, /if: github\.event_name == 'workflow_dispatch' && github\.ref == 'refs\/heads\/main'/);
});

test('deployment waits, bounded, until the Pages artifact is listed', () => {
    const wait = pagesDeploy.indexOf('name: Wait for the Pages artifact to be listed');
    assert.ok(wait > pagesDeploy.indexOf('actions/upload-pages-artifact'), 'wait follows the Pages upload');
    assert.ok(wait < pagesDeploy.indexOf('actions/deploy-pages'), 'wait precedes the deployment');
    assert.match(pagesDeploy, /artifacts\?name=github-pages/);
    assert.match(pagesDeploy, /for i in \$\(seq 1 \d+\)/);
    assert.match(pagesDeploy, /actions: read/);
});

test('frozen preparation is read-only and never commits its rebuild', () => {
    const prepare = build.slice(build.indexOf('  prepare-publication:\n'), build.indexOf('  deploy:\n'));
    assert.match(build, /^permissions:\n\s+contents: read/m);
    assert.match(prepare, /permissions:\n\s+contents: read/);
    assert.match(prepare, /node scripts\/prepare-publication\.js/);
    assert.doesNotMatch(prepare, /git (add|commit|push)/);
    assert.doesNotMatch(build, /contents: write/);
});

test('claim validation blocks preparation and deployment after the scheduled trial', () => {
    const validate = build.slice(build.indexOf('  validate:\n'), build.indexOf('  prepare-publication:\n'));
    assert.match(validate, /node scripts\/validate-claims\.js/);
    assert.doesNotMatch(validate, /continue-on-error/);
    assert.match(build, /prepare-publication:\n\s+needs: validate/);
    assert.match(build, /reviewed_input_sha256=/);
});

test('the deployment binds downloads to independent producer identity', () => {
    for (const key of ['source_revision', 'reviewed_input_sha256', 'artifact_sha256']) {
        assert.ok(build.includes(`${key}: \${{ steps.receipt.outputs.${key} }}`));
        assert.ok(pagesDeploy.includes(`EXPECTED_${key.toUpperCase()}: \${{ needs.prepare-publication.outputs.${key} }}`));
        assert.ok(pagesDeploy.includes(`--expected-${key.replaceAll('_', '-')} "$EXPECTED_${key.toUpperCase()}"`));
    }
    assert.match(build, /id: receipt[\s\S]*GITHUB_OUTPUT/);
});
