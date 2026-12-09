const fs = require('node:fs');
const { spawnSync } = require('node:child_process');
const project = JSON.parse(fs.readFileSync('.vercel/project.json', 'utf8'));
if (project.projectName !== 'onclock-global' || project.projectId !== 'prj_urJWAncYzO0QYIsKwgvfSySrfSSt') {
  throw new Error('Link this worktree to the isolated onclock-global Vercel project.');
}
if (process.argv.length > 2) throw new Error('Global currently supports protected preview deployments only.');
// Explicit target is essential: Vercel can promote the first project deployment
// to production when no target is supplied.
const result = spawnSync('vercel', ['deploy', '--yes', '--target', 'preview'], {
  stdio: 'inherit', shell: process.platform === 'win32',
});
process.exitCode = result.status ?? 1;
