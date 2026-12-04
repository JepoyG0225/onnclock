const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')
function loader(overrides = {}) {
  const cache = new Map()
  function load(file) {
    file = path.resolve(file)
    if (!fs.existsSync(file)) file = ['.ts','.tsx'].map(ext=>file+ext).find(p=>fs.existsSync(p))
    if (cache.has(file)) return cache.get(file).exports
    const module = { exports: {} }; cache.set(file, module)
    const source = ts.transpileModule(fs.readFileSync(file,'utf8'), { compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true} }).outputText
    const localRequire = name => Object.hasOwn(overrides,name) ? overrides[name] : name.startsWith('@/') ? load(path.join('src',name.slice(2))) : name.startsWith('.') ? load(path.resolve(path.dirname(file),name)) : require(name)
    new Function('require','module','exports',source)(localRequire,module,module.exports)
    return module.exports
  }
  return load
}








test('Mac popup excludes iOS and iPadOS desktop-mode browsers',()=>{
 const {isMacComputer}=loader()('src/components/layout/MacDesktopUpdateNotice.tsx')
 assert.equal(isMacComputer('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)','MacIntel',0),true)
 assert.equal(isMacComputer('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)','MacIntel',5),false)
 assert.equal(isMacComputer('iPhone OS 18 like Mac OS X','iPhone',5),false)
 assert.equal(isMacComputer('Windows NT','Win32',0),false)
})
test('Silicon links require published architecture-specific release and never fall back to Windows',()=>{
 const old={...process.env}
 try {
 for(const key of Object.keys(process.env))if(key.startsWith('DESKTOP_'))delete process.env[key]
 process.env.DESKTOP_INSTALLER_URL='https://example.com/windows.exe'
 const {resolveDesktopInstallerUrl,macSiliconRelease}=loader()('src/lib/desktop-download.ts')
 assert.equal(resolveDesktopInstallerUrl('admin','mac'),null)
 assert.match(resolveDesktopInstallerUrl('employee','mac','arm64'), /OnClock-Desktop-1\.1\.23-mac-arm64\.dmg$/)
 process.env.DESKTOP_INSTALLER_URL_EMPLOYEE_MAC_ARM64='https://example.com/employee-arm64.dmg'
 assert.equal(macSiliconRelease('employee'),null)
 process.env.DESKTOP_APP_VERSION_EMPLOYEE_MAC_ARM64='1.1.22'
 assert.equal(resolveDesktopInstallerUrl('employee','mac','arm64'),'https://example.com/employee-arm64.dmg')
 assert.equal(macSiliconRelease('admin').version,'1.1.22')
 } finally {for(const key of Object.keys(process.env))if(key.startsWith('DESKTOP_'))delete process.env[key];Object.assign(process.env,old)}
})
