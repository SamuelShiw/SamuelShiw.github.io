const projects = [
  {
    id:'bracket', name:'BRACKET', type:'Gestión clínica', status:'Implementado · Prácticas profesionales',
    question:'¿Qué pasa entre la cita y el pago?',
    context:'Recepción organiza la agenda, el consultorio registra el tratamiento y caja cobra. Una misma atención cambia de manos varias veces.',
    decision:'Diseñé e implementé el sistema para que cada persona vea las acciones de su rol. Separé el cierre clínico del registro de cargos y pagos. Así, terminar una atención no implica que la cuenta ya esté saldada.',
    stack:'React · TypeScript · Node.js · PostgreSQL',
    shots:[['bracket/agenda','Agenda por sillón y estado de una cita. Datos sintéticos.'],['bracket/odontograma','Odontograma y registro clínico. Datos sintéticos.'],['bracket/caja','Detalle de un cargo en caja. Datos sintéticos.']]
  },
  {
    id:'lithos-v3', name:'Lithos V3', type:'Costos y operación minera', status:'Demostración técnica local',
    question:'¿Cuánto costó avanzar un metro?',
    context:'Para responder hay que reunir lo que se produjo, los recursos que se usaron y el precio que tenía cada recurso durante la guardia.',
    decision:'Construí un tablero que cruza consumos con producción física y aplica el precio histórico. Se puede aislar una labor o una guardia y comparar costos por tonelada y por metro.',
    stack:'Python · Streamlit · pandas · Supabase',
    shots:[['lithos21-indicadores','Indicadores de producción y eficiencia con eventos simulados.'],['lithos21-costos','Distribución de costos por recurso en la demostración.']]
  },
  {
    id:'helpmetechbot',name:'HelpMeTechBot',type:'Asistente de soporte con IA',status:'Prototipo académico · SENATI',
    question:'“Quiero reiniciar” o “se reinicia solo”.',
    context:'Las dos frases comparten un verbo, pero la primera pide instrucciones y la segunda describe una falla.',
    decision:'Conecté el chat con Azure AI Language. El servidor interpreta la intención y las entidades para elegir entre mostrar una guía, pedir más información o generar un ticket temporal.',
    stack:'React · TypeScript · Express · Azure AI Language',
    shots:[['help-conversacion','Conversación de soporte y análisis de intención.']]
  },
  {
    id:'ptf-110',name:'PTF-110',type:'Análisis de turnos mineros',status:'Herramienta local',
    question:'¿Cuadran las horas de máquina?',
    context:'Revisar los partes de perforación exigía contrastar a mano distintas hojas de Excel antes de poder confiar en los totales.',
    decision:'Implementé la lectura en el navegador. La herramienta cruza los registros diarios con las labores, normaliza fechas y números, y marca duplicados o diferencias en los horómetros para revisar el turno de origen.',
    stack:'React · TypeScript · SheetJS · ECharts · Vitest'
  },
  {
    id:'ecoregistro',name:'EcoRegistro',type:'Aplicación Android para campo',status:'Proyecto académico · SENATI',
    question:'¿Y si el teléfono pierde la señal?',
    context:'Un registro de residuos debe poder hacerse donde se recoge el material, incluso sin acceso a internet.',
    decision:'Diseñé y desarrollé la aplicación para guardar el registro en SQLite en el propio dispositivo. Cuando vuelve la conexión, Firebase permite sincronizar los datos.',
    stack:'Java · SQLite · Firebase'
  },
  {
    id:'sistema-contable-constructora',name:'Sistema contable',type:'Contabilidad para construcción',status:'Prototipo detenido',
    question:'Una empresa, varias obras.',
    context:'La constructora necesitaba separar la información contable por empresa, proyecto y centro de costo.',
    decision:'Definí la estructura modular del sistema y preparé el tablero inicial, el arranque de la API y la comprobación de la base de datos. El proyecto se detuvo antes de completar los flujos contables.',
    stack:'React · Vite · FastAPI · SQLAlchemy · PostgreSQL'
  },
  {
    id:'jmael',name:'JMael.me',type:'Diseño y desarrollo web',status:'Proyecto personal',
    question:'¿Cómo se muestra el trabajo detrás de una interfaz?',
    context:'Quería que quien visite mi portafolio pueda pasar de una captura a una decisión de producto y, de ahí, al detalle técnico.',
    decision:'Organicé los proyectos por casos, con capturas ampliables y una sección de cortos. En la versión personal, una laptop 3D se abre al deslizar. Para el estudio, construí el monograma de JMael con 20 piezas que se ensamblan en Three.js.',
    stack:'HTML · CSS · JavaScript · Three.js · GLSL · GSAP'
  }
];
const films=[
  {slug:'una-vez',name:'Una Vez',credit:'Bad Bunny × Mora',duration:'0:30'},
  {slug:'netflix',name:'Netflix',credit:'Comercial conceptual',duration:'0:20'},
  {slug:'whatsapp',name:'WhatsApp',credit:'Comercial conceptual',duration:'0:15'}
];
const $=selector=>document.querySelector(selector);
const arrow='<svg class="ne" aria-hidden="true"><use href="#arrow"/></svg>';
const rail=$('#rail'), detail=$('#detail'), inside=$('#inside');
const shotURL=path=>'assets/casos/'+path+'.webp';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
for(const p of projects){
  const link=document.createElement('a');
  link.href='#'+p.id;
  if(p.shots){
    link.className='card';
    link.innerHTML='<span class="visual"><span class="device"><img width="1440" style="height:auto" height="900" loading="lazy" src="'+shotURL(p.shots[0][0])+'" alt=""></span></span><span class="caption"><span><strong>'+p.name+'</strong><small>'+p.type+'</small></span><span class="round">'+arrow+'</span></span>';
    rail.append(link);
  } else {
    link.className='row';
    link.innerHTML='<strong>'+p.name+'</strong><small>'+p.type+'</small>'+arrow;
    $('#archive').append(link);
  }
}
films.forEach(({slug,name,credit,duration})=>{
  $('#films').insertAdjacentHTML('beforeend',`
    <a class="movie" href="#${slug}">
      <span class="visual">
        <img src="v3/media/${slug}.webp" alt="" loading="lazy" width="960" height="540">
        <span class="round"><svg><use href="#play"/></svg></span>
      </span>
      <span class="caption"><span><strong>${name}</strong><small>${credit}</small></span><small>${duration}</small></span>
    </a>`);
});
function controls(){
  $('#prev').disabled=rail.scrollLeft<=2;
  $('#next').disabled=rail.scrollLeft>=rail.scrollWidth-rail.clientWidth-2;
}
function step(dir){
  rail.scrollBy({left:dir*(rail.children[1].offsetLeft-rail.children[0].offsetLeft),behavior:reduce.matches?'instant':'smooth'});
}
$('#prev').onclick=()=>step(-1);
$('#next').onclick=()=>step(1);
rail.onscroll=controls;
new ResizeObserver(controls).observe(rail);
controls();

let current,slide=0,oldFocus,zoomed=false,scrollTop=0;
function drawShot(){
  const [path,caption]=current.shots[slide];
  const img=$('#shot');
  img.src=shotURL(path);img.alt=caption;
  if(!reduce.matches)img.animate([{opacity:.3,transform:'scale(.985)'},{opacity:1,transform:'scale(1)'}],{duration:340,easing:'ease-out'});
  $('#label').textContent=caption;
  $('#counter').textContent=(slide+1)+' / '+current.shots.length;
}
function changeShot(dir){
  slide=(slide+dir+current.shots.length)%current.shots.length;
  drawShot();
}
const flows={
 'ptf-110':['Partes de turno','Validación de datos','Informe de perforación'],
 ecoregistro:['Registro en campo','Guardado local','Sincronización'],
 'sistema-contable-constructora':['Empresa','Obra','Centro de costo'],
 jmael:['Modelo 3D','Movimiento al deslizar','Galería de proyectos']
};
function showCase(p){
  const i=projects.indexOf(p), next=projects[(i+1)%projects.length], prev=projects[(i+projects.length-1)%projects.length];
  const tones=['#ffb1b7','#8baecb','#b5beff','#f4c787','#93d4b9','#abc0db','#89aaff'];
  inside.innerHTML=`<article class="case" style="--tone:${tones[i]}">
    <div class="casebar"><a class="round" href="#${prev.id}" aria-label="Proyecto anterior, ${prev.name}"><svg class="left"><use href="#arrow"/></svg></a>
    <span>Proyecto <b>0${i+1}</b> / 07</span>
    <a class="round" href="#${next.id}" aria-label="Proyecto siguiente, ${next.name}"><svg><use href="#arrow"/></svg></a></div>
    <div class="inner"><h2 id="name">${p.name}<span>.</span></h2>
    <p class="type">${p.type}</p>
    <div class="state"><i></i>${p.status}</div>
    ${p.shots?`<figure><button id="enlarge" aria-label="Ampliar captura"><img id="shot" width="1440" height="900" style="height:auto"><span><svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6m0 6 7-7"/></svg></span></button>
    <figcaption><span id="label" aria-live="polite"></span>
    <span class="gallery" ${p.shots.length===1?'style="display:none"':''}><button class="round" id="back" aria-label="Captura anterior"><svg class="left"><use href="#arrow"/></svg></button><output id="counter"></output><button class="round" id="forward" aria-label="Captura siguiente"><svg><use href="#arrow"/></svg></button></span></figcaption></figure>`:
    `<ol class="flow">${flows[p.id].map((s,j)=>`<li><b>0${j+1}</b>${s}</li>`).join('')}</ol>`}
    <div class="story"><div><h3>${p.question}</h3><p>${p.context}</p></div>
    <div><h3>Mi aporte</h3><p>${p.decision}</p></div></div>
    <ul class="tools">${p.stack.split(' · ').map(s=>'<li>'+s+'</li>').join('')}</ul>
    <div class="actions"><a class="pill" href="https://jmael.me/projects/${p.id}.html?v=5201">Ficha técnica ${arrow}</a><a class="plain" href="#${next.id}">Siguiente · ${next.name}<svg><use href="#arrow"/></svg></a></div>
    </div></article>`;
  if(!p.shots)return;
  drawShot();
  $('#back').onclick=()=>changeShot(-1);
  $('#forward').onclick=()=>changeShot(1);
  const area=$('#enlarge');
  let touch,swiped=false;
  area.ontouchstart=e=>{touch=e.touches.length===1?e.touches[0]:null;swiped=false};
  area.ontouchend=e=>{
    if(!touch||p.shots.length<2)return;
    const dx=e.changedTouches[0].clientX-touch.clientX, dy=e.changedTouches[0].clientY-touch.clientY;
    if(Math.abs(dx)>42 && Math.abs(dx)>Math.abs(dy)*1.5){
      swiped=true;changeShot(dx<0?1:-1);
    }
  };
  area.onclick=e=>{
    if(swiped&&e.detail){swiped=false;return}
    scrollTop=detail.scrollTop;
    zoomed=true;
    inside.innerHTML='<div class="zoom" tabindex="0"><img id="name" src="'+$('#shot').src+'" alt="'+$('#shot').alt+'"></div>';
    $('.zoom img').onclick=dismiss;
    $('.dismiss').focus();
    $('.dismiss').setAttribute('aria-label','Volver a la ficha');
  };
}
function dismiss(){
  if(zoomed){
    zoomed=false;showCase(current);detail.scrollTop=scrollTop;
    $('.dismiss').setAttribute('aria-label','Cerrar');
    $('#enlarge').focus({preventScroll:true});
  }else if(history.state?.portfolio){
    history.back();
  }else{
    history.replaceState(null,'',location.href.split('#')[0]+'#'+(current?'proyectos':'laboratorio'));
    route();
    $(location.hash).scrollIntoView();
  }
}
function route(){
  const hash=location.hash.slice(1);
  current=projects.find(p=>p.id===hash);
  const index=films.findIndex(f=>f.slug===hash);
  zoomed=false;slide=0;
  $('.dismiss').setAttribute('aria-label','Cerrar');
  if(!current&&index<0){
    if(detail.open){
      detail.close();inside.replaceChildren();oldFocus?.focus({preventScroll:true});
    }
    return;
  }
  if(!detail.open)oldFocus=document.activeElement;
  if(current)showCase(current);
  else{
    const {slug,name,credit}=films[index];
    inside.innerHTML=`<h2 class="film-title" id="name">${name} · ${credit}</h2>
      <video controls playsinline preload="metadata" poster="v3/media/${slug}.webp" src="v3/media/${slug}.mp4" aria-labelledby="name"></video>`;
  }
  if(!detail.open)detail.showModal();
  detail.scrollTop=0;
  $('.dismiss').focus({preventScroll:true});
  $('video')?.play().catch(()=>{});
}
detail.oncancel=e=>{e.preventDefault();dismiss()};
detail.onclick=e=>{if(e.target===detail)dismiss()};
$('.dismiss').onclick=dismiss;
detail.onkeydown=e=>{
  if(!zoomed&&current?.shots&&['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();changeShot(e.key==='ArrowRight'?1:-1);
  }
};
function menu(open){
  $('#nav').classList.toggle('open',open);
  $('#menu').setAttribute('aria-expanded',open);
}
$('#menu').onclick=()=>menu(!$('#nav').classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#nav').classList.contains('open')){menu(false);$('#menu').focus()}});
document.addEventListener('click',e=>{
  if(!e.target.closest('#menu'))menu(false);
  const link=e.target.closest('.card,.row,.movie,.offers a[data-case],.case a[href^="#"]');
  if(!link||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  const dest=link.dataset.case ? "#"+link.dataset.case : link.hash;
  if(detail.open)history.replaceState(history.state,'',dest);
  else history.pushState({portfolio:true},'',dest);
  route();
});
window.addEventListener('hashchange',route);
route();
const navLinks=[...document.querySelectorAll('nav a')];
function mark(){
  $('header').classList.toggle('scrolled',scrollY>12);
  navLinks.forEach(link=>{
    const rect=(link.hash==="#proyectos"?$("#work"):$(link.hash)).getBoundingClientRect();
    if(rect.top<=120&&rect.bottom>120)link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll',mark,{passive:true});
mark();
if('IntersectionObserver' in window&&!reduce.matches){
  const reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.remove('wait');reveal.unobserve(entry.target)}
  }));
  document.querySelectorAll('.bio>*,.movie,footer h2').forEach(el=>{
    el.classList.add('reveal','wait');reveal.observe(el);
  });
}
