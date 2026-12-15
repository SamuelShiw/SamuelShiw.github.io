(()=>{
 const visits=document.querySelector('#visits'), panel=document.querySelector('#visit');
 const data=[
  ['10:00','402','Andrea','El cliente pidió una visita por WhatsApp. El departamento está disponible.'],
  ['14:30','205','Diego','El cliente aceptó el nuevo horario. Falta registrar su confirmación.'],
  ['17:00','701','Julia','La familia eligió la última visita del día. El asesor ya tiene las llaves.']
 ];
 let chosen=0;
 const confirmed=new Set();
 function paint(){
  const [time,unit,advisor,task]=data[chosen],done=confirmed.has(chosen);
  [...visits.children].forEach((button,i)=>{
   button.setAttribute('aria-pressed',String(i===chosen));
   button.lastChild.textContent=confirmed.has(i)?'Confirmada':'Pendiente';
  });
  panel.innerHTML='<div class="line"><h4>Depto. '+unit+'</h4><b class="'+(done?'done':'')+'">'+(done?'Confirmada':'Por confirmar')+'</b></div><p>'+advisor+' · '+(done?'Visita agendada para las '+time+'. Próximo paso, compartir las indicaciones de ingreso.':task)+'</p><button class="pill">'+(done?'Deshacer confirmación':'Confirmar visita')+'</button>';
  panel.querySelector('button').onclick=()=>{
   if(done)confirmed.delete(chosen);else confirmed.add(chosen);
   paint();panel.querySelector('button').focus({preventScroll:true});
  };
 }
 data.forEach(([time],i)=>{
  const button=document.createElement('button');button.innerHTML=time+'<small></small>';
  button.onclick=()=>{chosen=i;paint()};visits.append(button);
 });
 document.querySelector('#reset').onclick=()=>{chosen=0;confirmed.clear();paint()};
 paint();
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('#nav.open'))document.querySelector('#menu').click()});
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&!navigator.connection?.saveData){
   import('./logo.min.js').then(m=>m.start()).catch(()=>document.querySelector('#modulo').classList.remove('live'));
 }
})();
