const fs = require('node:fs');
const { spawnSync } = require('node:child_process');
const project = JSON.parse(fs.readFileSync('.vercel/project.json', 'utf8'));
if (project.projectName !== 'onclock-global' || project.projectId !== 'prj_urJWAncYzO0QYIsKwgvfSySrfSSt') {
  throw new Error('Link this worktree to the isolated onclock-global Vercel project.');
}
const production = process.argv[2] === '--production';
if (process.argv.length > (production ? 3 : 2)) throw new Error('Use no arguments for preview or --production for the isolated Global release.');
// Explicit target is essential: Vercel can promote the first project deployment
// to production when no target is supplied.
const result = spawnSync('vercel', ['deploy', '--yes', '--target', production ? 'production' : 'preview'], {
  stdio: 'inherit', shell: process.platform === 'win32',
});
process.exitCode = result.status ?? 1;
