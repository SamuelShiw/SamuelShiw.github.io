import * as T from 'three';

function sheet(width,height,radius) {
  const shape=new T.Shape(), x=width/2, y=height/2, r=radius;
  shape.moveTo(-x+r,-y);
  shape.lineTo(x-r,-y); shape.quadraticCurveTo(x,-y,x,-y+r);
  shape.lineTo(x,y-r); shape.quadraticCurveTo(x,y,x-r,y);
  shape.lineTo(-x+r,y); shape.quadraticCurveTo(-x,y,-x,y-r);
  shape.lineTo(-x,-y+r);shape.quadraticCurveTo(-x,-y,-x+r,-y);
  return shape;
}
function panel(w,h,d,r,b=.01){
  const g=new T.ExtrudeGeometry(sheet(w-b*2,h-b*2,r-b),{
    depth:d-2*b,curveSegments:7,bevelSegments:4,bevelThickness:b,bevelSize:b
  });
  g.translate(0,0,b-d/2);
  return g;
}
function plate(w,h,r){
  const geo=new T.ShapeGeometry(sheet(w,h,r));
  const {position:v,uv}=geo.attributes;
  for(let i=0;i<v.count;i++)uv.setXY(i,v.getX(i)/w+.5,v.getY(i)/h+.5);
  return geo;
}
function add(parent,geo,mat,x,y,z,rx=0,ry=0){
  const mesh=new T.Mesh(geo,mat);
  mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,0);
  parent.add(mesh);return mesh;
}
function painted(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  paint(c.getContext('2d'),w,h);
  const texture=new T.CanvasTexture(c);
  texture.anisotropy=4;
  texture.colorSpace=T.SRGBColorSpace;
  return new T.MeshBasicMaterial({map:texture});
}

// A custom wallpaper. Each cut of the ribbon has its own highlight and shadow.
function silk(ctx,w,h){
  ctx.scale(w/1600,h/1000);
  function wash(path,axis,colors){
    const gradient=ctx.createLinearGradient(...axis);
    colors.forEach(([p,c])=>gradient.addColorStop(p,c));
    ctx.fillStyle=gradient;ctx.fill(new Path2D(path));
  }
  wash('M0 0H1600V1000H0Z',[400,40,1070,940],[[0,'#040d37'],[.38,'#1250cd'],[.75,'#17175a'],[1,'#070922']]);
  wash('M-60 650 C200 420 400 440 570 245 C750 40 1020 -90 1380 -50 L-60 -100Z',[190,68,480,409],[[0,'#092266'],[.55,'#185bde'],[.89,'#73caff'],[1,'#daeaff']]);
  wash('M-20 725 C390 395 500 525 790 155 Q890 15 1190 -60 L1680 -60 L1680 1140 L-20 1150Z',[420,446,770,772],[[0,'#3153d3'],[.12,'#7cbbff'],[.2,'#2c55d9'],[.43,'#121e91'],[.88,'#020c38']]);
  wash('M-20 738 C380 392 565 550 825 168 Q980 -55 1310 -60 H1700 V1060 H-40Z',[336,360,1020,720],[[0,'#1848cc'],[.34,'#0c287f'],[.62,'#071035'],[1,'#060e2e']]);
  wash('M130 1050 C345 660 865 735 1040 290 Q1190 -85 1760 -110 L1710 1120Z',[860,300,1330,741],[[0,'#accbff'],[.09,'#536feb'],[.27,'#1422a9'],[.65,'#1659fa'],[.94,'#70beff']]);
  wash('M370 1080 C610 725 925 815 1140 358 Q1290 40 1690 60 V1170Z',[1080,298,1370,755],[[0,'#030936'],[.48,'#0c2796'],[.86,'#3858f8'],[1,'#6f8fff']]);
  wash('M470 1060 C710 824 1065 882 1220 482 Q1330 200 1670 200 V1100Z',[1130,440,1450,960],[[0,'#b0edff'],[.08,'#59baff'],[.23,'#1464f5'],[.55,'#11238c'],[1,'#090e36']]);
  wash('M670 1080 C840 866 1220 1010 1410 620 Q1520 405 1700 410 V1150Z',[1340,585,1520,930],[[0,'#b0c9ff'],[.2,'#536afa'],[.62,'#1724aa'],[1,'#040927']]);
  ctx.fillStyle='#fff';
  ctx.fill(new Path2D('M775 426 H825 L766 574 H716Z M846 426 H896 L837 574 H787Z'));
  const glare=ctx.createLinearGradient(0,0,1000,400);
  [[0,'#ffffff4a'],[.56,'#ffffff13'],[.565,'#ffffff05'],[1,'#ffffff00']].forEach(([p,c])=>glare.addColorStop(p,c));
  ctx.fillStyle=glare;ctx.fillRect(0,0,1600,1000);
}

function deck(ctx,w,h,keys){
  ctx.scale(w/1600,h/1050);
  const rect=(x,y,a,b,r,c)=>{
    ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,a,b,r);ctx.fill();
  };
  const surface=ctx.createLinearGradient(0,0,1510,820);
  ['#828691','#bfc4cd','#d4d6dc','#aaaeb7','#d2d5de'].forEach((c,i)=>surface.addColorStop(i/4,c));
  ctx.fillStyle=surface;ctx.fillRect(0,0,1600,1050);
  const shade=ctx.createLinearGradient(0,0,0,100);
  shade.addColorStop(0,'#141521aa');shade.addColorStop(1,'#11152200');
  ctx.fillStyle=shade;ctx.fillRect(0,0,1600,100);
  for(let col=0;col<11;col++)for(let row=0;row<98;row++){
    for(const x of [24,1516]) rect(x+col*5.7,75+row*5.85,2.7,2.7,1.35,'#44454a');
  }
  rect(108,65,1384,602,24,'#f3f5fc');
  rect(108,61,1384,603,24,'#23232a');
  rect(113,65,1374,592,20,'#07070a');
  const rows=[
    ['esc','F1','F2','F3','F4','F5','F6','F7','F8','F9','F10','F11','F12','◉'],
    ['~','1','2','3','4','5','6','7','8','9','0','−','+','delete'],
    ['tab','Q','W','E','R','T','Y','U','I','O','P','[',']','|'],
    ['caps','A','S','D','F','G','H','J','K','L','Ñ','´','return'],
    ['shift','Z','X','C','V','B','N','M',',','.','/','shift'],
    ['fn','ctrl','alt','cmd','','cmd','alt','‹','⌃','›']
  ];
  ctx.textBaseline='middle';ctx.textAlign='center';
  rows.forEach((keys,r)=>{
    const y=77+r*96;
    const weights=keys.map(k=>({'':5.6,esc:1.43,delete:1.66,tab:1.56,caps:1.81,return:2.1,shift:2.32,cmd:1.35}[k]||1));
    const step=1358/weights.reduce((a,b)=>a+b);
    let x=121;
    keys.forEach((key,i)=>{
      const width=step*weights[i]-9;
      keys.push([x,y,width,85]);
      rect(x,y,width,85,11,'#50515a');
      const g=ctx.createLinearGradient(x,y,x+22,y+86);g.addColorStop(0,'#303137');g.addColorStop(1,'#111116');
      rect(x+1,y+2,width-2,82,10,g);
      ctx.fillStyle='#edf0fb';ctx.font=(key.length>1?16:21)+'px sans-serif';
      ctx.fillText(key,x+width/2,y+41);x+=step;
    });
  });
  rect(484,692,632,336,18,'#f6f8ff');
  rect(484,689,632,337,18,'#72747e');
  rect(487,692,626,331,16,'#b8bbc3');
  const noise=ctx.getImageData(0,0,w,h);
  let seed=2;
  for(let i=0;i<noise.data.length;i+=4){
    seed=(seed*16807)%2147483647;
    const n=8*(seed/2147483647-.5);
    for(let j=0;j<3;j++)noise.data[i+j]+=n;
  }
  ctx.putImageData(noise,0,0);
}

// One indexed mesh for the raised keys, with shared UVs from the keyboard atlas.
function keycaps(keys){
  const positions=[],uv=[],indices=[],dim=[];
  for(const [x,y,w,h] of keys){
    const first=positions.length/3;
    for(const [inset,z,brightness] of [[0,.0015,.24],[1,.018,.48],[4,.024,1]]){
      const r=10-inset;
      for(let k=0;k<4;k++){
        const cx=x+([0,3].includes(k)?w-10:10),cy=y+(k<2?h-10:10);
        for(let j=0;j<=3;j++){
          const a=Math.PI/2*(k+j/3);
          const u=(cx+r*Math.cos(a))/1600,v=(cy+r*Math.sin(a))/1050;
          positions.push((u-.5)*6.33,z,(v-.5)*4.21+2.08);
          uv.push(u,1-v);dim.push(brightness,brightness,brightness);
        }
      }
    }
    for(let j=0;j<32;j++){
      const i=first+j,n=first+Math.floor(j/16)*16+(j+1)%16;
      indices.push(i,n,n+16,i,n+16,i+16);
    }
    for(let k=1;k<15;k++)indices.push(first+32,first+32+k,first+33+k);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setAttribute('color',new T.Float32BufferAttribute(dim,3));
  geo.setIndex(indices);
  return geo;
}

function aluminum(){
  return new T.ShaderMaterial({
    vertexShader:`
      varying vec3 normalV; varying vec3 v; varying vec3 local;
      void main(){
        normalV=normalMatrix*normal;local=position;
        vec4 p=modelViewMatrix*vec4(position,1.);
        v=p.xyz;gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 normalV; varying vec3 v; varying vec3 local;
      void main(){
        vec3 n=normalize(normalV);
        vec3 r=reflect(normalize(v),n);
        float k=dot(r,vec3(-.37,.83,.24))+.05*v.x;
        float key=.51+.21*n.y+.12*r.x+.10*sin(5.*k);
        key+=.33*smoothstep(.36,.52,k)+.07*cos(v.x*1.63);
        key+=.28*exp(-pow(abs(k+.26)*17.,2.));
        key-=.25*exp(-pow(abs(k-.07)*11.,2.));
        float grain=fract(sin(dot(floor(local.xy*250.),vec2(27.13,73.91)))*4238.);
        gl_FragColor=vec4((key+grain*.03)*vec3(.975,.987,1.045),1.);
      }`
  });
}
export function build(){
  const root=new T.Group(), lid=new T.Group();
  root.add(lid);
  const metal=aluminum(), black=new T.MeshBasicMaterial({color:0x09090e});
  const graphite=new T.MeshBasicMaterial({color:0x37383e});
  const flat=-Math.PI/2;
  add(root,panel(6.42,4.31,.20,.225,.046),metal,0,-.102,2.08,flat);
  const keys=[], finish=painted(2200,1444,(c,w,h)=>deck(c,w,h,keys));
  add(root,plate(6.33,4.21,.183),finish,0,.001,2.08,flat);
  const plastic=new T.MeshBasicMaterial({map:finish.map,vertexColors:true,side:T.DoubleSide});
  add(root,keycaps(keys),plastic,0,0,0);
  add(root,panel(6.33,4.2,.036,.20,.014),graphite,0,-.205,2.08,flat);
  add(root,panel(6.315,4.19,.043,.20,.016),metal,0,-.228,2.08,flat);
  add(root,panel(1.05,.052,.012,.021,.004),graphite,0,-.052,4.234);
  // Recessed side ports and hinge barrel.
  for(const dir of [-1,1]){
    for(const z of [.44,.83]) {
      add(root,plate(.225,.079,.037),black,dir*3.211,-.101,z,0,dir*Math.PI/2);
      add(root,plate(.144,.017,.007),graphite,dir*3.212,-.101,z,0,dir*Math.PI/2);
    }
    add(root,plate(.078,.078,.038),black,dir*3.211,-.101,1.23,0,dir*Math.PI/2);
  }
  add(root,new T.CylinderGeometry(.077,.077,5.67,24),black,0,.024,.017).rotation.z=Math.PI/2;
  lid.position.y=.045;
  add(lid,panel(6.42,4.245,.102,.216,.021),metal,0,2.125,-.061);
  add(lid,panel(6.367,4.195,.027,.191,.008),black,0,2.125,-.004);
  const screen=add(lid,plate(6.16,3.85,.104),painted(1920,1200,silk),0,2.19,.012);
  // Soft moving reflection across the cover glass.
  screen.material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 glass;\n'+shader.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\n glass=reflect(normalize(mvPosition.xyz),normalize(normalMatrix*normal));');
    shader.fragmentShader='varying vec3 glass;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',
      'outgoingLight+=vec3(0.014)*smoothstep(.25,.4,glass.x+.29*glass.y);\n#include <opaque_fragment>');
  };
  add(lid,new T.CircleGeometry(.031,32),graphite,0,4.163,.012);
  add(lid,new T.CircleGeometry(.020,24),new T.MeshBasicMaterial({color:0x12182b}),0,4.163,.013);
  return {root,lid,screen};
}
