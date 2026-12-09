const { loadEnvConfig } = require('@next/env');
const { spawnSync } = require('node:child_process');
loadEnvConfig(process.cwd(), false, { info() {}, error() {} });
const args = process.argv.slice(2);
const allowed = ['validate', 'migrate status', 'migrate deploy'];
if (!allowed.includes(args.join(' '))) throw new Error('Use validate, migrate status, or migrate deploy.');
for (const key of ['GLOBAL_DATABASE_URL', 'GLOBAL_DIRECT_URL']) {
  const url = new URL(process.env[key] || 'http://unconfigured');
  if (!['postgres:', 'postgresql:'].includes(url.protocol) || url.searchParams.get('schema') !== 'global') {
    throw new Error(key + ' must explicitly target the global PostgreSQL schema.');
  }
}
const result = spawnSync(process.execPath, [require.resolve('prisma/build/index.js'), ...args], { stdio: 'inherit', env: process.env });
process.exitCode = result.status ?? 1;
