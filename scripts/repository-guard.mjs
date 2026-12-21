#!/usr/bin/env node
// Shadow App repository safety guard. No network, third-party packages or secrets.
// Scan the Git INDEX (not ignored working-tree files) and optionally commit history.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const MAX_FILE = 10 * 1024 * 1024;
const forbiddenDirs = new Set([
  'secrets', '.secret', '.secrets', 'credentials', '.certificates', 'node_modules',
  '.expo', '.eas', '.metro-cache', '.cache', 'coverage', 'dist', 'build',
  'eas-archive', '.gradle', '.cxx', 'pods', 'deriveddata', 'xcuserdata', 'logs', '.idea',
]);
const privateNames = /^(?:credentials(?:\.[^.]+)?\.json|eas-credentials\.json|.*service[-_]?account.*\.json|.*firebase-adminsdk.*\.json|google-services\.json|googleservice-info\.plist|\.npmrc|\.netrc|\.pypirc|id_(?:rsa|dsa|ecdsa|ed25519)(?:\..*)?)$/i;
const forbiddenExtensions = /\.(?:pem|key|p8|p12|pfx|jks|keystore|mobileprovision|provisionprofile|cer|der|crt|session|session-journal|apk|aab|ipa|apks|xcarchive|zip|tar|tgz|7z|rar|db|sqlite|sqlite3|dump|bak|backup|old|orig|save|swp|log|xcuserstate|iml)$/i;

function pathRule(file) {
  const parts = file.split('/').map(x => x.toLowerCase());
  const name = parts.at(-1);
  if (parts.some(x => forbiddenDirs.has(x) || /^dist-/.test(x) || x.endsWith('.xcarchive'))) return 'forbidden local/output directory';
  if (/(?:^|\.)env(?:$|[._-])|(?:^|\.)envrc(?:$|[._-])/i.test(name)) return 'environment file (including templates)';
  if (privateNames.test(name)) return 'credential/config file';
  if (forbiddenExtensions.test(name) || /\.(?:tar|sql)\.gz$/i.test(name) ||
      /^(?:local\.properties|\.ds_store|thumbs\.db)$/i.test(name)) return 'credential, archive, database or generated file';
  return null;
}

// This is deliberately a conservative, high-confidence detector, NOT a complete secret scanner.
// Never print a matching value. GitHub Secret Protection remains necessary.
const detectors = [
  ['private key', /-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----/],
  ['GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{35,})\b/],
  ['cloud access key', /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
  ['live payment secret', /\b(?:sk_live_|rk_live_)[A-Za-z0-9]{16,}\b/],
  ['privileged API secret', /\b(?:sb_secret_|sk-proj-|sk-ant-api)[A-Za-z0-9_-]{16,}\b/],
  ['possible Telegram bot token', /\b\d{7,12}:[A-Za-z0-9_-]{32,}\b/],
  ['possible embedded JWT', /\beyJ[A-Za-z0-9_-]{12,}\.eyJ[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{16,}\b/],
  ['URL with embedded credential', /\b(?:https?|postgres(?:ql)?|mongodb(?:\+srv)?|redis):\/\/[^\s/@:]+:[^\s/@]+@[^\s/]+/i],
];
const secretName = /\b(?:SUPABASE_SERVICE_ROLE_KEY|SUPABASE_SECRET_KEY|JWT_SECRET|JWT_SIGNING_KEY|CLOUDFLARE_API_TOKEN|CLOUDFLARE_SECRET_ACCESS_KEY|R2_SECRET_ACCESS_KEY|AWS_SECRET_ACCESS_KEY|TELEGRAM_BOT_TOKEN|OPENAI_API_KEY|STRIPE_SECRET_KEY|PAYMENT_SECRET|PAYMENT_HMAC_KEY|EXPO_TOKEN|GITHUB_TOKEN|APPLE_PRIVATE_KEY|ANDROID_KEYSTORE_PASSWORD|DATABASE_URL|POSTGRES_PASSWORD)\s*["']?\s*[:=]\s*(?:"([^"\r\n]{8,})"|'([^'\r\n]{8,})'|([^\s,;'"\x60]{8,}))/gi;

function contentRule(text) {
  for (const [label, pattern] of detectors) if (pattern.test(text)) return label;
  for (const match of text.matchAll(secretName)) {
    const value = match[1] ?? match[2] ?? match[3] ?? '';
    // References to runtime config and conventional non-credential placeholders
    // must not be treated as secret values; actual env files are always forbidden.
    if (/^(?:process\.env\.|import\.meta\.env\.|\$\{|\$[A-Z_]|<[^>]+>$|placeholder(?:[-_].*)?$|redacted$|your[-_]|example[-_]|undefined$|null$)/i.test(value)) continue;
    // Unquoted code names are not necessarily a credential literal.
    if (!match[1] && !match[2] && /^[A-Za-z_$][A-Za-z0-9_$.]*$/.test(value) && !/[0-9]/.test(value)) continue;
    return 'possible literal privileged credential';
  }
  return null;
}

function selfTest() {
  const blocked = ['.env', '.env.example', 'nested/.env.local', 'server/render.env.example', 'a/.ENV',
    'ios/test.p8', 'android/release.keystore', 'keys/file.PEM', 'google-services.json',
    'ios/GoogleService-Info.plist', 'server/firebase-adminsdk-abc.json', 'x/service_account.json',
    '.npmrc', 'credentials/private.json', 'dist/app.js', 'node_modules/pkg/index.js',
    'dist-ios/a.js', 'ios/Pods/x.h', 'shadow.apk', 'build.ipa', 'backup.sqlite3', 'bundle.zip'];
  const safe = ['AGENTS.md', 'package.json', 'package-lock.json', 'eas.json', 'app.json',
    'App.tsx', 'feature-registry.json', 'ios/Shadow/AppDelegate.swift', 'android/app/build.gradle',
    'assets/logo.png', 'scripts/repository-guard.mjs', '.github/workflows/repository-guard.yml', '.easignore'];
  for (const name of blocked) assert.ok(pathRule(name), 'must block ' + name);
  for (const name of safe) assert.equal(pathRule(name), null, 'must allow ' + name);
  for (const value of [
    ['-----BEGIN ', 'PRIVATE KEY-----'].join(''),
    ['ghp_', 'A'.repeat(36)].join(''),
    ['sb_secret_', 'B'.repeat(24)].join(''),
    ['JWT_', 'SECRET = "', 'Synthetic-credential-123', '"'].join(''),
    ['postgresql:', '//user:fakepass@localhost/db'].join(''),
  ]) assert.ok(contentRule(value), 'detector should recognize synthetic fixture');
  assert.equal(contentRule('const token = process.env.GITHUB_TOKEN;'), null);
  assert.equal(contentRule('const url = "https://example.invalid/api";'), null);
  console.log('PASS repository guard self-test: forbidden paths, safe paths, synthetic secrets and safe references.');
}

let root;
function git(args, maxBuffer = 64 * 1024 * 1024) {
  return execFileSync('git', args, { cwd: root, maxBuffer, stdio: ['ignore', 'pipe', 'pipe'] });
}
function output(args) { return git(args).toString('utf8'); }
function records(buffer) { return buffer.toString('utf8').split('\0').filter(Boolean); }
function indexEntries() {
  return records(git(['ls-files', '--stage', '-z'])).map(record => {
    const tab = record.indexOf('\t');
    const [mode, oid, stage] = record.slice(0, tab).split(' ');
    if (stage !== '0') throw new Error('Unmerged index; resolve conflicts before scanning.');
    return { mode, oid, file: record.slice(tab + 1) };
  });
}
function treeEntries(commit) {
  return records(git(['ls-tree', '-r', '-z', commit])).map(record => {
    const tab = record.indexOf('\t');
    const [mode, , oid] = record.slice(0, tab).split(' ');
    return { mode, oid, file: record.slice(tab + 1) };
  });
}

const blobChecks = new Map();
const checkedPairs = new Set();
const violations = [];
function addViolation(file, rule) {
  const safePath = contentRule(file) ? '[redacted path]' : JSON.stringify(file);
  violations.push({ safePath, rule });
}
function scanEntries(entries) {
  for (const { file, mode, oid } of entries) {
    const pair = oid + '\0' + file;
    if (checkedPairs.has(pair)) continue;
    checkedPairs.add(pair);
    const rule = pathRule(file);
    if (rule) { addViolation(file, rule); continue; }
    if (!['100644', '100755'].includes(mode)) {
      addViolation(file, 'symlink/submodule or unsupported mode; requires owner review');
      continue;
    }
    if (!blobChecks.has(oid)) {
      const size = Number(output(['cat-file', '-s', oid]).trim());
      if (!Number.isSafeInteger(size) || size < 0) throw new Error('Invalid Git blob size.');
      // Explicit, fail-closed source/asset size budget to prevent accidental dumps.
      if (size > MAX_FILE) blobChecks.set(oid, 'tracked file exceeds 10 MiB; requires owner review');
      else {
        const blob = git(['cat-file', 'blob', oid], MAX_FILE + 1024);
        let result = null;
        // Check all decodable text. Binary contents are not proven secret-free.
        try { result = contentRule(new TextDecoder('utf-8', { fatal: true }).decode(blob)); }
        catch (error) { if (!(error instanceof TypeError)) throw error; }
        blobChecks.set(oid, result);
      }
    }
    const result = blobChecks.get(oid);
    if (result) addViolation(file, result);
  }
}
function resolveCommit(sha) {
  if (!/^[0-9a-f]{40}(?:[0-9a-f]{24})?$/i.test(sha)) throw new Error('Invalid push commit identifier.');
  return output(['rev-parse', '--verify', sha + '^{commit}']).trim();
}
function scanCommits(commits) {
  for (const commit of new Set(commits)) if (commit) scanEntries(treeEntries(commit));
}
function scanPush() {
  const lines = fs.readFileSync(0, 'utf8').split(/\r?\n/).filter(Boolean);
  for (const line of lines) {
    const fields = line.trim().split(/\s+/);
    if (fields.length !== 4) throw new Error('Invalid pre-push input.');
    const [, local, , remote] = fields;
    if (/^0+$/.test(local)) continue; // deletion has no new commits
    const tip = resolveCommit(local);
    const revArgs = ['rev-list', tip];
    if (!/^0+$/.test(remote)) {
      let base;
      try { base = resolveCommit(remote); } catch { /* unknown remote revision: scan all reachable */ }
      if (base) revArgs.push('^' + base);
    }
    scanCommits([tip, ...output(revArgs).trim().split('\n')]);
  }
}
function installHooks() {
  let configured = '';
  try { configured = output(['config', '--get', 'core.hooksPath']).trim(); }
  catch (e) { if (e.status !== 1) throw e; }
  if (configured) throw new Error('Custom core.hooksPath exists; integrate manually. No hooks changed.');
  const dir = path.resolve(root, output(['rev-parse', '--git-path', 'hooks']).trim());
  const hook = mode => '#!/bin/sh\n# Shadow App repository guard\nroot="$(git rev-parse --show-toplevel)" || exit 1\ncd "$root" || exit 1\nexec node scripts/repository-guard.mjs ' + mode + '\n';
  const wanted = [['pre-commit', hook('--index')], ['pre-push', hook('--pre-push')]];
  const create = [];
  for (const [name, data] of wanted) {
    const file = path.join(dir, name);
    try {
      if (!fs.lstatSync(file).isFile() || fs.readFileSync(file, 'utf8') !== data)
        throw new Error('Existing ' + name + ' hook differs; integrate manually. No hooks changed.');
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      create.push([file, data]);
    }
  }
  fs.mkdirSync(dir, { recursive: true });
  for (const [file, data] of create) fs.writeFileSync(file, data, { flag: 'wx', mode: 0o755 });
  for (const [name] of wanted) fs.chmodSync(path.join(dir, name), 0o755);
  console.log('PASS local pre-commit and pre-push hooks installed. Repeat on each development clone.');
}

try {
  const mode = process.argv[2] || '--index';
  if (mode === '--self-test') selfTest();
  else {
    root = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8', stdio: ['ignore','pipe','pipe'] }).trim();
    if (mode === '--install-hooks') installHooks();
    else {
      if (mode === '--index') scanEntries(indexEntries());
      else if (mode === '--history') scanCommits(output(['rev-list', 'HEAD']).trim().split('\n'));
      else if (mode === '--pre-push') scanPush();
      else throw new Error('Use --index, --history, --pre-push, --self-test or --install-hooks.');
      if (violations.length) {
        console.error('FAIL repository guard: ' + violations.length + ' violation(s). Values are not printed.');
        for (const v of violations.slice(0, 40)) console.error(v.safePath + ': ' + v.rule);
        if (violations.length > 40) console.error('Additional violations omitted.');
        console.error('Stop. Remove forbidden staged files; revoke/rotate real exposed credentials and review affected history. Never bypass the guard.');
        process.exitCode = 1;
      } else console.log('PASS repository guard: ' + checkedPairs.size + ' path/blob pair(s) checked. This is not a complete security audit.');
    }
  }
} catch (error) {
  // Do not dump stderr, stack traces, environment values or Git object contents.
  console.error('FAIL repository guard: ' + (error?.message?.startsWith('Existing ') ||
    error?.message?.startsWith('Custom core.hooksPath') || error?.message?.startsWith('Use ') ||
    error?.message?.startsWith('Unmerged index') ? error.message : 'check could not complete; inspect local setup safely.'));
  process.exitCode = 1;
}
