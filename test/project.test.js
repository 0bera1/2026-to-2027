import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {dateLabel,wrap,newestFirst} from '../web/model.js'

const {stories,calendar,forecast,tasks}=JSON.parse(readFileSync('web/content.json','utf8'))

test('Haberler benzersiz ve görseller yerel',()=>{
  assert.ok(stories.length)
  assert.equal(new Set(stories.map(s=>s.id)).size,stories.length)
  for (const item of stories) {
    assert.ok(item.title && item.category && item.body && item.alt && item.id && item.url)
    assert.match(item.date,/^2026-(0[1-9]|1[0-2])(-([0-2][0-9]|3[01]))?$/)
    assert.ok(existsSync('web/'+item.image))
    assert.ok(item.tile==null || [0,1,2,3].includes(item.tile))
  }
})
test('Bölümler ayrı ve kaynaklar HTTPS',()=>{
  assert.ok(calendar.length && forecast.length && tasks.length)
  for (const item of [...stories,...calendar,...forecast]) {
    if (item.url) assert.equal(new URL(item.url).protocol,'https:')
  }
})
test('Tarih sırası ve gün içermeyen tarih',()=>{
  const slides=newestFirst(stories)
  assert.ok(slides.every((s,i)=>!i || s.date<=slides[i-1].date))
  assert.equal(dateLabel('2026-07'),'Temmuz 2026')
})
test('İlk ve son slayt arasında geçiş',()=>{
  assert.equal(wrap(-1,stories.length),stories.length-1)
  assert.equal(wrap(stories.length,stories.length),0)
})
