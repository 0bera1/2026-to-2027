import { newestFirst, dateLabel, wrap } from './model.js'

const $ = selector => document.querySelector(selector)
const {stories,calendar,forecast,tasks} = await fetch('./content.json').then(r => r.json())
const slides = newestFirst(stories)
const marks = new Set(JSON.parse(localStorage.getItem('yillik:marks') || '[]'))
let pos = 0

function element(tag, text, className) {
  const node = document.createElement(tag)
  if (text) node.textContent = text
  if (className) node.className = className
  return node
}

function button(label, action, className) {
  const node = element('button',label,className)
  node.onclick = action
  return node
}

const modal = $('#source')
const preview = $('#preview')
const live = $('#live')
const frame = modal.querySelector('iframe')
const metadata = fetch('./previews.json').then(r => r.json()).catch(() => ({}))

function sourceButton(item) {
  const url = new URL(item.url)
  const domain = url.hostname.replace(/^www\./,'')
  return button('Kaynak · '+domain, async () => {
    const info = (await metadata)[item.url]
    $('#sourceName').textContent = domain
    $('#external').href = url.href
    const copy = element('div')
    const context = item.date ? dateLabel(item.date) : calendar.includes(item)
      ? item.label+' · 2027' : item.label || 'Çekim notları'
    copy.append(element('small',context,'tag'),element('h3',item.title))
    const related = stories.find(s => s.url === item.url)
    const body = item.body || related?.body || tasks.flatMap(t => t.notes).find(n => n.url === item.url)?.body
    if (body) copy.append(element('p',body))
    if (info) {
      const source = element('aside')
      source.append(element('small','Kaynak başlığı'),element('h4',info.title))
      if (info.description) source.append(element('p',info.description))
      copy.append(source)
    }
    preview.replaceChildren(copy)
    if (item.image) preview.append(photo(item))
    function showSource(showSite) {
      preview.hidden = showSite
      frame.hidden = !showSite
      live.hidden = !info?.embed
      live.textContent = showSite ? 'Özete dön' : 'Siteyi göster'
      $('#sourceHint span').textContent = showSite ? 'Kaynak sayfası' : 'Yıllık · Kaynak özeti'
      frame.onerror = showSite ? () => showSource(false) : null
      if (showSite) {
        frame.title = item.title
        frame.src = url.href
      } else {
        frame.removeAttribute('src')
      }
    }
    live.onclick = () => showSource(frame.hidden)
    showSource(Boolean(info?.embed))
    modal.showModal()
    preview.scrollTop = 0
  }, 'sourceButton')
}
$('#closeSource').onclick = () => modal.close()
modal.onclose = () => {
  frame.onerror = null
  frame.hidden = true
  frame.removeAttribute('src')
}
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.onclick = e => {
    if (e.target !== dialog) return
    const r = dialog.getBoundingClientRect()
    if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dialog.close()
  }
}

function bookmark(item) {
  const saved = marks.has(item.id)
  const control = button(saved?'Kaldır':'Kaydet', () => {
    if (saved) marks.delete(item.id)
    else marks.add(item.id)
    localStorage.setItem('yillik:marks',JSON.stringify([...marks]))
    renderSaved()
    render(pos)
  },saved?'marked':'')
  control.prepend($('#bookmark').content.cloneNode(true))
  return control
}

function renderSaved() {
  const items = slides.filter(s=>marks.has(s.id))
  $('#show').textContent = 'Kaydettiklerim'+(items.length?' ('+items.length+')':'')
  $('#show').prepend($('#bookmark').content.cloneNode(true))
  $('#saved').replaceChildren()
  if (!items.length) $('#saved').append(element('p','Bir haberi burada görmek için Kaydet düğmesine dokun.'))
  for (const item of items) {
    const row = element('div',null,'row')
    const open = button(null,()=>{
      $('dialog').close()
      render(slides.indexOf(item))
      location.hash='gundem'
    },'open')
    open.append(element('h3',item.title))
    row.append(open,bookmark(item))
    $('#saved').append(row)
  }
}
$('#show').onclick = () => $('dialog').showModal()

function photo(item) {
  const figure = element('figure')
  const box = element('div',null,'photo')
  const img = element('img')
  img.src = item.image
  img.alt = item.alt
  if (item.tile == null) img.className = 'single'
  else {
    const x = (item.tile%2)*50
    const y = Math.floor(item.tile/2)*50
    img.style.transform = 'translate(-'+x+'%,-'+y+'%)'
  }
  box.append(img)
  figure.append(box,element('figcaption',item.caption || 'Temsili görsel · Yapay zekâ ile üretildi'))
  return figure
}

function render(index, animate=false) {
  const previous = pos
  pos = wrap(index,slides.length)
  const s = slides[pos]
  const article = element('article',null,'story')
  const copy = element('div',null,'copy')
  const byline = element('div',null,'byline')
  byline.append(element('span',dateLabel(s.date)+' · '+s.category,'tag'),bookmark(s))
  copy.append(byline,element('h3',s.title),element('p',s.body),sourceButton(s))
  article.append(copy,photo(s))
  $('#news').replaceChildren(article)
  if (pos===slides.length-1) {
    const closing = element('div',null,'closing')
    const link = element('a','2027 takvimine geç','read')
    link.href = '#takvim'
    closing.append(element('h3','2027’de bizi neler bekliyor?'),link)
    $('#news').append(closing)
  }
  $('#count').textContent = (pos+1)+' / '+slides.length
  $('#range').max = slides.length
  $('#range').value = pos+1
  if (animate) {
    const deck = $('#deck')
    deck.style.setProperty('--shift',index<previous?'-12px':'12px')
    deck.classList.remove('enter')
    void deck.offsetWidth
    deck.classList.add('enter')
    window.scrollTo(0,0)
  }
}

$('#prev').onclick = () => render(pos-1,true)
$('#next').onclick = () => render(pos+1,true)
$('#range').oninput = e => render(Number(e.target.value)-1)
document.addEventListener('keydown', e=>{
  if ($('#gundem').hidden || $('dialog[open]') || e.target.type==='range' || e.altKey || e.metaKey) return
  if (e.key==='ArrowLeft' || e.key==='ArrowRight') {
    e.preventDefault()
    render(pos+(e.key==='ArrowRight'?1:-1),true)
  }
})
let start
$('#deck').ontouchstart = e => { start = e.touches.length===1 ? e.touches[0] : null }
$('#deck').ontouchend = e => {
  if (!start) return
  const x = e.changedTouches[0].clientX-start.clientX
  const y = e.changedTouches[0].clientY-start.clientY
  start = null
  if (Math.abs(x)>48 && Math.abs(x)>Math.abs(y)*1.4) render(pos+(x<0?1:-1),true)
}

for (const [id,items] of [['takvim',calendar],['tahmin',forecast]]) {
  for (const item of items) {
    const row = element('article',null,'year')
    const details = element('div')
    details.append(element('h3',item.title))
    if (item.body) details.append(element('p',item.body))
    if (item.url) details.append(sourceButton(item))
    row.append(element('small',item.label),details)
    $('#'+id).append(row)
  }
}

for (const task of tasks) {
  const row = element('article')
  const heading = element('h3')
  const label = element('label')
  const input = element('input')
  input.type = 'checkbox'
  const key = 'yillik:task:'+task.time
  // Earlier versions included the full heading after the timestamp.
  if (localStorage.getItem(key) === null) {
    const previous = Object.keys(localStorage).find(k => k.startsWith(key+'  '))
    if (previous) localStorage.setItem(key,localStorage.getItem(previous))
  }
  input.checked = localStorage.getItem(key)==='true'
  input.onchange = () => localStorage.setItem(key,String(input.checked))
  label.append(input,element('span',task.time),task.title)
  heading.append(label)
  row.append(heading)
  for (const note of task.notes) {
    const block = element('div')
    block.append(element('h4',note.title),element('p',note.body),sourceButton(note))
    row.append(block)
  }
  $('#notes').append(row)
}
$('#reset').onclick = () => {
  for (const input of document.querySelectorAll('#notes input:checked')) input.click()
}

function route() {
  const ids = ['kapak','gundem','takvim','tahmin','cekim']
  const hash = location.hash.slice(1)
  const active = ids.includes(hash) ? hash : 'kapak'
  for (const id of ids) $('#'+id).hidden = id!==active
  for (const a of document.querySelectorAll('nav a')) a.classList.toggle('active',a.hash==='#'+active)
  window.scrollTo(0,0)
}
window.addEventListener('hashchange',route)
renderSaved()
render(0)
route()
