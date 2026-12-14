import * as T from 'three';

export function sculpture(stage) {
  const renderer = new T.WebGLRenderer({ alpha:true, antialias:true, powerPreference:'low-power' });
  const scene = new T.Scene(), camera = new T.OrthographicCamera(-2.34,2.34,2.34,-2.34,.1,20);
  camera.position.z = 8;
  class Strand extends T.Curve {
    getPoint(u, p = new T.Vector3()) {
      const t = u * Math.PI * 2;
      const r = 1.06 + .52*Math.cos(3*t);
      return p.set(r*Math.cos(2*t),r*Math.sin(2*t),.64*Math.sin(3*t));
    }
  }
  const geo = new T.TubeGeometry(new Strand(),480,.497,96,true);
  geo.center();
  // Reflected studio gradients in display space. The ridges use the surface
  // tangent, so they follow the curve even when the viewer rotates it.
  const mat = new T.ShaderMaterial({
    uniforms:{tint:{value:new T.Vector3(.03,.23,1.)}},
    vertexShader:`
      varying vec3 N;
      varying vec3 P;
      varying vec2 uv0;
      void main(){
        uv0=uv;
        N=normalMatrix*normal;
        P=(modelViewMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*vec4(P,1.);
      }`,
    fragmentShader:`
      varying vec3 N;
      varying vec3 P;
      varying vec2 uv0;
      uniform vec3 tint;
      float band(float x,float a,float b,float blur){
        return smoothstep(a-blur,a+blur,x)*(1.-smoothstep(b-blur,b+blur,x));
      }
      void main(){
        vec3 n=normalize(N);
        vec3 tanU=normalize(cross(dFdy(P),n)*dFdx(uv0.x)+cross(n,dFdx(P))*dFdy(uv0.x));
        float u=uv0.x*324.;
        float aa=1.-smoothstep(.23,.7,fwidth(u));
        float groove=cos(6.283185*u);
        float edge=smoothstep(.23,.97,groove)*aa;
        vec3 nr=normalize(n+tanU*sin(6.283185*u)*(.014+.052*edge)*aa);
        vec3 R=reflect(vec3(0.,0.,-1.),nr);
        float y=R.y+.34*R.x+.15*sin(R.z*4.+P.y);
        float x=R.x-.2*R.z;
        float f=pow(1.-max(n.z,0.),3.);
        float light=.48+.27*y+.24*sin(4.*x-2.*y+P.y)+.14*R.z;
        vec3 c=mix(vec3(.004,.011,.065),tint,clamp(light+.15,0.,1.));
        c+=tint*.28*band(y,-.67,-.14,.26);
        c=mix(c,vec3(.006,.012,.06),.87*band(y,-.15,.14,.093));
        c+=vec3(.96,.99,1.)*(.84*band(y,.47,.85,.24)+.42*band(y,.43,.49,.024));
        c+=vec3(.68,.85,1.)*(.72*band(y,-.88,-.76,.075)+.46*band(x,-.96,-.69,.13));
        c+=vec3(.96,.99,1.)*.84*band(x,.56,.61,.033)*smoothstep(-.63,.58,R.y);
        c=mix(c,vec3(.75,.85,1.),f*.86);
        c*=1.-.35*edge;
        c+=vec3(.13,.16,.23)*aa*pow(max(0.,sin(6.283185*u)),7.);
        c*=smoothstep(-1.8,.4,P.z+8.)*.63+.37;
        gl_FragColor=vec4(c,1.);
      }`
  });
  const object = new T.Mesh(geo,mat);
  scene.add(object);
  const canvas=renderer.domElement;
  stage.append(canvas);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const pause=document.querySelector('#pause');
  const vector=mat.uniforms.tint.value;
  const target=vector.clone();
  let rx=.16,ry=-.13,zoom=1,drift=0,visible=true,paused=reduced.matches,last=0,frame=0,drag;
  object.rotation.set(rx,ry,.38);
  function paint(time){
    frame=0;
    if(!visible||document.hidden)return;
    const dt=Math.min(50,time-last);last=time;
    if(!paused&&!drag)drift+=dt*.00038;
    const a=paused||drag?1:1-Math.exp(-dt*.009);
    object.rotation.x+=(rx+.17*Math.sin(drift)-object.rotation.x)*a;
    object.rotation.y+=(ry+.34*Math.sin(drift*.71)-object.rotation.y)*a;
    object.rotation.z=.38+.18*Math.sin(drift*.51);
    object.position.y=.045*Math.sin(drift*1.6);
    vector.lerp(target,paused?1:a);
    object.scale.setScalar(zoom);
    renderer.render(scene,camera);
    if(!paused&&!drag)requestDraw();
  }
  function requestDraw(){if(!frame)frame=requestAnimationFrame(paint)}
  function resize(){
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!h||!w)return;
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.8,1100/Math.max(w,h)));
    renderer.setSize(w,h,false);
    camera.right=2.34*w/h;camera.left=-camera.right;
    zoom=Math.min(1,w/h);
    camera.updateProjectionMatrix();
    requestDraw();
  }
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;requestDraw()}).observe(stage);
  document.addEventListener('visibilitychange',requestDraw);
  const update=()=>{
    pause.setAttribute('aria-label',paused?'Reanudar giro':'Pausar giro');
    pause.classList.toggle('stopped',paused);
    requestDraw();
  };
  pause.onclick=()=>{paused=!paused;update()};
  reduced.onchange=()=>{paused=reduced.matches;update()};
  canvas.onpointerdown=e=>{
    drag=[e.clientX,e.clientY,rx,ry];canvas.setPointerCapture(e.pointerId)
  };
  canvas.onpointermove=e=>{
    if(!drag)return;
    ry=drag[3]+(e.clientX-drag[0])*.011;
    rx=drag[2]+(e.clientY-drag[1])*.009;
    requestDraw();
  };
  canvas.onlostpointercapture=()=>{drag=null;requestDraw()};
  stage.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key))return;
    e.preventDefault();
    ry+=e.key==='ArrowRight'?.24:e.key==='ArrowLeft'?-.24:0;
    rx+=e.key==='ArrowDown'?.24:e.key==='ArrowUp'?-.24:0;
    requestDraw();
  };
  const swatches=document.querySelectorAll('[data-tint]');
  swatches.forEach(b=>b.onclick=()=>{
    target.fromArray(b.dataset.tint.split(',').map(Number));
    swatches.forEach(s=>s.setAttribute('aria-pressed',s===b));
    requestDraw();
  });
  resize();update();
  stage.tabIndex=0;
  stage.parentNode.classList.add('ready');
  canvas.onwebglcontextlost=()=>{visible=false;stage.parentNode.classList.remove('ready')};
  canvas.onwebglcontextrestored=()=>{visible=true;stage.parentNode.classList.add('ready');requestDraw()};
}
