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

const FROZEN_ON = '2026-11-20';

test('no claim was re-verified after the freeze, and every later changelog entry is a correction', () => {
    const dir = path.join(ROOT, 'data', 'platforms');
    const platformFiles = fs.readdirSync(dir).filter(name => name.endsWith('.md'));
    assert.ok(platformFiles.length >= 7, 'read every hosted platform record');
    let dateRows = 0;
    for (const name of platformFiles) {
        const lines = fs.readFileSync(path.join(dir, name), 'utf8').split('\n');
        lines.forEach((line, index) => {
            const where = `${name}:${index + 1}`;
            const dated = line.match(/^\|\s*(Verified|Checked)\s*\|\s*(\d{4}-\d{2}-\d{2})\s*\|/);
            if (dated) {
                dateRows += 1;
                assert.ok(dated[2] <= FROZEN_ON, `${where} ${dated[1]} ${dated[2]} is after the freeze; corrections keep original dates`);
            }
            const entry = line.match(/^\|\s*(\d{4}-\d{2}-\d{2})(?:T[\d:]+Z)?\s*\|\s*(.*)$/);
            if (entry && entry[1] > FROZEN_ON) {
                assert.match(entry[2], /^\[Correction\]/, `${where} changelog entry after the freeze must be a [Correction]`);
            }
        });
    }
    assert.ok(dateRows > 100, 'find the Verified and Checked rows');
});

test('no generated page invites contributions, sponsorship or stars', () => {
    const invitations = /submit a (PR|pull request)|open an issue|star on github|join the discussion|sponsoring its upkeep|github\.com\/sponsors|accepts public contributions|Maintained by Snap Synapse/i;
    for (const file of files(DOCS).filter(file => /\.(html|txt|json)$/.test(file))) {
        const source = fs.readFileSync(file, 'utf8');
        const hit = source.match(invitations);
        assert.equal(hit, null, `${path.relative(ROOT, file)} still says "${hit && hit[0]}"`);
    }
    assert.equal(fs.existsSync(path.join(ROOT, '.github', 'FUNDING.yml')), false, 'no Sponsor button on a frozen project');
});

test('the home page record matches scripts/record.js', () => {
    const RECORD = require('../scripts/record');
    const home = fs.readFileSync(path.join(DOCS, 'index.html'), 'utf8');
    assert.equal((home.match(new RegExp(`data-playlist-index="${RECORD.playlist_position}"`, 'g')) || []).length, 1);
    assert.match(home, new RegExp(`data-video-id="${RECORD.youtube_id}"`));
    assert.match(home, new RegExp(`list=${RECORD.playlist_id}`));
    assert.match(home, /<meta name="project-status" content="retired">/);
    assert.match(home, /id="record"/);
    assert.match(home, /id="record-video"/);
    const blocks = [...home.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]));
    const flat = blocks.flatMap(block => block['@graph'] || [block]);
    const ld = flat.find(node => node['@type'] === 'VideoObject');
    assert.ok(ld, 'VideoObject JSON-LD present');
    assert.equal(ld.duration, RECORD.video_duration);
    assert.ok(ld.uploadDate.startsWith(RECORD.video_upload_date), ld.uploadDate);
    assert.match(home, new RegExp(`Final release ${RECORD.final_release.replace('.', '\\.')}|Final release <a[^>]*>${RECORD.final_release.replace(/\./g, '\\.')}`));
    for (const file of files(DOCS).filter(file => file.endsWith('.html') && !file.endsWith('404.html'))) {
        assert.match(fs.readFileSync(file, 'utf8'), /aitool\.watch\/#record"/, `${path.relative(ROOT, file)} freeze notice links the record`);
    }
    const llms = fs.readFileSync(path.join(DOCS, 'llms.txt'), 'utf8');
    assert.match(llms, /#record-video/);
    assert.match(llms, new RegExp(`Final release: ${RECORD.final_release.replace(/\./g, '\\.')}`));
});
