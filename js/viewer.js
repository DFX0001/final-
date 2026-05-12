// Viewer for 02: prefer localStorage (shared via same origin), then try ../01/articles.json, then fallback to local articles.json
+(function(){
+  const STORAGE_KEY = 'pa_articles_v1'
+  const listEl = document.getElementById('article-list')
+  const featuredEl = document.getElementById('featured-grid')
+  const viewTitle = document.getElementById('view-title')
+  const viewMeta = document.getElementById('view-meta')
+  const viewImage = document.getElementById('view-image')
+  const viewContent = document.getElementById('view-content')
+  const search = document.getElementById('search')
+
+  let articles = []
+
+  function fromLocalStorage(){
+    try{ const raw = localStorage.getItem(STORAGE_KEY); if(!raw) return null; const arr = JSON.parse(raw); if(Array.isArray(arr) && arr.length) return arr }catch(e){}
+    return null
+  }
+
+  async function tryFetch(url){
+    try{ const res = await fetch(url); if(!res.ok) return null; const json = await res.json(); if(Array.isArray(json) && json.length) return json }catch(e){}
+    return null
+  }
+
+  async function loadArticles(){
+    // 1) localStorage (immediate)
+    const ls = fromLocalStorage()
+    if(ls) return ls
+    // 2) try shared JSON from editor site
+    const shared = await tryFetch('../01/articles.json')
+    if(shared) return shared
+    // 3) fallback to local file
+    const local = await tryFetch('articles.json')
+    if(local) return local
+    return []
+  }
+
+  function renderList(filter=''){
+    if(!listEl) return
+    listEl.innerHTML = ''
+    const items = (articles||[])
+      .filter(a=> !filter || (a.title+' '+(a.excerpt||'')+' '+(a.tags||[]).join(' ')).toLowerCase().includes(filter.toLowerCase()))
+      .sort((a,b)=>b.created - a.created)
+    for(const a of items){
+      const li = document.createElement('li')
+      li.textContent = a.title
+      li.title = a.excerpt || ''
+      li.dataset.id = a.id
+      li.addEventListener('click', ()=> openArticle(a.id))
+      listEl.appendChild(li)
+    }
+  }
+
+  function renderFeatured(){
+    if(!featuredEl) return
+    featuredEl.innerHTML = ''
+    const top = (articles||[]).filter(x=>x.featured).sort((a,b)=>b.created-a.created).slice(0,6)
+    for(const a of top){
+      const card = document.createElement('div')
+      card.className='featured-card'
+      card.innerHTML = `<h3>${escapeHtml(a.title)}</h3><p>${escapeHtml(a.excerpt||'')}</p><button class="btn">Open</button>`
+      const btn = card.querySelector('button')
+      btn.addEventListener('click', ()=> openArticle(a.id))
+      featuredEl.appendChild(card)
+    }
+  }
+
+  function openArticle(id){
+    const a = articles.find(x=>x.id===id)
+    if(!a) return
+    if(viewTitle) viewTitle.textContent = a.title
+    if(viewMeta) viewMeta.textContent = (a.excerpt||'') + ' • ' + (a.tags||[]).join(', ')
+    if(a.image && viewImage){ viewImage.src = a.image; viewImage.style.display='block' } else if(viewImage) viewImage.style.display='none'
+    if(viewContent) viewContent.innerHTML = marked.parse(a.md || '')
+  }
+
+  function escapeHtml(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;') }
+
+  document.addEventListener('DOMContentLoaded', async ()=>{
+    articles = await loadArticles()
+    if(!articles || !articles.length){
+      if(featuredEl) featuredEl.innerHTML = '<p style="opacity:.7">No articles found — publish articles.json in `01` or use the editor in `01/editor.html`.</p>'
+    }
+    renderFeatured()
+    renderList()
+    if(search) search.addEventListener('input', e=> renderList(e.target.value))
+    if(articles && articles.length){ const first = articles.slice().sort((a,b)=>b.created-a.created)[0]; openArticle(first.id) }
+  })
+
+})()
+
