import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import ts from 'typescript'
import {renderToStaticMarkup} from 'react-dom/server'
import {createElement} from 'react'

const source = readFileSync(new URL('../src/Information.jsx', import.meta.url), 'utf8')
const {outputText} = ts.transpileModule(source, {
  fileName:'Information.jsx',
  compilerOptions:{jsx:ts.JsxEmit.ReactJSX, module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2022}
})
const info = {}
Function('exports','require',outputText)(info,createRequire(import.meta.url))
const render = topic => renderToStaticMarkup(createElement(info.Information,{
  topic, link:(id,label)=>createElement('a',{href:'/'+id,key:id},label)
}))

test('The Malaysian registered office belongs to the retail seller only',()=>{
  const html = render('imprint')
  assert.match(html, /Website operator<\/h2><p>Crays AG<\/p>/)
  assert.ok(html.includes('<h2>Retail seller in Forest City</h2><p>Crays Club Malaysia Sdn. Bhd.</p><p>Registered office</p><p>17th Floor, Carnelian Tower 1</p><p>Jalan Forest City 1, Pulau Satu, Forest City</p><p>81550 Gelang Patah, Johor, Malaysia</p>'))
  assert.match(html,/href="mailto:info@craysclub.com"/)
  for(const name of Object.keys(info.topics).filter(name=>name!=='imprint')){
    assert.doesNotMatch(render(name),/Carnelian Tower 1/)
  }
})
