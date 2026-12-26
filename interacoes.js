(() => {
  "use strict"
  const $ = (selector,root=document) => root.querySelector(selector)
  const all = (selector,root=document) => [...root.querySelectorAll(selector)]
  const menuButton = $(".menu-btn")
  const menu = $("#menu")
  function toggleMenu(open){
    menuButton.setAttribute("aria-expanded", String(open))
    menuButton.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu")
    menu.classList.toggle("open",open)
  }
  menuButton.addEventListener("click",()=>toggleMenu(!menu.classList.contains("open")))
  document.addEventListener("click",e=>{
    if(!e.target.closest(".menu-btn")) toggleMenu(false)
  })
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape" && menu.classList.contains("open")){
      toggleMenu(false)
      menuButton.focus()
    }
  })
  document.addEventListener("focusin",e=>{
    if(!e.target.closest(".top")) toggleMenu(false)
  })
  matchMedia("(min-width:1001px)").addEventListener("change",()=>toggleMenu(false))

  // Uma só janela aberta de cada vez. Ao fechar, devolva o foco à origem.
  let trigger
  function openDialog(id,origin){
    const old=$("dialog[open]")
    if(old) old.close()
    else trigger=origin.closest("#menu.open") ? menuButton : origin
    const dialog=$(id)
    dialog.showModal()
    dialog.scrollTop=0
  }
  all("dialog").forEach(dialog=>{
    dialog.addEventListener("close",()=>{
      if(!$("dialog[open]") && trigger) trigger.focus({preventScroll:true})
    })
    dialog.addEventListener("click",e=>{
      if(e.target===dialog || e.target.closest("[data-close]")) dialog.close()
    })
  })
  const status=$("#copy-status")
  const copyButton=$("[data-copy]")
  all("[data-test]").forEach(el=>el.addEventListener("click",()=>{
    status.textContent="Você pode revisar a mensagem antes de enviar."
    $("span",copyButton).textContent="Copiar"
    openDialog("#access",el)
  }))
  copyButton.addEventListener("click",async()=>{
    const email=$("#email")
    let copied=false
    try{
      await navigator.clipboard.writeText(email.textContent)
      copied=true
    }catch{
      const range=document.createRange()
      range.selectNodeContents(email)
      const sel=window.getSelection()
      sel.removeAllRanges()
      sel.addRange(range)
      try {copied=document.execCommand("copy")}catch{}
      if(copied)sel.removeAllRanges()
    }
    $("span",copyButton).textContent=copied?"Copiado":"Copiar"
    status.textContent=copied?"Endereço copiado. Cole no seu app de e-mail.":"O endereço está selecionado. Use a opção Copiar no seu dispositivo."
  })

  // A seção e a galeria usam as mesmas capturas originais.
  const shots=[
    ["Importar a ficha","Confira os exercícios, séries e repetições antes de aplicar a ficha.","Ficha de treino com seis exercícios para revisar"],
    ["Modo treino","Um exercício por vez, com a última carga e o cronômetro de descanso à vista.","Supino reto com barra, duas séries registradas e descanso em andamento"],
    ["Trocar exercício","Aparelho ocupado? Veja alternativas para o mesmo grupo muscular e escolha com a orientação do seu professor.","Sugestões para substituir o supino reto com barra"],
    ["Relatórios","Compare o período atual com o anterior e veja quantos dias treinou, o volume e o tempo total.","Resumo mensal com números e calendário de treinos",true],
    ["Evolução de carga","Veja os recordes e acompanhe a maior carga de cada sessão para um exercício específico.","Gráfico de agachamento livre de 62,5 kg a 80 kg em oito sessões",true],
    ["Histórico","Consulte os treinos anteriores, o volume das últimas semanas e suas maiores cargas.","Histórico de treinos com gráfico semanal e maiores cargas"],
    ["Guia de exercícios","Abra as instruções de cada exercício, mesmo sem internet na academia.","Biblioteca aberta no guia de supino reto com barra"],
    ["Meta da semana","Defina quantos dias quer treinar e acompanhe sua sequência.","Meta de quatro treinos cumprida"],
    ["Novo recorde","O aviso aparece ao registrar a série.","Recorde no supino reto"],
    ["Compartilhar treino","Escolha o formato e se quer exibir as cargas.","Prévia do resumo para Stories"],
    ["Modo professor","Monte e envie fichas por link. O acesso é gratuito durante o teste e será pago depois.","Lista de alunos fictícios"]
  ]
  const sources=all("#captures img").map(img=>img.dataset.src)
  const photo=$("#step-photo")
  const stage=$(".walk-stage")
  const steps=all(".step button")
  steps.forEach(button=>button.addEventListener("click",()=>{
    const wasOpen=button.getAttribute("aria-expanded")==="true"
    steps.forEach(other=>{
      const on=!wasOpen && button===other
      other.setAttribute("aria-expanded",String(on))
      other.closest(".step").classList.toggle("active",on)
      document.getElementById(other.getAttribute("aria-controls")).hidden=!on
    })
    const i=Number(button.dataset.step)
    stage.dataset.step=String(i)
    photo.dataset.gallery=String(i)
    photo.setAttribute("aria-label","Ampliar tela de "+shots[i][0].toLowerCase())
    $("img",photo).src=sources[i]
    $("img",photo).alt=shots[i][2]
  }))
  // As duas abas exibem trechos do mesmo PNG que a galeria abre por inteiro.
  const reportButtons=all("[data-report]")
  reportButtons.forEach(button=>button.addEventListener("click",()=>{
    const i=Number(button.dataset.report)
    const view=$(".report-view")
    for (const tab of reportButtons) tab.setAttribute("aria-pressed",String(tab===button))
    view.dataset.gallery=String(i)
    view.setAttribute("aria-label","Ampliar captura de "+shots[i][0].toLowerCase())
    $("img",view).src=sources[i]
    $("img",view).alt=shots[i][2]
    $(".report-footer [data-gallery]").dataset.gallery=String(i)
  }))

  const gallery=$("#gallery")
  const zoom=$("#zoom-shot")
  const allShots=shots.map((_,index)=>index)
  const tour=[0,1,5]
  let sequence=allShots
  let current=0
  function setZoom(active){
    gallery.classList.toggle("zoomed",active)
    zoom.setAttribute("aria-pressed",String(active))
    zoom.setAttribute("aria-label",active?"Reduzir captura":"Ampliar captura")
    $(".caption-end",gallery).textContent="Telas do app com dados de exemplo. Toque na imagem para "+(active?"reduzir.":"ampliar.")
    gallery.scrollTop=0
  }
  zoom.addEventListener("click",()=>setZoom(!gallery.classList.contains("zoomed")))
  function showSlide(n){
    setZoom(false)
    current=(n+sequence.length)%sequence.length
    const i=sequence[current]
    const [title,copy,alt,plus]=shots[i]
    $("#full-screen").src=sources[i]
    $("#full-screen").alt=alt
    $("#gallery-tag").textContent=sequence===tour?"Como funciona":i===10?"Teste aberto · grátis":plus?"Fichou PRO":"Fichou! · Grátis"
    $("#gallery-title").textContent=title
    $("#caption").textContent=copy
    $("#counter").textContent=String(current+1).padStart(2,"0")+" / "+String(sequence.length).padStart(2,"0")
  }
  all("[data-gallery],[data-tour]").forEach(el=>el.addEventListener("click",()=>{
    sequence=el.hasAttribute("data-tour")?tour:allShots
    showSlide(Number(el.dataset.gallery||0))
    openDialog("#gallery",el)
  }))
  $("#forward").addEventListener("click",()=>showSlide(current+1))
  $("#back").addEventListener("click",()=>showSlide(current-1))
  gallery.addEventListener("keydown",e=>{
    if(e.key==="ArrowLeft")showSlide(current-1)
    if(e.key==="ArrowRight")showSlide(current+1)
  })
  let gesture
  gallery.addEventListener("touchstart",e=>{gesture=e.touches.length===1?e.touches[0]:null},{passive:true})
  gallery.addEventListener("touchend",e=>{
    if(!gesture||gallery.classList.contains("zoomed"))return
    const dx=e.changedTouches[0].clientX-gesture.clientX
    const dy=e.changedTouches[0].clientY-gesture.clientY
    if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.4)showSlide(current+(dx<0?1:-1))
    gesture=null
  },{passive:true})

})()
