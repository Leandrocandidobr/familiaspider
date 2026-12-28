import test from 'node:test'
import assert from 'node:assert/strict'
import {roupasDe,escolher,roupaDe} from '../src/game/roupas.js'
import {existsSync} from 'node:fs'

test('As roupas disponíveis têm retrato, poder e seleção individual',()=>{
  for(const who of ['bruna','jose','leandro','miguel','hicaro','rafael','valdeir']){
    const all=roupasDe(who)
    assert.equal(new Set(all.map(r=>r.id)).size,all.length)
    const skins=all.filter(r=>r.visual)
    assert.equal(skins.length,who==='bruna'?12:11)
    for(const r of skins){
      const modelo=['covid','forte'].includes(r.poder)?'poder':who
      assert.ok(existsSync(new URL('../art/roupas/'+modelo+'-'+r.id+'.webp',import.meta.url)))
      assert.equal(escolher(who,r.id),r)
      assert.equal(roupaDe(who),r)
    }
    if(who!=='bruna')assert.equal(escolher(who,'skin12'),null)
    assert.equal(escolher(who,'segunda').name,'Herói')
  }
})
