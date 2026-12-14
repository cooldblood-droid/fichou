(() => {
  "use strict"
  const $ = (selector,root=document) => root.querySelector(selector)
  const all = (selector,root=document) => [...root.querySelectorAll(selector)]
  const num = n => n.toLocaleString("pt-BR", {maximumFractionDigits:2})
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
  let timer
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
      if(dialog.id==="demo") clearInterval(timer)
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
    ["Guia de exercícios","Abra as instruções de cada exercício, mesmo sem internet na academia.","Biblioteca aberta no guia de supino reto com barra"]
  ]
  const sources=all("#step-photo img, #captures img").map(img=>img.getAttribute("src"))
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
  const gallery=$("#gallery")
  let current=0
  function showSlide(n){
    current=(n+shots.length)%shots.length
    const [title,copy,alt,plus]=shots[current]
    $("#full-screen").src=sources[current]
    $("#full-screen").alt=alt
    $("#gallery-tag").textContent=plus?"Fichou! Plus":"Fichou! · Grátis"
    $("#gallery-title").textContent=title
    $("#caption").textContent=copy
    $("#counter").textContent="0"+(current+1)+" / 0"+shots.length
  }
  all("[data-gallery]").forEach(el=>el.addEventListener("click",()=>{
    showSlide(Number(el.dataset.gallery))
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
    if(!gesture)return
    const dx=e.changedTouches[0].clientX-gesture.clientX
    const dy=e.changedTouches[0].clientY-gesture.clientY
    if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.4)showSlide(current+(dx<0?1:-1))
    gesture=null
  },{passive:true})

  if (!$("#points")) return
  // Mesmas oito sessões de exemplo utilizadas nas imagens da loja.
  const lifts=[
    {loads:[62.5,65,67.5,70,72.5,75,77.5,80], day:19},
    {loads:[40,42.5,42.5,45,47.5,47.5,50,52.5],day:15},
    {loads:[140,150,160,170,170,180,190,200],day:19}
  ]
  function chart(index){
    all("[data-lift]").forEach(el=>el.setAttribute("aria-pressed",String(+el.dataset.lift===index)))
    const {loads,day}=lifts[index]
    const coords=[]
    const dates=[]
    const points=$("#points")
    points.replaceChildren()
    loads.forEach((v,i)=>{
      const date=new Date(2026,9,day+i*7)
      const label=date.getDate()+" "+["out","nov","dez"][date.getMonth()-9]
      dates.push(label)
      const x=i/(loads.length-1)
      const y=.90-.8*(v-loads[0])/(loads.at(-1)-loads[0])
      coords.push((x*460).toFixed(2)+" "+(y*147).toFixed(2))
      const pt=document.createElement("button")
      pt.type="button"
      pt.className="pt"
      pt.style.left=(x*100)+"%"
      pt.style.setProperty("--y",(y*100)+"%")
      const tip=document.createElement("span")
      tip.textContent=label+" · "+num(v)+" kg"
      pt.append(tip)
      pt.addEventListener("click",()=>pt.focus({preventScroll:true}))
      points.append(pt)
    })
    const d="M"+coords.join(" L")
    $("#line").setAttribute("d",d)
    $("#area-fill").setAttribute("d",d+" L460 147 L0 147 Z")
    $("#value").textContent=num(loads.at(-1))+" kg"
    $("#gain").textContent="+"+num(loads.at(-1)-loads[0])+" kg em 8 sessões"
    $("#first-label").textContent=dates[0]+" · "+num(loads[0])+" kg"
    $("#last-label").textContent=dates.at(-1)+" · "+num(loads.at(-1))+" kg"
  }
  all("[data-lift]").forEach(el=>el.addEventListener("click",()=>chart(Number(el.dataset.lift))))
  chart(0)

  // Demonstração local. Nenhum arquivo, treino ou dado pessoal é enviado ou salvo.
  const screen=$("#demo-screen")
  const demo=$("#demo")
  const phases=["sheet","log","rest","result"]
  let record
  function showDemo(phase){
    clearInterval(timer)
    screen.replaceChildren($("#demo-"+phase).content.cloneNode(true))
    $("#demo-step").textContent=(phases.indexOf(phase)+1)+" / "+phases.length
    if(phase==="sheet")record=null
    if(phase==="log")$("#log-form").addEventListener("submit",logSet)
    if(phase==="rest")startClock()
    if(phase==="result"){
      $("#session-log").textContent=num(record.reps)+(record.reps===1?" repetição":" repetições")+" × "+num(record.kg)+" kg"
      const diff=Math.round((record.kg-50)*100)/100
      $("#delta").textContent=diff===0?"Mesma carga do treino anterior.":num(Math.abs(diff))+" kg "+(diff>0?"a mais":"a menos")+" que a maior carga do treino anterior."
      $("[data-test]",screen).addEventListener("click",e=>openDialog("#access",e.currentTarget))
    }
    demo.scrollTop=0
    $("#demo-heading").focus({preventScroll:true})
  }
  function logSet(event){
    event.preventDefault()
    const reps=$("#reps").value.trim()
    const kg=$("#kg").value.trim().replace(",",".")
    const error=$(".validation")
    if(!/^\d{1,3}$/.test(reps) || Number(reps)<1){
      error.textContent="Informe um número inteiro de repetições maior que zero."
      $("#reps").focus()
      return
    }
    if(!/^\d{1,4}(\.\d{1,2})?$/.test(kg)){
      error.textContent="Informe o peso em quilos, por exemplo 52,5."
      $("#kg").focus()
      return
    }
    record={reps:Number(reps),kg:Number(kg)}
    showDemo("rest")
  }
  function startClock(){
    const deadline=Date.now()+120000
    const fmt=n=>String(n).padStart(2,"0")
    timer=setInterval(()=>{
      if(!demo.open||!$("#time-left")){clearInterval(timer);return}
      const seconds=Math.max(0,Math.ceil((deadline-Date.now())/1000))
      $("#time-left").textContent=fmt(Math.floor(seconds/60))+":"+fmt(seconds%60)
      if(seconds===0){
        clearInterval(timer)
        $("#time-status").textContent="Descanso concluído"
        $("[data-next=result] span").textContent="Ver série registrada"
      }
    },250)
  }
  demo.addEventListener("click",e=>{
    const next=e.target.closest("[data-next]")
    if(next)showDemo(next.dataset.next)
  })
  all("[data-demo]").forEach(el=>el.addEventListener("click",()=>{
    openDialog("#demo",el)
    showDemo("sheet")
  }))
})()
