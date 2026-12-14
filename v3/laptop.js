import * as T from 'three';
import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {build} from './model.js';

const clamp=x=>Math.max(0,Math.min(1,x));
const mix=(a,b,t)=>a+(b-a)*t;
function ease(a,b,x){
  const t=clamp((x-a)/(b-a));
  return t*t*(3-2*t);
}
export function laptop(){
  const $=s=>document.querySelector(s), html=document.documentElement;
  const stage=$('#stage'), intro=$('.intro'), hint=$('.hint'), gallery=$('#work');
  const shadow=$('.penumbra'), gate=$('#proyectos'), hero=$('.hero'), journey=$('#journey');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  if(motion.matches)return;
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(35,1,.1,60);
  const {root,lid,screen}=build();
  scene.add(root);
  camera.position.z=17;
  camera.updateMatrixWorld();
  const canvas=renderer.domElement;
  stage.append(canvas);
  gsap.registerPlugin(ScrollTrigger);

  // Travel and easing are expressed as fractions of the sticky scene.
  const pose={yaw:.56,pitch:.39,roll:.076,hinge:.42};
  const timeline=gsap.timeline({paused:true})
    .to(pose,{hinge:-.13,duration:.31,ease:'power2.inOut'},0)
    .to(pose,{yaw:0,roll:0,duration:.49,ease:'power1.inOut'},0)
    .to(pose,{pitch:.13,duration:.42,ease:'sine.inOut'},.07)
    .to({}, {duration:.51},.49);
  const probe=new T.Vector3();
  let width,height,small,depth,dpr,travel,start,nav,introEnd;
  let pending=0,trigger,labTrigger,active=true,previous=-1,last=0;
  const touch=matchMedia('(pointer:coarse)').matches;

  function measure(){
    width=stage.clientWidth;height=stage.clientHeight;
    small=width<=760;
    travel=gate.offsetTop-journey.offsetTop;
    start=journey.getBoundingClientRect().top+scrollY;
    nav=parseFloat(getComputedStyle(hero).top)||0;
    introEnd=intro.offsetTop+intro.offsetHeight;
    camera.aspect=width/height;
    dpr=Math.min(devicePixelRatio,2,1900/width,1460/height);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width,height,false);
    depth=height/(2*Math.tan(camera.fov*Math.PI/360));
    previous=-1;
  }
  function project(node,x,y,z){
    probe.set(x,y,z).applyMatrix4(node.matrixWorld);
    const unit=depth/(camera.position.z-probe.z);
    return [probe.x*unit,-probe.y*unit];
  }
  function compose(p){
    timeline.progress(p);
    root.rotation.set(pose.pitch,pose.yaw,pose.roll,'ZXY');
    lid.rotation.x=pose.hinge;
    root.updateMatrixWorld(true);
    // Fit both halves independently of aspect ratio, then dolly towards the display.
    const bounds=[];
    for(const sign of [-1,1]){
      bounds.push(project(root,3.21*sign,-.24,4.24),project(root,3.21*sign,0,-.07),
                  project(lid,3.21*sign,4.25,-.1));
    }
    const xs=bounds.map(v=>v[0]),ys=bounds.map(v=>v[1]);
    const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys);
    const [sx,sy]=project(screen,0,0,0);
    const sw=project(screen,3.08,0,0)[0]-project(screen,-3.08,0,0)[0];
    const sh=project(screen,0,-1.925,0)[1]-project(screen,0,1.925,0)[1];
    const open=ease(.02,.44,p),center=ease(.22,.65,p);
    const baseW=small?Math.min(width*.943,552):Math.min(width*.488,810);
    const baseH=small?Math.max(180,height-introEnd-113):height*.75;
    const base=Math.min(baseW/(r-l),baseH/(b-t));
    const full=Math.min(width*.947/(r-l),height*.87/(b-t));
    const enter=ease(.40,1,p);
    const zoom=mix(base,full,open)*Math.pow(Math.max(width/sw,height/sh)*1.008/full,enter);
    const targetX=width/2+(small?0:Math.min(width*.227,366))*(1-open);
    const initialY=small?(introEnd+height-64)/2:height*.462;
    const targetY=mix(initialY,height/2,open);
    const dx=targetX-mix((l+r)/2,sx,center)*zoom;
    const dy=targetY-mix((t+b)/2,sy,center)*zoom;
    camera.zoom=zoom;
    camera.setViewOffset(width,height,width/2-dx,height/2-dy,width,height);
    camera.updateProjectionMatrix();

    shadow.style.left=targetX+'px';
    shadow.style.top=(dy+b*zoom+height*.049)+'px';
    shadow.style.width=((r-l)*zoom*.84)+'px';
    shadow.style.opacity=1-ease(.33,.57,p);
    return {x:dx+sx*zoom,y:dy+sy*zoom,w:sw*zoom,h:sh*zoom};
  }

  function clearGallery(){
    for(const k of ['transform','opacity','clip-path','pointer-events','visibility'])gallery.style.removeProperty(k);
  }
  function draw(){
    pending=0;
    if(!active||document.hidden)return;
    const delta=scrollY-start+nav;
    const target=clamp(delta/travel);
    const now=performance.now();
    const dt=Math.min(48,now-last);
    last=now;
    const gap=Math.abs(target-previous);
    // Smooth stepped wheel input without intercepting native touch or anchor scrolling.
    const smooth=previous>=0 && !touch && gap>.00035 && gap<.24 && delta<travel+1 && delta>=0;
    const p=smooth?mix(previous,target,1-Math.exp(-dt/46)):target;
    if(smooth)schedule();
    if(previous===p)return;
    previous=p;
    const fade=ease(.005,.21,p);
    intro.style.opacity=1-fade;
    intro.style.visibility=fade===1?'hidden':'';
    intro.style.transform='translateY('+(-fade*54)+'px)';
    hint.style.opacity=1-ease(0,.09,p);
    hint.style.visibility=p>.09?'hidden':'';
    if(p>=1){
      clearGallery();canvas.style.visibility='hidden';shadow.style.opacity=0;
      return;
    }
    canvas.style.visibility='';
    const rect=compose(p);
    renderer.render(scene,camera);
    // Align the real, accessible HTML gallery to the projected glass.
    // It reaches its natural layout at the last frame, with no duplicate cards.
    if(p<.485){
      gallery.style.visibility='hidden';
      gallery.style.pointerEvents='none';
      gallery.style.transform='none';
      return;
    }
    const reveal=ease(.50,.65,p);
    const fit=Math.min(1,rect.w/width);
    const scale=fit;
    const left=(width-width*scale)/2;
    const top=Math.max(0,rect.y-rect.h/2);
    const clipX=Math.max(0,(width*scale-rect.w)/(2*scale));
    const clipB=Math.max(0,gallery.offsetHeight-rect.h/scale);
    const clipR=Math.min(24,rect.w*.016)*(1-ease(.76,.97,p));
    gallery.style.visibility='';
    gallery.style.pointerEvents=p>.93?'auto':'none';
    gallery.style.transform='translate3d('+left+'px,'+(top+delta-travel)+'px,0) scale('+scale+')';
    gallery.style.clipPath='inset(0 '+clipX+'px '+clipB+'px round '+clipR+'px)';
    gallery.style.opacity=reveal;
    if(rect.w>=width&&rect.h>=height&&reveal===1)canvas.style.visibility='hidden';
  }
  function schedule(){if(!pending&&active)pending=requestAnimationFrame(draw)}
  function resize(){if(active){measure();schedule()}}
  function stop(){
    active=false;trigger?.kill();labTrigger?.kill();
    html.classList.remove('cinematic');
    canvas.style.visibility='hidden';
    clearGallery();
    for(const el of [shadow,hint,intro])el.removeAttribute('style');
  }
  const initialTarget=location.hash&&document.getElementById(location.hash.slice(1));
  html.classList.add('cinematic');
  try{
    measure();draw();
    labTrigger=ScrollTrigger.create({
      trigger:'#laboratorio',start:'top 94%',end:'top 20%',
      onUpdate:s=>$('#laboratorio').style.setProperty('--glow',s.progress)
    });
    trigger=ScrollTrigger.create({trigger:journey,start:()=> 'top '+nav+'px',end:()=>'+='+travel,onUpdate:schedule,onRefresh:resize});
    new ResizeObserver(resize).observe(stage);
    new ResizeObserver(resize).observe(intro);
    document.addEventListener('visibilitychange',schedule);
    addEventListener('scroll',schedule,{passive:true});
    // The anchor stays in normal flow even while the gallery is projected.
    gallery.addEventListener('focusin',e=>{
      if(active && previous<.98 && e.target.matches(':focus-visible'))gate.scrollIntoView({behavior:'instant'});
    });
    motion.addEventListener('change',e=>{if(e.matches)stop()});
    canvas.addEventListener('webglcontextlost',stop);
    if(initialTarget&&initialTarget.offsetTop>=gate.offsetTop)initialTarget.scrollIntoView({behavior:'instant'});
  }catch(error){stop();throw error}
}
