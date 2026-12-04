const fs = require('fs')
const path = require('path')
const { execFileSync } = require('child_process')
if (process.platform !== 'darwin') throw new Error('Build on a Mac with the Developer ID certificate and Apple notarization credentials installed.')
const version = process.argv.find(a => a.startsWith('--version='))?.slice(10)
if (!/^\d+\.\d+\.\d+$/.test(version || '')) throw new Error('Pass --version=x.y.z for a new immutable release.')
const notaryProfile = process.env.MAC_NOTARY_KEYCHAIN_PROFILE
if (!notaryProfile) throw new Error('Set MAC_NOTARY_KEYCHAIN_PROFILE to a configured notarytool keychain profile.')
const root = path.resolve(__dirname, '..')
const output = path.join(root, 'tmp', 'mac-silicon-release', version)
fs.mkdirSync(output, { recursive: true })
const manifest = []
for (const [role, directory, product] of [['admin', 'desktop-app', 'OnClock Admin Desktop'], ['employee', 'desktop-app-employee', 'OnClock Desktop']]) {
  const cwd = path.join(root, directory)
  const files = ['package.json', 'package-lock.json'].map(name => ({ file: path.join(cwd, name), bytes: fs.readFileSync(path.join(cwd, name)) }))
  const run = (exe, args) => execFileSync(exe, args, { cwd, stdio: 'inherit', env: process.env })
  try {
    run('npm', ['ci'])
    run('npm', ['version', version, '--no-git-tag-version', '--allow-same-version'])
    const dest = path.join(output, role)
    const args = ['electron-builder', '--mac', 'dmg', 'zip', '--arm64', '--publish=never', '--config.mac.notarize=false', '--config.directories.output=' + dest, '--config.artifactName=OnClock-' + role + '-${version}-mac-${arch}.${ext}']
    if (role === 'admin') args.push('--config', 'builder.admin.json')
    run('npx', args)
    const app = path.join(dest, 'mac-arm64', product + '.app')
    const executable = path.join(app, 'Contents', 'MacOS', product)
    const architecture = execFileSync('lipo', ['-archs', executable], { encoding: 'utf8' }).trim()
    if (architecture !== 'arm64') throw new Error('Unexpected architecture: ' + architecture)
    run('codesign', ['--verify', '--deep', '--strict', app])
    const dmg = fs.readdirSync(dest).find(name => name.endsWith('.dmg'))
    if (!dmg) throw new Error('DMG missing')
    run('xcrun', ['notarytool', 'submit', path.join(dest, dmg), '--keychain-profile', notaryProfile, '--wait'])
    run('xcrun', ['stapler', 'staple', path.join(dest, dmg)])
    run('xcrun', ['stapler', 'validate', path.join(dest, dmg)])
    run('xcrun', ['stapler', 'staple', app])
    run('spctl', ['--assess', '--type', 'execute', '--verbose', app])
    const artifact = path.join(dest, dmg)
    manifest.push({ role, version, architecture, artifact, sha256: require('crypto').createHash('sha256').update(fs.readFileSync(artifact)).digest('hex'), size: fs.statSync(artifact).size })
  } finally {
    for (const file of files) fs.writeFileSync(file.file, file.bytes)
  }
}
fs.writeFileSync(path.join(output, 'verified-manifest.json'), JSON.stringify(manifest, null, 2))
console.log('Verified signed and notarized Apple Silicon installers:', output)
