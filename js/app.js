// Simple client-side CMS: store articles in localStorage
const STORAGE_KEY = 'pa_articles_v1'

const els = {
  articleList: document.getElementById('article-list'),
  search: document.getElementById('search'),
  btnNew: document.getElementById('btn-new'),
  editor: document.getElementById('editor'),
  articleView: document.getElementById('article-view'),
  homeSection: document.getElementById('home'),
  inputTitle: document.getElementById('input-title'),
  inputExcerpt: document.getElementById('input-excerpt'),
  inputTags: document.getElementById('input-tags'),
  inputImage: document.getElementById('input-image'),
  inputMd: document.getElementById('input-md'),
  inputFeatured: document.getElementById('input-featured'),
  inputImagePreview: document.getElementById('input-image-preview'),
  inputImagePreviewWrap: document.getElementById('input-image-preview-wrap'),
  removeImageBtn: document.getElementById('remove-image-btn'),
  saveArticle: document.getElementById('save-article'),
  cancelEdit: document.getElementById('cancel-edit'),
  viewTitle: document.getElementById('view-title'),
  viewMeta: document.getElementById('view-meta'),
  viewImage: document.getElementById('view-image'),
  viewContent: document.getElementById('view-content'),
  editArticleBtn: document.getElementById('edit-article'),
  deleteArticleBtn: document.getElementById('delete-article'),
  editorTitle: document.getElementById('editor-title'),
  backHome: document.getElementById('back-home'),
  exportBtn: document.getElementById('export-btn'),
  importFile: document.getElementById('import-file'),
}

let articles = []
let currentId = null
let editing = false
let editorRemoveImage = false

function uid(){return String(Date.now())}

function loadArticles(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY)
    articles = raw ? JSON.parse(raw) : []
  }catch(e){articles=[]}
  if(!articles || !articles.length){
    // seed with several practical articles; mark key seasonal/important ones as featured
    const now = Date.now()
    articles = [
      { id: uid(), title: 'Tick bite — how to act', excerpt: 'Remove tick safely and watch for infection', tags:['tick','bite','season'], image:'', md: '# Tick bite\n\n1. Remove the tick with fine tweezers, grasping close to the skin and pulling gently.\n2. Do not twist or crush the tick.\n3. Clean the area with antiseptic.\n4. Save the tick for identification if needed and watch for rash or fever — seek medical advice.', created: now-1, featured:true },
      { id: uid(), title: 'Wasp sting — first aid', excerpt: 'Treat pain and watch for allergic reactions', tags:['sting','wasp','allergy'], image:'', md: '# Wasp sting\n\n1. Move to a safe area.\n2. Remove stinger if visible and clean the site.\n3. Apply cold pack and antihistamine for mild reactions.\n4. For breathing difficulty or swelling, use epinephrine if available and call emergency services.', created: now-2, featured:true },
      { id: uid(), title: 'Bee sting — what to do', excerpt: 'Actions for bee stings and when to seek help', tags:['sting','bee','allergy'], image:'', md: '# Bee sting\n\n1. Remove stinger quickly by scraping.\n2. Cool the area and give analgesic.\n3. Monitor for allergy; for severe reaction, call emergency services.', created: now-3, featured:true },
      { id: uid(), title: 'How to stop heavy bleeding', excerpt: 'Immediate actions to control severe bleeding', tags:['bleeding','trauma'], image:'', md: '# Severe bleeding\n\n1. Apply direct pressure with clean cloth.\n2. Elevate limb if possible.\n3. If available, use tourniquet above wound for life-threatening hemorrhage and call emergency services.', created: now-4, featured:true },
      { id: uid(), title: 'Choking — adult', excerpt: 'Heimlich manoeuvre and steps to clear airway', tags:['choking','CPR'], image:'', md: '# Choking (adult)\n\n1. Encourage coughing if possible.\n2. If cannot breathe, alternate 5 back blows and 5 abdominal thrusts.\n3. If unconscious, start CPR and call emergency services.', created: now-5, featured:true },
      { id: uid(), title: 'What to do for a burn', excerpt: 'Short first-aid steps for burns', tags: ['burn','first aid'], image:'', md: '# What to do for a burn\n\n1. Cool the area with cold running water for 10–20 minutes.\n2. Remove rings and other jewelry if easy to remove.\n3. Cover with a clean sterile dressing.\n\n_Do not apply oil, cream, or toothpaste._', created: now-6 }
    ]
  }
}

function saveAll(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(articles))
}

function downloadJSON(filename, data){
  const blob = new Blob([JSON.stringify(data, null, 2)], {type:'application/json'})
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

function importArticlesFromObject(obj){
  if(!Array.isArray(obj)) return alert('Invalid import format: expected array of articles')
  if(!confirm('Import articles and overwrite current data?')) return
  articles = obj.map(x=>({ ...x, id: x.id || uid(), created: x.created || Date.now() }))
  saveAll()
  renderList()
  alert('Import complete')
}

function renderList(filter=''){
  if(!els.articleList) return
  els.articleList.innerHTML=''
  const list = articles
    .filter(a => !filter || (a.title+ ' '+ (a.excerpt||'') + ' ' + (a.tags||[]).join(' ')).toLowerCase().includes(filter.toLowerCase()))
    .sort((a,b)=>b.created - a.created)
  for(const a of list){
    const li = document.createElement('li')
    li.textContent = a.title
    li.title = a.excerpt || ''
    li.dataset.id = a.id
    const meta = document.createElement('span')
    meta.style.fontSize='0.8rem'
    meta.style.color='var(--muted)'
    meta.textContent = (a.tags||[])[0] || ''
    li.appendChild(meta)
    li.addEventListener('click', ()=>{ openArticle(a.id) })
    els.articleList.appendChild(li)
  }
  // also update featured section
  renderFeatured()
}

function renderFeatured(){
  const container = document.getElementById('featured-grid')
  if(!container) return
  container.innerHTML = ''
  const featured = (articles||[]).filter(a=>a.featured).sort((a,b)=>b.created-a.created)
  for(const f of featured){
    const card = document.createElement('div')
    card.className = 'featured-card'
    const h = document.createElement('h3')
    h.textContent = f.title
    const p = document.createElement('p')
    p.textContent = f.excerpt || ''
    const btn = document.createElement('button')
    btn.className='btn'
    btn.textContent = 'Open'
    btn.addEventListener('click', ()=> openArticle(f.id))
    card.appendChild(h)
    card.appendChild(p)
    card.appendChild(btn)
    container.appendChild(card)
  }
}

function openArticle(id){
  const a = articles.find(x=>x.id===id)
  if(!a) return
  currentId = id
  editing = false
  if(els.editor) els.editor.classList.add('hidden')
  if(els.articleView) els.articleView.classList.remove('hidden')
  if(els.homeSection) els.homeSection.classList.add('hidden')
  if(els.editorTitle) els.editorTitle.textContent = 'Новая статья'
  if(els.viewTitle) els.viewTitle.textContent = a.title
  if(els.viewMeta) els.viewMeta.textContent = (a.excerpt || '') + ' • ' + (a.tags||[]).join(', ')
  if(a.image && els.viewImage){ els.viewImage.src = a.image; els.viewImage.style.display='block' } else if(els.viewImage){ els.viewImage.style.display='none' }
  if(els.viewContent) els.viewContent.innerHTML = marked.parse(a.md || '')
}

function openEditorForNew(){
  currentId = null
  editing = true
  if(els.articleView) els.articleView.classList.add('hidden')
  if(els.homeSection) els.homeSection.classList.add('hidden')
  if(els.editor) els.editor.classList.remove('hidden')
  if(els.inputTitle) els.inputTitle.value=''
  if(els.inputExcerpt) els.inputExcerpt.value=''
  if(els.inputTags) els.inputTags.value=''
  if(els.inputMd) els.inputMd.value=''
  if(els.inputImage) els.inputImage.value=''
  if(els.inputImagePreview) { els.inputImagePreview.src=''; els.inputImagePreviewWrap.style.display='none' }
  if(els.inputFeatured) els.inputFeatured.checked = false
  editorRemoveImage = false
  if(els.editorTitle) els.editorTitle.textContent = 'Новая статья'
}

function openEditorForEdit(){
  if(!currentId) return alert('Please select an article first')
  const a = articles.find(x=>x.id===currentId)
  if(!a) return
  editing = true
  if(els.articleView) els.articleView.classList.add('hidden')
  if(els.homeSection) els.homeSection.classList.add('hidden')
  if(els.editor) els.editor.classList.remove('hidden')
  if(els.inputTitle) els.inputTitle.value = a.title
  if(els.inputExcerpt) els.inputExcerpt.value = a.excerpt||''
  if(els.inputTags) els.inputTags.value = (a.tags||[]).join(',')
  if(els.inputMd) els.inputMd.value = a.md||''
  if(els.inputFeatured) els.inputFeatured.checked = !!a.featured
  if(els.inputImagePreview){
    if(a.image){ els.inputImagePreview.src = a.image; els.inputImagePreviewWrap.style.display='block' }
    else { els.inputImagePreview.src=''; els.inputImagePreviewWrap.style.display='none' }
  }
  editorRemoveImage = false
  if(els.editorTitle) els.editorTitle.textContent = 'Редактирование'
}

function saveFromEditor(){
  const title = (els.inputTitle && els.inputTitle.value.trim()) || ''
  if(!title) return alert('Enter a title')
  const excerpt = (els.inputExcerpt && els.inputExcerpt.value.trim()) || ''
  const tags = (els.inputTags && els.inputTags.value.split(',').map(s=>s.trim()).filter(Boolean)) || []
  const md = (els.inputMd && els.inputMd.value) || ''
  const featured = !!(els.inputFeatured && els.inputFeatured.checked)
  const file = (els.inputImage && els.inputImage.files && els.inputImage.files[0])
  if(file){
    const reader = new FileReader()
    reader.onload = ()=>{ const data = reader.result; commitSave({title,excerpt,tags,md,image:data}) }
    reader.readAsDataURL(file)
  } else {
    if(editorRemoveImage){
      commitSave({title,excerpt,tags,md,image:'' , featured})
    } else {
      commitSave({title,excerpt,tags,md, featured})
    }
  }
}

function commitSave({title,excerpt,tags,md,image}){
  if(currentId){
    const idx = articles.findIndex(x=>x.id===currentId)
    if(idx!==-1){
      const updated = {...articles[idx],title,excerpt,tags,md,created:Date.now()}
      if(typeof image !== 'undefined') updated.image = image
      if(typeof arguments[0].featured !== 'undefined') updated.featured = arguments[0].featured
      articles[idx] = updated
    }
  } else {
    const obj = {id:uid(),title,excerpt,tags,image:image||'',md,created:Date.now(), featured: !!arguments[0].featured}
    articles.push(obj)
    currentId = obj.id
  }
  saveAll()
  renderList(els.search && els.search.value)
  openArticle(currentId)
  if(els.editor) els.editor.classList.add('hidden')
}

function deleteCurrent(){
  if(!currentId) return alert('Выберите статью')
  if(!confirm('Delete article?')) return
  articles = articles.filter(x=>x.id!==currentId)
  saveAll()
  currentId = null
  renderList(els.search && els.search.value)
  if(els.articleView) els.articleView.classList.add('hidden')
  if(els.homeSection) els.homeSection.classList.remove('hidden')
  if(els.viewTitle) els.viewTitle.textContent = 'Select or create an article'
  if(els.viewContent) els.viewContent.innerHTML = ''
  if(els.viewImage) els.viewImage.style.display='none'
}

function setup(){
  loadArticles()
  renderList()
  if(els.search) els.search.addEventListener('input', e=> renderList(e.target.value))
  if(els.btnNew) els.btnNew.addEventListener('click', openEditorForNew)
  if(els.exportBtn) els.exportBtn.addEventListener('click', ()=>{
    // Export as Word (.doc) by creating an HTML document that Word can open
    const htmlParts = []
    htmlParts.push('<!doctype html><html><head><meta charset="utf-8"><title>First Aid — Articles</title>')
    htmlParts.push('<style>body{font-family:Arial,Helvetica,sans-serif;color:#16202b} h1{color:#0b7be6}</style>')
    htmlParts.push('</head><body>')
    htmlParts.push('<h1>First Aid — Articles export</h1>')
    for(const a of articles.sort((x,y)=>y.created-x.created)){
      htmlParts.push('<hr>')
      htmlParts.push('<h2>'+escapeHtml(a.title)+'</h2>')
      if(a.excerpt) htmlParts.push('<p><em>'+escapeHtml(a.excerpt)+'</em></p>')
      if(a.tags && a.tags.length) htmlParts.push('<p><strong>Tags:</strong> '+escapeHtml(a.tags.join(', '))+'</p>')
      htmlParts.push('<div>'+ marked.parse(a.md || '') +'</div>')
      if(a.created) htmlParts.push('<p style="color:#666;font-size:0.9rem">Created: '+new Date(a.created).toLocaleString()+'</p>')
    }
    htmlParts.push('</body></html>')
    const docHtml = htmlParts.join('\n')
    const blob = new Blob([docHtml], {type: 'application/msword;charset=utf-8'})
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'pa-articles.doc'
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  })
  if(els.importFile) els.importFile.addEventListener('change', e=>{
    const f = e.target.files && e.target.files[0]
    if(!f) return
    const reader = new FileReader()
    reader.onload = ()=>{
      try{
        const obj = JSON.parse(reader.result)
        importArticlesFromObject(obj)
      }catch(err){ alert('Failed to parse JSON: '+err.message) }
      els.importFile.value = ''
    }
    reader.readAsText(f)
  })
  const goto = document.getElementById('goto-articles')
  if(goto){ goto.addEventListener('click', ()=>{ if(els.homeSection) els.homeSection.classList.add('hidden'); if(articles.length) openArticle(articles.slice().sort((a,b)=>b.created-a.created)[0].id); else openEditorForNew() }) }
  if(els.cancelEdit) els.cancelEdit.addEventListener('click', ()=>{ if(els.editor) els.editor.classList.add('hidden'); editing=false })
  if(els.saveArticle) els.saveArticle.addEventListener('click', saveFromEditor)
  if(els.editArticleBtn) els.editArticleBtn.addEventListener('click', openEditorForEdit)
  if(els.deleteArticleBtn) els.deleteArticleBtn.addEventListener('click', deleteCurrent)
  if(els.backHome) els.backHome.addEventListener('click', ()=>{
    if(els.articleView) els.articleView.classList.add('hidden')
    if(els.editor) els.editor.classList.add('hidden')
    if(els.homeSection) els.homeSection.classList.remove('hidden')
    currentId = null
  })
  if(els.removeImageBtn) els.removeImageBtn.addEventListener('click', ()=>{
    // mark for removal and hide preview
    editorRemoveImage = true
    if(els.inputImagePreview) els.inputImagePreview.src = ''
    if(els.inputImagePreviewWrap) els.inputImagePreviewWrap.style.display='none'
    if(els.inputImage) els.inputImage.value = ''
  })
  if(els.inputImage) els.inputImage.addEventListener('change', ()=>{ editorRemoveImage = false; if(els.inputImagePreviewWrap) els.inputImagePreviewWrap.style.display='none' })
  const params = new URLSearchParams(location.search)
  const qid = params.get('article')
  if(qid){ openArticle(qid) }
}

// Initialize when DOM ready
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', setup)
else setup()
