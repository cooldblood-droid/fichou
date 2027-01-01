(() => {
  "use strict"
  const one = selector => document.querySelector(selector)
  const many = selector => [...document.querySelectorAll(selector)]
  const bundle = document.body.hasAttribute("data-bundle")
  const toc = one("#policy-links")
  const tocToggle = one(".toc-toggle")
  const compact = window.matchMedia("(max-width: 860px)")
  const search = one("#help-query")
  const pages = many("main[data-page]")
  const names = {inicio:document.title,privacidade:"Política de Privacidade — Fichou!",suporte:"Suporte — Fichou!"}

  // Os links públicos apontam para a raiz canônica. O ZIP abre também por arquivo local.
  if(!bundle && location.protocol==="file:"){
    many('a[href^="./#"]').forEach(a=>a.setAttribute("href","index.html"+a.hash))
  }
  many(".step button").forEach(button=>{
    const text=document.getElementById(button.getAttribute("aria-controls"))
    if(text)text.hidden=button.getAttribute("aria-expanded")!=="true"
  })

  // No arquivo portátil, os links das três páginas funcionam com e sem conexão.
  function navigate(event) {
    const id=location.hash.slice(1) || "inicio"
    const target=document.getElementById(id)
    const next = target?.closest("main[data-page]") || pages[0]
    const page=next.dataset.page
    const changed=next.hidden
    const topTarget=target===next || target===document.body
    for(const main of pages) main.hidden=main!==next
    document.title=names[page]
    const up=one(".footer .round")
    up.setAttribute("href","#"+page)
    up.setAttribute("aria-label","Voltar ao topo")
    one(".skip").setAttribute("href","#"+next.id)
    many("nav a").forEach(a=>{
      if (a.closest("#policy-links"))return
      if(a.hash==="#"+page || (page==="inicio" && a.hash===location.hash)) a.setAttribute("aria-current","page")
      else a.removeAttribute("aria-current")
    })
    if(changed && event) {
      const focus=topTarget ? one("main:not([hidden]) h1") : target
      if(focus) {
        focus.setAttribute("tabindex","-1")
        focus.focus({preventScroll:true})
      }
    }
    if(changed || !event) {
      if(topTarget)window.scrollTo({top:0,behavior:"instant"})
      else if (target) target.scrollIntoView({block:"start",behavior:"instant"})
    } else if(topTarget) {
      window.scrollTo({top:0})
    }
    if (page==="privacidade") updateIndex()
  }

  // Índice de leitura. Na tela estreita, o índice só é aberto quando solicitado.
  function showIndex(show) {
    if(!toc)return
    toc.hidden=!show
    tocToggle.setAttribute("aria-expanded",String(show))
  }
  let active=-1
  const headings=many(".policy-section")
  const links=many("#policy-links a")
  function updateIndex(){
    if (!toc || one("#privacidade")?.hidden)return
    let index=0
    const at=Math.min(innerHeight*.32,200)
    headings.forEach((el,i)=>{if(el.getBoundingClientRect().top<=at)index=i})
    if(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-12)index=links.length-1
    if(active===index)return
    active=index
    links.forEach((link,i)=>{
      if(i===active)link.setAttribute("aria-current","location")
      else link.removeAttribute("aria-current")
    })
    if(!compact.matches){
      const current=links[active]
      const frame=toc.getBoundingClientRect()
      const rect=current.getBoundingClientRect()
      if(rect.top<frame.top)toc.scrollTop-=frame.top-rect.top
      if(rect.bottom>frame.bottom)toc.scrollTop+=rect.bottom-frame.bottom
    }
  }
  if (toc) {
    showIndex(!compact.matches)
    compact.addEventListener("change",()=>showIndex(!compact.matches))
    tocToggle.addEventListener("click",()=>showIndex(toc.hidden))
    toc.addEventListener("click",e=>{if(compact.matches && e.target.closest("a"))showIndex(false)})
    let frame
    window.addEventListener("scroll",()=>{
      if(frame||one("#privacidade")?.hidden)return
      frame=requestAnimationFrame(()=>{frame=0;updateIndex()})
    },{passive:true})
    updateIndex()
  }

  // A busca é local e ignora acentos, maiúsculas e minúsculas.
  if(search){
    const filters=many(".help-filters button")
    const questions=many(".help-list details")
    const count=one(".result-count")
    const clear=one("#reset-query")
    const normalize=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()
    const text=questions.map(q=>normalize(q.textContent+" "+q.dataset.terms))
    let category="0"
    function filterQuestions(){
      const value=normalize(search.value.trim())
      const words=value.split(/\s+/).filter(Boolean)
      let n=0
      filters.forEach(el=>el.setAttribute("aria-pressed",String(el.dataset.filter===category)))
      questions.forEach((q,i)=>{
        const found=words.every(word=>text[i].includes(word))
        const show=found && (category==="0" || category===q.dataset.group)
        q.hidden=!show
        if (!show)q.open=false
        else n++
      })
      clear.hidden=!search.value
      one(".no-results").hidden=!!n
      one(".help-list").hidden=!n
      count.textContent=!value && category==="0" ? "" : n===1 ? "1 pergunta encontrada" : n+" perguntas encontradas"
    }
    search.addEventListener("input",filterQuestions)
    search.addEventListener("keydown",event=>{
      if(event.key==="Enter"){
        event.preventDefault()
        const first=one(".help-list details:not([hidden]) summary")
        if (first){first.focus({preventScroll:true});first.scrollIntoView({block:"center"})}
      }
    })
    clear.addEventListener("click",()=>{search.value="";filterQuestions();search.focus()})
    filters.forEach(btn=>btn.addEventListener("click",()=>{category=btn.dataset.filter;filterQuestions()}))
    one("#clear-filters").addEventListener("click",()=>{
      category="0";search.value="";filterQuestions();search.focus()
    })
    filterQuestions()
  }
  // As perguntas podem ser abertas pelo link direto, inclusive em uma nova visita.
  function revealQuestion(){
    const question=document.getElementById(location.hash.slice(1))
    if(!question || !question.matches("details[id]"))return
    if(question.hidden && search)one("#clear-filters").click()
    question.open=true
    question.scrollIntoView({block:"start",behavior:"instant"})
  }
  if(bundle){
    window.addEventListener("hashchange",navigate)
    document.addEventListener("click",e=>{
      const top=e.target.closest("a")
      if(!top || !top.hash || !["#suporte","#privacidade","#inicio"].includes(top.hash))return
      if(top.hash===location.hash){
        e.preventDefault()
        window.scrollTo({top:0})
      }
    })
    navigate()
  }
  window.addEventListener("hashchange",revealQuestion)
  revealQuestion()
})()
