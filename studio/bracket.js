(()=>{
 document.querySelector('footer a[href="lithos-v3.html"]')?.setAttribute("href","../#lithos-v3");
 const slides=[...document.querySelectorAll('.slides figure')];
 const tabs=document.querySelector('.tabs'),controls=document.querySelector('.controls');
 const viewer=document.querySelector('dialog'),image=viewer.querySelector('img');
 const viewport=viewer.querySelector('.viewport'),zoom=document.querySelector('#zoom');
 const tour=document.querySelector('.tour');
 let current=0,start,suppress=false;
 function enlarge(active){
   viewport.classList.toggle('large',active);
   zoom.textContent=active?'Ajustar':'Ampliar';
   zoom.setAttribute('aria-pressed',String(active));
   viewport.scrollTo(0,0);
 }
 function select(index,record=true){
   current=(index+slides.length)%slides.length;
   slides.forEach((s,i)=>{
     s.hidden=i!==current;
     const link=tabs.children[i];
     if(s.hidden)link.removeAttribute('aria-current');else link.setAttribute('aria-current','true');
   });
   const tab=tabs.children[current];
   tabs.scrollLeft=tab.getBoundingClientRect().left-tabs.getBoundingClientRect().left+tabs.scrollLeft-(tabs.clientWidth-tab.clientWidth)/2;
   if(record)history.replaceState(null,'','#'+slides[current].id);
 }
 slides.forEach((slide,i)=>{
   const tab=document.createElement('a');
   tab.textContent=slide.dataset.tab;tab.href='#'+slide.id;
   tab.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();select(i)};
   tabs.append(tab);
   const shot=slide.querySelector('.shot');
   shot.addEventListener('pointerdown',e=>{suppress=false;start=e.isPrimary?[e.clientX,e.clientY]:null});
   shot.addEventListener('pointerup',e=>{
     if(!start||!e.isPrimary)return;
     const x=e.clientX-start[0],y=e.clientY-start[1];start=null;
     if(Math.abs(x)>48&&Math.abs(x)>Math.abs(y)*1.5){suppress=true;select(i+(x<0?1:-1))}
   });
   shot.onclick=e=>{
     if(!viewer.showModal||e.ctrlKey||e.metaKey)return;
     e.preventDefault();if(suppress&&e.detail)return;
     image.src=shot.href;image.alt=slide.querySelector('img').alt;
     viewer.querySelector('strong').textContent=slide.dataset.tab;
     enlarge(false);viewer.showModal();
   };
 });
 zoom.onclick=()=>enlarge(!viewport.classList.contains('large'));
 viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
 controls.hidden=false;
 controls.children[0].onclick=()=>select(current-1);
 controls.children[1].onclick=()=>select(current+1);
 tour.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();select(current+(e.key==='ArrowLeft'?-1:1));
   if(tabs.contains(e.target))tabs.children[current].focus({preventScroll:true});
 };
 function restore(){
   const index=slides.findIndex(s=>'#'+s.id===location.hash);
   if(index>=0){select(index,false);tour.scrollIntoView()}
   else if(location.hash==='#bracket-validacion'||location.hash==='#bracket-aporte')document.querySelector(location.hash).open=true;
 }
 select(0,false);restore();window.addEventListener('hashchange',restore);
 document.querySelector('.cover').onclick=e=>{
   if(e.ctrlKey||e.metaKey)return;
   e.preventDefault();select(0);tour.scrollIntoView();
 };
})();
