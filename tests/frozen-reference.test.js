'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const ROOT = path.join(__dirname, '..');
const DOCS = path.join(ROOT, 'docs');

function files(dir) {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
        const file = path.join(dir, entry.name);
        return entry.isDirectory() ? files(file) : [file];
    });
}

test('every HTML entry point and machine data envelope discloses the frozen reference', () => {
    const html = files(DOCS).filter(file => file.endsWith('.html'));
    assert.ok(html.length > 100, 'check nested entry points as well as the homepage');
    for (const file of html) {
        const source = fs.readFileSync(file, 'utf8');
        assert.match(source, /aria-label="Reference status"[^>]*>Frozen reference since 2026-11-20\./, file);
    }
    for (const file of files(path.join(DOCS, 'api', 'v1')).filter(file => file.endsWith('.json'))) {
        const envelope = JSON.parse(fs.readFileSync(file, 'utf8'));
        assert.equal(envelope.meta.reference.status, 'frozen', file);
        assert.equal(envelope.meta.reference.frozen_on, '2026-11-20', file);
    }
    const agents = JSON.parse(fs.readFileSync(path.join(DOCS, 'agents.json'), 'utf8'));
    assert.equal(agents.data_freshness.update_frequency, 'none_frozen');
    assert.match(fs.readFileSync(path.join(DOCS, 'llms.txt'), 'utf8'), /Updates and scheduled verification have stopped/);
});

test('local MCP reads the snapshot and tells callers its data is frozen', () => {
    const request = { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'list_capabilities', arguments: {} } };
    const result = spawnSync(process.execPath, ['scripts/mcp-server.js'], {
        cwd: ROOT, input: JSON.stringify(request) + '\n', encoding: 'utf8'
    });
    assert.equal(result.status, 0, result.stderr);
    const response = result.stdout.trim().split('\n').map(line => JSON.parse(line)).find(item => item.id === 1);
    const payload = JSON.parse(response.result.content[0].text);
    assert.equal(payload.meta.reference.status, 'frozen');
    assert.match(payload.meta.freshness_note, /may be outdated/);
    assert.ok(payload.data.length > 0);
});

test('no workflow has a scheduled trigger and manual deployment remains available', () => {
    for (const file of files(path.join(ROOT, '.github', 'workflows'))) {
        assert.doesNotMatch(fs.readFileSync(file, 'utf8'), /^\s+schedule:/m, file);
    }
    const build = fs.readFileSync(path.join(ROOT, '.github', 'workflows', 'build.yml'), 'utf8');
    assert.match(build, /^  workflow_dispatch:/m);
    assert.doesNotMatch(build, /^  workflow_run:/m);
});

test('freeze notices sit inside the content offset below fixed navigation', () => {
    for (const file of files(DOCS).filter(file => file.endsWith('.html'))) {
        const html = fs.readFileSync(file, 'utf8');
        if (!html.includes('<header')) continue;
        const container = /<(?:div|main)\b[^>]*class="[^"]*\bcontainer\b[^"]*"[^>]*>/.exec(html);
        assert.ok(container, `No content offset found: ${file}`);
        assert.ok(html.indexOf('aria-label="Reference status"') > container.index,
            `Freeze notice is above the content offset and can be covered by fixed navigation: ${file}`);
    }
});
