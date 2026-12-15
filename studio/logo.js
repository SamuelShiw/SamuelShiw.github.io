import {Scene, PerspectiveCamera, WebGLRenderer, Mesh, Group, ShaderMaterial} from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// (center x, center y, height) in the original Módulo grid
const grid=[
 [-1.79,2,1],[-1.79,.59,1.18],[-1.79,-.625,1.25],[-1.79,-1.875,1.25],
 [-2.79,-2,1],[-3.79,-2,1],[-3.79,-1,1],
 ...[-.21,3.79].flatMap(x=>[2,1,0,-1,-2].map(y=>[x,y,1])),
 [.79,.94,1.12],[2.79,.94,1.12],[1.79,0,1]
];
const smooth=v=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)};
export function start(){
 const host=document.querySelector('#modulo'),spin=document.querySelector('#spin');
 const renderer=new WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
 const scene=new Scene(),cam=new PerspectiveCamera(31,1,.1,60),jm=new Group();
 scene.add(jm);
 const material=new ShaderMaterial({
  vertexShader:`
   varying vec3 N,P,L;
   void main(){
     vec4 p=modelViewMatrix*vec4(position,1.);
     N=normalMatrix*normal;P=p.xyz;L=position;
     gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec3 N,P,L;
   float strip(float d,float w){return 1./(1.+d*d/(w*w));}
   void main(){
    vec3 n=normalize(N),v=normalize(-P),r=reflect(-v,n);
    float rim=pow(1.-max(0.,dot(n,v)),3.);
    float shade=.50+.46*n.z+.37*n.y-.23*n.x+.053*L.y;
    float key=strip(r.y+.14*r.x-.78,.075)+.9*strip(r.x+.86,.048)+.8*strip(r.y+.89,.039);
    float soft=strip(r.x-.26*r.y+.45,.24);
    float edge=1.-smoothstep(.0,.14,.49-max(abs(L.x),abs(L.y)*.86));
    vec3 base=vec3(1.14*shade,.292*shade*shade+.017,.058*shade+.01);
    base+=vec3(.13,.078,.043)*soft;
    base*=1.-.09*edge;
    base+=vec3(1.,.89,.76)*(key*(.29+.61*rim+.55*(1.-n.z*n.z))+.43*rim);
    gl_FragColor=vec4(base,1.);
   }`
 });
 const geos=new Map();
 grid.forEach(([x,y,h])=>{
   if(!geos.has(h))geos.set(h,new RoundedBoxGeometry(.964,h-.036,1.06,4,.07));
   jm.add(new Mesh(geos.get(h),material));
 });
 const canvas=renderer.domElement;host.append(canvas);
 let visible=true,dead=false,frame,angle=0,target=0,drag=null,progress=0,prev=0;
 const mast=host.closest('.mast'),begin=performance.now();
 function wake(){if(!frame&&visible&&!dead&&!document.hidden)frame=requestAnimationFrame(draw)}
 function resize(){
   const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
   renderer.setPixelRatio(Math.min(2,devicePixelRatio,1450/w));
   renderer.setSize(w,h,false);cam.aspect=w/h;cam.position.z=14.6;cam.updateProjectionMatrix();wake();
 }
 function draw(now){
   frame=0;if(dead||!visible||document.hidden)return;
   const elapsed=(now-begin)/1000;
   const dt=Math.min(.05,(now-prev)/1000);prev=now;
   angle+=(target-angle)*(1-Math.exp(-dt*(drag?22:6)));
   const p=smooth(scrollY/Math.max(450,mast.offsetHeight));
   progress+=(p-progress)*(1-Math.exp(-dt*12));
   const intro=smooth(1-elapsed/1.42);
   jm.rotation.set(.29-.36*progress,-.44+angle+.85*progress-.36*intro,.115-.22*progress);
   jm.children.forEach((piece,i)=>{
     const [x,y]=grid[i],a=smooth(1-(elapsed-(i===0?.46:i*.021))/.95);
     const f=a*.58+progress*.88;
     piece.position.set(x+f*(x*.24+Math.sin(3.7*i)),y+f*(y*.46+Math.cos(i*6.6)),f*2*Math.sin(i*3.4));
     piece.rotation.set(f*Math.sin(i),f*Math.cos(i),f*.5*Math.sin(i*5));
   });
   renderer.render(scene,cam);
   if(!host.classList.contains('live')){host.classList.add('live');spin.hidden=false}
   if(elapsed<1.55||Math.abs(target-angle)>.0005||Math.abs(progress-p)>.0005)wake();
 }
 host.addEventListener('pointerdown',e=>{
   if(!e.isPrimary)return;
   drag={id:e.pointerId,x:e.clientX,angle};
   host.setPointerCapture(e.pointerId);
 });
 host.addEventListener('pointermove',e=>{
   if(e.pointerId!==drag?.id)return;
   target=drag.angle+(e.clientX-drag.x)/host.clientWidth*6.28;wake();
 });
 host.addEventListener('lostpointercapture',()=>{
   drag=null;target=Math.round(target/(Math.PI*2))*(Math.PI*2);wake();
 });
 spin.onclick=()=>{target+=Math.PI*2;wake()};
 canvas.addEventListener('webglcontextlost',()=>{dead=true;host.classList.remove('live');spin.hidden=true});
 new ResizeObserver(resize).observe(host);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;wake()}).observe(host);
 document.addEventListener('visibilitychange',wake);
 window.addEventListener('scroll',wake,{passive:true});resize();
}
