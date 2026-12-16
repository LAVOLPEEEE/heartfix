/*
  main.js — логика лендинга heartfix HF-01:
  3D-сердце (three.js), сборка/разборка, режим «Заглянуть внутрь»,
  окно детали, колесо глав и глава 01 «Поломка».
*/
(function () {
'use strict';

/* Базовый класс компонента: хранит состояние и перерисовывает страницу при изменениях */
class DCLogic {
  constructor() { this.props = {}; this.state = undefined; }
  setState(patch) {
    const prev = this.state || {};
    this.state = Object.assign({}, prev, typeof patch === 'function' ? patch(prev, this.props) : patch);
    scheduleRender();
  }
  forceUpdate() { scheduleRender(); }
}

/* ---------- данные и логика страницы ---------- */
const PARTS_INFO=[['Винт «время»','Держит всю конструкцию. Не ускоряется — поэтому больше одной детали в день не поставить.','ставится первым'],['Клей «прощение»','Себе — обязательно, другим — по желанию.','работает и для вины за первый хороший день'],['Люди в 2 ночи','Единственная деталь, которую ставит не владелец, а близкий человек.','одной не установить'],['Запасная улыбка','На случай, если своя ещё не вернулась.','временная, своя лучше'],['Плейлист для слёз','Разрешает плакать столько, сколько нужно.','потом его заменит №12'],['Одеяло-кокон','Один день, чтобы ничего не делать. Это тоже сборка.','1 день, ∞ сериалов'],['Что-то вкусное','Делится с деталью №03.','многоразовая'],['Звонок тому, кто любит','Один длинный разговор.','лучше голосом, чем текстом'],['Клапан «я в порядке»','Декоративный. Ничего не делает.','не опираться'],['Аккумулятор самоуважения','Заряжается от добрых слов себе.','зарядка ежедневная'],['Шестерёнка «спокойное утро»','Запускает первое утро без тяжести.','крутится сама, если не мешать'],['Плейлист «я справляюсь»','Многоразовый. Заменяет плейлист №05.','громкость — по желанию'],['Пружина «смех до слёз»','Первые слёзы, но уже от смеха.','возможен смех в метро'],['Свеча «вечер для себя»','Вечер без телефона.','зажигать по вечерам'],['Прогулка без цели','Воздух и шаги вместо мыслей по кругу.','маршрут не нужен'],['Мысли о будущем','Первые планы после потери.','ставится последней из базовых']];
const CH=[['00','heartfix'],['x1','О методе','01'],['02','Знакомство'],['03','Комплект'],['01','Модули','04'],['05','Сборка'],['06','Правила'],['app','Приложение','07'],['09','Отзывы','08'],['08','Вопросы','09'],['10','Заказ','10']];
const MATS=['винт «время»','клей «прощение»','люди в 2 ночи','запасная улыбка','плейлист для слёз','одеяло-кокон','что-то вкусное','звонок тому, кто любит','клапан «я в порядке» (декор.)','аккумулятор самоуважения','шестерёнка «спокойное утро»','плейлист «я справляюсь»','пружина «смех до слёз»','свеча «вечер для себя»','прогулка без цели','мысли о будущем'];
const CIRC=['①','②','③','④','⑤','⑥','⑦','⑧','⑨','⑩','⑪','⑫','⑬','⑭','⑮','⑯'];
const OBJS=[
{item:'брелок на двоих',sit:'расставание',mod:'«После него»',goal:'Перестать ждать и писать.',fin:'открытость новому',trap:'ловушка: написать бывшему — откат на 3 детали',x:30,y:200,w:230,r:-4},
{item:'браслет дружбы',sit:'ссора с лучшей подругой',mod:'«Без лучшей подруги»',goal:'Не винить себя и не оставаться одной.',fin:'дружба снова возможна',trap:'ловушка: делать вид, что тебе всё равно',x:330,y:176,w:230,r:3},
{item:'рамка для фото',sit:'смерть близкого человека',mod:'«Светлая память»',goal:'Прожить горе и не закрыться от людей. Без срока и без ловушки.',fin:'любовь остаётся',trap:'без срока и без ловушки — никто не торопит',x:1060,y:140,w:200,r:0},
{item:'ошейник с жетоном',sit:'потеря питомца',mod:'«Лапа на сердце»',goal:'Разрешить себе горевать всерьёз. Без срока.',fin:'место, где он был счастлив',trap:'без срока и без ловушки — горевать можно всерьёз',x:60,y:470,w:220,r:2},
{item:'коробка «хрупкое»',sit:'переезд и одиночество',mod:'«Новый город»',goal:'Заново найти своих людей.',fin:'здесь тоже дом',trap:'по одной детали в день, как и в базе',x:400,y:432,w:230,r:-3},
{item:'письмо «к сожалению»',sit:'провал, увольнение, не поступила',mod:'«План Б»',goal:'Вернуть веру в себя.',fin:'новая попытка',trap:'ловушка: сказать себе «я ничего не умею»',x:700,y:262,w:200,r:5}];
const PIX={heart:['.XX.XX.','XXXXXXX','XXXXXXX','XXXXXXX','.XXXXX.','..XXX..','...X...'],broken:['.XX.XX.','XXX.XXX','XXXX.XX','XXX.XXX','.XX.XX.','..X.X..','...X...'],glass:['XXXXXXX','.X...X.','..X.X..','...X...','..XXX..','.XXXXX.','XXXXXXX'],mail:['.......','XXXXXXX','XX...XX','X.X.X.X','X..X..X','XXXXXXX','.......'],screw:['..XXX..','.XX.XX.','..XXX..','...X...','..XXX..','...X...','...X...']};
const TILES=['broken','glass','screw','mail','heart'];
const clamp=(v)=>Math.min(1,Math.max(0,v));
const CX=310,CY=295;
const HEART_D=(()=>{let d='';for(let i=0;i<=150;i++){const t=Math.PI*2*i/150;const x=CX+16*Math.pow(Math.sin(t),3)*7.8;const y=285-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*7.8;d+=(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)+' ';}return d+'Z';})();
const GEAR_D=(()=>{let d='';const n=10;for(let i=0;i<n*2;i++){const a1=i*Math.PI/n,a2=(i+1)*Math.PI/n;const r=i%2?15:21;const p=(a,rr)=>(rr*Math.cos(a)).toFixed(1)+' '+(rr*Math.sin(a)).toFixed(1);d+=(i?'L':'M')+p(a1+0.05,r)+' L'+p(a2-0.05,r)+' ';}return d+'Z';})();
const SPRING_D=(()=>{let d='M0 -24';for(let i=0;i<6;i++){const y=-20+i*8;d+=` C14 ${y} 14 ${y+4} 0 ${y+4} C-14 ${y+4} -14 ${y+8} 0 ${y+8}`;}return d;})();
const POS=Array.from({length:16},(_,i)=>{const a=-Math.PI/2+i*Math.PI*2/16;return [CX+252*Math.cos(a),CY+234*Math.sin(a),a];});
const LEAD_D=POS.map(p=>{const a=p[2];return `M${(CX+150*Math.cos(a)).toFixed(1)} ${(CY+138*Math.sin(a)).toFixed(1)} L${(CX+216*Math.cos(a)).toFixed(1)} ${(CY+200*Math.sin(a)).toFixed(1)}`;}).join(' ');
class Component extends DCLogic {
  componentDidMount(){
    this._h=()=>{if(this._raf)return;this._raf=requestAnimationFrame(()=>{this._raf=null;this.measure();});};
    window.addEventListener('scroll',this._h,true);window.addEventListener('resize',this._h);this.measure();
    this._tries=0;const go=()=>{if(this._dead)return;if(window.THREE){this.init3D();}else if(this._tries++<40){setTimeout(go,150);}};go();
  }
  componentWillUnmount(){this._dead=true;if(this._rafG)cancelAnimationFrame(this._rafG);if(this._R)this._R.dispose();if(this._R2)this._R2.dispose();window.removeEventListener('scroll',this._h,true);window.removeEventListener('resize',this._h);}
  measure(){
    const vh=window.innerHeight||800;let active=0;
    for(let i=0;i<CH.length;i++){const el=document.getElementById('ch-'+CH[i][0]);if(el&&el.getBoundingClientRect().top<vh*0.5)active=i;}
    const root=document.getElementById('hf-root');const vw=root?root.clientWidth:1440;
    const hero=document.getElementById('ch-00');const st=hero?-hero.getBoundingClientRect().top+56:0;
    const a=clamp(st/560);document.querySelectorAll('#ch-x1,#ch-01,#ch-03,#ch-04,#ch-05,#ch-06,#ch-07,#ch-x8,#ch-08,#ch-09,#ch-10').forEach(el=>{if(!el.classList.contains('ch-in')&&el.getBoundingClientRect().top<vh*0.7)el.classList.add('ch-in');});
    const s=this.state||{};const seen=Object.assign({},s.seen);let ch=false;
    document.querySelectorAll('[data-rv]').forEach(el=>{const k=el.getAttribute('data-rv');if(!seen[k]&&el.getBoundingClientRect().top<vh*0.88){seen[k]=true;ch=true;}});
    if(ch||s.active!==active||Math.abs((s.a||0)-a)>0.003||s.vw!==vw||s.vh!==vh)this.setState({active,a,seen,vw,vh});
  }
  init3D(){
    const T=window.THREE;const cv=document.getElementById('hf3d');if(!T||!cv||this._R)return;
    let R;try{R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});}catch(err){return;}
    this._R=R;R.setPixelRatio(window.hfLite?1:Math.min(2,window.devicePixelRatio||1));R.setClearColor(0x000000,0);
    const scene=new T.Scene();const cam=new T.PerspectiveCamera(30,1.2,0.1,100);cam.position.set(0,0.4,15);
    scene.add(new T.AmbientLight(0xffffff,0.5));const dl=new T.DirectionalLight(0xffffff,0.95);dl.position.set(3.5,5,6);scene.add(dl);
    const gm=new T.DataTexture(new Uint8Array([90,90,90,255,175,175,175,255,255,255,255,255]),3,1,T.RGBAFormat);gm.minFilter=T.NearestFilter;gm.magFilter=T.NearestFilter;gm.needsUpdate=true;
    const HATCH='#include <dithering_fragment>\n float lum=dot(gl_FragColor.rgb,vec3(.299,.587,.114));\n float d1=mod(gl_FragCoord.x+gl_FragCoord.y,7.0);\n float d2=mod(gl_FragCoord.x-gl_FragCoord.y,7.0);\n vec2 cel=floor(gl_FragCoord.xy/vec2(11.0,4.0));\n float br=fract(sin(dot(cel,vec2(12.9898,78.233)))*43758.5453);\n float br2=fract(sin(dot(cel+7.0,vec2(39.3468,11.135)))*24634.6345);\n if(lum<0.8&&d1<1.2+br*0.9&&br>0.22) gl_FragColor.rgb*=0.6;\n if(lum<0.52&&d2<1.1+br2*0.8&&br2>0.3) gl_FragColor.rgb*=0.6;';
    const toon=(c)=>{const m=new T.MeshToonMaterial({color:new T.Color(c),gradientMap:gm});m.onBeforeCompile=(sh)=>{sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>',HATCH);};return m;};
    const SEED={value:0};const NZ='float hs(vec3 p){p=fract(p*0.3183099+vec3(.1,.2,.3));p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float nz(vec3 x){vec3 i=floor(x);vec3 f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}';const ink=(w,ph,op)=>new T.ShaderMaterial({side:T.BackSide,transparent:(op||1)<1,depthWrite:(op||1)>=1,uniforms:{w:{value:w},seed:SEED,ph:{value:ph||0},op:{value:op||1}},vertexShader:'uniform float w;uniform float seed;uniform float ph;'+NZ+'void main(){vec3 q=position*2.6+vec3(seed*3.1+ph,seed*1.7,ph);float n=nz(q);float n2=nz(position*9.0+seed*5.0+ph);float ww=w*(0.25+1.7*n*n)+w*0.45*(n2-0.5);vec3 p=position+normal*max(ww,w*0.12);vec4 mv=modelViewMatrix*vec4(p,1.0);mv.xy+=(vec2(nz(position*4.0+seed+ph),nz(position*4.0-seed-ph))-0.5)*w*1.1;gl_Position=projectionMatrix*mv;}',fragmentShader:'uniform float op;void main(){gl_FragColor=vec4(0.07,0.07,0.08,op);}'});
    const INK=ink(0.05,0.0,1.0),INKS=ink(0.03,0.0,1.0),INK2=ink(0.085,4.2,0.45);
    const mesh=(geo,c,parent,thin,pos,rot)=>{const g=new T.Group();g.add(new T.Mesh(geo,toon(c)));g.add(new T.Mesh(geo,thin?INKS:INK));if(pos)g.position.set(pos[0],pos[1],pos[2]);if(rot)g.rotation.set(rot[0],rot[1],rot[2]);parent.add(g);return g;};
    const V3=(x,y,z)=>new T.Vector3(x,y,z);
    const ctex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw(x,w,h);const t=new T.CanvasTexture(c);t.anisotropy=4;return t;};
    const root=new T.Group();scene.add(root);const heart=new T.Group();heart.position.set(0.1,-0.62,0);heart.rotation.z=0.32;root.add(heart);scene.updateMatrixWorld(true);
    // ventricle shape: unit sphere -> organic, tapered to the apex
    const def=(x,y,z)=>{const k=y<0?1+y*0.3:1;const n=1+0.035*Math.sin(5*x+3*y)*Math.sin(4*z+2*y);return V3(x*1.45*k*n,y*1.72*n,z*1.2*k*n);};
    const dir=(x,y,z)=>{const v=V3(x,y,z).normalize();return def(v.x,v.y,v.z);};
    const D0=V3(0.18,-0.12,1).normalize();const AL=0.56,CA=Math.cos(AL);
    const sp=new T.SphereGeometry(1,72,52).toNonIndexed();const pa=sp.attributes.position.array;const keep=[];
    for(let i=0;i<pa.length;i+=9){const cx=(pa[i]+pa[i+3]+pa[i+6])/3,cy=(pa[i+1]+pa[i+4]+pa[i+7])/3,cz=(pa[i+2]+pa[i+5]+pa[i+8])/3;const l=Math.hypot(cx,cy,cz)||1;if((cx*D0.x+cy*D0.y+cz*D0.z)/l<CA){for(let j=0;j<9;j+=3){const p=def(pa[i+j],pa[i+j+1],pa[i+j+2]);keep.push(p.x,p.y,p.z);}}}
    const vg=new T.BufferGeometry();vg.setAttribute('position',new T.Float32BufferAttribute(keep,3));vg.computeVertexNormals();
    const vent=new T.Group();vent.add(new T.Mesh(vg,toon('#D8473F')));vent.add(new T.Mesh(vg,INK));vent.add(new T.Mesh(vg,INK2));heart.add(vent);
    const wall=new T.Mesh(vg.clone().scale(0.95,0.95,0.95),new T.MeshBasicMaterial({color:'#4E1513',side:T.BackSide}));heart.add(wall);
    // atria
    const blob=(r,sx,sy,sz,c,pos)=>{const g=new T.SphereGeometry(r,40,28);const a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i);const n=1+0.05*Math.sin(6*x+2*z)*Math.sin(5*y);a.setXYZ(i,x*sx*n,y*sy*n,z*sz*n);}g.computeVertexNormals();return mesh(g,c,heart,false,pos);};
    blob(0.75,1,0.85,0.9,'#C23B35',[-1.0,1.3,0.05]);blob(0.62,1.1,0.8,0.9,'#B8352F',[0.95,1.35,-0.45]);
    // vessels
    const tube=(pts,r,c,thin)=>{const cv3=new T.CatmullRomCurve3(pts.map(p=>p.isVector3?p:V3(p[0],p[1],p[2])));return mesh(new T.TubeGeometry(cv3,72,r,14,false),c,heart,thin);};
    const cap=(p,q,r)=>{const g=mesh(new T.TorusGeometry(r*1.05,r*0.25,8,22),'#FBFBF8',heart,true,p);g.lookAt(heart.localToWorld(V3(p[0]*2-q[0],p[1]*2-q[1],p[2]*2-q[2])));return g;};
    const AO=[[0.05,1.2,-0.15],[-0.05,2.2,-0.15],[0.45,2.85,-0.25],[1.15,2.7,-0.4],[1.4,1.95,-0.6]];tube(AO,0.3,'#C2352F');
    [[[-0.02,2.5,-0.15],[-0.15,3.25,-0.15]],[[0.4,2.86,-0.25],[0.45,3.5,-0.25]],[[0.85,2.8,-0.35],[1.1,3.35,-0.35]]].forEach(b=>{tube(b,0.1,'#C2352F',true);});
    tube([[-0.35,1.15,0.55],[-0.6,2.0,0.5],[-1.15,2.45,0.4],[-1.75,2.45,0.35]],0.25,'#6E9FE6');
    tube([[-1.15,1.6,-0.1],[-1.2,2.4,-0.15],[-1.22,3.05,-0.2]],0.22,'#6E9FE6');
    // coronary vessels on the surface
    const onS=(ds)=>ds.map(d=>dir(d[0],d[1],d[2]).multiplyScalar(1.015));
    tube(onS([[-0.95,0.55,0.3],[-0.45,0.72,0.6],[0.15,0.78,0.62],[0.7,0.62,0.4],[0.98,0.4,0.1]]),0.05,'#8E2420',true);
    tube(onS([[0.98,0.4,0.1],[0.95,0.0,0.35],[0.8,-0.45,0.4],[0.5,-0.8,0.35]]),0.04,'#8E2420',true);
    tube(onS([[-0.45,0.72,0.6],[-0.7,0.35,0.65],[-0.95,0.0,0.3]]),0.035,'#8E2420',true);
    // the crack (old damage) + stitches that appear at the end
    const CR=onS([[-0.92,0.18,0.38],[-0.66,-0.04,0.74],[-0.86,-0.34,0.47],[-0.55,-0.58,0.62],[-0.62,-0.86,0.32]]);
    const crack=tube(CR,0.045,'#2A0E0C',true);
    const stitches=[];for(let i=0;i<CR.length-1;i++){const m=CR[i].clone().add(CR[i+1]).multiplyScalar(0.5);const st=mesh(new T.BoxGeometry(0.34,0.05,0.05),'#FBFBF8',heart,true,[m.x,m.y,m.z]);st.lookAt(heart.localToWorld(m.clone().multiplyScalar(2)));const dd=CR[i+1].clone().sub(CR[i]);st.rotateZ(Math.atan2(dd.y,dd.x)+Math.PI/2);st.scale.setScalar(0.001);stitches.push(st);}
    // service port in the hole
    const U=V3(0,1,0).cross(D0).normalize(),WW=D0.clone().cross(U).normalize();const ring=[];
    for(let i=0;i<48;i++){const f=i/48*Math.PI*2;const v=D0.clone().multiplyScalar(CA).add(U.clone().multiplyScalar(Math.cos(f)*Math.sin(AL))).add(WW.clone().multiplyScalar(Math.sin(f)*Math.sin(AL))).normalize();ring.push(def(v.x,v.y,v.z));}
    const RC=V3(0,0,0);ring.forEach(p=>RC.add(p));RC.multiplyScalar(1/ring.length);const top=def(D0.x,D0.y,D0.z);const N=top.clone().sub(RC).normalize();let RR=0;ring.forEach(p=>RR+=p.distanceTo(RC));RR/=ring.length;
    mesh(new T.TubeGeometry(new T.CatmullRomCurve3(ring,true),96,0.075,10,true),'#E9EDF3',heart,true);
    const port=new T.Group();port.position.copy(RC);heart.add(port);port.lookAt(heart.localToWorld(RC.clone().add(N)));port.updateMatrixWorld(true);
    const bt=ctex(512,512,(x,w,h)=>{x.fillStyle='#A9C7F1';x.fillRect(0,0,w,h);x.strokeStyle='#F4F8FF';x.lineWidth=7;x.lineCap='round';x.lineJoin='round';
      for(let i=0;i<10;i++){const a=i/10*Math.PI*2;x.beginPath();x.moveTo(w/2,h/2);x.lineTo(w/2+Math.cos(a)*150,h/2+Math.sin(a)*150);x.lineTo(w/2+Math.cos(a+0.2)*215,h/2+Math.sin(a+0.2)*215);x.stroke();}
      x.beginPath();x.arc(w/2,h/2,95,0,7);x.stroke();});
    const chassis=new T.Mesh(new T.CylinderGeometry(RR*0.93,RR*0.93,0.08,48),[new T.MeshBasicMaterial({color:'#A9C7F1'}),new T.MeshBasicMaterial({map:bt}),new T.MeshBasicMaterial({color:'#A9C7F1'})]);chassis.rotation.x=Math.PI/2;chassis.position.z=-0.3;port.add(chassis);
    const sockets=[];const SP=[];for(let i=0;i<10;i++){const a=i/10*Math.PI*2+0.2;SP.push([Math.cos(a)*RR*0.66,Math.sin(a)*RR*0.66]);}for(let i=0;i<5;i++){const a=i/5*Math.PI*2+0.6;SP.push([Math.cos(a)*RR*0.33,Math.sin(a)*RR*0.33]);}SP.push([0,0]);
    SP.forEach(p=>{const s=new T.Group();s.position.set(p[0],p[1],-0.25);port.add(s);mesh(new T.TorusGeometry(0.1,0.02,6,18),'#FBFBF8',s,true);const led=new T.Mesh(new T.SphereGeometry(0.035,10,8),new T.MeshBasicMaterial({color:'#8C939C'}));led.position.set(0.13,0.1,0.02);s.add(led);sockets.push({s,led});});
    // hinged lid
    const hinge=new T.Group();hinge.position.set(0,RR*1.02,0.02);port.add(hinge);
    const lidG=new T.CylinderGeometry(RR*1.05,RR*1.05,0.12,48);lidG.rotateX(Math.PI/2);const lid=mesh(lidG,'#D8473F',hinge,false,[0,-RR*1.02,0.04]);
    for(let i=0;i<12;i++){const a=i/12*Math.PI*2;mesh(new T.BoxGeometry(0.05,0.18,0.05),'#2A0E0C',lid,true,[Math.cos(a)*RR*0.85,Math.sin(a)*RR*0.85,0.07],[0,0,a]);}
    mesh(new T.CylinderGeometry(0.06,0.06,RR*0.7,12),'#E9EDF3',hinge,true,[0,0,0],[0,0,Math.PI/2]);
    const parts=[];const P=(build,s)=>{const g=new T.Group();build(g);root.add(g);g.userData={s:s||1};parts.push(g);};
    const W='#FBFBF8',B='#A9C7F1',D='#2A2A2E',RD='#D8473F';
    /* helpers for recognisable parts: textured toon material, flat labels, rounded boxes, tubes */
    const toonT=(tex)=>{const m=new T.MeshToonMaterial({map:tex,gradientMap:gm});m.onBeforeCompile=(sh)=>{sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>',HATCH);};return m;};
    const meshT=(geo,tex,parent,pos,rot)=>{const g=new T.Group();g.add(new T.Mesh(geo,toonT(tex)));g.add(new T.Mesh(geo,INKS));if(pos)g.position.set(pos[0],pos[1],pos[2]);if(rot)g.rotation.set(rot[0],rot[1],rot[2]);parent.add(g);return g;};
    const label=(tex,w,h,parent,pos,rot)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true}));if(pos)m.position.set(pos[0],pos[1],pos[2]);if(rot)m.rotation.set(rot[0],rot[1],rot[2]);parent.add(m);return m;};
    const rbox=(w,h,d,r)=>{const s=new T.Shape();const x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:0.012,bevelSize:0.012,bevelSegments:2,curveSegments:6});g.translate(0,0,-d/2);return g;};
    const ptube=(pts,r,c,g,closed)=>mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts,!!closed),Math.max(24,pts.length*6),r,8,!!closed),c,g,true);
    const INKC='#121212',MONO='"IBM Plex Mono", monospace',RUB='"Rubik", sans-serif';
    // 01 screw "time": threaded screw whose head is a clock face
    P(g=>{const k=new T.Group();k.rotation.x=0.62;k.rotation.z=-0.35;g.add(k);
      mesh(new T.CylinderGeometry(0.075,0.075,0.5,14),W,k,true,[0,-0.2,0]);mesh(new T.ConeGeometry(0.075,0.14,14),W,k,true,[0,-0.52,0],[Math.PI,0,0]);
      const th=[];for(let i=0;i<=90;i++){const a=i/90*Math.PI*14;th.push(V3(Math.cos(a)*0.085,-0.43+i/90*0.44,Math.sin(a)*0.085));}ptube(th,0.014,W,k);
      mesh(new T.CylinderGeometry(0.27,0.27,0.09,32),W,k,true,[0,0.1,0]);
      const face=ctex(256,256,(x,w)=>{x.fillStyle='#FBFBF8';x.fillRect(0,0,w,w);x.strokeStyle=INKC;x.lineWidth=8;x.beginPath();x.arc(128,128,112,0,7);x.stroke();for(let i=0;i<12;i++){const a=i/12*Math.PI*2;x.lineWidth=i%3?5:10;x.beginPath();x.moveTo(128+Math.cos(a)*92,128+Math.sin(a)*92);x.lineTo(128+Math.cos(a)*106,128+Math.sin(a)*106);x.stroke();}x.lineCap='round';x.lineWidth=12;x.beginPath();x.moveTo(128,128);x.lineTo(128,62);x.stroke();x.lineWidth=8;x.strokeStyle='#2B6BF0';x.beginPath();x.moveTo(128,128);x.lineTo(186,150);x.stroke();x.fillStyle=INKC;x.beginPath();x.arc(128,128,12,0,7);x.fill();});
      label(face,0.46,0.46,k,[0,0.147,0],[-Math.PI/2,0,0]);});
    // 02 glue "forgiveness": squeezable tube with cap and label
    P(g=>{const pr=[V3(0.001,-0.36,0),V3(0.16,-0.33,0),V3(0.165,-0.24,0),V3(0.168,-0.15,0),V3(0.17,-0.06,0),V3(0.17,0.03,0),V3(0.17,0.12,0),V3(0.12,0.24,0),V3(0.05,0.29,0),V3(0.05,0.34,0),V3(0.001,0.34,0)].map(v=>new T.Vector2(v.x,v.y));
      const bo=new T.Group();bo.rotation.z=-Math.PI/2;g.add(bo);const body=new T.Group();body.rotation.y=Math.PI;bo.add(body);
      const lab=ctex(256,512,(x,w,h)=>{x.fillStyle='#A9C7F1';x.fillRect(0,0,w,h);x.fillStyle='#FBFBF8';x.fillRect(24,236,w-48,196);x.save();x.translate(w/2,334);x.rotate(-Math.PI/2);x.fillStyle=INKC;x.textAlign='center';x.font='800 30px '+RUB;x.fillText('ПРОЩЕНИЕ',0,-4);x.font='500 15px '+MONO;x.fillText('клей · себе и другим',0,28);x.restore();});lab.wrapS=T.RepeatWrapping;lab.repeat.set(1,1);
      meshT(new T.LatheGeometry(pr,28),lab,body);
      mesh(new T.BoxGeometry(0.34,0.06,0.05),W,body,true,[0,-0.38,0]);
      mesh(new T.CylinderGeometry(0.07,0.07,0.16,16),D,body,true,[0,0.42,0]);});
    // 03 people at 2 am: smartphone with an incoming call at 02:00
    P(g=>{mesh(rbox(0.42,0.8,0.05,0.07),D,g,true);
      const scr=ctex(256,480,(x,w,h)=>{x.fillStyle='#1C2C4A';x.fillRect(0,0,w,h);x.fillStyle='#FBFBF8';x.textAlign='center';x.font='300 26px '+RUB;x.fillText('входящий вызов',w/2,70);x.font='900 92px '+RUB;x.fillText('02:00',w/2,175);x.fillStyle='#A9C7F1';x.beginPath();x.arc(w/2,262,44,0,7);x.fill();x.fillStyle='#1C2C4A';x.font='900 40px '+RUB;x.fillText('К',w/2,276);x.fillStyle='#FBFBF8';x.font='500 30px '+RUB;x.fillText('Катя',w/2,350);x.fillStyle='#D8473F';x.beginPath();x.arc(70,420,30,0,7);x.fill();x.fillStyle='#2B6BF0';x.beginPath();x.arc(186,420,30,0,7);x.fill();});
      label(scr,0.36,0.7,g,[0,0,0.042]);mesh(new T.BoxGeometry(0.1,0.018,0.01),'#121212',g,false,[0,0.365,0.04]);});
    // 04 spare smile: round pin badge with a smile
    P(g=>{const k=new T.Group();g.add(k);const f=ctex(256,256,(x,w)=>{x.beginPath();x.arc(128,128,127,0,7);x.clip();x.fillStyle='#A9C7F1';x.fillRect(0,0,w,w);x.fillStyle=INKC;x.beginPath();x.ellipse(86,100,14,20,0,0,7);x.fill();x.beginPath();x.ellipse(170,100,14,20,0,0,7);x.fill();x.lineWidth=16;x.lineCap='round';x.strokeStyle=INKC;x.beginPath();x.arc(128,130,70,0.25,Math.PI-0.25);x.stroke();x.fillStyle='#FBFBF8';x.font='500 20px '+MONO;x.textAlign='center';x.fillText('ЗАПАСНАЯ',128,236);});
      mesh(new T.CylinderGeometry(0.33,0.33,0.06,40),B,k,true,[0,0,0],[Math.PI/2,0,0]);label(f,0.6,0.6,k,[0,0,0.034]);mesh(new T.TorusGeometry(0.33,0.018,6,40),W,k,true);});
    // 05 playlist for tears: cassette tape
    P(g=>{mesh(rbox(0.72,0.46,0.09,0.04),W,g,true);
      const c=ctex(360,230,(x,w,h)=>{x.fillStyle='#FBFBF8';x.fillRect(0,0,w,h);x.fillStyle='#A9C7F1';x.fillRect(18,16,w-36,120);x.fillStyle=INKC;x.font='700 30px '+RUB;x.textAlign='left';x.fillText('для слёз',34,58);x.font='400 16px '+MONO;x.fillText('сторона A · 90 мин',34,86);x.fillStyle='#2B6BF0';x.beginPath();x.moveTo(300,34);x.quadraticCurveTo(318,62,300,72);x.quadraticCurveTo(282,62,300,34);x.fill();x.fillStyle='#2A2A2E';x.fillRect(70,148,220,58);x.fillStyle='#FBFBF8';[124,236].forEach(cx=>{x.beginPath();x.arc(cx,177,22,0,7);x.fill();x.fillStyle='#2A2A2E';for(let i=0;i<6;i++){const a=i/6*Math.PI*2;x.fillRect(cx+Math.cos(a)*11-3,177+Math.sin(a)*11-3,6,6);}x.fillStyle='#FBFBF8';});x.fillStyle='#8C939C';x.fillRect(150,170,60,14);});
      label(c,0.68,0.434,g,[0,0,0.062]);});
    // 06 blanket cocoon: rolled plaid blanket with a spiral end
    P(g=>{const pl=ctex(256,256,(x,w,h)=>{x.fillStyle='#A9C7F1';x.fillRect(0,0,w,h);x.fillStyle='rgba(251,251,248,.85)';for(let i=0;i<4;i++){x.fillRect(i*64+20,0,14,h);x.fillRect(0,i*64+20,w,14);}x.fillStyle='rgba(43,107,240,.5)';for(let i=0;i<4;i++){x.fillRect(i*64+44,0,5,h);x.fillRect(0,i*64+44,w,5);}});pl.wrapS=pl.wrapT=T.RepeatWrapping;pl.repeat.set(3,1);
      meshT(new T.CylinderGeometry(0.21,0.21,0.66,28,1,true),pl,g,[0,0,0],[0,0,Math.PI/2]);
      [-1,1].forEach(sd=>{mesh(new T.CircleGeometry(0.21,28),W,g,true,[sd*0.33,0,0],[0,sd*Math.PI/2,0]);const sp=[];for(let i=0;i<=80;i++){const a=i/80*Math.PI*6;const r=0.02+i/80*0.18;sp.push(V3(sd*0.335,Math.sin(a)*r,Math.cos(a)*r));}ptube(sp,0.012,'#2B6BF0',g);});
      mesh(new T.TorusGeometry(0.215,0.018,6,28),W,g,true,[-0.16,0,0],[0,Math.PI/2,0]);mesh(new T.TorusGeometry(0.215,0.018,6,28),W,g,true,[0.16,0,0],[0,Math.PI/2,0]);});
    // 07 something tasty: wrapped candy with stripes and twisted ends
    P(g=>{const st=ctex(128,128,(x,w,h)=>{x.fillStyle='#FBFBF8';x.fillRect(0,0,w,h);x.fillStyle='#A9C7F1';for(let i=-2;i<6;i++){x.beginPath();x.moveTo(i*32,0);x.lineTo(i*32+16,0);x.lineTo(i*32+16+h,h);x.lineTo(i*32+h,h);x.fill();}});st.wrapS=st.wrapT=T.RepeatWrapping;st.repeat.set(3,2);
      const c=meshT(new T.SphereGeometry(0.18,24,16),st,g);c.scale.set(1.25,1,1);
      [-1,1].forEach(sd=>{const w=mesh(new T.ConeGeometry(0.13,0.22,7,1),B,g,true,[sd*0.33,0,0],[0,0,sd*Math.PI/2]);w.rotation.x=0.4;mesh(new T.CylinderGeometry(0.035,0.035,0.06,8),W,g,true,[sd*0.235,0,0],[0,0,Math.PI/2]);});});
    // 08 call to someone who loves you: retro handset with a coiled cord
    P(g=>{const arc=[];for(let i=0;i<=16;i++){const a=Math.PI*(0.15+0.7*i/16);arc.push(V3(-Math.cos(a)*0.34,Math.sin(a)*0.16,0));}ptube(arc,0.05,D,g);
      [-1,1].forEach(sd=>{const e=mesh(new T.CylinderGeometry(0.1,0.085,0.11,20),D,g,true,[sd*0.34,0.02,0.02],[Math.PI/2-0.25,0,sd*0.35]);mesh(new T.CircleGeometry(0.075,20),W,e,true,[0,0.056,0],[-Math.PI/2,0,0]);});
      const cd=[];for(let i=0;i<=140;i++){const t=i/140;const a=t*Math.PI*18;cd.push(V3(0.34+Math.cos(a)*0.035-t*0.05,-0.06-t*0.38+Math.sin(a)*0.035,0.02+Math.sin(a)*0.035));}ptube(cd,0.01,W,g);
      mesh(new T.SphereGeometry(0.035,10,8),RD,g,true,[0,0.16,0.05]);});
    // 09 "I'm fine" valve: pressure gauge, needle stuck on OK
    P(g=>{mesh(new T.CylinderGeometry(0.06,0.06,0.2,12),D,g,true,[0,-0.36,0]);mesh(new T.CylinderGeometry(0.29,0.29,0.1,36),W,g,true,[0,0,0],[Math.PI/2,0,0]);mesh(new T.TorusGeometry(0.29,0.03,8,36),D,g,true);
      const f=ctex(256,256,(x,w)=>{x.fillStyle='#FBFBF8';x.fillRect(0,0,w,w);x.strokeStyle=INKC;x.lineWidth=5;x.beginPath();x.arc(128,140,90,Math.PI*1.1,Math.PI*1.9);x.stroke();for(let i=0;i<=8;i++){const a=Math.PI*(1.1+0.8*i/8);x.beginPath();x.moveTo(128+Math.cos(a)*78,140+Math.sin(a)*78);x.lineTo(128+Math.cos(a)*92,140+Math.sin(a)*92);x.stroke();}x.fillStyle='#D8473F';x.font='700 22px '+MONO;x.textAlign='center';x.fillText('плохо',62,196);x.fillStyle='#2B6BF0';x.fillText('ОК',196,196);x.strokeStyle='#121212';x.lineWidth=7;x.lineCap='round';x.beginPath();x.moveTo(128,140);x.lineTo(128+Math.cos(Math.PI*1.82)*80,140+Math.sin(Math.PI*1.82)*80);x.stroke();x.fillStyle=INKC;x.beginPath();x.arc(128,140,10,0,7);x.fill();x.font='500 17px '+MONO;x.fillText('я в порядке',128,232);});
      label(f,0.5,0.5,g,[0,0,0.052]);});
    // 10 self-esteem battery: AA battery with a charge level
    P(g=>{const b=ctex(256,256,(x,w,h)=>{x.fillStyle='#FBFBF8';x.fillRect(0,0,w,h);x.fillStyle='#2B6BF0';x.fillRect(0,h*0.38,w,h*0.62);x.fillStyle='#121212';x.fillRect(0,0,w,26);x.fillStyle='#FBFBF8';x.font='900 60px '+RUB;x.textAlign='center';x.fillText('+',64,150);x.fillText('+',192,150);x.fillStyle='#121212';x.font='600 22px '+MONO;x.fillText('САМО',64,82);x.fillText('УВАЖ.',192,82);});
      meshT(new T.CylinderGeometry(0.15,0.15,0.56,28),b,g);mesh(new T.CylinderGeometry(0.06,0.06,0.07,14),D,g,true,[0,0.315,0]);mesh(new T.CylinderGeometry(0.15,0.15,0.02,28),D,g,true,[0,-0.28,0]);});
    // 11 calm morning gear: gear with a small sun in the middle
    P(g=>{const sh=new T.Shape();const n=10;for(let i=0;i<n*2;i++){const r=i%2?0.24:0.33;const a1=i*Math.PI/n+0.05,a2=(i+1)*Math.PI/n-0.05;if(i===0)sh.moveTo(r*Math.cos(a1),r*Math.sin(a1));else sh.lineTo(r*Math.cos(a1),r*Math.sin(a1));sh.lineTo(r*Math.cos(a2),r*Math.sin(a2));}const hole=new T.Path();hole.absarc(0,0,0.15,0,Math.PI*2,true);sh.holes.push(hole);const geo=new T.ExtrudeGeometry(sh,{depth:0.1,bevelEnabled:false});geo.translate(0,0,-0.05);mesh(geo,W,g,true);
      mesh(new T.CylinderGeometry(0.075,0.075,0.08,20),B,g,true,[0,0,0],[Math.PI/2,0,0]);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;mesh(new T.BoxGeometry(0.03,0.05,0.04),'#2B6BF0',g,false,[Math.cos(a)*0.11,Math.sin(a)*0.11,0],[0,0,a+Math.PI/2]);}});
    // 12 "I'm coping" playlist: over-ear headphones
    P(g=>{const hb=[];for(let i=0;i<=20;i++){const a=Math.PI*i/20;hb.push(V3(Math.cos(a)*0.3,Math.sin(a)*0.34,0));}ptube(hb,0.035,D,g);
      [-1,1].forEach(sd=>{mesh(new T.BoxGeometry(0.05,0.12,0.06),D,g,true,[sd*0.3,-0.04,0]);mesh(new T.CylinderGeometry(0.13,0.13,0.1,24),B,g,true,[sd*0.31,-0.16,0],[0,0,Math.PI/2]);mesh(new T.TorusGeometry(0.1,0.035,8,24),W,g,true,[sd*0.25,-0.16,0],[0,Math.PI/2,0]);});});
    // 13 laughing-to-tears spring: spring with a laughing head
    P(g=>{const pts=[];for(let i=0;i<=120;i++){const a=i/120*Math.PI*10;pts.push(V3(Math.cos(a)*0.12,-0.38+i/120*0.4,Math.sin(a)*0.12));}ptube(pts,0.025,W,g);mesh(new T.CylinderGeometry(0.16,0.16,0.04,20),D,g,true,[0,-0.4,0]);
      const f=ctex(256,128,(x,w,h)=>{x.fillStyle='#A9C7F1';x.fillRect(0,0,w,h);x.strokeStyle=INKC;x.lineWidth=7;x.lineCap='round';[96,160].forEach(cx=>{x.beginPath();x.moveTo(cx-14,52);x.lineTo(cx,40);x.lineTo(cx+14,52);x.stroke();});x.fillStyle=INKC;x.beginPath();x.arc(128,72,26,0,Math.PI);x.fill();x.fillStyle='#2B6BF0';x.beginPath();x.moveTo(70,62);x.quadraticCurveTo(80,82,70,88);x.quadraticCurveTo(60,82,70,62);x.fill();x.beginPath();x.moveTo(186,62);x.quadraticCurveTo(196,82,186,88);x.quadraticCurveTo(176,82,186,62);x.fill();});f.wrapS=T.RepeatWrapping;f.offset.x=0.25;
      meshT(new T.SphereGeometry(0.17,24,16),f,g,[0,0.17,0]);});
    // 14 evening-for-yourself candle: candle on a dish with a flame
    P(g=>{mesh(new T.CylinderGeometry(0.3,0.26,0.05,28),B,g,true,[0,-0.3,0]);mesh(new T.CylinderGeometry(0.12,0.12,0.46,22),W,g,true,[0,-0.05,0]);
      mesh(new T.SphereGeometry(0.03,8,6),W,g,true,[0.1,0.1,0.06]);mesh(new T.SphereGeometry(0.025,8,6),W,g,true,[-0.09,0.05,0.08]);mesh(new T.CylinderGeometry(0.008,0.008,0.06,6),'#121212',g,false,[0,0.21,0]);
      const fl=[new T.Vector2(0.001,0),new T.Vector2(0.05,0.04),new T.Vector2(0.055,0.09),new T.Vector2(0.03,0.15),new T.Vector2(0.001,0.2)];mesh(new T.LatheGeometry(fl,16),'#F2A33A',g,true,[0,0.22,0]);
      mesh(new T.TorusGeometry(0.3,0.02,6,28,Math.PI*1.4),B,g,true,[0.02,-0.28,0],[Math.PI/2,0,0]);});
    // 15 aimless walk: sneaker (side view extrusion)
    P(g=>{const k=new T.Group();k.rotation.y=-0.22;k.rotation.x=0.12;g.add(k);
      const so=new T.Shape();so.moveTo(-0.38,-0.12);so.lineTo(0.34,-0.12);so.quadraticCurveTo(0.44,-0.11,0.43,-0.03);so.lineTo(-0.4,-0.03);so.quadraticCurveTo(-0.42,-0.1,-0.38,-0.12);
      const sg=new T.ExtrudeGeometry(so,{depth:0.24,bevelEnabled:true,bevelThickness:0.01,bevelSize:0.01,bevelSegments:1});sg.translate(0,0,-0.12);mesh(sg,W,k,true);
      const up=new T.Shape();up.moveTo(-0.39,-0.03);up.lineTo(0.42,-0.03);up.quadraticCurveTo(0.42,0.06,0.28,0.08);up.lineTo(0.02,0.14);up.lineTo(-0.16,0.26);up.quadraticCurveTo(-0.34,0.3,-0.38,0.22);up.quadraticCurveTo(-0.42,0.1,-0.39,-0.03);
      const ug=new T.ExtrudeGeometry(up,{depth:0.2,bevelEnabled:true,bevelThickness:0.02,bevelSize:0.02,bevelSegments:2});ug.translate(0,0,-0.1);mesh(ug,B,k,true);
      for(let i=0;i<4;i++){mesh(new T.BoxGeometry(0.02,0.012,0.22),W,k,false,[0.02-i*0.06,0.13+i*0.035,0],[0,0,0.5]);}
      const sd=ctex(430,170,(x,w,h)=>{const X=v=>(v+0.43)/0.87*w,Y=v=>(0.31-v)/0.45*h;x.lineCap='round';x.lineJoin='round';
        x.strokeStyle='#2B6BF0';x.lineWidth=11;x.beginPath();x.moveTo(X(-0.3),Y(0.02));x.quadraticCurveTo(X(-0.05),Y(0.0),X(0.22),Y(0.12));x.stroke();
        x.lineWidth=7;x.beginPath();x.moveTo(X(-0.26),Y(0.06));x.quadraticCurveTo(X(-0.04),Y(0.05),X(0.16),Y(0.13));x.stroke();
        x.strokeStyle='#121212';x.lineWidth=3;x.fillStyle='#FBFBF8';for(let i=0;i<4;i++){x.beginPath();x.arc(X(0.0-i*0.05),Y(0.12+i*0.035),6,0,7);x.fill();x.stroke();}
        x.lineWidth=4;x.beginPath();x.moveTo(X(-0.4),Y(-0.075));x.lineTo(X(0.42),Y(-0.075));x.stroke();
        x.fillStyle='#121212';x.font='900 30px '+RUB;x.fillText('HF',X(-0.36),Y(0.12));});
      label(sd,0.87,0.45,k,[0.005,0.085,0.126]);});
    // 16 thoughts about the future: folded paper plane
    P(g=>{const k=new T.Group();k.rotation.set(0.85,-0.45,0.2);g.add(k);
      const N=V3(0.5,0,0),TC=V3(-0.4,0.04,0),TL=V3(-0.4,0.04,0.34),TR=V3(-0.4,0.04,-0.34),KB=V3(-0.4,-0.17,0);
      const tri=(a,b,c,col)=>{const geo=new T.BufferGeometry().setFromPoints([a,b,c]);geo.computeVertexNormals();const m=new T.Mesh(geo,toon(col));m.material.side=T.DoubleSide;k.add(m);};
      tri(N,TC,TL,W);tri(N,TR,TC,W);tri(N,KB,TC,B);tri(N,TC,KB,B);
      [[N,TL],[N,TR],[N,TC],[N,KB],[TL,TC],[TR,TC],[TC,KB]].forEach(e=>{mesh(new T.TubeGeometry(new T.LineCurve3(e[0],e[1]),1,0.012,6,false),'#121212',k,false);});
      const tr=[];for(let i=0;i<=14;i++){tr.push(V3(-0.46-i*0.045,0.04+Math.sin(i*0.8)*0.04,0));}const dl=new T.Line(new T.BufferGeometry().setFromPoints(tr),new T.LineDashedMaterial({color:'#2B6BF0',dashSize:0.03,gapSize:0.025}));dl.computeLineDistances();k.add(dl);});
    const hfWarmL=[];const hfWarmR=(r,fn)=>{if(!r)return;const go=()=>{try{(fn()||[]).forEach(([sc,cm])=>{if(!sc||!cm)return;r.compile(sc,cm);sc.traverse(o=>{const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];ms.forEach(m=>{for(const k in m){const v=m[k];const im=v&&v.isTexture?v.image:null;if(im&&(im.width||im.data)&&im.complete!==false){try{r.initTexture(v);}catch(e){}}}});});});}catch(e){}};if(window.hfWarming){hfWarmL.push(go);go();}};
    /* while the loading screen is up: build every 3D chapter one by one, compile its shaders, upload textures, and fetch the pictures used further down */
    if(window.hfWarming&&!window.hfWarmStarted){window.hfWarmStarted=1;const ids=['ch-01','ch-02','ch-03','ch-04','ch-05','ch-06','ch-09','ch-x8'];let i=0;const step=()=>{if(!window.hfWarming){window.hfWarmId=null;return;}window.hfWarmId=ids[i++]||null;if(i<=ids.length)setTimeout(step,420);};setTimeout(step,250);const PRE=["img/hero/bake.webp", "img/hero/call.webp", "img/hero/calm_window.webp", "img/hero/coffee_walk.webp", "img/hero/dream.webp", "img/hero/fake_ok.webp", "img/hero/floor_knees.webp", "img/hero/headphones_cry.webp", "img/hero/hold_cart.webp", "img/hero/joy.webp", "img/hero/kneel_fix.webp", "img/hero/laugh.webp", "img/hero/read_candle.webp", "img/hero/sing.webp", "img/hero/sleep.webp", "img/hero/smile_bag.webp", "img/hero/stand_part.webp", "img/hero/stretch.webp", "img/hero/tea.webp", "img/hero/text_night.webp", "img/hero/walk.webp", "img/hero/wave.webp", "img/hero/write.webp", "img/room/cal.webp", "img/room/calsheet.webp", "img/room/plant0.webp", "img/room/plant1.webp", "img/room/plant2.webp", "img/room/shelf.webp", "img/win/dawn.webp", "img/win/day.webp", "img/win/fog.webp", "img/win/night.webp", "img/win/overcast.webp", "img/win/rainday.webp", "img/win/rainnight.webp", "img/win/snow.webp", "img/win/storm.webp", "img/win/sunset.webp", "img/story/call.webp", "img/story/coffee_walk.webp", "img/story/floor_knees.webp", "img/story/headphones_cry.webp", "img/story/joy.webp", "img/story/stretch.webp", "img/story/text_night.webp", "img/story/wave.webp", "img/story/write.webp", "img/psy/doctor.webp", "img/psy/doctor_av.webp", "img/psy/p01.webp", "img/psy/p02.webp", "img/psy/p03.webp", "img/psy/p04.webp", "img/psy/p05.webp", "img/psy/p06.webp", "img/psy/p07.webp", "img/psy/p08.webp", "img/psy/p09.webp", "img/psy/p10.webp", "img/psy/p11.webp", "img/psy/p12.webp", "img/rev/r1a.webp", "img/rev/r1b.webp", "img/rev/r2a.webp", "img/rev/r2b.webp", "img/rev/r3a.webp", "img/rev/r3b.webp", "img/rev/r4a.webp", "img/rev/r4b.webp", "img/rev/r5a.webp", "img/rev/r5b.webp", "img/rev/r6a.webp", "img/rev/r6b.webp"];let j=0;const pl=()=>{if(!window.hfWarming||j>=PRE.length)return;const im=new Image();im.decoding='async';im.src=PRE[j++];const nx=()=>setTimeout(pl,30);(im.decode?im.decode():Promise.resolve()).then(nx,nx);};setTimeout(pl,400);setTimeout(()=>{if(window.hfWarming)hfWarmL.forEach(f=>f());},Math.max(1500,7400-performance.now()));}
    const hfNear=(id)=>{if(window.hfWarmId===id)return true;const e=document.getElementById(id);if(!e)return false;const b=e.getBoundingClientRect();const v=window.innerHeight||800;return b.bottom>-v*0.6&&b.top<v*1.6;};
    /* chapter 01: the six "what broke it" objects in the same toon + boiling-ink style as the heart and the parts */
    const C1=[];const C1G=(build)=>{const g=new T.Group();build(g);C1.push(g);};const KR='#D9BE90',FL='#F2A33A';
    // 01 keyring for two: a heart split along a crack, two rings
    C1G(g=>{const L=new T.Shape();L.moveTo(0,-0.45);L.bezierCurveTo(-0.25,-0.25,-0.5,-0.05,-0.5,0.18);L.bezierCurveTo(-0.5,0.38,-0.32,0.48,-0.2,0.48);L.bezierCurveTo(-0.08,0.48,0,0.38,0,0.28);L.lineTo(-0.06,0.14);L.lineTo(0.04,0.02);L.lineTo(-0.05,-0.12);L.lineTo(0.03,-0.28);L.lineTo(0,-0.45);
      const Rr=new T.Shape();Rr.moveTo(0,0.28);Rr.bezierCurveTo(0,0.38,0.08,0.48,0.2,0.48);Rr.bezierCurveTo(0.32,0.48,0.5,0.38,0.5,0.18);Rr.bezierCurveTo(0.5,-0.05,0.25,-0.25,0,-0.45);Rr.lineTo(0.03,-0.28);Rr.lineTo(-0.05,-0.12);Rr.lineTo(0.04,0.02);Rr.lineTo(-0.06,0.14);Rr.lineTo(0,0.28);
      const ex=(sh)=>{const geo=new T.ExtrudeGeometry(sh,{depth:0.12,bevelEnabled:true,bevelThickness:0.025,bevelSize:0.025,bevelSegments:3,curveSegments:18});geo.translate(0,0,-0.06);return geo;};
      const l=mesh(ex(L),B,g,false,[-0.12,-0.04,0],[0,0,0.14]);const r=mesh(ex(Rr),W,g,false,[0.12,0.04,0],[0,0,-0.12]);
      mesh(new T.TorusGeometry(0.075,0.017,8,24),D,l,true,[-0.2,0.56,0]);mesh(new T.TorusGeometry(0.075,0.017,8,24),D,r,true,[0.2,0.56,0]);
      mesh(new T.TorusGeometry(0.04,0.012,6,16),D,l,true,[-0.2,0.66,0],[0,Math.PI/2,0]);mesh(new T.TorusGeometry(0.04,0.012,6,16),D,r,true,[0.2,0.66,0],[0,Math.PI/2,0]);});
    // 02 friendship bracelet: beads on a cord and three letter cubes B F F
    C1G(g=>{const k=new T.Group();k.rotation.x=-1.12;g.add(k);mesh(new T.TorusGeometry(0.42,0.012,6,48),D,k,true);
      const N=16;for(let i=0;i<N;i++){const a=i/N*Math.PI*2;if(a>4.2&&a<5.3)continue;mesh(new T.SphereGeometry(0.058,14,10),i%2?B:W,k,true,[Math.cos(a)*0.42,Math.sin(a)*0.42,0]);}
      ['B','F','F'].forEach((ch,j)=>{const a=4.38+j*0.38;const tx=ctex(64,64,(x,w)=>{x.fillStyle='#FBFBF8';x.fillRect(0,0,w,w);x.fillStyle=INKC;x.font='900 44px '+RUB;x.textAlign='center';x.textBaseline='middle';x.fillText(ch,32,35);});
        const c=meshT(new T.BoxGeometry(0.13,0.13,0.13),tx,k,[Math.cos(a)*0.42,Math.sin(a)*0.42,0]);c.rotation.set(Math.PI/2,0,a+Math.PI/2);});});
    // 03 photo frame with a candle
    C1G(g=>{const f=new T.Group();f.rotation.y=-0.22;g.add(f);mesh(rbox(0.6,0.76,0.07,0.03),W,f,true,[-0.12,0.04,0]);
      const ph=ctex(240,310,(x,w,h)=>{x.fillStyle='#FBFBF8';x.fillRect(0,0,w,h);x.fillStyle='#E4ECF8';x.fillRect(16,16,w-32,h-32);x.strokeStyle=INKC;x.lineWidth=3;x.strokeRect(16,16,w-32,h-32);x.lineWidth=2.5;x.beginPath();x.moveTo(16,232);x.bezierCurveTo(80,190,130,220,170,190);x.bezierCurveTo(196,172,214,186,224,180);x.stroke();x.setLineDash([5,6]);x.beginPath();x.arc(124,118,34,0,7);x.stroke();});
      label(ph,0.5,0.66,f,[-0.12,0.04,0.051]);
      mesh(new T.CylinderGeometry(0.07,0.07,0.3,18),W,g,true,[0.4,-0.24,0.12]);mesh(new T.CylinderGeometry(0.006,0.006,0.05,6),'#121212',g,false,[0.4,-0.07,0.12]);
      mesh(new T.LatheGeometry([new T.Vector2(0.001,0),new T.Vector2(0.035,0.03),new T.Vector2(0.038,0.06),new T.Vector2(0.02,0.1),new T.Vector2(0.001,0.13)],14),FL,g,true,[0.4,-0.06,0.12]);});
    // 04 collar with a bone-shaped tag
    C1G(g=>{const k=new T.Group();k.rotation.x=-1.15;g.add(k);mesh(new T.TorusGeometry(0.38,0.065,12,40),B,k,false);mesh(new T.BoxGeometry(0.13,0.11,0.16),W,k,true,[0.38,0,0]);
      mesh(new T.TorusGeometry(0.04,0.012,6,16),D,g,true,[0,-0.18,0.36],[0,0,0]);
      const bone=new T.Group();bone.position.set(0,-0.32,0.38);bone.rotation.z=0.12;g.add(bone);mesh(new T.BoxGeometry(0.2,0.07,0.035),W,bone,true);[[-0.1,0.035],[-0.1,-0.035],[0.1,0.035],[0.1,-0.035]].forEach(p=>mesh(new T.SphereGeometry(0.045,12,8),W,bone,true,[p[0],p[1],0]));});
    // 05 box "fragile"
    C1G(g=>{const k=new T.Group();k.rotation.set(0.32,-0.55,0);g.add(k);mesh(new T.BoxGeometry(0.72,0.5,0.52),KR,k,false);mesh(new T.BoxGeometry(0.73,0.012,0.14),B,k,true,[0,0.256,0]);
      const fr=ctex(256,180,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle=INKC;x.font='800 34px '+RUB;x.textAlign='center';x.fillText('ХРУПКОЕ',w/2,62);x.strokeStyle=INKC;x.lineWidth=5;x.beginPath();x.moveTo(108,90);x.lineTo(148,90);x.lineTo(136,124);x.lineTo(120,124);x.closePath();x.stroke();x.beginPath();x.moveTo(128,124);x.lineTo(128,150);x.moveTo(112,150);x.lineTo(144,150);x.stroke();});
      label(fr,0.5,0.35,k,[0,-0.02,0.262]);
      const ar=ctex(128,128,(x,w)=>{x.clearRect(0,0,w,w);x.strokeStyle=INKC;x.lineWidth=7;x.lineCap='round';[44,84].forEach(cx=>{x.beginPath();x.moveTo(cx,100);x.lineTo(cx,34);x.moveTo(cx-14,50);x.lineTo(cx,34);x.lineTo(cx+14,50);x.stroke();});});
      label(ar,0.26,0.26,k,[0.362,0,0],[0,Math.PI/2,0]);});
    // 06 rejection letter in an envelope
    C1G(g=>{const sh=new T.Group();sh.position.set(-0.02,0.16,-0.03);sh.rotation.z=0.07;g.add(sh);mesh(new T.BoxGeometry(0.56,0.56,0.012),W,sh,true);
      const tx=ctex(240,240,(x,w,h)=>{x.fillStyle='#FBFBF8';x.fillRect(0,0,w,h);x.fillStyle=INKC;x.font='500 19px '+MONO;x.fillText('к сожалению,',22,44);x.fillText('вы не прошли…',22,70);x.strokeStyle='#4C4C47';x.lineWidth=2;for(let i=0;i<4;i++){x.beginPath();x.moveTo(22,104+i*24);x.lineTo(w-30-((i*37)%60),104+i*24);x.stroke();}});
      label(tx,0.52,0.52,sh,[0,0,0.008]);
      mesh(rbox(0.74,0.44,0.04,0.02),B,g,true,[0,-0.2,0.04]);
      const fl=ctex(256,152,(x,w,h)=>{x.clearRect(0,0,w,h);x.strokeStyle=INKC;x.lineWidth=4;x.lineJoin='round';x.beginPath();x.moveTo(6,6);x.lineTo(w/2,h*0.62);x.lineTo(w-6,6);x.stroke();x.lineWidth=3;x.beginPath();x.moveTo(6,h-6);x.lineTo(w*0.36,h*0.5);x.moveTo(w-6,h-6);x.lineTo(w*0.64,h*0.5);x.stroke();});
      label(fl,0.72,0.42,g,[0,-0.2,0.065]);});
    const sc1=new T.Scene();sc1.add(new T.AmbientLight(0xffffff,0.5));{const d1=new T.DirectionalLight(0xffffff,0.95);d1.position.set(3.5,5,6);sc1.add(d1);}
    const cam1=new T.PerspectiveCamera(30,1.4,0.1,50);cam1.position.set(0,0.1,3.15);cam1.lookAt(0,0,0);
    /* real break: two clones of each object, each keeps one side of a zigzag crack (fragment discard in object space) */
    const CLIPV='varying vec3 vWp;\n',CLIPF='uniform mat4 uInv;uniform float uSide;varying vec3 vWp;\n',CLIPD='vec3 cp=(uInv*vec4(vWp,1.0)).xyz;float tri=abs(fract(cp.y*3.2+0.25)-0.5)*2.0;if(uSide*(cp.x-(tri-0.5)*0.11)<0.0)discard;\n';
    const clipify=(root,U)=>{root.traverse(o=>{if(!o.isMesh)return;const m0=o.material;let m;
      if(m0.isShaderMaterial){m=m0.clone();m.uniforms.seed=SEED;m.uniforms.uInv=U.uInv;m.uniforms.uSide=U.uSide;
        m.vertexShader=CLIPV+m0.vertexShader.replace('gl_Position=projectionMatrix*mv;','vWp=(modelMatrix*vec4(p,1.0)).xyz;gl_Position=projectionMatrix*mv;');
        m.fragmentShader=CLIPF+m0.fragmentShader.replace('void main(){','void main(){'+CLIPD);}
      else{m=m0.clone();const toonish=m0.isMeshToonMaterial;m.onBeforeCompile=(sh)=>{sh.uniforms.uInv=U.uInv;sh.uniforms.uSide=U.uSide;
        sh.vertexShader=CLIPV+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.0)).xyz;');
        sh.fragmentShader=CLIPF+sh.fragmentShader.replace('void main() {','void main() {\n'+CLIPD);if(toonish)sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>',HATCH);};
        m.customProgramCacheKey=()=>'c1clip'+(toonish?'t':'b');}
      o.material=m;});};
    C1.forEach((g,i)=>{const bx=new T.Box3().setFromObject(g);const sz=bx.getSize(V3(0,0,0));const ct=bx.getCenter(V3(0,0,0));g.position.sub(ct);const wr=new T.Group();wr.add(g);const s0=Math.max(sz.x,sz.y,sz.z*0.8,0.01);
      const halves=[-1,1].map(sd=>{const pv=new T.Group();const cg=g.clone(true);const U={uInv:{value:new T.Matrix4()},uSide:{value:sd}};clipify(cg,U);pv.add(cg);pv.visible=false;wr.add(pv);return {pv,cg,U,sd};});
      const shards=[];for(let j=0;j<7;j++){const sh=mesh(new T.TetrahedronGeometry(s0*0.045),j%3?B:W,wr,true);sh.visible=false;shards.push({m:sh,v:V3(0,0,0),w:V3(0,0,0)});}
      wr.userData={fit:1.22/s0,s0,sc:1,spin:0,t0:-9,lastSel:false,split:0,halves,shards,whole:g};wr.scale.setScalar(wr.userData.fit);sc1.add(wr);C1[i]=wr;});
    const cv1=document.getElementById('hf3d1');let R1=null;
    const mkR1=()=>{if(!cv1)return null;let r=null;try{r=new T.WebGLRenderer({canvas:cv1,antialias:true,alpha:true});r.setPixelRatio(window.hfLite?1:Math.min(1.5,window.devicePixelRatio||1));r.setClearColor(0x000000,0);r.autoClear=false;}catch(err){r=null;}return r;};
    if(R1){const sec=document.getElementById('ch-01');if(sec)sec.classList.add('c1-3d');this._R1=R1;}
    let lt1=0;
    this._c1=(t)=>{if(!R1){if(!hfNear('ch-01'))return;R1=mkR1();this._R1=R1;if(!R1)return;hfWarmR(R1,()=>[[sc1,cam1]]);}const sec=document.getElementById('ch-01');if(!sec)return;if(!sec.classList.contains('c1-3d'))sec.classList.add('c1-3d');
      const r=cv1.getBoundingClientRect();if(r.bottom<0||r.top>(window.innerHeight||800)||!r.width)return;
      if(Math.round(r.width)!==this._c1w||Math.round(r.height)!==this._c1h){this._c1w=Math.round(r.width);this._c1h=Math.round(r.height);R1.setSize(this._c1w,this._c1h,false);}
      const dt=Math.min(0.05,Math.max(0,t-lt1));lt1=t;R1.setScissorTest(false);R1.clear();R1.setScissorTest(true);
      const st=this.state||{};const has=st.sel!=null;const cards=sec.querySelectorAll('.c1card');
      cards.forEach((el,i)=>{const wr=C1[i];if(!wr)return;const art=el.querySelector('.c1-art');if(!art)return;const a=art.getBoundingClientRect();if(a.width<2)return;
        const u=wr.userData;const isSel=has&&st.sel===i;const hov=el.matches(':hover');
        if(isSel&&!u.lastSel){u.t0=t;u.burst=false;}u.lastSel=isSel;const k=t-u.t0;
        u.spin+=dt*(hov&&!isSel?2.4:0);u.spin*=hov?1:0.96;
        const tgt=isSel?1.1:(has?0.86:1);u.sc+=(tgt-u.sc)*Math.min(1,dt*7);
        /* break: shiver 0.15s, then the halves spring apart; un-select glues them back */
        const shiver=isSel&&k<0.15;const want=isSel&&k>=0.15?1:0;
        if(want){const e=k-0.15;u.split=1-Math.exp(-e*9)*Math.cos(e*14);}else{u.split+=(0-u.split)*Math.min(1,dt*8);if(u.split<0.002)u.split=0;}
        const broken=u.split>0.002||want;u.whole.visible=!broken;
        wr.scale.setScalar(u.fit*u.sc);
        wr.rotation.set(0.12+Math.sin(t*0.9+i)*0.05,Math.sin(t*0.55+i*1.3)*0.42*(isSel?0.35:1)+u.spin,0);
        wr.position.set(shiver?(Math.random()-0.5)*0.05:0,Math.sin(t*1.3+i)*0.03,0);
        u.halves.forEach(h=>{h.pv.visible=broken;const d=u.split*u.s0*0.14;h.pv.position.set(h.sd*d,-u.split*u.s0*0.03,0);h.pv.rotation.set(0,h.sd*u.split*0.18,-h.sd*u.split*0.14);});
        if(isSel&&k>=0.15&&!u.burst){u.burst=true;u.shards.forEach((p,j)=>{p.m.visible=true;p.m.position.set((Math.random()-0.5)*u.s0*0.08,(Math.random()-0.5)*u.s0*0.5,u.s0*0.15);const ang=(j/u.shards.length)*Math.PI*2+Math.random()*0.5;p.v.set(Math.cos(ang)*u.s0*(0.8+Math.random()*0.6),u.s0*(0.6+Math.random()*0.9),u.s0*(0.3+Math.random()*0.5));p.w.set(Math.random()*9,Math.random()*9,Math.random()*9);p.life=0.9+Math.random()*0.4;p.m.scale.setScalar(1);});}
        u.shards.forEach(p=>{if(!p.m.visible)return;p.life-=dt;if(p.life<=0){p.m.visible=false;return;}p.v.y-=u.s0*3.2*dt;p.m.position.addScaledVector(p.v,dt);p.m.rotation.x+=p.w.x*dt;p.m.rotation.y+=p.w.y*dt;p.m.scale.setScalar(Math.min(1,p.life*2.2));});
        C1.forEach(o=>{o.visible=o===wr;});
        if(broken){wr.updateMatrixWorld(true);u.halves.forEach(h=>h.U.uInv.value.copy(h.cg.matrixWorld).invert());}
        const cb=el.getBoundingClientRect();const cx0=cb.left-r.left,cy0=r.bottom-cb.bottom;R1.setScissor(cx0,cy0,cb.width,cb.height);R1.setClearColor(0xFBFBF8,1);R1.clear();R1.setClearColor(0x000000,0);
        const x=a.left-r.left,y=r.bottom-a.bottom;R1.setViewport(x,y,a.width,a.height);R1.setScissor(x,y,a.width,a.height);cam1.aspect=a.width/a.height;cam1.updateProjectionMatrix();R1.render(sc1,cam1);});
      R1.setScissorTest(false);};
    /* chapter 02: the heartfix HF-01 box unpacks on scroll — b3lid, 16 parts popping into cells, module pouch, instruction booklet */
    const ownMats=(root)=>{const cm=(m0)=>{const m=m0.clone();if(m0.onBeforeCompile)m.onBeforeCompile=m0.onBeforeCompile;if(m0.customProgramCacheKey)m.customProgramCacheKey=m0.customProgramCacheKey;if(m.isShaderMaterial&&m.uniforms&&m.uniforms.seed)m.uniforms.seed=SEED;return m;};root.traverse(o=>{if(!o.material)return;o.material=Array.isArray(o.material)?o.material.map(cm):cm(o.material);});return root;};
    const sc3=new T.Scene();sc3.add(new T.AmbientLight(0xffffff,0.5));{const d3=new T.DirectionalLight(0xffffff,0.95);d3.position.set(3.5,6,5);sc3.add(d3);}
    const cam3=new T.PerspectiveCamera(30,1.2,0.1,60);
    const BX=new T.Group();sc3.add(BX);const BW=2.4,BH=0.62,BD=1.6,TH=0.06;
    const b3wall=(w,h,d,c,pos)=>mesh(new T.BoxGeometry(w,h,d),c,BX,true,pos);
    b3wall(BW,TH,BD,W,[0,0,0]);b3wall(BW,BH,TH,W,[0,BH/2,BD/2-TH/2]);b3wall(BW,BH,TH,W,[0,BH/2,-BD/2+TH/2]);b3wall(TH,BH,BD,W,[BW/2-TH/2,BH/2,0]);b3wall(TH,BH,BD,W,[-BW/2+TH/2,BH/2,0]);
    /* box print in the site's sketch style: dotted paper, wobbly ink outline with a ghost line, hatched offset shadows, blue plaques; drawn on canvases and redrawn once the heart picture has loaded */
    let skSd=11;const skR=()=>{skSd=(skSd*16807)%2147483647;return skSd/2147483647;};
    const skLine=(x,x1,y1,x2,y2,amp)=>{const L=Math.hypot(x2-x1,y2-y1),n=Math.max(2,Math.round(L/46)),nx=-(y2-y1)/L,ny=(x2-x1)/L;x.moveTo(x1,y1);for(let i=1;i<=n;i++){const t=i/n,o=i<n?(skR()-0.5)*2*amp:0;x.lineTo(x1+(x2-x1)*t+nx*o,y1+(y2-y1)*t+ny*o);}};
    const skRect=(x,X,Y,Wd,Hd,o={})=>{const lw=o.lw||5,amp=o.amp==null?2.2:o.amp;if(o.fill){x.fillStyle=o.fill;x.fillRect(X,Y,Wd,Hd);}x.save();x.strokeStyle=INKC;x.lineCap='round';x.lineJoin='round';x.lineWidth=lw;x.beginPath();skLine(x,X,Y,X+Wd,Y,amp);skLine(x,X+Wd,Y,X+Wd,Y+Hd,amp);skLine(x,X+Wd,Y+Hd,X,Y+Hd,amp);skLine(x,X,Y+Hd,X,Y,amp);x.stroke();
      if(o.ghost!==false){x.globalAlpha=0.45;x.lineWidth=Math.max(1.5,lw*0.42);x.beginPath();const g=lw*0.9;skLine(x,X-g,Y+g,X+Wd-g,Y+g,amp*1.3);skLine(x,X+Wd-g,Y+g,X+Wd-g,Y+Hd+g,amp*1.3);skLine(x,X+Wd-g,Y+Hd+g,X-g,Y+Hd+g,amp*1.3);skLine(x,X-g,Y+Hd+g,X-g,Y+g,amp*1.3);x.stroke();}x.restore();};
    const skHatch=(x,X,Y,Wd,Hd,step,lw)=>{x.save();x.beginPath();x.rect(X,Y,Wd,Hd);x.clip();x.strokeStyle=INKC;x.lineWidth=lw||2.4;x.beginPath();for(let k=-Hd;k<Wd;k+=step){x.moveTo(X+k,Y+Hd);x.lineTo(X+k+Hd,Y);}x.stroke();x.restore();};
    const skPlaque=(x,X,Y,Wd,Hd,fill,u)=>{const d=Math.round(9*u);skHatch(x,X+d,Y+d+2,Wd,Hd,Math.round(10*u),2.2*u);skRect(x,X,Y,Wd,Hd,{fill,lw:4.4*u,amp:1.8*u});};
    const skCirc=(x,cx,cy,r,fill,u)=>{x.save();x.beginPath();x.arc(cx+6*u,cy+7*u,r,0,7);x.clip();skHatch(x,cx-r,cy-r,r*2+14*u,r*2+14*u,9*u,2*u);x.restore();x.fillStyle=fill;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.strokeStyle=INKC;x.lineWidth=4.4*u;x.beginPath();for(let i=0;i<=28;i++){const a=i/28*Math.PI*2,rr=r+(i%28?(skR()-0.5)*2.4*u:0);i?x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr):x.moveTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);}x.stroke();};
    const skPaper=(x,w,h,bg,step)=>{x.fillStyle=bg||'#FBFBF8';x.fillRect(0,0,w,h);x.fillStyle='rgba(18,18,18,0.13)';const s=step||24;for(let yy=s/2;yy<h;yy+=s)for(let xx=s/2;xx<w;xx+=s){x.beginPath();x.arc(xx,yy,1.6,0,7);x.fill();}};
    const skWord=(x,txt,X,Y,fs,sh)=>{x.font='900 '+fs+'px '+RUB;x.fillStyle='#A9C7F1';x.fillText(txt,X+sh,Y+sh);x.fillStyle=INKC;x.fillText(txt,X,Y);const wd=x.measureText(txt).width;x.font='700 '+Math.round(fs*0.22)+'px '+RUB;x.fillText('®',X+wd+fs*0.05,Y-fs*0.52);};
    const skCenter=(x,txt,font,w,h,fill)=>{x.font=font;x.fillStyle=fill||INKC;x.textAlign='center';x.textBaseline='middle';x.fillText(txt,w/2,h/2+2);x.textAlign='left';x.textBaseline='alphabetic';};
    const HIMG=new Image();HIMG.src='img/heart-whole.webp';const HDOOR=new Image();HDOOR.src='img/heart-door.webp';const SKT=[];
    const skTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new T.CanvasTexture(c);t.anisotropy=8;const run=()=>{skSd=11+w+h;const x=c.getContext('2d');x.clearRect(0,0,w,h);draw(x,w,h);t.needsUpdate=true;};run();SKT.push(run);return t;};
    HIMG.onload=()=>SKT.forEach(f=>f());HDOOR.onload=()=>SKT.forEach(f=>f());
    const heartSil=(x,X,Y,Wd,Hd,fill,u)=>{if(!HIMG.complete||!HIMG.naturalWidth)return;const c=document.createElement('canvas');c.width=Math.round(Wd);c.height=Math.round(Hd);const q=c.getContext('2d');q.drawImage(HIMG,0,0,c.width,c.height);q.globalCompositeOperation='source-in';q.fillStyle=INKC;q.fillRect(0,0,c.width,c.height);
      const f=document.createElement('canvas');f.width=c.width;f.height=c.height;const g=f.getContext('2d');g.drawImage(HIMG,0,0,c.width,c.height);g.globalCompositeOperation='source-in';g.fillStyle=fill;g.fillRect(0,0,c.width,c.height);
      const hh=document.createElement('canvas');hh.width=c.width;hh.height=c.height;const k=hh.getContext('2d');k.strokeStyle='rgba(18,18,18,0.5)';k.lineWidth=2.4*u;k.beginPath();for(let i=-c.height;i<c.width;i+=11*u){k.moveTo(i,c.height);k.lineTo(i+c.height,0);}k.stroke();k.globalCompositeOperation='destination-in';k.drawImage(HIMG,0,0,c.width,c.height);
      const r=5*u;for(let a=0;a<16;a++)x.drawImage(c,X+Math.cos(a/16*Math.PI*2)*r,Y+Math.sin(a/16*Math.PI*2)*r);x.drawImage(f,X,Y);x.save();x.beginPath();x.rect(X+Wd*0.52,Y,Wd*0.5,Hd);x.clip();x.drawImage(hh,X,Y);x.restore();};
    const heartImg=(x,cx,by,hgt,u,IM)=>{IM=IM||HIMG;if(!IM.complete||!IM.naturalWidth)return;const wd=hgt*IM.naturalWidth/IM.naturalHeight;x.save();x.beginPath();x.ellipse(cx,by,wd*0.42,hgt*0.05,0,0,7);x.clip();skHatch(x,cx-wd*0.5,by-hgt*0.06,wd,hgt*0.12,10*u,2.2*u);x.restore();x.drawImage(IM,cx-wd/2,by-hgt*0.97,wd,hgt);};
    /* front */
    label(skTex(2048,516,(x,w,h)=>{skPaper(x,w,h);skWord(x,'heartfix',70,250,210,10);x.fillStyle=INKC;x.font='500 44px '+MONO;x.fillText('HF-01',w-230,96);skCirc(x,w-140,250,64,'#A9C7F1',2);x.font='800 66px '+RUB;x.fillStyle=INKC;x.textAlign='center';x.textBaseline='middle';x.fillText('26',w-140,254);x.textAlign='left';x.textBaseline='alphabetic';
      skPlaque(x,64,338,w-150,110,'#A9C7F1',2);x.fillStyle=INKC;x.font='500 46px '+MONO;x.fillText('ремкомплект для разбитого сердца · 16 + 10 деталей',104,408);skRect(x,8,8,w-16,h-16,{lw:9,amp:3,ghost:false});}),BW-0.02,BH-0.02,BX,[0,BH/2,BD/2+0.002]);
    /* grid insert under the 16 parts */
    label(skTex(1024,1024,(x,w,h)=>{skPaper(x,w,h,'#EEF3FB',28);for(let r=0;r<4;r++)for(let c=0;c<4;c++){const X=22+c*248,Y=22+r*248;skRect(x,X,Y,224,224,{fill:'#FBFBF8',lw:6,amp:2.4});x.fillStyle='#2B6BF0';x.fillRect(X+14,Y+14,62,36);x.fillStyle='#FBFBF8';x.font='600 26px '+MONO;x.fillText(String(r*4+c+1).padStart(2,'0'),X+26,Y+42);}}),0.68,0.68,BX,[0.4,0.2,-0.38],[-Math.PI/2,0,0]);mesh(new T.BoxGeometry(BW-TH*2.2,0.18,BD-TH*2.2),'#EEF3FB',BX,true,[0,0.1,0]);
    /* every item has its own compartment: dividers + a foam nest shaped for the heart */
    mesh(new T.BoxGeometry(0.035,0.26,BD-TH*2.2),W,BX,true,[-0.05,0.32,0]);mesh(new T.BoxGeometry(1.16,0.2,0.035),W,BX,true,[0.55,0.29,0]);mesh(new T.BoxGeometry(0.035,0.2,0.72),W,BX,true,[0.76,0.29,-0.38]);
    label(skTex(1024,1400,(x,w,h)=>{x.fillStyle='#C9DAF2';x.fillRect(0,0,w,h);x.fillStyle='rgba(18,18,18,.12)';for(let yy=14;yy<h;yy+=26)for(let xx=(yy/26%2)*13+8;xx<w;xx+=26){x.beginPath();x.arc(xx,yy,3,0,7);x.fill();}
      x.save();x.translate(w/2,h/2+40);x.scale(1.02,1.02);x.fillStyle='#8FB2E6';x.beginPath();x.ellipse(0,0,330,560,0,0,7);x.fill();x.restore();skRect(x,10,10,w-20,h-20,{lw:9,amp:3,ghost:false});x.fillStyle='#121212';x.font='500 40px '+MONO;x.fillText('сердце-основа · HF-01',40,h-36);}),1.04,1.44,BX,[-0.6,0.196,0],[-Math.PI/2,0,0]);
    label(skTex(512,512,(x,w,h)=>{x.fillStyle='#EEF3FB';x.fillRect(0,0,w,h);skCirc(x,w/2,h/2-20,170,'#C9DAF2',1.6);x.fillStyle='#121212';x.font='500 34px '+MONO;x.textAlign='center';x.fillText('подставка',w/2,h-26);}),0.34,0.34,BX,[0.96,0.196,-0.5],[-Math.PI/2,0,0]);
    /* b3lid hinged at the back edge */
    const LID=new T.Group();LID.position.set(0,BH+0.01,-BD/2-0.03);BX.add(LID);const LW=BW+0.08,LD=BD+0.08,LS=0.22;
    const lidIn=new T.Group();lidIn.position.set(0,0,LD/2);LID.add(lidIn);
    mesh(new T.BoxGeometry(LW,TH,LD),W,lidIn,true,[0,LS-TH/2,0]);mesh(new T.BoxGeometry(LW,LS,TH),W,lidIn,true,[0,LS/2,LD/2-TH/2]);mesh(new T.BoxGeometry(LW,LS,TH),W,lidIn,true,[0,LS/2,-LD/2+TH/2]);mesh(new T.BoxGeometry(TH,LS,LD),W,lidIn,true,[LW/2-TH/2,LS/2,0]);mesh(new T.BoxGeometry(TH,LS,LD),W,lidIn,true,[-LW/2+TH/2,LS/2,0]);
    /* lid top: wordmark, a FRAGILE plaque and the heart itself */
    label(skTex(2048,1376,(x,w,h)=>{skPaper(x,w,h);skWord(x,'heartfix',110,360,300,14);x.fillStyle=INKC;x.font='500 52px '+MONO;x.fillText('HF-01 · ремкомплект для разбитого сердца',118,470);
      skPlaque(x,110,620,800,250,'#A9C7F1',2);x.fillStyle=INKC;x.font='900 96px '+RUB;x.fillText('ХРУПКОЕ',160,740);x.font='500 46px '+MONO;x.fillText('открывать бережно ↑',164,820);
      skPlaque(x,110,960,620,120,'#FBFBF8',2);x.fillStyle=INKC;x.font='500 42px '+MONO;x.fillText('1 деталь = 1 день',150,1036);
      heartImg(x,1660,1250,770,2,HDOOR);skRect(x,10,10,w-20,h-20,{lw:10,amp:3,ghost:false});}),LW-0.04,LD-0.04,lidIn,[0,LS+0.002,0],[-Math.PI/2,0,0]);
    /* lid skirts: one centred line on each side */
    const skirt=(wpx,txt)=>skTex(wpx,166,(x,w,h)=>{skPaper(x,w,h,'#FBFBF8',20);{let fs=60;x.font='500 '+fs+'px '+MONO;while(x.measureText(txt).width>w-90&&fs>30){fs-=2;x.font='500 '+fs+'px '+MONO;}skCenter(x,txt,'500 '+fs+'px '+MONO,w,h);}skRect(x,6,6,w-12,h-12,{lw:7,amp:2,ghost:false});});
    label(skirt(2048,'heartfix® HF-01 · по одной детали в день · инструкция внутри'),LW-0.02,LS-0.02,lidIn,[0,LS/2,LD/2+0.002]);
    label(skirt(1400,'heartfix® HF-01 · хрупкое'),LD-0.02,LS-0.02,lidIn,[-LW/2-0.002,LS/2,0],[0,-Math.PI/2,0]);label(skirt(1400,'открывать бережно ↑'),LD-0.02,LS-0.02,lidIn,[LW/2+0.002,LS/2,0],[0,Math.PI/2,0]);label(skirt(2048,'heartfix® HF-01 · хрупкое · открывать бережно'),LW-0.02,LS-0.02,lidIn,[0,LS/2,-LD/2-0.002],[0,Math.PI,0]);
    /* left side — what is inside */
    label(skTex(1600,608,(x,w,h)=>{skPaper(x,w,h);x.fillStyle='#4C4C47';x.font='500 38px '+MONO;x.fillText('ВНУТРИ',64,94);x.font='900 200px '+RUB;x.fillStyle='#A9C7F1';x.fillText('16 + 10',70,300);x.fillStyle=INKC;x.fillText('16 + 10',60,290);x.font='500 40px '+MONO;x.fillText('деталей · 1 сердце · 26 дней',64,368);
      const s=44,g=10,x0=64;for(let i=0;i<26;i++)skRect(x,x0+i*(s+g),420,s,s,{fill:i<16?INKC:'#2B6BF0',lw:3,amp:1.2,ghost:false});x.fillStyle='#4C4C47';x.font='500 32px '+MONO;x.fillText('база №01–16',64,530);x.fillStyle='#2B6BF0';x.fillText('модуль №17–26',x0+16*(s+g),530);skRect(x,8,8,w-16,h-16,{lw:9,amp:3,ghost:false});}),BD-0.02,BH-0.02,BX,[-BW/2-0.002,BH/2,0],[0,-Math.PI/2,0]);
    /* right side — handling marks, each in a sketch circle */
    label(skTex(1600,608,(x,w,h)=>{skPaper(x,w,h);x.fillStyle='#4C4C47';x.font='500 38px '+MONO;x.fillText('КАК ОБРАЩАТЬСЯ',64,94);const cx=[230,610,990,1370],cy=290;cx.forEach(c=>skCirc(x,c,cy,118,'#FBFBF8',2));
      x.strokeStyle=INKC;x.lineWidth=9;x.lineCap='round';x.lineJoin='round';
      x.beginPath();x.moveTo(cx[0]-44,cy-70);x.lineTo(cx[0]+44,cy-70);x.quadraticCurveTo(cx[0]+44,cy+6,cx[0],cy+12);x.quadraticCurveTo(cx[0]-44,cy+6,cx[0]-44,cy-70);x.moveTo(cx[0],cy+12);x.lineTo(cx[0],cy+62);x.moveTo(cx[0]-34,cy+64);x.lineTo(cx[0]+34,cy+64);x.stroke();
      for(const dx of [-28,28]){x.beginPath();x.moveTo(cx[1]+dx,cy+60);x.lineTo(cx[1]+dx,cy-56);x.moveTo(cx[1]+dx-22,cy-34);x.lineTo(cx[1]+dx,cy-58);x.lineTo(cx[1]+dx+22,cy-34);x.stroke();}x.beginPath();x.moveTo(cx[1]-58,cy+72);x.lineTo(cx[1]+58,cy+72);x.stroke();
      x.fillStyle='#A9C7F1';x.beginPath();x.moveTo(cx[2]-26,cy+62);x.lineTo(cx[2]+26,cy+62);x.lineTo(cx[2],cy+22);x.closePath();x.fill();x.beginPath();x.moveTo(cx[2]-46,cy-72);x.lineTo(cx[2]+46,cy-72);x.lineTo(cx[2],cy);x.lineTo(cx[2]+46,cy+72);x.lineTo(cx[2]-46,cy+72);x.lineTo(cx[2],cy);x.closePath();x.stroke();
      x.beginPath();x.moveTo(cx[3],cy+60);x.bezierCurveTo(cx[3]-78,cy+8,cx[3]-68,cy-68,cx[3]-20,cy-60);x.bezierCurveTo(cx[3]-7,cy-56,cx[3],cy-44,cx[3],cy-30);x.bezierCurveTo(cx[3],cy-44,cx[3]+7,cy-56,cx[3]+20,cy-60);x.bezierCurveTo(cx[3]+68,cy-68,cx[3]+78,cy+8,cx[3],cy+60);x.closePath();x.fillStyle='#D8473F';x.fill();x.stroke();
      x.fillStyle=INKC;x.font='600 34px '+MONO;x.textAlign='center';['хрупкое','верх','не торопить','№03 — вдвоём'].forEach((t,i)=>x.fillText(t,cx[i],cy+180));x.textAlign='left';skRect(x,8,8,w-16,h-16,{lw:9,amp:3,ghost:false});}),BD-0.02,BH-0.02,BX,[BW/2+0.002,BH/2,0],[0,Math.PI/2,0]);
    /* back — composition, barcode plaque, a blue band */
    label(skTex(2048,516,(x,w,h)=>{skPaper(x,w,h);skWord(x,'heartfix',60,130,104,6);x.fillStyle=INKC;x.font='500 40px '+MONO;x.fillText('HF-01',640,128);x.fillStyle='#4C4C47';x.font='500 32px '+MONO;x.fillText('СОСТАВ',64,206);
      [['16','базовых деталей · №01–16'],['10','деталей в модуле-картридже · №17–26'],['26','шагов в инструкции · 12 страниц']].forEach((r,i)=>{const y=236+i*62;skPlaque(x,64,y,90,48,'#A9C7F1',1.2);x.fillStyle=INKC;x.font='800 34px '+RUB;x.textAlign='center';x.fillText(r[0],109,y+37);x.textAlign='left';x.font='400 38px '+RUB;x.fillText(r[1],184,y+38);});
      skPlaque(x,1360,96,600,270,'#FBFBF8',2);let bx=1400;[4,2,6,2,3,5,2,4,2,6,3,2,5,2,4,3,6,2,2,5,3,4,2,6,3,2,4,2,5].forEach((v,i)=>{if(i%2===0){x.fillStyle=INKC;x.fillRect(bx,130,v*4,160);}bx+=v*4+4;});x.fillStyle=INKC;x.font='500 30px '+MONO;x.fillText('4 607 260 260 01 6',1400,336);
      x.fillStyle='#A9C7F1';x.fillRect(16,h-92,w-32,76);x.fillStyle=INKC;x.font='500 36px '+MONO;x.fillText('сделано в нарисованном мире · бумага и чернила · бренд вымышленный',64,h-42);skRect(x,8,8,w-16,h-16,{lw:9,amp:3,ghost:false});}),BW-0.02,BH-0.02,BX,[0,BH/2,-BD/2-0.002],[0,Math.PI,0]);
    /* lid underside: a printed sheet taped into the lid, with the outline of our heart */
    label(skTex(2048,1360,(x,w,h)=>{x.fillStyle='#EEEEEA';x.fillRect(0,0,w,h);const X=70,Y=70,Wd=w-140,Hd=h-140;skHatch(x,X+16,Y+18,Wd,Hd,14,3);x.save();x.beginPath();x.rect(X,Y,Wd,Hd);x.clip();skPaper(x,w,h);x.restore();skRect(x,X,Y,Wd,Hd,{lw:7,amp:2.6});
      for(const tx of [X+90,X+Wd-330]){x.fillStyle='rgba(169,199,241,0.85)';x.fillRect(tx,Y-34,240,72);x.strokeStyle='rgba(18,18,18,0.5)';x.lineWidth=3;x.strokeRect(tx,Y-34,240,72);}
      x.fillStyle='#2B6BF0';x.font='500 44px '+MONO;x.fillText('КОРОБКА ОТКРЫТА · ДЕНЬ 0',150,240);x.fillStyle=INKC;x.font='900 116px '+RUB;x.fillText('Привет.',140,390);x.fillText('Дальше — медленно.',140,520);
      [['1','одна деталь в день'],['2','строго по порядку номеров'],['3','деталь №03 ставит близкий']].forEach((r,i)=>{const y=720+i*150;skCirc(x,200,y,52,'#A9C7F1',2);x.fillStyle=INKC;x.font='800 60px '+RUB;x.textAlign='center';x.textBaseline='middle';x.fillText(r[0],200,y+4);x.textAlign='left';x.font='500 60px '+RUB;x.fillText(r[1],290,y+4);x.textBaseline='alphabetic';});
      x.fillStyle='#4C4C47';x.font='500 38px '+MONO;x.fillText('начни с детали №01 — винт «время»',150,1210);
      heartSil(x,1470,260,400,514,'#A9C7F1',2);x.fillStyle=INKC;x.font='500 34px '+MONO;x.textAlign='center';x.fillText('собрать к дню 26',1670,860);x.textAlign='left';}),LW-0.1,LD-0.1,lidIn,[0,LS-TH-0.003,0],[Math.PI/2,0,0]);
    /* 16 parts (clones of the first-screen parts) */
    const BP=parts.map((src,i)=>{const c=ownMats(src.clone(true));c.position.set(0,0,0);c.rotation.set(0,0,0);c.scale.set(1,1,1);const wr=new T.Group();wr.add(c);
      const bb=new T.Box3().setFromObject(c);const sz=bb.getSize(V3(0,0,0));const ct=bb.getCenter(V3(0,0,0));c.position.sub(ct);const f=0.12/Math.max(sz.x,sz.y,sz.z,0.01);
      const col=i%4,row=Math.floor(i/4);wr.userData={f,x:0.4-0.255+col*0.17,z:-0.38-0.255+row*0.17};wr.position.set(wr.userData.x,0.34,wr.userData.z);BX.add(wr);return wr;});
    /* module: the same cartridge as in chapter 04 (blue tray, connector end, 10 numbered cells, hinged lid); the label follows the module picked in chapter 01 */
    const TOK=[];const POU=new T.Group();POU.position.set(0.94,0.19,0.37);POU.rotation.y=Math.PI/2;BX.add(POU);const CTS=0.3;const CT2=new T.Group();CT2.scale.setScalar(CTS);CT2.position.y=0.34*CTS/2;POU.add(CT2);
    {const L=1.7,Hh=0.34,Wd=0.78;mesh(new T.BoxGeometry(L,Hh,Wd),B,CT2,true);mesh(new T.BoxGeometry(0.16,Hh+0.05,Wd+0.05),'#2B6BF0',CT2,true,[-L/2+0.08,0,0]);for(let i=0;i<4;i++)mesh(new T.BoxGeometry(0.07,0.06,0.09),'#E9EDF3',CT2,true,[-L/2-0.03,0,-0.24+i*0.16]);
      for(let j=0;j<5;j++)for(let r=0;r<2;r++){const x0=-0.5+j*0.29+0.08,z0=r?0.19:-0.19;const c=new T.Mesh(new T.PlaneGeometry(0.24,0.24),new T.MeshBasicMaterial({color:'#14233D'}));c.rotation.x=-Math.PI/2;c.position.set(x0,Hh/2+0.003,z0);CT2.add(c);
        const n=17+j*2+r;const tx=ctex(64,32,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#A9C7F1';x.font='600 24px '+MONO;x.textAlign='center';x.textBaseline='middle';x.fillText(String(n),w/2,h/2);});const m=new T.Mesh(new T.PlaneGeometry(0.1,0.05),new T.MeshBasicMaterial({map:tx,transparent:true}));m.rotation.x=-Math.PI/2;m.position.set(x0-0.07,Hh/2+0.004,z0+0.095);CT2.add(m);
        TOK.push(mesh(new T.CylinderGeometry(0.07,0.07,0.08,18),(j+r)%2?W:'#2B6BF0',CT2,true,[x0+0.02,Hh/2+0.04,z0-0.02]));}}
    const FLAP=new T.Group();FLAP.position.set(0.08,0.17,-0.39);CT2.add(FLAP);{mesh(new T.BoxGeometry(1.52,0.05,0.78),'#EEF3FB',FLAP,true,[0,0.025,0.39]);const lt=ctex(512,256,(x,w,h)=>{x.fillStyle='#EEF3FB';x.fillRect(0,0,w,h);x.fillStyle='#2B6BF0';x.font='900 92px '+RUB;x.textAlign='center';x.textBaseline='middle';x.fillText('модуль',w/2,h/2-14);x.font='600 30px '+MONO;x.fillText('№17–26 · 10 деталей',w/2,h/2+62);});label(lt,0.9,0.45,FLAP,[0,0.052,0.39],[-Math.PI/2,0,0]);}
    let pouchMod='';const ctSide=ctex(1024,96,()=>{});const ctEnd=ctex(512,224,()=>{});
    const drawPouch=(mod)=>{const name=mod||'твоя история';{const c=ctSide.image,x=c.getContext('2d');x.fillStyle='#FBFBF8';x.fillRect(0,0,c.width,c.height);x.fillStyle=INKC;x.font='700 44px '+MONO;x.textBaseline='middle';x.fillText('heartfix · '+name+' · №17–26',26,c.height/2+3);ctSide.needsUpdate=true;}
      {const c=ctEnd.image,x=c.getContext('2d'),w=c.width,h=c.height;x.fillStyle='#FBFBF8';x.fillRect(0,0,w,h);x.strokeStyle=INKC;x.lineWidth=8;x.strokeRect(4,4,w-8,h-8);x.fillStyle='#2B6BF0';x.fillRect(4,4,w-8,46);x.fillStyle='#FBFBF8';x.font='600 30px '+MONO;x.textBaseline='middle';x.fillText('МОДУЛЬ · №17–26',20,28);x.fillStyle=INKC;let fs=72;x.font='900 '+fs+'px '+RUB;while(x.measureText(name).width>w-40&&fs>30){fs-=4;x.font='900 '+fs+'px '+RUB;}x.fillText(name,20,124);ctEnd.needsUpdate=true;}};
    drawPouch('');{const lp=new T.Mesh(new T.PlaneGeometry(1.3,0.12),new T.MeshBasicMaterial({map:ctSide}));lp.position.set(0.08,0,0.39+0.004);CT2.add(lp);const ep=new T.Mesh(new T.PlaneGeometry(0.74,0.31),new T.MeshBasicMaterial({map:ctEnd}));ep.rotation.y=Math.PI/2;ep.position.set(0.85+0.004,0,0);CT2.add(ep);}
    /* instruction booklet: the same book as in chapter 07 — its cover, inside cover and first page come from the chapter 07 page canvases */
    const BK=new T.Group();BX.add(BK);const KW=0.5,KD=0.64;const bkIn=new T.Group();BK.add(bkIn);
    mesh(new T.BoxGeometry(KW,0.015,KD),W,bkIn,true,[0,0,0]);mesh(new T.BoxGeometry(KW-0.02,0.03,KD-0.02),'#F4F4EF',bkIn,true,[0.006,0.022,0]);
    const bkPh=(fill)=>ctex(64,90,(x,w,h)=>{x.fillStyle=fill;x.fillRect(0,0,w,h);});
    const pgMat=new T.MeshBasicMaterial({map:bkPh('#FBFBF8')});{const m=new T.Mesh(new T.PlaneGeometry(KW-0.03,KD-0.03),pgMat);m.position.set(0.006,0.038,0);m.rotation.set(-Math.PI/2,0,0);bkIn.add(m);}
    const COV=new T.Group();COV.position.set(-KW/2,0.045,0);bkIn.add(COV);const covIn=new T.Group();covIn.position.set(KW/2,0,0);COV.add(covIn);mesh(new T.BoxGeometry(KW,0.015,KD),'#A9C7F1',covIn,true);
    const covMat=new T.MeshBasicMaterial({map:bkPh('#A9C7F1')}),insMat=new T.MeshBasicMaterial({map:bkPh('#FBFBF8')});
    {const m=new T.Mesh(new T.PlaneGeometry(KW-0.01,KD-0.01),covMat);m.position.set(0,0.009,0);m.rotation.set(-Math.PI/2,0,0);covIn.add(m);const n=new T.Mesh(new T.PlaneGeometry(KW-0.01,KD-0.01),insMat);n.position.set(0,-0.009,0);n.rotation.set(Math.PI/2,0,Math.PI);covIn.add(n);}
    const BKH=new T.Mesh(new T.PlaneGeometry(KW+0.09,KD+0.09),new T.MeshBasicMaterial({color:'#2B6BF0',transparent:true,opacity:0.6,depthWrite:false}));BKH.rotation.x=-Math.PI/2;BKH.position.y=-0.012;BKH.renderOrder=-1;bkIn.add(BKH);BKH.visible=false;
    let C2BK=(cv,iv,pv)=>{covMat.map=cv;insMat.map=iv;pgMat.map=pv;[covMat,insMat,pgMat].forEach(m=>m.needsUpdate=true);};
    const BKhome=V3(0.37,0.2,0.38);
    /* the heart itself — the base everything gets installed into: a clean twin of the first-screen heart (no crack, port open, sockets empty) */
    const mkHeartTwin=()=>{const hO=[];heart.traverse(o=>hO.push(o));const h=ownMats(heart.clone(true));const hC=[];h.traverse(o=>hC.push(o));const tw=(o)=>hC[hO.indexOf(o)];
      {const cr=tw(crack);if(cr)cr.visible=false;stitches.forEach(s=>{const c=tw(s);if(c)c.scale.setScalar(0.0001);});}
      h.position.set(0,0,0);h.rotation.set(0,0,0.32);h.scale.set(1,1,1);const wr=new T.Group();wr.add(h);h.updateMatrixWorld(true);
      const bb=new T.Box3().setFromObject(h);const ct=bb.getCenter(V3(0,0,0)),sz=bb.getSize(V3(0,0,0));h.position.sub(ct);
      /* the module socket on the back (same as in chapter 04) */
      const dB=V3(0,0.1,-1).normalize();const pB=V3(dB.x*1.45,dB.y*1.72,dB.z*1.2);const nB=V3(pB.x/(1.45*1.45),pB.y/(1.72*1.72),pB.z/(1.2*1.2)).normalize();
      const slt=new T.Group();slt.position.copy(pB).addScaledVector(nB,0.03);{const up=V3(0,1,0);const Z=nB.clone(),X=up.clone().cross(Z).normalize(),Y=Z.clone().cross(X);slt.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z));}h.add(slt);
      {const FW=0.88,FH=0.44,FT=0.09,c='#2B6BF0';mesh(new T.BoxGeometry(FW+FT*2,FT,0.22),c,slt,true,[0,FH/2+FT/2,0]);mesh(new T.BoxGeometry(FW+FT*2,FT,0.22),c,slt,true,[0,-FH/2-FT/2,0]);mesh(new T.BoxGeometry(FT,FH,0.22),c,slt,true,[FW/2+FT/2,0,0]);mesh(new T.BoxGeometry(FT,FH,0.22),c,slt,true,[-FW/2-FT/2,0,0]);const hole=new T.Mesh(new T.PlaneGeometry(FW,FH),new T.MeshBasicMaterial({color:'#0B1426'}));hole.position.z=0.01;slt.add(hole);}
      h.updateMatrixWorld(true);
      return {wr,h,hg:tw(hinge),port:tw(port),slt,sk:sockets.map(o=>({s:tw(o.s),led:tw(o.led)})),size:Math.max(sz.x,sz.y,sz.z),sz};};
    const mkStand=(r)=>{const g=new T.Group();mesh(new T.CylinderGeometry(r,r,r*0.19,40),'#2A2A2E',g,true,[0,r*0.095,0]);mesh(new T.CylinderGeometry(r*0.72,r*0.72,r*0.24,40),'#E9EDF3',g,true,[0,r*0.19+r*0.12,0]);return g;};
    {const st=mkStand(0.15);st.position.set(0.96,0.19,-0.5);BX.add(st);}
    const HB=mkHeartTwin();const H2=HB.wr;BX.add(H2);H2.visible=false;const H2f=1.26/HB.size;
    const H2home=V3(-0.6,0.19+HB.sz.z*H2f*0.5,0.04);
    const HBH=new T.Mesh(new T.PlaneGeometry(1.13,1.53),new T.MeshBasicMaterial({color:'#2B6BF0',transparent:true,opacity:0.6,depthWrite:false}));HBH.rotation.x=-Math.PI/2;HBH.position.set(-0.6,0.193,0);HBH.renderOrder=-1;HBH.visible=false;BX.add(HBH);let hbHv=0;
    /* heart viewer: its own little scene, drawn on the same canvas while the viewer is open */
    const scH=new T.Scene();scH.add(new T.AmbientLight(0xffffff,0.55));{const d=new T.DirectionalLight(0xffffff,0.95);d.position.set(3,5,6);scH.add(d);}
    const camH=new T.PerspectiveCamera(30,1.2,0.1,60);const HV=mkHeartTwin();const HVf=2.7/HV.size;HV.wr.scale.setScalar(HVf);const HVG=new T.Group();scH.add(HVG);HVG.add(HV.wr);const HVS=mkStand(0.62);HVS.position.y=-HV.sz.y*HVf*0.5-0.12;HVG.add(HVS);
    let hvYaw=0,hvPitch=0,hvYawT=-0.35,hvPitchT=0.05,hvZoom=1,hvZoomT=1,hvLid=0,hvLidT=1,hvIn=0,hvAuto=true;
    this._hvLid=(v)=>{hvLidT=v==null?(hvLidT>0.5?0:1):v;return hvLidT;};
    /* chapter 01 «О методе»: four frames — calendar, care label, a module cartridge (3D), the heroine alone or with a psychologist */
    const scX=new T.Scene();scX.add(new T.AmbientLight(0xffffff,0.6));{const d=new T.DirectionalLight(0xffffff,0.95);d.position.set(3,5,6);scX.add(d);}
    const camX=new T.PerspectiveCamera(30,1.2,0.1,60);const MODX=OBJS.map(o=>o.mod.replace(/[«»]/g,''));
    const CTX=new T.Group();scX.add(CTX);const CTXi=new T.Group();CTX.add(CTXi);const ctxCells=[];let ctxLabK=-1;
    const ctxLab=ctex(1024,256,()=>{});const drawCtx=(k)=>{const c=ctxLab.image,x=c.getContext('2d'),w=c.width,h=c.height;x.fillStyle='#FBFBF8';x.fillRect(0,0,w,h);x.fillStyle='#2B6BF0';x.fillRect(0,0,w,66);x.fillStyle='#FBFBF8';x.font='600 40px "IBM Plex Mono", monospace';x.textBaseline='middle';x.fillText('heartfix · МОДУЛЬ · №17–26',26,35);x.fillStyle='#121212';let fs=104;const nm='«'+MODX[k]+'»';x.font='900 '+fs+'px Rubik, sans-serif';while(x.measureText(nm).width>w-52&&fs>40){fs-=4;x.font='900 '+fs+'px Rubik, sans-serif';}x.fillText(nm,26,166);ctxLab.needsUpdate=true;};
    {const L=1.7,Hh=0.34,Wd=0.78;mesh(new T.BoxGeometry(L,Hh,Wd),'#FBFBF8',CTXi,true);mesh(new T.BoxGeometry(0.16,Hh+0.05,Wd+0.05),'#2B6BF0',CTXi,true,[-L/2+0.08,0,0]);for(let i=0;i<4;i++)mesh(new T.BoxGeometry(0.07,0.06,0.09),'#E9EDF3',CTXi,true,[-L/2-0.03,0,-0.24+i*0.16]);
      for(let j=0;j<5;j++)for(let r=0;r<2;r++){const c=new T.Mesh(new T.PlaneGeometry(0.24,0.24),new T.MeshBasicMaterial({color:'#14233D'}));c.rotation.x=-Math.PI/2;c.position.set(-0.42+j*0.29+0.08,Hh/2+0.003,r?0.19:-0.19);CTXi.add(c);const hold=new T.Group();hold.position.set(-0.42+j*0.29+0.08,Hh/2+0.1,r?0.19:-0.19);CTXi.add(hold);ctxCells[j*2+r]=hold;}
      const lp=new T.Mesh(new T.PlaneGeometry(1.36,0.34),new T.MeshBasicMaterial({map:ctxLab}));lp.position.set(0.08,0,Wd/2+0.004);CTXi.add(lp);drawCtx(0);}
    const back3x=(q)=>{const c1=1.7,c3=c1+1;return q<=0?0:1+c3*Math.pow(q-1,3)+c1*Math.pow(q-1,2);};
    let RXr=null,xStep=-1,xMod=0,xPop=1,xFr=-1,xT0=-1,xT3=-1,xCh=-1,xLastStep=-1;const xPC={};
    this._cX=(t)=>{const sec=document.getElementById('ch-x1');if(!sec)return;const sr=sec.getBoundingClientRect();const vh=window.innerHeight||800;if(sr.bottom<0||sr.top>vh)return;
      const stk=sec.querySelector('.ab-stk');const stH=stk?stk.getBoundingClientRect().height:vh;const p=Math.min(1,Math.max(0,(56-sr.top)/Math.max(1,sr.height-stH)));
      const step=p<0.25?0:(p<0.5?1:(p<0.75?2:3));
      if(step!==xStep){xStep=step;sec.setAttribute('data-step',String(step));sec.querySelectorAll('.ab-st').forEach((el,k)=>el.classList.toggle('on',k===step));sec.querySelectorAll('.ab-v').forEach((el,k)=>el.classList.toggle('on',k===step));}
      if(!sec.dataset.xb){sec.dataset.xb='1';sec.addEventListener('click',(ev)=>{const tg=ev.target.closest('.ab-tg');if(tg){xMod=+tg.dataset.m;return;}
        if(ev.target.closest('[data-more]')){this.setState({sel:xMod});setTimeout(()=>{const c4=document.getElementById('ch-04');if(c4)c4.scrollIntoView({behavior:'smooth'});},60);return;}
        if(ev.target.closest('[data-psy]')){if(window.hfPsy)window.hfPsy.open(0);}});}
      if(xMod!==ctxLabK){ctxLabK=xMod;drawCtx(xMod);xPop=0;sec.querySelectorAll('.ab-tg').forEach((b,k)=>{b.classList.toggle('on',k===xMod);b.setAttribute('aria-pressed',String(k===xMod));});const cp=sec.querySelector('.ab-capm');if(cp)cp.textContent='«'+MODX[xMod]+'»';const cg=sec.querySelector('.ab-capg');if(cg)cg.textContent=OBJS[xMod].goal;
        {const ol=sec.querySelector('.ab-mpl');if(ol)ol.innerHTML=MODP[xMod].map((o,i)=>'<li style="--i:'+i+'"><b>'+(17+i)+'</b>'+o.n+'</li>').join('');}
        if(!xPC[xMod])xPC[xMod]=MODP[xMod].map(o=>{const g=buildPart(o);const w=new T.Group();w.add(g);const bb=new T.Box3().setFromObject(g);const sz=bb.getSize(V3(0,0,0)),ct=bb.getCenter(V3(0,0,0));g.position.sub(ct);w.userData.f=0.2/Math.max(sz.x,sz.y,sz.z,0.01);return w;});
        ctxCells.forEach((h,i)=>{while(h.children.length)h.remove(h.children[0]);const w=xPC[xMod][i];if(w)h.add(w);});}
      if(step===0){if(xT0<0||xLastStep!==0)xT0=t;const tt=(t-xT0)%13;const day=tt<10.5?Math.min(26,1+Math.floor(tt/10.5*26)):26;
        if(day!==xFr){xFr=day;const ph=day<=5?0:(day<=12?1:(day<=20?2:3));const h=(day-1)/25;
          sec.querySelectorAll('.ab-days i').forEach((c,i)=>{c.classList.toggle('on',i<day);c.classList.toggle('cur',i===day-1);});
          sec.querySelectorAll('.ab-gl img').forEach((im,k)=>im.classList.toggle('on',k===ph));sec.querySelectorAll('.ab-phl li').forEach((li,k)=>{li.classList.toggle('on',k===ph);li.classList.toggle('done',k<ph);});
          const ck=sec.querySelector('.ab-crk .ck'),ck2=sec.querySelector('.ab-crk .ck2');if(ck)ck.style.strokeDashoffset=String(-h);if(ck2)ck2.style.opacity=String(1-h);
          sec.querySelectorAll('.ab-crk .stc').forEach(s=>s.classList.toggle('on',h>(+s.dataset.i+0.6)/6));sec.classList.toggle('ab-fixed',day>=26);}}
      if(step===3){if(xT3<0||xLastStep!==3)xT3=t;const tt=(t-xT3)%12;const n=Math.min(5,Math.floor(tt/1.5));const typ=n<5&&(tt/1.5-n)<0.55&&n!==2;
        if(n*2+(typ?1:0)!==xCh){xCh=n*2+(typ?1:0);sec.querySelectorAll('.ab-chat .m').forEach(el=>el.classList.toggle('on',+el.dataset.k<n));const ty=sec.querySelector('.ab-chat .typ');if(ty)ty.classList.toggle('on',typ);}}
      xLastStep=step;
      {const sd=String(Math.floor(t*7)%5+1);if(sd!==this._xSeed){this._xSeed=sd;sec.querySelectorAll('#abAura feTurbulence').forEach((f,k)=>f.setAttribute('seed',String(+sd+k*7)));}}
      if(step!==2)return;
      if(!RXr){const cv=document.getElementById('hf3dx');if(!cv)return;try{RXr=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});RXr.setPixelRatio(window.hfLite?1:Math.min(1.5,window.devicePixelRatio||1));RXr.setClearColor(0,0);}catch(e){RXr=null;return;}this._RX=RXr;}
      const cv=document.getElementById('hf3dx');const r=cv.getBoundingClientRect();const W=Math.round(r.width),H=Math.round(r.height);if(!W||!H)return;if(W!==this._xw||H!==this._xh){this._xw=W;this._xh=H;RXr.setSize(W,H,false);}
      xPop=Math.min(1,xPop+0.045);const pq=sm3(xPop,0,1);CTX.rotation.set(0.5,-0.55+Math.sin(t*0.5)*0.25+(1-pq)*1.4,0);CTX.position.y=Math.sin(t*1.2)*0.04+(1-pq)*0.3;CTX.scale.setScalar(0.85+0.15*pq);
      ctxCells.forEach((c,i)=>{const k=sm3(pq,0.2+i*0.05,0.45+i*0.05);const w=c.children[0];if(w){w.scale.setScalar(Math.max(0.0001,w.userData.f*back3x(k)));w.rotation.y=t*0.6+i;}c.visible=k>0.01;});
      camX.position.set(0,0.2,W/H<1?5.2:4.1);camX.lookAt(0,0,0);camX.aspect=W/H;camX.updateProjectionMatrix();RXr.setViewport(0,0,W,H);RXr.clear();RXr.render(scX,camX);};
    const b3cv3=document.getElementById('hf3d2');let R3=null;
    const mkR3=()=>{if(!b3cv3)return null;let r=null;try{r=new T.WebGLRenderer({canvas:b3cv3,antialias:true,alpha:true});r.setPixelRatio(window.hfLite?1:Math.min(1.5,window.devicePixelRatio||1));r.setClearColor(0x000000,0);}catch(err){r=null;}return r;};
    this._R3=R3;
    const sm3=(v,a,b)=>{const q=Math.min(1,Math.max(0,(v-a)/(b-a)));return q*q*(3-2*q);};const back3=(q)=>{const c1=1.7,c3=c1+1;return q<=0?0:1+c3*Math.pow(q-1,3)+c1*Math.pow(q-1,2);};
    const L3=(a,b,q)=>a+(b-a)*q;
    const c2K=[{p:0,pos:[0.3,2.3,8.6],look:[0,1.25,0]},{p:0.16,pos:[0.2,2.6,7.2],look:[0,0.9,0]},{p:0.34,pos:[0.35,4.3,3.3],look:[0.1,0.1,-0.1]},{p:0.5,pos:[0.35,4.2,3.2],look:[0.15,0.1,-0.1]},{p:0.62,pos:[1.4,3.3,3.5],look:[0.45,0.2,0.15]},{p:0.72,pos:[1.35,3.2,3.5],look:[0.45,0.2,0.15]},{p:0.86,pos:[0.35,2.8,6.3],look:[0.42,1.1,0.6]},{p:1,pos:[0.35,2.7,6.1],look:[0.45,1.15,0.7]}];
    let c2Lk=[0,0,0];const c2cam=(p)=>{let a=c2K[0],b=c2K[c2K.length-1];for(let i=0;i<c2K.length-1;i++){if(p>=c2K[i].p&&p<=c2K[i+1].p){a=c2K[i];b=c2K[i+1];break;}}const q=sm3(p,a.p,b.p);const P=a.pos.map((v,j)=>L3(v,b.pos[j],q)),Lk=a.look.map((v,j)=>L3(v,b.look[j],q));cam3.position.set(P[0],P[1],P[2]);cam3.lookAt(Lk[0],Lk[1],Lk[2]);c2Lk=Lk;};
    const c2v=V3(0,0,0);const c2scr=(obj,lx,ly,lz,W,H)=>{c2v.set(lx,ly,lz);obj.localToWorld(c2v);c2v.project(cam3);return [(c2v.x+1)/2*W,(1-c2v.y)/2*H];};
    let c2CK=0,c2Zoom=1,c2ZoomT=1,c2BkK=1,c2Man=null,c2LidV=0,c2Spin=false,c2Yaw=0,c2Pitch=0,c2YawT=0,c2PitchT=0,c2OpenLab='';
    const bindC2=(sec)=>{const ob=sec.querySelector('.c2-open'),sb=sec.querySelector('.c2-spin'),cv=b3cv3;
      if(ob)ob.addEventListener('click',()=>{c2Man=c2LidV>0.5?0:1;});
      if(sb)sb.addEventListener('click',()=>{c2Spin=!c2Spin;sec.classList.toggle('c2-spinning',c2Spin);sb.setAttribute('aria-pressed',String(c2Spin));sb.querySelector('span').textContent=c2Spin?'Готово':'Покрутить самой';if(!c2Spin){c2YawT=0;c2PitchT=0;c2ZoomT=1;c2Man=null;}});
      const zc=(v)=>Math.max(0.45,Math.min(1.6,v));const pts=new Map();let dr=null,pin=null;
      cv.addEventListener('pointerdown',e=>{if(!c2Spin)return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});try{cv.setPointerCapture(e.pointerId);}catch(err){}
        if(pts.size===2){const [a,b]=[...pts.values()];pin={d:Math.hypot(a.x-b.x,a.y-b.y)||1,z:c2ZoomT};dr=null;}else{dr={x:e.clientX,y:e.clientY,yw:c2YawT,pt:c2PitchT};}sec.classList.add('c2-drag');e.preventDefault();});
      cv.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
        if(pin&&pts.size>=2){const [a,b]=[...pts.values()];c2ZoomT=zc(pin.z*pin.d/(Math.hypot(a.x-b.x,a.y-b.y)||1));return;}
        if(!dr)return;c2YawT=dr.yw+(e.clientX-dr.x)*0.011;c2PitchT=Math.max(-0.45,Math.min(0.7,dr.pt+(e.clientY-dr.y)*0.006));});
      const up=(e)=>{pts.delete(e.pointerId);if(pts.size<2)pin=null;if(pts.size===0){dr=null;sec.classList.remove('c2-drag');}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
      cv.addEventListener('wheel',e=>{if(!c2Spin)return;e.preventDefault();c2ZoomT=zc(c2ZoomT*Math.exp(e.deltaY*0.0012));},{passive:false});};
    this._c2=(t)=>{if(!R3){if(!hfNear('ch-02'))return;R3=mkR3();this._R3=R3;if(!R3)return;hfWarmR(R3,()=>[[sc3,cam3],[scH,camH]]);}const sec=document.getElementById('ch-02');if(!sec)return;if(!sec.classList.contains('c2-3d'))sec.classList.add('c2-3d');if(!sec.dataset.c2b){sec.dataset.c2b='1';bindC2(sec);}
      const sr=sec.getBoundingClientRect();const vh=window.innerHeight||800;if(sr.bottom<0||sr.top>vh){c2Man=null;if(this._hvOpen&&this._hvSet)this._hvSet(false);return;}
      const stH=b3cv3.parentElement.getBoundingClientRect().height||vh;const p0=Math.min(1,Math.max(0,(56-sr.top)/Math.max(1,sr.height-stH)));const p=p0<0.2?p0*1.175:(p0<0.4?0.235:0.235+(p0-0.4)/0.6*0.765);const hp=Math.min(1,Math.max(0,(p0-0.2)/0.2));sec.classList.toggle('c2-hrt',p0>=0.2&&p0<0.4);
      if(sr.top<vh*0.8&&!sec.classList.contains('c2-in'))sec.classList.add('c2-in');const step=p0<0.4?0:(p<0.45?1:(p<0.7?2:3));if(sec.getAttribute('data-step')!==String(step))sec.setAttribute('data-step',String(step));sec.style.setProperty('--c2p',p.toFixed(3));
      const st=this.state||{};const mod=st.sel!=null?OBJS[st.sel].mod:'';if(mod!==pouchMod){pouchMod=mod;drawPouch(mod);}
      const r=b3cv3.getBoundingClientRect();const W=Math.round(r.width),H=Math.round(r.height);if(W!==this._c3w||H!==this._c3h){this._c3w=W;this._c3h=H;R3.setSize(W,H,false);}
      /* box timeline */
      const lidA=back3(sm3(p,0.12,0.3));if(c2Man==null)c2LidV=lidA;else c2LidV+=(c2Man-c2LidV)*0.1;LID.rotation.x=-c2LidV*1.92;const c2M=c2Man!=null||c2Spin;sec.classList.toggle('c2-man',c2M);sec.classList.toggle('c2-done',p>=0.9||c2M);{const ol=(c2Man!=null?c2Man>0.5:lidA>0.5)?'Закрыть коробку':'Открыть коробку';if(ol!==c2OpenLab){c2OpenLab=ol;const ob=sec.querySelector('.c2-open');if(ob){ob.querySelector('span').textContent=ol;ob.setAttribute('aria-pressed',String(ol==='Закрыть коробку'));}}}
      BX.rotation.y=L3(-0.8,-0.18,sm3(p,0,0.34))+Math.sin(t*0.5)*0.025*(1-sm3(p,0.3,0.4));BX.position.y=Math.sin(t*1.1)*0.02;c2Yaw+=(c2YawT-c2Yaw)*0.15;c2Pitch+=(c2PitchT-c2Pitch)*0.15;BX.rotation.y=L3(BX.rotation.y,-0.42,c2CK)+c2Yaw;BX.rotation.x=c2Pitch;
      BP.forEach((w,i)=>{const q=sm3(p,0.24+i*0.011,0.29+i*0.011);const s=back3(q);w.scale.setScalar(Math.max(0.0001,w.userData.f*s));w.position.y=0.27+(1-q)*0.3+(q>0.99?Math.sin(t*2+i)*0.01:0);w.rotation.y=(1-q)*2.4+Math.sin(t*0.7+i)*0.15;w.visible=q>0.001;});
      const pq=sm3(p,0.5,0.6)*Math.max(0,Math.min(1,(c2LidV-0.35)/0.5));FLAP.rotation.x=-back3(pq)*1.75;TOK.forEach((m,i)=>{const k=sm3(pq,0.35+i*0.03,0.6+i*0.03);m.visible=k>0.001;m.scale.set(1,Math.max(0.001,back3(k)),1);m.position.y=0.17+0.04*back3(k);});POU.scale.setScalar(1+(step===2?Math.sin(t*4)*0.025:0));if(this._c7prep)this._c7prep();
      c2BkK+=((c2Man!=null||c2Spin?0:1)-c2BkK)*0.1;const bq=sm3(p,0.72,0.88)*c2BkK,cq=sm3(p,0.86,0.97)*Math.min(1,c2BkK*1.6-0.6<0?0:c2BkK*1.6-0.6);
      BK.position.set(L3(BKhome.x,0.4,bq),L3(BKhome.y,1.15,bq)+Math.sin(t*1.4)*0.02*bq,L3(BKhome.z,0.95,bq));BK.rotation.set(L3(0,1.0,bq),L3(0,0.18,bq),L3(0,-0.04,bq));BK.scale.setScalar(L3(1,1.3,bq));
      COV.rotation.z=back3(cq)*Math.PI*0.94;
      c2cam(p);c2CK+=((c2Spin?1:0)-c2CK)*0.08;c2Zoom+=(c2ZoomT-c2Zoom)*0.15;if(c2CK>0.001){const dm=Math.max(1,0.5/(W/H))*c2Zoom;const sp=[0,2.3*dm+0.95,6.6*dm],sl=[0,0.85,0];cam3.position.set(L3(cam3.position.x,sp[0],c2CK),L3(cam3.position.y,sp[1],c2CK),L3(cam3.position.z,sp[2],c2CK));cam3.lookAt(L3(c2Lk[0],sl[0],c2CK),L3(c2Lk[1],sl[1],c2CK),L3(c2Lk[2],sl[2],c2CK));}cam3.userData.fitRef=1.35;cam3.aspect=W/H;cam3.updateProjectionMatrix();BX.updateMatrixWorld(true);
      {let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const cx of [-KW/2,KW/2])for(const cz of [-KD/2,KD/2]){const q=c2scr(BK,cx,0.04,cz,W,H);x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);}const okB=(+(sec.dataset.step||0)>=3||sec.classList.contains('c2-done'))&&!this._bkOpen;this._c2bk=okB?[x0-14,y0-14,x1+14,y1+14]:null;BK.visible=!this._bkOpen;{const tg=sec.querySelector('.c2-bktag');if(tg){const on=okB&&sec.classList.contains('c2-bkh');if(tg.classList.contains('on')!==on)tg.classList.toggle('on',on);if(on){const tx=Math.max(8,Math.min(W-tg.offsetWidth-8,(x0+x1)/2-tg.offsetWidth/2)),ty=Math.max(8,y0-tg.offsetHeight-14);tg.style.transform='translate('+tx.toFixed(0)+'px,'+ty.toFixed(0)+'px)';}}{const hv=okB&&sec.classList.contains('c2-bkh');this._bkHv=(this._bkHv||0)+((hv?1:0)-(this._bkHv||0))*0.2;BKH.visible=okB&&(this._bkHv>0.02||c2Spin);BKH.material.opacity=Math.max(this._bkHv*0.95,c2Spin?0.18+0.12*Math.sin(t*2.4):0);bkIn.position.y=this._bkHv*0.07;}}
        if(!sec.dataset.bkb){sec.dataset.bkb='1';const st=sec.firstElementChild?sec.querySelector('[data-bt-style]')||sec.firstElementChild:sec;let d0=null;const inB=(ev)=>{const b=this._c2bk;if(!b)return false;const rr=b3cv3.getBoundingClientRect();const x=ev.clientX-rr.left,y=ev.clientY-rr.top;return x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3];};
          sec.addEventListener('pointerdown',(ev)=>{d0=[ev.clientX,ev.clientY];},true);
          sec.addEventListener('pointerup',(ev)=>{if(!d0)return;const mv=Math.hypot(ev.clientX-d0[0],ev.clientY-d0[1]);d0=null;if(mv>6||ev.target.closest('button,a,.c2-call'))return;if(inB(ev)&&this._bkSet)this._bkSet(true);},true);
          sec.addEventListener('pointermove',(ev)=>{sec.classList.toggle('c2-bkh',inB(ev)&&!ev.target.closest('button,a,.c2-call'));});}}
      {const man=c2Man!=null||c2Spin;const up=man?0:sm3(hp,0,0.3)*(1-sm3(hp,0.82,1));H2.visible=c2LidV>0.25||man;hbHv+=(((this._c2hr&&sec.classList.contains('c2-hh'))?1:0)-hbHv)*0.2;
        H2.scale.setScalar(H2f*L3(1,1.12,up));H2.position.set(L3(H2home.x,-0.15,up),L3(H2home.y+hbHv*0.08,1.45,up)+Math.sin(t*1.3)*0.03*up,L3(H2home.z,0.35,up));
        H2.rotation.set(L3(-Math.PI/2,0.08,up),L3(0,-0.5+Math.sin(t*0.6)*0.25+hp*0.9,up)-BX.rotation.y*up,0);
        if(HB.hg)HB.hg.rotation.x=-sm3(hp,0.35,0.55)*1.9*up;HB.sk.forEach((k,i)=>{if(!k.led)return;const on=up>0.5&&i<Math.floor(sm3(hp,0.5,0.8)*17);k.led.material.color.set(on?'#2B6BF0':'#8C939C');});
        }
      if(this._hvOpen){/* heart viewer */hvIn+=(1-hvIn)*0.08;hvYaw+=(hvYawT-hvYaw)*0.12;hvPitch+=(hvPitchT-hvPitch)*0.12;hvZoom+=(hvZoomT-hvZoom)*0.12;hvLid+=(hvLidT-hvLid)*0.1;if(hvAuto&&!this._hvDrag)hvYawT+=0.004;
        HVG.rotation.set(hvPitch,hvYaw+(1-hvIn)*2.2,0);HVG.scale.setScalar(0.6+0.4*hvIn);HVG.position.set(W>=900?0.35:0,W>=900?0.25:0.45,0);if(HV.hg)HV.hg.rotation.x=-hvLid*1.9;
        const lit=Math.floor((t*2.2)%20);HV.sk.forEach((k,i)=>{if(k.led)k.led.material.color.set(hvLid>0.6&&i<=lit?'#2B6BF0':'#8C939C');});
        const dm=Math.max(1,0.62/(W/H));camH.position.set(0,0.3,9.2*dm*hvZoom);camH.lookAt(0,0,0);camH.aspect=W/H;camH.updateProjectionMatrix();scH.updateMatrixWorld(true);
        R3.setScissorTest(false);R3.setViewport(0,0,W,H);R3.setClearColor(0,0);R3.clear();R3.render(scH,camH);
        {const hv=document.querySelector('#ch-02 .hv');if(hv){const cz=V3(0,0,0);HV.h.localToWorld(cz);const czv=cz.applyMatrix4(camH.matrixWorldInverse).z;const pin=(sel,o,lx,ly,lz)=>{const el=hv.querySelector(sel);if(!el||!o)return;const v=V3(lx,ly,lz);o.localToWorld(v);const z=v.clone().applyMatrix4(camH.matrixWorldInverse).z;v.project(camH);const vis=hvIn>0.5&&z>czv-0.15;el.style.opacity=vis?'1':'0';el.style.transform='translate('+((v.x+1)/2*W).toFixed(0)+'px,'+((1-v.y)/2*H).toFixed(0)+'px)';};
          pin('.hv-p1',HV.port,0,0,-0.2);pin('.hv-p2',HV.hg,0,0,0.15);pin('.hv-p3',HV.h,-0.6,2.5,-0.15);pin('.hv-p4',HV.slt,0,0,0.12);}}
        return;}
      hvIn=0;
      {const okH=H2.visible&&c2LidV>0.6&&!this._bkOpen;let hr=null;if(okH){const bb=new T.Box3().setFromObject(H2);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const cx of [bb.min.x,bb.max.x])for(const cy of [bb.min.y,bb.max.y])for(const cz of [bb.min.z,bb.max.z]){c2v.set(cx,cy,cz);c2v.project(cam3);const q=[(c2v.x+1)/2*W,(1-c2v.y)/2*H];x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);}hr=[x0,y0,x1,y1];}this._c2hr=hr;
        const hv=!!hr&&sec.classList.contains('c2-hh');HBH.visible=!!hr&&(hbHv>0.02||c2Spin)&&!sec.classList.contains('c2-hrt');HBH.material.opacity=0.6*Math.max(hbHv,c2Spin?0.5:0);
        const tg=sec.querySelector('.c2-hvtag');if(tg){if(tg.classList.contains('on')!==hv)tg.classList.toggle('on',hv);if(hv){const tx=Math.max(8,Math.min(W-tg.offsetWidth-8,(hr[0]+hr[2])/2-tg.offsetWidth/2)),ty=Math.max(8,hr[1]-tg.offsetHeight-10);tg.style.transform='translate('+tx.toFixed(0)+'px,'+ty.toFixed(0)+'px)';}}
        if(!sec.dataset.hvb){sec.dataset.hvb='1';const inH=(ev)=>{const b=this._c2hr;if(!b)return false;const rr=b3cv3.getBoundingClientRect();const x=ev.clientX-rr.left,y=ev.clientY-rr.top;return x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3];};let d0=null;
          sec.addEventListener('pointerdown',(ev)=>{d0=[ev.clientX,ev.clientY];},true);
          sec.addEventListener('pointerup',(ev)=>{if(!d0||this._hvOpen||this._bkOpen)return;const mv=Math.hypot(ev.clientX-d0[0],ev.clientY-d0[1]);d0=null;if(mv>6||ev.target.closest('button,a,.c2-call'))return;if(inH(ev)&&this._hvSet)this._hvSet(true);},true);
          sec.addEventListener('pointermove',(ev)=>{sec.classList.toggle('c2-hh',!this._hvOpen&&inH(ev)&&!ev.target.closest('button,a,.c2-call'));});}}
      R3.setScissorTest(false);R3.setViewport(0,0,W,H);R3.setClearColor(0,0);R3.clear();R3.render(sc3,cam3);
      /* callouts follow their anchors on screen */
      const calls=[[sec.querySelector('.c2-call.c4'),p0>=0.27&&p0<0.385,()=>{c2v.set(0,0,0);H2.localToWorld(c2v);c2v.project(cam3);return [(c2v.x+1)/2*W-60,(1-c2v.y)/2*H];},'left'],[sec.querySelector('.c2-call.c1'),p>=0.26&&p<0.47,()=>c2scr(BX,0.7,0.3,-0.4,W,H),'right'],[sec.querySelector('.c2-call.c2'),p>=0.52&&p<0.72,()=>c2scr(POU,0.1,0.12,0.1,W,H),'right'],[sec.querySelector('.c2-call.c3'),p>=0.84,()=>c2scr(BK,0.3,0.0,0.05,W,H),'side']];
      const ln=[...sec.querySelectorAll('.c2-lines line')],dt=[...sec.querySelectorAll('.c2-lines circle')];ln.unshift(ln.pop());dt.unshift(dt.pop());
      calls.forEach((c,j)=>{const el=c[0];if(!el)return;const on=c[1]&&!(c2Man!=null||c2Spin);el.classList.toggle('on',on);ln[j].classList.toggle('on',on);dt[j].classList.toggle('on',on);if(!on)return;
        const [ax,ay]=c[2]();const cw=el.offsetWidth,ch=el.offsetHeight;let x,y;
        if(c[3]==='left'){x=ax-cw-110;y=ay-ch*0.5-40;}else if(c[3]==='right'){x=ax+110;y=ay-ch*0.5-30;}else{x=W*0.9-cw;y=H*0.5-ch*0.5;}
        x=Math.max(170,Math.min(W-cw-24,x));y=Math.max(70,Math.min(H-ch-80,y));if(W<900){x=12;y=c[3]==='side'?Math.max(12,H-ch-158):14;}el.style.transform=`translate(${x.toFixed(0)}px,${y.toFixed(0)}px)`;
        const ex=c[3]==='left'?x+cw:x,ey=y+ch*0.5;ln[j].setAttribute('x1',ex.toFixed(0));ln[j].setAttribute('y1',ey.toFixed(0));ln[j].setAttribute('x2',ax.toFixed(0));ln[j].setAttribute('y2',ay.toFixed(0));dt[j].setAttribute('cx',ax.toFixed(0));dt[j].setAttribute('cy',ay.toFixed(0));});};
    /* chapter 03: the 16 parts in a 4×4 tray + the selected one large, in the same toon/ink style */
    const sc4=new T.Scene();sc4.add(new T.AmbientLight(0xffffff,0.5));{const d4=new T.DirectionalLight(0xffffff,0.95);d4.position.set(3.5,5,6);sc4.add(d4);}
    const cam4=new T.PerspectiveCamera(30,1,0.1,50);cam4.position.set(0,0.1,3.3);cam4.lookAt(0,0,0);
    const C4=parts.map((src)=>{const c=ownMats(src.clone(true));c.position.set(0,0,0);c.rotation.set(0,0,0);c.scale.set(1,1,1);const bb=new T.Box3().setFromObject(c);const sz=bb.getSize(V3(0,0,0));const ct=bb.getCenter(V3(0,0,0));c.position.sub(ct);
      const wr=new T.Group();wr.add(c);wr.userData={fit:1.25/Math.max(sz.x,sz.y,sz.z*0.85,0.01),spin:0};wr.visible=false;sc4.add(wr);return wr;});
    const c4cv=document.getElementById('hf3d3');let R4=null;
    const mkR4=()=>{if(!c4cv)return null;let r=null;try{r=new T.WebGLRenderer({canvas:c4cv,antialias:true,alpha:true});r.setPixelRatio(window.hfLite?1:Math.min(1.5,window.devicePixelRatio||1));r.setClearColor(0x000000,0);r.autoClear=false;}catch(err){r=null;}return r;};
    this._R4=R4;let c4lt=0,c4sel=-1,c4t0=0;
    this._c3=(t)=>{if(!R4){if(!hfNear('ch-03'))return;R4=mkR4();this._R4=R4;if(!R4)return;hfWarmR(R4,()=>[[sc4,cam4]]);}const sec=document.getElementById('ch-03');if(!sec)return;const r=c4cv.getBoundingClientRect();if(r.bottom<0||r.top>(window.innerHeight||800)||!r.width)return;
      if(Math.round(r.width)!==this._c4w||Math.round(r.height)!==this._c4h){this._c4w=Math.round(r.width);this._c4h=Math.round(r.height);R4.setSize(this._c4w,this._c4h,false);}
      const dt=Math.min(0.05,Math.max(0,t-c4lt));c4lt=t;const st=this.state||{};const sel=st.p3||0;if(sel!==c4sel){c4sel=sel;c4t0=t;}
      R4.setScissorTest(false);R4.clear();R4.setScissorTest(true);
      const draw=(i,el,big)=>{const a=el.getBoundingClientRect();if(a.width<2)return;const w=C4[i];const u=w.userData;C4.forEach(o=>{o.visible=o===w;});
        if(big){const k=t-c4t0;const intro=k<1.2?1-Math.pow(1-Math.min(1,k/0.7),3):1;const sp=k<1.2?(1-intro)*Math.PI*2:0;
          w.scale.setScalar(u.fit*(0.5+0.4*intro));w.rotation.set(0.2+Math.sin(t*0.8)*0.05,Math.sin(t*0.55)*0.85+sp,Math.sin(t*0.5)*0.04);w.position.set(0,Math.sin(t*1.2)*0.03,0);cam4.position.set(0,0.1,2.9);}
        else{const hov=el.parentElement&&el.parentElement.matches(':hover');u.spin+=dt*(hov?2.6:0);u.spin*=hov?1:0.95;const on=i===sel;
          w.scale.setScalar(u.fit*(on?1.08:0.92));w.rotation.set(0.14,Math.sin(t*0.6+i*0.8)*0.4+u.spin,0);w.position.set(0,0,0);cam4.position.set(0,0.1,3.3);}
        cam4.lookAt(0,0,0);const x=a.left-r.left,y=r.bottom-a.bottom;R4.setViewport(x,y,a.width,a.height);R4.setScissor(x,y,a.width,a.height);cam4.aspect=a.width/a.height;cam4.updateProjectionMatrix();R4.render(sc4,cam4);};
      sec.querySelectorAll('.c3-slot').forEach((el,i)=>{if(C4[i])draw(i,el,false);});
      const view=sec.querySelector('.c3-view');if(view&&C4[sel])draw(sel,view,true);
      R4.setScissorTest(false);};
    /* chapter 04 content: 10 parts per module, №17–26 */
    const MODP=[
      [{k:'filter',n:'Фильтр «не пиши ему»',d:'Перехватывает сообщения, набранные после полуночи. Утром можно решить ещё раз — на свежую голову.'},
       {k:'fuse',n:'Предохранитель от сторис',d:'Срабатывает, когда палец тянется посмотреть его сторис. Сгорает предохранитель, а не ты.'},
       {k:'button',n:'Кнопка «удалить переписку»',d:'Большая и красная. Нажимать не обязательно — важно знать, что она у тебя есть.'},
       {k:'glass',n:'Стекло «он был не идеальным»',d:'Снимает розовый фильтр с воспоминаний. Видно и хорошее, и то, что было не так.'},
       {k:'box',t:'его вещи',n:'Коробка для его вещей',d:'Толстовка, билеты, зарядка — всё в одну коробку и на верхнюю полку. Что с ней делать, решишь потом.'},
       {k:'switch',n:'Тумблер «тишина в 23:00»',d:'Вечером плейлист грустных песен выключается сам. Ночью сердце отдыхает.'},
       {k:'mirror',n:'Зеркало «я у себя есть»',d:'Напоминает, кем ты была до этих отношений. С отражением можно разговаривать.'},
       {k:'calendar',n:'Календарь «без него»',d:'Отмечает дни, когда ты о нём почти не думала. Сначала их мало, потом всё больше.'},
       {k:'whistle',n:'Свисток для друзей',d:'Один свист — и друзья приходят с мороженым и фильмом. Работает в любое время суток.'},
       {k:'door',n:'Открытость новому',d:'Финальная деталь. Не значит «срочно кого-то найти» — просто дверь снова не заперта.'}],
      [{k:'letter',n:'Письмо, которое можно не отправлять',d:'Пиши всё как есть. Отправлять не нужно — главное, чтобы слова вышли наружу.'},
       {k:'eraser',n:'Ластик «кто виноват»',d:'Стирает счёт «кто первый начал». Ссора — не матч, победитель тут не нужен.'},
       {k:'bridge',n:'Мостик «первый шаг»',d:'Ставится по желанию. Если захочешь написать первой — мостик уже построен.'},
       {k:'album',t:'мы',n:'Альбом «как мы смеялись»',d:'Хорошее не отменяется одной ссорой. Это было по-настоящему.'},
       {k:'headphones',n:'Наушники «её сторона»',d:'Помогают услышать, как всё выглядело с её стороны. Не оправдать — понять.'},
       {k:'hourglass',n:'Таймер «остыть»',d:'Не отвечай, пока не пересыплется песок. Горячие слова потом трудно забрать.'},
       {k:'tape',n:'Скотч для мелких трещин',d:'Не всё нужно чинить большим разговором. Иногда хватает «прости, я была не права».'},
       {k:'key',n:'Запасной ключ',d:'К другим друзьям, к которым ты давно не заходила. Им тоже тебя не хватает.'},
       {k:'shield',t:'нельзя',n:'Щит «так со мной нельзя»',d:'Если дружба делала больно, мириться не обязательно. Эта деталь защищает тебя.'},
       {k:'rings',n:'Дружба снова возможна',d:'Финальная деталь. С ней или с кем-то новым — ты снова умеешь дружить.'}],
      [{k:'frame',n:'Рамка для фото',d:'Для самой любимой фотографии. Пусть стоит там, где ты бываешь чаще всего.'},
       {k:'box',t:'истории',n:'Шкатулка для историй о нём',d:'Складывай туда его словечки, смешные случаи, советы. Чтобы ничего не забылось.'},
       {k:'candle',n:'Свеча на особые даты',d:'День рождения, годовщина, праздники. В эти дни можно грустить вслух.'},
       {k:'phone',n:'Разговор с теми, кто тоже помнит',d:'Позвони тем, кто его знал. Вспоминать вместе легче, чем в одиночку.'},
       {k:'clock0',n:'Часы без стрелок',d:'У горя нет срока. Эти часы никуда не торопят.'},
       {k:'note',t:'рецепт',n:'Рецепт его фирменного блюда',d:'Приготовь так, как готовил он. Вкус возвращает больше, чем фотографии.'},
       {k:'blanket',n:'Плед для тяжёлых вечеров',d:'Бывают дни, когда нужно просто укрыться и ничего не делать. Это нормально.'},
       {k:'plant',n:'Росток в его честь',d:'Посади что-нибудь, что будет расти. Пусть рядом будет живое.'},
       {k:'cassette',n:'Голос в записи',d:'Сохрани голосовые и видео. Однажды захочется их послушать — и они будут.'},
       {k:'heart',n:'Любовь остаётся',d:'Финальная деталь. Человека нет рядом, но любовь к нему никуда не уходит.'}],
      [{k:'collar',n:'Ошейник-память',d:'Его ошейник с жетоном. Можно повесить у двери, где он всегда тебя встречал.'},
       {k:'album',t:'ха-ха',n:'Альбом смешных фото',d:'Как он спал в коробке, воровал носки и смотрел на тебя за ужином. Смеяться можно.'},
       {k:'ticket',t:'можно',n:'Разрешение горевать всерьёз',d:'Это была настоящая семья. Никто не вправе говорить «это же просто кошка».'},
       {k:'ball',n:'Любимая игрушка',d:'Не спеши её убирать. Уберёшь, когда будешь готова.'},
       {k:'bowl',n:'Пустая миска',d:'Ритуалы ещё долго будут напоминать о нём. Их можно менять понемногу.'},
       {k:'locket',n:'Медальон с шерстинкой',d:'Маленькая частичка, которую можно оставить себе.'},
       {k:'leash',n:'Прогулка без поводка',d:'Пройди ваш обычный маршрут. Сначала больно, потом — тепло.'},
       {k:'letter',n:'Письмо «спасибо тебе»',d:'Напиши, за что ты ему благодарна. Список выйдет длинным.'},
       {k:'sign',t:'не виновата',n:'Табличка «ты не виновата»',d:'Ты сделала всё, что могла. Эта деталь снимает вину.'},
       {k:'sun',n:'Место, где он был счастлив',d:'Финальная деталь. Его солнечный подоконник. Пусть там будет хорошо.'}],
      [{k:'map',n:'Карта любимых мест',d:'Отмечай кофейни, скамейки и улицы, которые понравились. Так город становится твоим.'},
       {k:'phone',n:'Видеозвонок домой',d:'По расписанию, а не только когда грустно. Дом никуда не делся — он на связи.'},
       {k:'figure',n:'Первый «свой» человек',d:'Коллега, соседка, бариста. Первый человек, с которым можно просто поболтать.'},
       {k:'compass',n:'Компас «куда пойти в субботу»',d:'Выставки, рынки, парки. Стрелка показывает туда, где ты ещё не была.'},
       {k:'key',n:'Ключи от новой квартиры',d:'Сделай её своей: повесь фото, купи цветок, поставь любимую кружку.'},
       {k:'card',t:'проездной',n:'Проездной без цели',d:'Катайся просто так. Город запоминается ногами и из окна трамвая.'},
       {k:'mug',n:'Кружка из дома',d:'Та самая, из которой ты пила чай дома. Утро сразу становится роднее.'},
       {k:'calendar',n:'Расписание кружков',d:'Йога, бег, клуб настолок. Люди находятся там, где делают что-то вместе.'},
       {k:'lamp',n:'Лампа «вечер не один»',d:'Для особенно тихих вечеров. Включи — и позвони кому-нибудь.'},
       {k:'house',n:'Здесь тоже дом',d:'Финальная деталь. Новый город перестаёт быть чужим.'}],
      [{k:'list',n:'Список «что я умею»',d:'Всё, что у тебя получается. Одна неудача этот список не отменяет.'},
       {k:'ladder',n:'Лестница маленьких побед',d:'Встала вовремя, разобрала почту, вышла погулять. Каждая ступенька считается.'},
       {k:'scissors',n:'Новая стрижка',d:'Маленькая перемена снаружи помогает начать перемены внутри.'},
       {k:'magnifier',n:'Лупа «что пошло не так»',d:'Разобрать без самобичевания: что зависело от тебя, а что — нет.'},
       {k:'battery',n:'Батарейка «отдых»',d:'Сначала зарядиться. Новый план не строят на нуле процентов.'},
       {k:'stamp',n:'Штамп «отказ ≠ приговор»',d:'Ставится на каждое «нет». Это ответ на одну попытку, а не на тебя.'},
       {k:'note',t:'план Б',n:'Чертёж плана Б',d:'Набросай другой путь к той же цели. Или к новой.'},
       {k:'clock',n:'Будильник «новый день»',d:'Утро — хорошее время начать заново. Будильник об этом напомнит.'},
       {k:'megaphone',n:'Мегафон «попроси помощи»',d:'Скажи знакомым, что ты ищешь. Помощь чаще приходит, когда о ней знают.'},
       {k:'plane',n:'Новая попытка',d:'Финальная деталь. Ты пробуешь снова — и это уже победа.'}]];
    const PPR=[[290,390,190,450,350,250,490,290,190,-1],[250,190,590,450,390,290,150,190,350,-1],[490,590,350,290,390,190,550,250,450,-1],[390,450,190,250,290,490,290,250,190,-1],[350,290,390,450,250,190,390,290,490,-1],[190,350,290,250,390,190,290,350,450,-1]];
    const MPR=[3490,3290,3990,3290,3490,2990];const rub=(v)=>String(v).replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f')+'\u00a0₽';
    /* 3D models for module parts: same toon + ink style as the base parts */
    const tl=(txt,w,h,parent,pos,rot,o)=>{o=o||{};const tx=ctex(512,Math.round(512*h/w),(x,cw,ch)=>{x.fillStyle=o.bg||'#FBFBF8';x.fillRect(0,0,cw,ch);x.fillStyle=o.fg||'#121212';x.font=`${o.wt||800} ${Math.round(ch*(o.s||0.5))}px ${o.f||'"Rubik", sans-serif'}`;x.textAlign='center';x.textBaseline='middle';x.fillText(txt,cw/2,ch/2+2);});return label(tx,w,h,parent,pos,rot);};
    const cyl=(r,h,c,g,pos,rot,r2)=>mesh(new T.CylinderGeometry(r2!=null?r2:r,r,h,28),c,g,true,pos,rot);
    const box=(w,h,d,c,g,pos,rot)=>mesh(new T.BoxGeometry(w,h,d),c,g,true,pos,rot);
    const tor=(R,r,c,g,pos,rot,arc)=>mesh(new T.TorusGeometry(R,r,10,40,arc||Math.PI*2),c,g,true,pos,rot);
    const sph=(r,c,g,pos,sc)=>{const m=mesh(new T.SphereGeometry(r,20,14),c,g,true,pos);if(sc)m.scale.set(sc[0],sc[1],sc[2]);return m;};
    const shp=(pts,d,c,g,pos,rot)=>{const s=new T.Shape();s.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)s.lineTo(pts[i][0],pts[i][1]);const ge=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:0.01,bevelSize:0.01,bevelSegments:1});ge.translate(0,0,-d/2);return mesh(ge,c,g,true,pos,rot);};
    const hrt=(sz,d,c,g,pos,rot)=>{const s=new T.Shape();s.moveTo(0,-0.5*sz);s.bezierCurveTo(-0.55*sz,-0.05*sz,-0.6*sz,0.45*sz,-0.28*sz,0.5*sz);s.bezierCurveTo(-0.1*sz,0.52*sz,0,0.38*sz,0,0.3*sz);s.bezierCurveTo(0,0.38*sz,0.1*sz,0.52*sz,0.28*sz,0.5*sz);s.bezierCurveTo(0.6*sz,0.45*sz,0.55*sz,-0.05*sz,0,-0.5*sz);const ge=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:0.02,bevelSize:0.02,bevelSegments:2,curveSegments:10});ge.translate(0,0,-d/2);return mesh(ge,c,g,true,pos,rot);};
    const BLU='#2B6BF0',INKD='#121212';
    const PARTK={
      filter:(g,o)=>{cyl(0.4,0.08,W,g,[0,0,0],[Math.PI/2,0,0]);tor(0.4,0.04,BLU,g,[0,0,0]);const tx=ctex(256,256,(x,w)=>{x.fillStyle='#FBFBF8';x.fillRect(0,0,w,w);x.fillStyle='#121212';for(let i=0;i<7;i++)for(let j=0;j<7;j++){const cx=32+i*32,cy=32+j*32;if(Math.hypot(cx-128,cy-128)<100){x.beginPath();x.arc(cx,cy,7,0,7);x.fill();}}});label(tx,0.66,0.66,g,[0,0,0.045]);},
      fuse:(g)=>{const k=new T.Group();k.rotation.z=Math.PI/2.4;g.add(k);cyl(0.13,0.56,B,k);cyl(0.15,0.14,D,k,[0,0.33,0]);cyl(0.15,0.14,D,k,[0,-0.33,0]);ptube([V3(0,-0.27,0),V3(0.05,-0.1,0.02),V3(-0.05,0.08,0.02),V3(0,0.27,0)],0.015,RD,k);},
      button:(g)=>{box(0.66,0.16,0.66,W,g,[0,-0.1,0]);cyl(0.24,0.16,RD,g,[0,0.04,0]);cyl(0.26,0.04,D,g,[0,-0.02,0]);tl('удалить',0.5,0.1,g,[0,-0.1,0.335],null,{fg:'#121212',s:0.7});g.rotation.x=0.55;},
      glass:(g)=>{box(0.74,0.54,0.05,D,g);const tx=ctex(256,192,(x,w,h)=>{x.fillStyle='#DCE8FA';x.fillRect(0,0,w,h);x.strokeStyle='#FBFBF8';x.lineWidth=14;x.beginPath();x.moveTo(40,150);x.lineTo(120,40);x.moveTo(90,170);x.lineTo(180,50);x.stroke();});label(tx,0.66,0.46,g,[0,0,0.03]);},
      box:(g,o)=>{box(0.72,0.36,0.52,B,g,[0,-0.06,0]);box(0.76,0.1,0.56,W,g,[0,0.17,-0.03],[-0.25,0,0]);tl(o.t||'вещи',0.5,0.14,g,[0,-0.06,0.265],null,{bg:'#A9C7F1',s:0.62,f:'"IBM Plex Mono", monospace',wt:600});},
      switch:(g)=>{box(0.46,0.66,0.07,W,g);cyl(0.07,0.07,D,g,[0,0,0.06],[Math.PI/2,0,0]);cyl(0.035,0.28,RD,g,[0,0.11,0.13],[0.5,0,0]);tl('23:00',0.36,0.1,g,[0,-0.24,0.04],null,{f:'"IBM Plex Mono", monospace',s:0.75,wt:600});},
      mirror:(g)=>{const m=cyl(0.32,0.05,B,g,[0,0.1,0],[Math.PI/2,0,0]);m.scale.set(0.82,1,1.15);const r=tor(0.32,0.035,D,g,[0,0.1,0]);r.scale.set(0.82,1.15,1);cyl(0.05,0.4,D,g,[0,-0.45,0]);tl('я',0.2,0.2,g,[0,0.1,0.03],null,{bg:'#A9C7F1',s:0.8});},
      calendar:(g)=>{box(0.62,0.72,0.05,W,g);box(0.62,0.14,0.07,RD,g,[0,0.31,0]);for(let i=0;i<3;i++)tor(0.04,0.012,D,g,[-0.18+i*0.18,0.39,0],[0,Math.PI/2,0]);const tx=ctex(256,256,(x,w)=>{x.fillStyle='#FBFBF8';x.fillRect(0,0,w,w);x.strokeStyle='#121212';x.lineWidth=3;for(let i=0;i<5;i++)for(let j=0;j<5;j++){x.strokeRect(14+i*46,14+j*46,40,40);if((i*5+j)%3===0){x.strokeStyle='#2B6BF0';x.lineWidth=6;x.beginPath();x.moveTo(20+i*46,20+j*46);x.lineTo(48+i*46,48+j*46);x.moveTo(48+i*46,20+j*46);x.lineTo(20+i*46,48+j*46);x.stroke();x.strokeStyle='#121212';x.lineWidth=3;}}});label(tx,0.54,0.54,g,[0,-0.06,0.03]);},
      whistle:(g)=>{const k=new T.Group();k.rotation.z=-0.3;g.add(k);cyl(0.17,0.3,BLU,k,[0.05,0,0],[Math.PI/2,0,0]);box(0.36,0.12,0.18,BLU,k,[-0.24,0.08,0]);tor(0.07,0.02,D,k,[0.12,0.2,0]);box(0.08,0.04,0.2,D,k,[-0.02,0.17,0]);},
      key:(g)=>{const k=new T.Group();k.rotation.z=0.6;g.add(k);tor(0.15,0.045,'#E9C46A',k,[0,0.3,0]);cyl(0.04,0.56,'#E9C46A',k,[0,-0.08,0]);box(0.12,0.06,0.04,'#E9C46A',k,[0.07,-0.28,0]);box(0.09,0.06,0.04,'#E9C46A',k,[0.06,-0.16,0]);},
      letter:(g)=>{box(0.74,0.48,0.04,W,g);const tx=ctex(256,160,(x,w,h)=>{x.fillStyle='#FBFBF8';x.fillRect(0,0,w,h);x.strokeStyle='#121212';x.lineWidth=5;x.beginPath();x.moveTo(6,6);x.lineTo(w/2,h*0.62);x.lineTo(w-6,6);x.stroke();});label(tx,0.72,0.46,g,[0,0,0.025]);hrt(0.16,0.04,RD,g,[0,-0.02,0.04]);},
      eraser:(g)=>{box(0.36,0.2,0.24,'#F2B8C6',g,[-0.18,0,0]);box(0.36,0.2,0.24,BLU,g,[0.18,0,0]);tl('кто?',0.28,0.12,g,[-0.18,0,0.125],null,{bg:'#F2B8C6',s:0.7});g.rotation.set(0.4,-0.4,0.2);},
      bridge:(g)=>{const pts=[];for(let i=0;i<=16;i++){const a=i/16*Math.PI;pts.push(V3(-Math.cos(a)*0.45,Math.sin(a)*0.3-0.1,0));}ptube(pts,0.035,BLU,g);box(1.0,0.05,0.3,W,g,[0,0.06,0]);for(let i=-2;i<=2;i++)box(0.025,Math.max(0.02,0.16-Math.abs(i)*0.06),0.025,D,g,[i*0.16,-0.02,0.12]);g.rotation.x=0.35;},
      album:(g,o)=>{box(0.62,0.74,0.1,BLU,g);box(0.56,0.7,0.07,W,g,[0.03,0,0]);tl(o.t||'ха-ха',0.4,0.18,g,[0,0.05,0.052],null,{bg:'#2B6BF0',fg:'#FBFBF8',s:0.6});g.rotation.y=-0.35;},
      shield:(g,o)=>{shp([[0,0.42],[0.34,0.3],[0.3,-0.12],[0,-0.42],[-0.3,-0.12],[-0.34,0.3]],0.08,BLU,g);tl(o.t||'стоп',0.38,0.14,g,[0,0.06,0.055],null,{bg:'#2B6BF0',fg:'#FBFBF8',s:0.68});},
      rings:(g)=>{tor(0.24,0.06,BLU,g,[-0.13,0,0],[0,0.3,0]);tor(0.24,0.06,RD,g,[0.13,0,0],[0,-0.3,0.2]);},
      frame:(g)=>{box(0.66,0.8,0.06,D,g);const tx=ctex(192,240,(x,w,h)=>{x.fillStyle='#EEF3FB';x.fillRect(0,0,w,h);x.fillStyle='#A9C7F1';x.beginPath();x.arc(w/2,h*0.42,40,0,7);x.fill();x.fillRect(w/2-60,h*0.62,120,80);});label(tx,0.52,0.66,g,[0,0,0.035]);box(0.08,0.3,0.04,D,g,[0,-0.2,-0.12],[0.5,0,0]);},
      clock0:(g)=>{cyl(0.36,0.12,W,g,[0,0,0],[Math.PI/2,0,0]);tor(0.36,0.035,D,g);const tx=ctex(256,256,(x,w)=>{x.fillStyle='#FBFBF8';x.fillRect(0,0,w,w);x.fillStyle='#121212';for(let i=0;i<12;i++){const a=i/12*Math.PI*2;x.beginPath();x.arc(128+Math.cos(a)*96,128+Math.sin(a)*96,i%3?5:9,0,7);x.fill();}x.beginPath();x.arc(128,128,10,0,7);x.fill();});label(tx,0.66,0.66,g,[0,0,0.065]);},
      clock:(g)=>{PARTK.clock0(g);sph(0.11,RD,g,[-0.24,0.33,0]);sph(0.11,RD,g,[0.24,0.33,0]);cyl(0.015,0.2,D,g,[0,0.05,0.08]).rotation.set(0,0,0);cyl(0.015,0.14,D,g,[0.05,0,0.08],[0,0,-1.2]);},
      note:(g,o)=>{box(0.6,0.76,0.03,W,g,[0,0,0],[0,0,0.06]);const tx=ctex(256,320,(x,w,h)=>{x.fillStyle='#FBFBF8';x.fillRect(0,0,w,h);x.fillStyle='#121212';x.font='800 40px "Rubik"';x.fillText(o.t||'рецепт',22,56);x.strokeStyle='#8C939C';x.lineWidth=4;for(let i=0;i<6;i++){x.beginPath();x.moveTo(22,100+i*34);x.lineTo(w-22-(i%2)*50,100+i*34);x.stroke();}});label(tx,0.56,0.72,g,[0,0,0.02],[0,0,0.06]);},
      plant:(g)=>{cyl(0.22,0.3,RD,g,[0,-0.25,0],null,0.28);cyl(0.25,0.03,'#5A3A2A',g,[0,-0.1,0]);ptube([V3(0,-0.1,0),V3(0.02,0.1,0),V3(-0.02,0.3,0)],0.02,'#3E8E5A',g);sph(0.13,'#6CC28A',g,[-0.12,0.22,0],[1.4,0.6,0.8]);sph(0.13,'#6CC28A',g,[0.12,0.32,0],[1.4,0.6,0.8]);},
      heart:(g)=>{hrt(0.8,0.24,RD,g);},
      collar:(g)=>{const t=tor(0.34,0.06,BLU,g,[0,0.06,0],[1.2,0,0]);cyl(0.13,0.03,'#E9C46A',g,[0,-0.32,0.12],[Math.PI/2,0,0]);tor(0.04,0.012,D,g,[0,-0.18,0.1]);},
      ticket:(g,o)=>{box(0.74,0.4,0.03,W,g);tl(o.t||'можно',0.5,0.16,g,[-0.04,0.02,0.02],null,{fg:'#2B6BF0',s:0.7});const s=tor(0.11,0.015,RD,g,[0.24,-0.08,0.02]);},
      ball:(g)=>{sph(0.34,'#F4D35E',g);tor(0.34,0.025,RD,g,[0,0,0],[0.4,0,0]);tor(0.34,0.025,RD,g,[0,0,0],[0.4,Math.PI/2,0]);},
      bowl:(g)=>{mesh(new T.CylinderGeometry(0.4,0.28,0.2,32,1,true),BLU,g,true,[0,0,0]);cyl(0.28,0.02,D,g,[0,-0.09,0]);tor(0.4,0.03,BLU,g,[0,0.1,0],[Math.PI/2,0,0]);g.rotation.x=0.45;},
      locket:(g)=>{hrt(0.5,0.1,'#E9C46A',g,[0,-0.1,0]);const pts=[];for(let i=0;i<=20;i++){const a=i/20*Math.PI;pts.push(V3(-Math.cos(a)*0.22,0.12+Math.sin(a)*0.3,0));}ptube(pts,0.012,D,g);},
      leash:(g)=>{const pts=[];for(let i=0;i<=40;i++){const a=i/40*Math.PI*5;pts.push(V3(Math.cos(a)*0.22,-0.3+i/40*0.45,Math.sin(a)*0.22));}ptube(pts,0.03,BLU,g);tor(0.12,0.035,D,g,[0,0.3,0]);},
      sign:(g,o)=>{box(0.8,0.3,0.05,W,g,[0,0.15,0]);cyl(0.035,0.5,D,g,[0,-0.2,-0.04]);tl(o.t||'',0.72,0.18,g,[0,0.15,0.03],null,{s:0.6});},
      sun:(g)=>{box(0.8,0.06,0.36,W,g,[0,-0.28,0]);box(0.7,0.12,0.3,BLU,g,[0,-0.2,0]);sph(0.18,'#F4D35E',g,[0,0.22,0]);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;box(0.04,0.11,0.03,'#F4D35E',g,[Math.cos(a)*0.28,0.22+Math.sin(a)*0.28,0],[0,0,a-Math.PI/2]);}},
      map:(g)=>{for(let i=0;i<3;i++)box(0.26,0.62,0.02,i%2?'#EEF3FB':'#DCE8FA',g,[-0.26+i*0.26,0,i%2?0.04:0],[0,i%2?-0.3:0.3,0]);sph(0.05,RD,g,[-0.2,0.1,0.06]);sph(0.05,RD,g,[0.08,-0.12,0.1]);sph(0.05,RD,g,[0.26,0.16,0.06]);},
      figure:(g)=>{cyl(0.1,0.34,BLU,g,[-0.15,-0.12,0],null,0.06);sph(0.09,W,g,[-0.15,0.15,0]);cyl(0.1,0.3,RD,g,[0.15,-0.14,0],null,0.06);sph(0.085,W,g,[0.15,0.1,0]);ptube([V3(-0.08,-0.04,0),V3(0,0,0.04),V3(0.08,-0.04,0)],0.02,D,g);},
      compass:(g)=>{cyl(0.36,0.1,W,g,[0,0,0],[Math.PI/2,0,0]);tor(0.36,0.04,'#E9C46A',g);shp([[0,0.28],[0.06,0],[0,-0.28],[-0.06,0]],0.02,RD,g,[0,0,0.07],[0,0,-0.5]);tor(0.05,0.015,'#E9C46A',g,[0,0.43,0]);},
      card:(g,o)=>{mesh(rbox(0.78,0.48,0.03,0.05),B,g,true);tl(o.t||'',0.6,0.14,g,[0,-0.08,0.03],null,{bg:'#A9C7F1',s:0.62,f:'"IBM Plex Mono", monospace',wt:600});box(0.16,0.12,0.01,'#E9C46A',g,[-0.24,0.1,0.025]);},
      mug:(g)=>{cyl(0.24,0.46,W,g);tor(0.12,0.035,W,g,[0.27,0,0]);cyl(0.21,0.02,'#7A4B2A',g,[0,0.22,0]);hrt(0.16,0.02,RD,g,[0,0,0.245]);},
      lamp:(g)=>{cyl(0.2,0.05,D,g,[0,-0.4,0]);cyl(0.025,0.5,D,g,[0,-0.14,0]);mesh(new T.CylinderGeometry(0.14,0.3,0.28,24,1,true),'#F4D35E',g,true,[0,0.2,0]);sph(0.07,W,g,[0,0.12,0]);},
      list:(g)=>{box(0.6,0.78,0.03,W,g);const tx=ctex(256,320,(x,w,h)=>{x.fillStyle='#FBFBF8';x.fillRect(0,0,w,h);x.strokeStyle='#121212';x.lineWidth=4;for(let i=0;i<6;i++){x.strokeRect(22,30+i*46,26,26);x.beginPath();x.moveTo(62,44+i*46);x.lineTo(w-30-(i%3)*30,44+i*46);x.stroke();x.strokeStyle='#2B6BF0';x.lineWidth=6;x.beginPath();x.moveTo(26,42+i*46);x.lineTo(34,52+i*46);x.lineTo(48,30+i*46);x.stroke();x.strokeStyle='#121212';x.lineWidth=4;}});label(tx,0.56,0.74,g,[0,0,0.02]);},
      ladder:(g)=>{box(0.05,0.9,0.05,'#C89B6D',g,[-0.18,0,0]);box(0.05,0.9,0.05,'#C89B6D',g,[0.18,0,0]);for(let i=0;i<5;i++)box(0.36,0.04,0.04,i===4?BLU:'#C89B6D',g,[0,-0.36+i*0.18,0]);g.rotation.z=0.2;},
      scissors:(g)=>{tor(0.1,0.03,RD,g,[-0.12,-0.3,0]);tor(0.1,0.03,RD,g,[0.12,-0.3,0]);shp([[-0.03,-0.18],[0.03,-0.18],[0.01,0.42],[-0.02,0.42]],0.02,'#C7CCD4',g,[0,0,0],[0,0,0.22]);shp([[-0.03,-0.18],[0.03,-0.18],[0.02,0.42],[-0.01,0.42]],0.02,'#C7CCD4',g,[0,0,0.02],[0,0,-0.22]);cyl(0.03,0.04,D,g,[0,-0.02,0.03],[Math.PI/2,0,0]);},
      magnifier:(g)=>{tor(0.24,0.045,D,g,[0,0.14,0]);const l=cyl(0.24,0.02,B,g,[0,0.14,0],[Math.PI/2,0,0]);cyl(0.05,0.36,D,g,[0.2,-0.24,0],[0,0,0.65]);},
      stamp:(g)=>{sph(0.15,RD,g,[0,0.3,0]);cyl(0.06,0.24,'#C89B6D',g,[0,0.1,0]);box(0.46,0.12,0.3,D,g,[0,-0.06,0]);box(0.42,0.04,0.26,RD,g,[0,-0.14,0]);tl('≠',0.3,0.12,g,[0,-0.06,0.152],null,{bg:'#2A2A2E',fg:'#FBFBF8',s:0.8});},
      megaphone:(g)=>{mesh(new T.CylinderGeometry(0.1,0.3,0.6,28,1,true),RD,g,true,[0,0,0],[0,0,-Math.PI/2]);cyl(0.1,0.1,W,g,[-0.34,0,0],[0,0,Math.PI/2]);box(0.06,0.22,0.06,D,g,[-0.18,-0.16,0]);},
      house:(g)=>{box(0.56,0.42,0.46,W,g,[0,-0.16,0]);shp([[-0.36,0],[0,0.3],[0.36,0]],0.5,RD,g,[0,0.05,0]);box(0.14,0.22,0.02,BLU,g,[0,-0.26,0.24]);box(0.12,0.12,0.02,B,g,[-0.17,-0.1,0.24]);box(0.12,0.12,0.02,'#F4D35E',g,[0.17,-0.1,0.24]);},
      door:(g)=>{box(0.6,0.86,0.06,D,g);box(0.48,0.76,0.02,'#F4D35E',g,[0,0,0.02]);const h=new T.Group();h.position.set(-0.24,0,0.05);g.add(h);box(0.48,0.76,0.05,BLU,h,[0.24,0,0]);sph(0.03,'#E9C46A',h,[0.42,0,0.04]);h.rotation.y=-0.9;},
      hourglass:(g)=>{cyl(0.3,0.06,'#C89B6D',g,[0,0.42,0]);cyl(0.3,0.06,'#C89B6D',g,[0,-0.42,0]);mesh(new T.ConeGeometry(0.22,0.36,24),B,g,true,[0,0.2,0],[Math.PI,0,0]);mesh(new T.ConeGeometry(0.22,0.36,24),B,g,true,[0,-0.2,0]);mesh(new T.ConeGeometry(0.17,0.14,20),'#E9C46A',g,true,[0,-0.32,0]);for(const x of [-0.25,0.25])cyl(0.025,0.8,'#C89B6D',g,[x,0,0.1]);},
      tape:(g)=>{tor(0.26,0.1,'#EEF3FB',g,[0,0,0]);cyl(0.17,0.2,'#C89B6D',g,[0,0,0],[Math.PI/2,0,0]);box(0.4,0.008,0.2,'#EEF3FB',g,[0.24,-0.35,0.0],[0,0,-0.35]);},
      plane:(g)=>{shp([[0,0.42],[0.32,-0.3],[0,-0.14],[-0.32,-0.3]],0.03,W,g,[0,0,0],[0.9,0,0.4]);ptube([V3(0,-0.1,-0.05),V3(0,0.36,0.12)],0.01,BLU,g);}
    };
    const CLONEK={headphones:11,candle:13,phone:2,blanket:5,cassette:4,battery:9,plane:15};
    const buildPart=(o)=>{const g=new T.Group();if(CLONEK[o.k]!=null&&parts[CLONEK[o.k]]){const c=ownMats(parts[CLONEK[o.k]].clone(true));c.position.set(0,0,0);c.rotation.set(0,0,0);c.scale.set(1,1,1);g.add(c);}else (PARTK[o.k]||PARTK.heart)(g,o);
      const w=new T.Group();w.add(g);const bb=new T.Box3().setFromObject(w);const sz=bb.getSize(V3(0,0,0)),ct=bb.getCenter(V3(0,0,0));g.position.sub(ct);w.userData.fit=1/Math.max(sz.x,sz.y,sz.z,0.01);return w;};
    /* chapter 04 scene: parts drop one by one into a module cartridge, then the cartridge docks into a slot on the back of the healed heart */
    const sc5=new T.Scene();sc5.add(new T.AmbientLight(0xffffff,0.5));{const d5=new T.DirectionalLight(0xffffff,0.95);d5.position.set(3.5,5,6);sc5.add(d5);const d6=new T.DirectionalLight(0xffffff,0.35);d6.position.set(-4,2,-5);sc5.add(d6);}
    const cam5=new T.PerspectiveCamera(30,1.6,0.1,60);cam5.position.set(0,0.4,10.5);cam5.lookAt(0,0.25,0);
    const hO=[];heart.traverse(o=>hO.push(o));const H5=ownMats(heart.clone(true));const hC=[];H5.traverse(o=>hC.push(o));const twin=(o)=>hC[hO.indexOf(o)];
    {const hg=twin(hinge);if(hg)hg.rotation.x=0;const cr=twin(crack);if(cr)cr.visible=false;stitches.forEach(st=>{const c=twin(st);if(c)c.scale.setScalar(1);});}
    let HS=0.55;H5.scale.setScalar(HS);sc5.add(H5);
    /* cartridge: blue tray with 10 cells, a hinged lid and a connector end */
    const CL=1.7,CH=0.34,CW=0.78;const CT=new T.Group();sc5.add(CT);
    box(CL,CH,CW,B,CT);box(0.16,CH+0.05,CW+0.05,BLU,CT,[-CL/2+0.08,0,0]);for(let i=0;i<4;i++)box(0.07,0.06,0.09,'#E9EDF3',CT,[-CL/2-0.03,0,-0.24+i*0.16]);
    const CELL5=[];for(let j=0;j<5;j++)for(let r=0;r<2;r++){const x=-0.5+j*0.29+0.08,z=r?0.19:-0.19;const c=new T.Mesh(new T.PlaneGeometry(0.24,0.24),new T.MeshBasicMaterial({color:'#14233D'}));c.rotation.x=-Math.PI/2;c.position.set(x,CH/2+0.003,z);CT.add(c);CELL5.push([x,CH/2+0.004,z]);}
    CELL5.forEach((c,i)=>{const tx=ctex(64,32,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#A9C7F1';x.font='600 24px "IBM Plex Mono", monospace';x.textAlign='center';x.textBaseline='middle';x.fillText(String(17+i),w/2,h/2);});const m=new T.Mesh(new T.PlaneGeometry(0.1,0.05),new T.MeshBasicMaterial({map:tx,transparent:true}));m.rotation.x=-Math.PI/2;m.position.set(c[0]-0.07,c[1]+0.001,c[2]+0.095);CT.add(m);});
    const ctLab=ctex(1024,96,(x,w,h)=>{x.fillStyle='#FBFBF8';x.fillRect(0,0,w,h);});const ctLabDraw=(name)=>{const c=ctLab.image;const x=c.getContext('2d');x.fillStyle='#FBFBF8';x.fillRect(0,0,c.width,c.height);x.fillStyle='#121212';x.font='700 44px "IBM Plex Mono", monospace';x.textBaseline='middle';x.fillText('heartfix · '+name+' · №17–26',26,c.height/2+3);ctLab.needsUpdate=true;};
    {const lp=new T.Mesh(new T.PlaneGeometry(1.3,0.12),new T.MeshBasicMaterial({map:ctLab}));lp.position.set(0.08,0,CW/2+0.004);CT.add(lp);}
    /* the outer end stays visible after docking: module name + a strip of status lights */
    const endTex=ctex(512,224,(x,w,h)=>{x.fillStyle='#FBFBF8';x.fillRect(0,0,w,h);});let endN=0;
    const endDraw=(name,n)=>{const c=endTex.image;const x=c.getContext('2d');const w=c.width,h=c.height;x.fillStyle='#FBFBF8';x.fillRect(0,0,w,h);x.strokeStyle='#121212';x.lineWidth=8;x.strokeRect(4,4,w-8,h-8);x.fillStyle='#2B6BF0';x.fillRect(4,4,w-8,46);x.fillStyle='#FBFBF8';x.font='600 30px "IBM Plex Mono", monospace';x.textBaseline='middle';x.fillText('МОДУЛЬ '+n+' · №17–26',20,28);
      x.fillStyle='#121212';let fs=72;x.font=`900 ${fs}px "Rubik", sans-serif`;while(x.measureText(name).width>w-40&&fs>30){fs-=4;x.font=`900 ${fs}px "Rubik", sans-serif`;}x.fillText(name,20,112);endTex.needsUpdate=true;};
    {const ep=new T.Mesh(new T.PlaneGeometry(CW-0.04,CH-0.03),new T.MeshBasicMaterial({map:endTex}));ep.rotation.y=Math.PI/2;ep.position.set(CL/2+0.004,0,0);CT.add(ep);}
    const ELED=[];for(let i=0;i<5;i++){const l=new T.Mesh(new T.BoxGeometry(0.02,0.04,0.09),new T.MeshBasicMaterial({color:'#5A6170'}));l.position.set(CL/2+0.012,-CH/2+0.06,-0.26+i*0.13);CT.add(l);ELED.push(l);}
    const CTH=new T.Group();CTH.position.set(0.08,CH/2,-CW/2);CT.add(CTH);box(CL-0.18,0.05,CW,'#EEF3FB',CTH,[0,0.025,CW/2]);tl('модуль',0.5,0.13,CTH,[0,0.052,CW/2],[-Math.PI/2,0,0],{bg:'#EEF3FB',fg:'#2B6BF0',s:0.7});
    /* slot on the back of the heart, sized for the cartridge's connector end */
    const dB=V3(0,0.1,-1).normalize();const pB=V3(dB.x*1.45,dB.y*1.72,dB.z*1.2);const nB=V3(pB.x/(1.45*1.45),pB.y/(1.72*1.72),pB.z/(1.2*1.2)).normalize();
    const SLT=new T.Group();SLT.position.copy(pB).addScaledVector(nB,0.03);{const up=V3(0,1,0);const Z=nB.clone(),X=up.clone().cross(Z).normalize(),Y=Z.clone().cross(X);SLT.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z));}H5.add(SLT);
    const FW=CW+0.1,FH=CH+0.1,FT=0.09;
    box(FW+FT*2,FT,0.22,BLU,SLT,[0,FH/2+FT/2,0]);box(FW+FT*2,FT,0.22,BLU,SLT,[0,-FH/2-FT/2,0]);box(FT,FH,0.22,BLU,SLT,[FW/2+FT/2,0,0]);box(FT,FH,0.22,BLU,SLT,[-FW/2-FT/2,0,0]);
    {const hole=new T.Mesh(new T.PlaneGeometry(FW,FH),new T.MeshBasicMaterial({color:'#0B1426'}));hole.position.z=0.01;SLT.add(hole);}
    const LD5=[];for(let i=0;i<3;i++){const l=new T.Mesh(new T.SphereGeometry(0.04,10,8),new T.MeshBasicMaterial({color:'#5A6170'}));l.position.set(-0.18+i*0.18,FH/2+FT+0.07,0.06);SLT.add(l);LD5.push(l);}
    const qLoc=new T.Quaternion().setFromAxisAngle(V3(0,1,0),-Math.PI/2);
    /* parts of the selected module, built on demand */
    const PCACHE={};const PG5=new T.Group();sc5.add(PG5);let pMod=-1,cur=[];
    const useMod=(m)=>{if(m===pMod)return;pMod=m;while(PG5.children.length)PG5.remove(PG5.children[0]);if(!PCACHE[m])PCACHE[m]=MODP[m].map(o=>buildPart(o));cur=PCACHE[m];cur.forEach(w=>{w.visible=false;PG5.add(w);});ctLabDraw(OBJS[m]?OBJS[m].mod:'модуль');endDraw(OBJS[m]?OBJS[m].mod:'модуль','0'+(m+1));};
    /* close-up window */
    const sc6=new T.Scene();sc6.add(new T.AmbientLight(0xffffff,0.55));{const d=new T.DirectionalLight(0xffffff,0.95);d.position.set(3,4,5);sc6.add(d);}const cam6=new T.PerspectiveCamera(30,1.5,0.1,50);cam6.position.set(0,0.15,3.6);cam6.lookAt(0,0,0);const HOLD6=new T.Group();sc6.add(HOLD6);
    let popI=-1,popM=-1,popRot=0,popDrag=null;
    const c5cv=document.getElementById('hf3d4');let R5=null;
    const mkR5=()=>{if(!c5cv)return null;let r=null;try{r=new T.WebGLRenderer({canvas:c5cv,antialias:true,alpha:true});r.setPixelRatio(window.hfLite?1:Math.min(1.5,window.devicePixelRatio||1));r.setClearColor(0x000000,0);r.autoClear=false;}catch(err){r=null;}return r;};
    this._R5=R5;
    const e3=(q)=>q<0.5?4*q*q*q:1-Math.pow(-2*q+2,3)/2;const cl=(v)=>Math.min(1,Math.max(0,v));
    const S0=0.2,SL=0.066;const seg=(i)=>S0+i*SL;const PE=seg(10);
    const pv=V3(0,0,0);const scrW=(v,W,H)=>{pv.copy(v).project(cam5);return [(pv.x+1)/2*W,(1-pv.y)/2*H];};
    const atScr=(out,x,y,z,W,H)=>{out.set(x/W*2-1,-(y/H*2-1),0.5).unproject(cam5).sub(cam5.position).normalize();out.multiplyScalar((z-cam5.position.z)/out.z).add(cam5.position);return out;};
    const tA=V3(0,0,0),tB=V3(0,0,0),qB=new T.Quaternion(),nW=V3(0,0,0),hov=V3(0,0,0),sw5=V3(0,0,0),spinQ=new T.Quaternion(),eu=new T.Euler(),FPp=V3(0,0,0),dP=V3(0,0,0),aP=V3(0,0,0),dQ=new T.Quaternion(),FPq=new T.Quaternion(),cellQ=new T.Quaternion(),qx=new T.Quaternion().setFromAxisAngle(V3(1,0,0),-1.05),cw5=V3(0,0,0);
    let lastI=-2,lastM=-2,bound=false,selSeen=-1;
    const openPop=(sec,i)=>{if(i<0||i>9)return;popI=i;popM=pMod;while(HOLD6.children.length)HOLD6.remove(HOLD6.children[0]);const w=buildPart(MODP[pMod][i]);w.scale.setScalar(w.userData.fit*1.25);HOLD6.add(w);popRot=0;
      const o=MODP[pMod][i];const pp=sec.querySelector('.c4-pop');if(!pp)return;const pr=PPR[pMod][i];pp.querySelector('.c4pp-n').textContent='№'+(17+i);pp.querySelector('.c4pp-f').textContent='fig. №'+(17+i);pp.querySelector('.c4pp-name').textContent=o.n;pp.querySelector('.c4pp-d').textContent=o.d;
      pp.querySelector('.c4pp-note').textContent='ячейка '+(i+1)+' из 10 · день '+(17+i)+' · '+(pr>0?'запасная '+rub(pr):'только с целым модулем');pp.classList.add('open');};
    const closePop=(sec)=>{popI=-1;const pp=sec.querySelector('.c4-pop');if(pp)pp.classList.remove('open');};
    const scrollToSeg=(sec,f)=>{const st=sec.firstElementChild;const sr=sec.getBoundingClientRect();const stH=st.getBoundingClientRect().height;window.scrollTo({top:window.scrollY+sr.top-56+f*(sr.height-stH),behavior:'smooth'});};
    const bind5=(sec)=>{if(bound&&sec.dataset.c4b)return;bound=true;sec.dataset.c4b='1';const stage=sec.firstElementChild;
      const ray=new T.Raycaster(),nd=new T.Vector2();
      const hit=(ev)=>{const r=c5cv.getBoundingClientRect();nd.set((ev.clientX-r.left)/r.width*2-1,-(ev.clientY-r.top)/r.height*2+1);ray.setFromCamera(nd,cam5);const vis=cur.filter(w=>w.visible);const h=ray.intersectObjects(vis,true);if(!h.length)return -1;let o=h[0].object;while(o&&cur.indexOf(o)<0)o=o.parent;return o?cur.indexOf(o):-1;};
      stage.addEventListener('click',(ev)=>{if(ev.target.closest('button,a,.c4-pop,.c4-card,.c4-tabs,.c4-dots,.c4-fin'))return;const i=hit(ev);if(i>=0)openPop(sec,i);});
      stage.addEventListener('pointermove',(ev)=>{if(ev.target.closest('.c4-pop,button,a'))return;stage.style.cursor=hit(ev)>=0?'zoom-in':'';});
      const bt=sec.querySelector('.c4-more');if(bt)bt.addEventListener('click',()=>openPop(sec,lastI));
      const cx=sec.querySelector('.c4pp-x');if(cx)cx.addEventListener('click',()=>closePop(sec));
      const pvE=sec.querySelector('.c4-pv');if(pvE){pvE.addEventListener('pointerdown',(ev)=>{popDrag={x:ev.clientX,r:popRot};pvE.setPointerCapture(ev.pointerId);});pvE.addEventListener('pointermove',(ev)=>{if(popDrag)popRot=popDrag.r+(ev.clientX-popDrag.x)*0.01;});pvE.addEventListener('pointerup',()=>{popDrag=null;});}
      sec.querySelectorAll('.c4-dots button').forEach((b,i)=>b.addEventListener('click',()=>scrollToSeg(sec,seg(i)+SL*0.42)));
      window.addEventListener('keydown',(ev)=>{if(ev.key==='Escape'&&popI>=0)closePop(sec);});};
    this._c4=(t)=>{if(!R5){if(!hfNear('ch-04'))return;R5=mkR5();this._R5=R5;if(!R5)return;hfWarmR(R5,()=>[[sc5,cam5],[sc6,cam6]]);}const sec=document.getElementById('ch-04');if(!sec)return;const sr=sec.getBoundingClientRect();const vh=window.innerHeight||800;if(sr.bottom<0||sr.top>vh)return;bind5(sec);
      const r=c5cv.getBoundingClientRect();const W=Math.round(r.width),H=Math.round(r.height);if(!W||!H)return;if(W!==this._c5w||H!==this._c5h){this._c5w=W;this._c5h=H;R5.setSize(W,H,false);}
      const p=cl((56-sr.top)/Math.max(1,sr.height-r.height));
      const st=this.state||{};const sel=st.sel!=null?st.sel:0;
      /* a new module picked mid-way: empty cartridge, start filling from №17 */
      if(selSeen>=0&&sel!==selSeen){closePop(sec);if(p>S0-0.01)scrollToSeg(sec,S0+SL*0.3);}selSeen=sel;useMod(sel);
      const phase=p<S0-0.02?'intro':(p<PE+0.02?'parts':'fin');if(sec.getAttribute('data-ph')!==phase)sec.setAttribute('data-ph',phase);
      /* layout from the DOM: free area between tabs, dots, intro text and the card */
      const lwp=parseFloat(getComputedStyle(sec).paddingLeft)||0;const tb=sec.querySelector('.c4-tabs'),dt=sec.querySelector('.c4-dots'),cd=sec.querySelector('.c4-card'),it=sec.querySelector('.c4-intro');
      const y0=(tb?tb.getBoundingClientRect().bottom-r.top:60)+14,y1=(dt?dt.getBoundingClientRect().top-r.top:H-60)-12;
      const ib=it?it.getBoundingClientRect():null,cb=cd?cd.getBoundingClientRect():null;
      const mix=e3(cl((p-0.165)/0.07));const xa0=ib?ib.right-r.left+20:W*0.45,xa1=W-30,xb0=lwp+30,xb1=(cb?cb.left-r.left:W-380)-30;
      let x0=xa0+(xb0-xa0)*mix,x1=xa1+(xb1-xa1)*mix;let y1m=y1;if(W<900){x0=10;x1=W-10;const bx=phase==='intro'?it:(phase==='parts'?cd:sec.querySelector('.c4-fin'));if(bx)y1m=Math.min(y1,bx.getBoundingClientRect().top-r.top-8);}const sh=Math.max(140,y1m-y0),sw=Math.max(180,x1-x0);
      const hw=10.1*Math.tan(15*Math.PI/180),ww=hw*W/H;const wpp=(z)=>2*Math.tan(15*Math.PI/180)*(cam5.position.z-z)/H;
      cam5.aspect=W/H;cam5.updateProjectionMatrix();cam5.updateMatrixWorld(true);
      /* heart: big in the intro, smaller and to the left while the cartridge fills, back to the middle for docking */
      const dock=e3(cl((p-PE-0.02)/0.06));const hsIntro=Math.min(0.62,sh*0.94*2*hw/(4.8*H),sw*0.8*2*ww/(3.6*W));const hsFill=Math.min(hsIntro,sh*0.72*2*hw/(4.8*H),sw*0.42*2*ww/(3.6*W));
      HS=hsIntro+(hsFill-hsIntro)*mix*(1-dock)+0*dock;const hcx=x0+sw*(0.5-0.22*mix*(1-dock)),hcy=y0+sh*(0.5-0.06*mix*(1-dock));
      atScr(tA,hcx,hcy,0,W,H);
      const turn=e3(cl((p-0.03)/0.14));const fc=e3(cl((p-PE-0.1)/0.05));const ry=0.55+(Math.PI-0.55-0.45)*turn+0.38*fc;H5.rotation.set(0.05,ry+Math.sin(t*0.4)*0.04,0.16*(1-turn));
      const fin=cl((p-PE-0.105)/0.015);const bt=fin>0?1+0.035*Math.pow(Math.max(0,Math.sin(t*5.2)),8):1;H5.scale.setScalar(HS*bt);H5.position.set(tA.x,tA.y-0.67*HS,0);
      sc5.updateMatrixWorld(true);SLT.getWorldQuaternion(qB);nW.set(0,0,1).applyQuaternion(qB);SLT.getWorldPosition(sw5);
      /* cartridge pose while filling */
      const ccx=x0+sw*0.7,ccy=y0+sh*0.72;const zc=1.4;const cpx=Math.max(150,Math.min(400,sw*0.38,sh*0.62));const CS=cpx*wpp(zc)/CL;
      atScr(FPp,ccx,ccy,zc,W,H);const come=e3(cl((p-0.13)/0.07));FPp.y-=(1-come)*3.2;eu.set(0.62,-0.2,0.03);FPq.setFromEuler(eu);
      dQ.copy(qB).multiply(qLoc);dP.copy(sw5).addScaledVector(nW,-(CL/2-0.24)*HS);aP.copy(sw5).addScaledVector(nW,(CL/2+0.45)*HS);
      const lidO=e3(cl((p-0.16)/0.04))*(1-e3(cl((p-PE)/0.025)));CTH.rotation.x=-1.95*lidO;
      const tr=e3(cl((p-PE-0.02)/0.05)),ins=e3(cl((p-PE-0.07)/0.035));
      if(tr<=0){CT.position.copy(FPp);CT.quaternion.copy(FPq);CT.scale.setScalar(CS);}
      else if(ins<=0){CT.position.lerpVectors(FPp,aP,tr);CT.position.y+=Math.sin(tr*Math.PI)*0.5;CT.quaternion.slerpQuaternions(FPq,dQ,tr);CT.scale.setScalar(CS+(HS-CS)*tr);}
      else{CT.position.lerpVectors(aP,dP,ins);CT.quaternion.copy(dQ);CT.scale.setScalar(HS);}
      CT.visible=come>0.001;CT.updateMatrixWorld(true);CT.getWorldQuaternion(cellQ);cellQ.multiply(qx);
      const docked=ins>=1;ELED.forEach((l,i)=>{let c='#5A6170';if(docked){const k=p-PE-0.105;c=k<0.02?(Math.sin(t*22)>0?'#FBFBF8':'#2B6BF0'):((Math.floor(t*6)%5===i)?'#FBFBF8':'#2B6BF0');}l.material.color.set(c);});LD5.forEach((l,i)=>l.material.color.set(docked?((p-PE-0.105)<0.025&&Math.sin(t*20+i)>0?'#FBFBF8':'#2B6BF0'):'#5A6170'));
      /* hover point above the cartridge */
      const hpx=Math.max(80,Math.min(190,sh*0.3,sw*0.3));const big=hpx*wpp(2.2);atScr(hov,ccx,Math.max(y0+hpx*0.55,ccy-cpx*0.5-hpx*0.6),2.2,W,H);
      let ci=-1;cur.forEach((w,i)=>{const a=seg(i);const q=(p-a)/SL;const f=w.userData.fit;
        if(q<0){w.visible=false;return;}w.visible=CT.visible;const c=CELL5[i];tB.set(c[0],c[1]+0.07,c[2]);CT.localToWorld(tB);const small=0.22*CT.scale.x;
        if(q<0.18){const e=e3(q/0.18);tA.copy(hov).add(V3(2.6,1.4,-0.5));w.position.lerpVectors(tA,hov,e);w.scale.setScalar(f*big*(0.4+0.6*e));eu.set(0.2,Math.sin(t*0.7)*0.45+(1-e)*5,0.1);w.quaternion.setFromEuler(eu);ci=i;}
        else if(q<0.72){w.position.copy(hov);w.position.y+=Math.sin(t*1.6)*0.03;w.scale.setScalar(f*big);eu.set(0.15+Math.sin(t*0.9)*0.08,Math.sin(t*0.7)*0.45,0.05);w.quaternion.setFromEuler(eu);ci=i;}
        else if(q<0.97){const e=e3((q-0.72)/0.25);w.position.lerpVectors(hov,tB,e);w.position.y+=Math.sin(e*Math.PI)*0.25;w.scale.setScalar(f*(big+(small-big)*e));eu.set(0.15,Math.sin(t*0.7)*0.45,0.05);spinQ.setFromEuler(eu);w.quaternion.slerpQuaternions(spinQ,cellQ,e);ci=i;}
        else{const shut=p>=PE?1-lidO:0;w.position.copy(tB);w.scale.setScalar(Math.max(0.0001,f*small*(1-shut)));w.quaternion.copy(cellQ);if(shut>0.97)w.visible=false;}});
      if(phase==='parts'&&ci<0&&p<PE)ci=Math.min(9,Math.max(0,Math.floor((p-S0)/SL)));
      if(ci!==lastI||sel!==lastM){lastI=ci;lastM=sel;if(ci>=0){const o=MODP[sel][ci];const pr=PPR[sel][ci];const q=(s)=>sec.querySelector(s);
          q('.c4p-k').textContent='деталь №'+(17+ci)+' · '+(ci+1)+' из 10'+(ci===9?' · финальная':'');q('.c4p-n').textContent=o.n;q('.c4p-d').textContent=o.d;
          q('.c4p-pp').innerHTML=pr>0?'<b>'+rub(pr)+'</b>запасная деталь, если потеряешь':'<b>—</b>отдельно не продаётся, только с целым модулем';q('.c4p-mp').innerHTML='<b>'+rub(MPR[sel])+'</b>весь картридж со всеми 10 деталями';
          if(cd){cd.classList.remove('flip');void cd.offsetWidth;cd.classList.add('flip');}}
        sec.querySelectorAll('.c4-dots button').forEach((b,i)=>b.classList.toggle('cur',i===ci));}
      sec.querySelectorAll('.c4-dots button').forEach((b,i)=>{const isIn=p>=seg(i)+SL*0.97;if(b.classList.contains('in')!==isIn)b.classList.toggle('in',isIn);});
      R5.setScissorTest(false);R5.setViewport(0,0,W,H);R5.setClearColor(0,0);R5.clear();R5.render(sc5,cam5);
      /* tags and leader lines */
      const ln=sec.querySelectorAll('.c4-lines line'),dd=sec.querySelectorAll('.c4-lines circle');
      const putTag=(el,j,on,anchor,dx,dy)=>{if(!el)return;el.classList.toggle('on',on);ln[j].classList.toggle('on',on);dd[j].classList.toggle('on',on);if(!on)return;const [ax,ay]=scrW(anchor,W,H);const w=el.offsetWidth,h=el.offsetHeight;let x=Math.max(lwp+20,Math.min(W-w-24,ax+dx)),y=Math.max(y0,Math.min(y1-h,ay+dy));el.style.transform=`translate(${x.toFixed(0)}px,${y.toFixed(0)}px)`;const ex=x+(ax<x?0:w),ey=y+h*0.5;ln[j].setAttribute('x1',ex.toFixed(0));ln[j].setAttribute('y1',ey.toFixed(0));ln[j].setAttribute('x2',ax.toFixed(0));ln[j].setAttribute('y2',ay.toFixed(0));dd[j].setAttribute('cx',ax.toFixed(0));dd[j].setAttribute('cy',ay.toFixed(0));};
      putTag(sec.querySelector('.c4-tag.t1'),0,p>0.1&&p<0.16,sw5,110,-110);
      cw5.set(0.1,CH/2,CW/2);CT.localToWorld(cw5);putTag(sec.querySelector('.c4-tag.t2'),2,p>0.165&&p<0.205,cw5,-300,40);
      {const ok=docked&&p>PE+0.115;const e5=V3(CL/2,0.05,0);CT.localToWorld(e5);const tg=sec.querySelector('.c4-tag.t3');if(!ok||!tg)putTag(tg,2,false,e5,0,0);else putTag(tg,2,true,e5,-tg.offsetWidth-120,-tg.offsetHeight-60);}
      const lOn=phase==='parts'&&ci>=0&&cur[ci]&&cur[ci].visible&&cb;ln[1].classList.toggle('on',!!lOn);dd[1].classList.toggle('on',!!lOn);
      if(lOn){const [ax,ay]=scrW(cur[ci].position,W,H);const ex=cb.left-r.left,ey=cb.top-r.top+Math.min(60,cb.height*0.3);ln[1].setAttribute('x1',ex.toFixed(0));ln[1].setAttribute('y1',ey.toFixed(0));ln[1].setAttribute('x2',ax.toFixed(0));ln[1].setAttribute('y2',ay.toFixed(0));dd[1].setAttribute('cx',ax.toFixed(0));dd[1].setAttribute('cy',ay.toFixed(0));}
      /* close-up window */
      if(popI>=0&&popM!==pMod)closePop(sec);
      if(popI>=0){const pvE=sec.querySelector('.c4-pv');if(pvE){const a=pvE.getBoundingClientRect();const x=a.left-r.left,y=r.bottom-a.bottom;if(a.width>2){R5.setScissorTest(true);R5.setScissor(x,y,a.width,a.height);R5.setViewport(x,y,a.width,a.height);R5.setClearColor(0xF1F4FA,1);R5.clear();R5.setClearColor(0,0);
        if(!popDrag)popRot+=0.01;HOLD6.rotation.set(0.2+Math.sin(t*0.8)*0.06,Math.sin(popRot)*0.9,0);HOLD6.position.y=Math.sin(t*1.3)*0.03;cam6.aspect=a.width/a.height;cam6.updateProjectionMatrix();R5.render(sc6,cam6);R5.setScissorTest(false);}}}};
    /* chapter 05 «Сборка»: the heart stands on a shelf; through the window the days go by, a tear-off calendar loses a sheet each morning, one part a day */
    const C5N=['Поставила первую деталь. Ничего не изменилось. Но я начала.','Простила себе, что вчера весь день пролежала. Немного полегчало.','Написала подруге в 2 ночи. Она ответила через минуту.','Улыбнулась кассирше в магазине. Сама не ожидала.','Плакала под музыку целый час. После этого внутри стало тише.','Весь день под одеялом. В инструкции написано, что это тоже сборка.','Испекла печенье и съела половину за вечер. Без угрызений.','Позвонила маме. Говорили два часа — и почти не о грустном.','Всем сказала «я в порядке». Неправда. Клапан декоративный — запомню.','Записала три вещи, за которые себя хвалю. Аккумулятор — 20%.','Первое утро, когда проснулась — и не стало тяжело.','Сменила плейлист. Пою в душе.','Смеялась до слёз над глупым видео. Уже от смеха!','Вечер без телефона: ванна, книга, свеча.','Гуляла три часа без маршрута. Оказывается, город красивый.','Впервые подумала о лете. С планами.',
      'Начался модуль. Деталь встала легко.','Сегодня был плохой день. Но я не откатилась — просто переждала.','Заметила, что думаю об этом реже.','Друзья говорят, что я снова похожа на себя.','Сложная деталь, ставила весь вечер. Поставила.','Утром захотелось кофе в новом месте. И я пошла.','На этой неделе почти не плакала.','Записала, чему меня всё это научило.','Предпоследняя. Чувствую, что сердце почти целое.','Последняя деталь. Сердце снова умеет любить и радоваться.'];
    const C5W=[0,0,0,1,0,1,2,1,0,1,2,2,3,2,3,3,2,0,2,3,1,3,3,2,3,3];/* 0 rain, 1 cloudy, 2 clouds and sun, 3 clear */
    const sc7=new T.Scene();const am7=new T.AmbientLight(0xffffff,0.5);sc7.add(am7);const dl7=new T.DirectionalLight(0xffffff,0.9);dl7.position.set(-4,4,5);sc7.add(dl7);const dl7b=new T.DirectionalLight(0xffffff,0.25);dl7b.position.set(4,2,3);sc7.add(dl7b);
    const cam7=new T.PerspectiveCamera(30,1.6,0.1,60);cam7.position.set(0,1.05,10.4);cam7.lookAt(0,0.95,0);
    /* room: wall, window with sky, tear-off calendar, shelf */
    {const wl=new T.Mesh(new T.PlaneGeometry(40,20),toon('#F1F1EC'));wl.position.set(0,2,-1.2);sc7.add(wl);}
    const SKY=ctex(512,448,(x,w,h)=>{x.fillStyle='#A9C7F1';x.fillRect(0,0,w,h);});const WIN=new T.Group();WIN.position.set(-0.9,1.5,-1.1);sc7.add(WIN);
    {const sk=new T.Mesh(new T.PlaneGeometry(2.3,2.0),new T.MeshBasicMaterial({map:SKY}));WIN.add(sk);const fw=0.11,c='#FBFBF8';box(2.3+fw*2,fw,0.14,c,WIN,[0,1.0+fw/2,0.04]);box(2.3+fw*2,fw,0.14,c,WIN,[0,-1.0-fw/2,0.04]);box(fw,2.0,0.14,c,WIN,[-1.15-fw/2,0,0.04]);box(fw,2.0,0.14,c,WIN,[1.15+fw/2,0,0.04]);box(0.07,2.0,0.1,c,WIN,[0,0,0.04]);box(2.3,0.07,0.1,c,WIN,[0,0.15,0.04]);box(2.7,0.09,0.36,c,WIN,[0,-1.12,0.16]);}
    const CAL=new T.Group();CAL.position.set(2.5,2.6,-1.12);CAL.scale.setScalar(0.5);sc7.add(CAL);box(1.08,1.28,0.08,'#2A2A2E',CAL,[0,-0.06,-0.02]);box(1.12,0.2,0.14,RD,CAL,[0,0.6,0.03]);cyl(0.03,0.08,'#E9EDF3',CAL,[-0.3,0.6,0.11],[Math.PI/2,0,0]);cyl(0.03,0.08,'#E9EDF3',CAL,[0.3,0.6,0.11],[Math.PI/2,0,0]);
    /* the heart's "boiling ink" look for the flat drawings: the line jitters in the same 7 fps steps as the 3D outline (SEED),
       and a soft ink ghost (the "aura", like INK2 on the heart) wobbles around the silhouette */
    const EMPTY7=new T.DataTexture(new Uint8Array([0,0,0,0]),1,1);EMPTY7.needsUpdate=true;
    const mkB=(tex,w,h,o)=>{o=o||{};const au=o.au!=null?o.au:0.045,bo=o.bo!=null?o.bo:0.012;const mx=au*1.8/w,my=au*1.8/h;
      const U={tmap:{value:tex||EMPTY7},seed:SEED,op:{value:o.op!=null?o.op:1},tint:{value:new T.Color(1,1,1)},mg:{value:new T.Vector2(mx,my)},au:{value:new T.Vector2(au/w,au/h)},bo:{value:new T.Vector2(bo/w,bo/h)},ga:{value:o.ga!=null?o.ga:0.4}};
      const m=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:o.side||T.FrontSide,
        vertexShader:'varying vec2 vUv;uniform vec2 mg;void main(){vUv=(uv-0.5)*(1.0+2.0*mg)+0.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
        fragmentShader:'uniform sampler2D tmap;uniform float seed,op,ga;uniform vec3 tint;uniform vec2 au,bo;varying vec2 vUv;float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}vec4 smp(vec2 q){if(q.x<0.0||q.y<0.0||q.x>1.0||q.y>1.0)return vec4(0.0);return texture2D(tmap,q);}void main(){vec2 s=vec2(seed*3.1,seed*1.7);vec2 d=(vec2(vn(vUv*7.0+s),vn(vUv*7.0-s+4.0))-0.5)*bo;vec4 c=smp(vUv+d);float a=0.0;if(ga>0.0){vec2 o=(vec2(vn(vUv*2.5+s+9.0),vn(vUv*2.5-s+2.0))-0.5)*au*0.9;for(int k=0;k<12;k++){float an=float(k)*0.5236+seed;float rr=0.55+0.75*vn(vUv*4.0+s+float(k)*1.3);a=max(a,smp(vUv+o+vec2(cos(an),sin(an))*au*rr).a);}}vec4 col=vec4(c.rgb*tint,c.a);float aa=a*ga*(1.0-c.a);vec4 outc=vec4(mix(vec3(0.07,0.07,0.08),col.rgb,c.a),c.a+aa);outc.a*=op;if(outc.a<0.01)discard;gl_FragColor=outc;}'});
      Object.defineProperty(m,'map',{get(){return U.tmap.value===EMPTY7?null:U.tmap.value;},set(v){U.tmap.value=v||EMPTY7;}});Object.defineProperty(m,'opacity',{get(){return U.op.value;},set(v){U.op.value=v;}});m.color=U.tint.value;
      return new T.Mesh(new T.PlaneGeometry(w*(1+2*mx),h*(1+2*my)),m);};
    const TLR=new T.TextureLoader();const rtx=(n)=>{const t=TLR.load('img/room/'+n+'.webp');t.anisotropy=8;return t;};
    /* drawn calendar replaces the box model; the day number is printed on a transparent sheet over it */
    CAL.children.forEach(c=>c.visible=false);{const m=mkB(rtx('cal'),1.3,1.3*751/595);m.position.set(0,-0.02,0.0);CAL.add(m);}
    const WD=['пн','вт','ср','чт','пт','сб','вс'];
    const sheetTex=(d)=>ctex(256,288,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#4C4C47';x.font='600 22px "IBM Plex Mono", monospace';x.textAlign='center';x.fillText('ДЕНЬ',w/2,40);x.fillStyle=d===26?'#2B6BF0':'#121212';x.font='900 150px "Rubik", sans-serif';x.textBaseline='middle';x.fillText(String(d),w/2,148);x.textBaseline='alphabetic';x.fillStyle='#4C4C47';x.font='600 22px "IBM Plex Mono", monospace';x.fillText(WD[(d-1)%7]+' · из 26',w/2,262);});
    const STX=[];for(let d=1;d<=26;d++)STX.push(sheetTex(d));
    const SH0=new T.Mesh(new T.PlaneGeometry(0.9,1.01),new T.MeshBasicMaterial({map:STX[0],transparent:true,depthWrite:false}));SH0.position.set(-0.017,-0.17,0.02);CAL.add(SH0);const CSH=rtx('calsheet');
    const FALL=[];for(let i=0;i<3;i++){const g=new T.Group();g.position.set(0,0.47,0.04);CAL.add(g);const m=mkB(CSH,1.2,0.94,{side:T.DoubleSide});m.position.y=-0.55;g.add(m);g.visible=false;FALL.push({g,m,t0:-9,d:1});}
    const SHELF=new T.Group();SHELF.position.set(1.66,1.2,0);SHELF.scale.setScalar(0.857);sc7.add(SHELF);box(5.4,0.12,1.05,'#C89B6D',SHELF,[0,0,0]);for(const x of [-2.1,2.1]){box(0.08,0.55,0.08,'#2A2A2E',SHELF,[x,-0.3,-0.45]);box(0.08,0.08,0.8,'#2A2A2E',SHELF,[x,-0.1,-0.1]);}
    /* props that also count the days: a plant grows, a lamp switches on at night */
    const POT=new T.Group();POT.position.set(-2.25,0.06,0.1);SHELF.add(POT);cyl(0.17,0.26,RD,POT,[0,0.13,0],null,0.21);cyl(0.19,0.03,'#5A3A2A',POT,[0,0.26,0]);const STEM=new T.Group();STEM.position.y=0.27;POT.add(STEM);ptube([V3(0,0,0),V3(0.02,0.3,0),V3(-0.02,0.6,0),V3(0,0.9,0)],0.018,'#3E8E5A',STEM);
    const LEAF=[];for(let i=0;i<7;i++){const l=sph(0.08,'#6CC28A',STEM,[(i%2?1:-1)*0.09,0.12+i*0.12,0],[1.5,0.5,0.8]);l.rotation.z=(i%2?-1:1)*0.5;LEAF.push(l);}
    const LMP=new T.Group();LMP.position.set(2.0,0.06,-0.1);SHELF.add(LMP);cyl(0.13,0.04,'#2A2A2E',LMP,[0,0.02,0]);cyl(0.018,0.5,'#2A2A2E',LMP,[0,0.27,0]);mesh(new T.CylinderGeometry(0.1,0.22,0.2,24,1,true),'#F4D35E',LMP,true,[0,0.56,0]);const BULB=new T.Mesh(new T.SphereGeometry(0.06,12,10),new T.MeshBasicMaterial({color:'#8C939C'}));BULB.position.y=0.49;LMP.add(BULB);
    const GLOW=new T.Mesh(new T.CircleGeometry(0.75,40),new T.MeshBasicMaterial({color:'#F4D35E',transparent:true,opacity:0,depthWrite:false}));GLOW.position.set(2.0,0.25,-1.18);sc7.add(GLOW);
    box(0.5,0.09,0.36,'#2B6BF0',SHELF,[-1.45,0.105,0.05]);box(0.46,0.08,0.34,'#FBFBF8',SHELF,[-1.43,0.19,0.04],[0,0.12,0]);box(0.48,0.08,0.35,RD,SHELF,[-1.47,0.27,0.06],[0,-0.08,0]);
    /* drawn shelf (img/room/shelf.webp) with the books and the lamp replaces the box model */
    SHELF.children.forEach(c=>c.visible=false);{const SW7=2.8,SH7=SW7*680/2112;const m=mkB(rtx('shelf'),SW7,SH7,{au:0.05});m.position.set(0,0.06-(0.5-0.607)*SH7,0.32);SHELF.add(m);}
    GLOW.position.set(2.59,1.57,-1.18);GLOW.scale.setScalar(0.7);
    /* the plant now lives on the window sill and grows in three drawn stages */
    const PL7=[0,1,2].map(i=>{const h=1.0,w=h*466/658;const m=mkB(rtx('plant'+i),w,h,{op:i?0:1});m.position.set(-0.82,-1.333+0.05+h/2,0.3+i*0.003);m.renderOrder=1;m.userData.keep=1;WIN.add(m);return m;});let plS=0,plT0=-9;
    /* the sill under the window, drawn flat like the rest */
    {const sl=ctex(1024,72,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#FBFBF8';x.fillRect(6,8,w-12,h-18);x.save();x.beginPath();x.rect(6,h-26,w-12,16);x.clip();x.strokeStyle='rgba(18,18,18,.55)';x.lineWidth=2.4;for(let k=-40;k<w;k+=11){x.beginPath();x.moveTo(k,h);x.lineTo(k+22,h-30);x.stroke();}x.restore();x.strokeStyle='#121212';x.lineWidth=5;x.lineJoin='round';x.strokeRect(6,8,w-12,h-18);x.beginPath();x.moveTo(6,26);x.lineTo(w-6,26);x.stroke();});
      const m=mkB(sl,2.95,2.95*72/1024,{au:0.035});m.position.set(0,-1.333+0.035,0.28);m.userData.keep=1;WIN.add(m);}
    /* the heart on a little stand */
    const hO7=[];heart.traverse(o=>hO7.push(o));const H7=ownMats(heart.clone(true));const hC7=[];H7.traverse(o=>hC7.push(o));const tw7=(o)=>hC7[hO7.indexOf(o)];
    const HG7=tw7(hinge),CR7=tw7(crack),ST7=stitches.map(tw7),SK7=sockets.map(o=>({s:tw7(o.s),led:tw7(o.led)}));
    const STAND=new T.Group();STAND.position.set(-0.36,0.06,0.05);SHELF.add(STAND);cyl(0.42,0.08,'#2A2A2E',STAND,[0,0.04,0]);cyl(0.3,0.1,'#E9EDF3',STAND,[0,0.12,0]);tl('HF-01',0.36,0.07,STAND,[0,0.12,0.302],null,{bg:'#E9EDF3',s:0.7,f:'"IBM Plex Mono", monospace',wt:600});
    const HS7=0.42;H7.scale.setScalar(HS7);H7.position.set(0,0.17+1.72*HS7*0.92,0);H7.rotation.set(0.02,0.35,0.2);STAND.add(H7);STAND.scale.setScalar(0.6);
    /* a mini version of each base part goes into its socket on its day */
    const MINI=parts.map((pp,i)=>{const c=ownMats(pp.clone(true));c.position.set(0,0,0);c.rotation.set(0,0,0);c.scale.set(1,1,1);const w=new T.Group();w.add(c);const bb=new T.Box3().setFromObject(w);const sz=bb.getSize(V3(0,0,0)),ct=bb.getCenter(V3(0,0,0));c.position.sub(ct);w.userData.fit=1/Math.max(sz.x,sz.y,sz.z,0.01);if(SK7[i]&&SK7[i].s)SK7[i].s.add(w);w.visible=false;return w;});
    /* module cartridge waits on the shelf and fills from day 17 */
    const MC=new T.Group();MC.position.set(0.52,0.06,0.15);MC.rotation.y=-0.3;SHELF.add(MC);MC.scale.setScalar(0.72);box(0.86,0.16,0.4,B,MC,[0,0.08,0]);box(0.08,0.18,0.42,BLU,MC,[-0.41,0.08,0]);
    const MCL=[];for(let j=0;j<5;j++)for(let r=0;r<2;r++){const c=new T.Mesh(new T.BoxGeometry(0.11,0.02,0.11),new T.MeshBasicMaterial({color:'#14233D'}));c.position.set(-0.27+j*0.14,0.165,r?0.09:-0.09);MC.add(c);MCL.push(c);}
    /* floor with a rug, so the heroine has somewhere to stand; HUP7 lifts both a little so she does not sink below the frame */
    const HUP7=0.61;
    {
      const rg=ctex(512,256,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#A9C7F1';x.beginPath();x.ellipse(w/2,h/2,w/2-8,h/2-8,0,0,7);x.fill();x.save();x.clip();x.strokeStyle='rgba(18,18,18,.35)';x.lineWidth=3;for(let k=-h;k<w;k+=14){x.beginPath();x.moveTo(k,h);x.lineTo(k+h,0);x.stroke();}x.restore();x.strokeStyle='#121212';x.lineWidth=6;x.beginPath();x.ellipse(w/2,h/2,w/2-8,h/2-8,0,0,7);x.stroke();x.setLineDash([10,10]);x.beginPath();x.ellipse(w/2,h/2,w/2-34,h/2-26,0,0,7);x.stroke();});
      const rm=new T.Mesh(new T.PlaneGeometry(3.6,1.8),new T.MeshBasicMaterial({map:rg,transparent:true,depthWrite:false}));rm.rotation.x=-Math.PI/2;rm.position.set(-0.8,-1.44+HUP7,1.1);rm.renderOrder=-1;sc7.add(rm);}
    /* the heroine: a flat sketch cut-out with a new pose every day (pose art in js/pose.js), crossfading between days */
    const HERO=new T.Group();HERO.position.set(-1.25,-1.45+1.45,1.0);sc7.add(HERO);const HS9=2.9;const HPC={};
    const HAND7={"stand_part":[0.583,0.227],"floor_knees":[0.536,0.712],"text_night":[0.571,0.648],"smile_bag":[0.532,0.458],"headphones_cry":[0.533,0.707],"sleep":[0.55,0.788],"bake":[0.516,0.406],"call":[0.616,0.341],"fake_ok":[0.447,0.258],"write":[0.519,0.687],"stretch":[0.527,0.451],"sing":[0.332,0.286],"laugh":[0.527,0.464],"read_candle":[0.528,0.294],"walk":[0.544,0.466],"dream":[0.524,0.45],"hold_cart":[0.524,0.357],"tea":[0.525,0.19],"calm_window":[0.539,0.668],"wave":[0.38,0.162],"kneel_fix":[0.527,0.447],"coffee_walk":[0.391,0.285],"joy":[0.345,0.097]};const TL7=new T.TextureLoader();
    /* the heroine is now a set of hand-drawn poses (img/hero/*.webp, 1024², feet on the bottom edge) */
    const heroTex=(key)=>{if(HPC[key])return HPC[key];if(!HAND7[key])key='stand_part';if(HPC[key])return HPC[key];const tx=TL7.load('img/hero/'+key+'.webp');tx.anisotropy=8;HPC[key]={tx,info:{hand:HAND7[key]||[0.6,0.4]},key};return HPC[key];};
    Object.keys(HAND7).forEach(k=>heroTex(k));
    const heroM=[0,1].map(()=>{const m=mkB(null,HS9,HS9,{op:0,au:0.045,bo:0.014});HERO.add(m);m.renderOrder=2+m.id%2;return m;});heroM[1].position.z=0.01;
    let heroKey='',heroT0=-9,heroInfo={hand:[0.6,0.4]};const heroSet=(key,t)=>{if(key===heroKey)return;const P=heroTex(key);heroM[0].material.map=heroM[1].material.map;heroM[0].material.opacity=heroM[1].material.opacity;heroM[0].material.needsUpdate=true;heroM[1].material.map=P.tx;heroM[1].material.needsUpdate=true;heroKey=key;heroT0=t;heroInfo=P.info;};
    const heroHand=(out)=>{HERO.updateMatrixWorld(true);out.set((heroInfo.hand[0]-0.5)*HS9,(0.5-heroInfo.hand[1])*HS9,0.05);return HERO.localToWorld(out);};
    /* window: hand-drawn views (img/win/*.webp), crossfaded when the hour or the weather changes */
    WIN.children.forEach(c=>{if(!c.userData.keep)c.visible=false;});const WINH=2.6*656/640;const WTX={};['dawn','day','overcast','rainday','fog','snow','sunset','night','rainnight','storm'].forEach(k=>{const tx=TL7.load('img/win/'+k+'.webp');tx.anisotropy=8;WTX[k]=tx;});
    const winM=[0,1].map(i=>{const m=mkB(WTX.day,2.6,WINH,{op:i?0:1,au:0.04});m.position.z=0.02+i*0.005;m.renderOrder=-2+i;WIN.add(m);return m;});
    let winKey='day',winT0=-9;const winPick=(day,f,wx)=>{if(f<0.12)return wx<=1&&day%3===0?'fog':'dawn';if(f<0.68){if(wx===0)return 'rainday';if(wx===1)return day%4===0?'snow':'overcast';return 'day';}if(f<0.84)return wx===0?'rainday':'sunset';if(wx===0)return day<=3?'storm':'rainnight';return 'night';};
    const c7cv=document.getElementById('hf3d5');let R7=null;
    const mkR7=()=>{if(!c7cv)return null;let r=null;try{r=new T.WebGLRenderer({canvas:c7cv,antialias:true,alpha:true});r.setPixelRatio(window.hfLite?1:Math.min(1.5,window.devicePixelRatio||1));r.setClearColor(0x000000,0);}catch(err){r=null;}return r;};
    this._R7=R7;
    /* sky: drawn on a canvas, redrawn only when the hour or the day changes */
    const mixC=(a,b,k)=>{const pa=parseInt(a.slice(1),16),pb=parseInt(b.slice(1),16);const r=Math.round(((pa>>16)&255)*(1-k)+((pb>>16)&255)*k),g=Math.round(((pa>>8)&255)*(1-k)+((pb>>8)&255)*k),bl=Math.round((pa&255)*(1-k)+(pb&255)*k);return 'rgb('+r+','+g+','+bl+')';};
    const skyCol=(f,wx)=>{const K=[[0,'#8FA8D8','#F2B8C6'],[0.14,'#A9C7F1','#E8F0FB'],[0.6,'#A9C7F1','#E8F0FB'],[0.72,'#7E8FCB','#F6C59B'],[0.84,'#1E2A4A','#3A4A78'],[1,'#1E2A4A','#3A4A78']];let i=0;while(i<K.length-2&&f>K[i+1][0])i++;const k=(f-K[i][0])/Math.max(0.001,K[i+1][0]-K[i][0]);let top=mixC(K[i][1],K[i+1][1],Math.min(1,Math.max(0,k))),bot=mixC(K[i][2],K[i+1][2],Math.min(1,Math.max(0,k)));
      if(wx<2&&f<0.78){const gy=wx===0?0.6:0.4;const tt=top.match(/\d+/g).map(Number),bb=bot.match(/\d+/g).map(Number);const g=[176,184,196];top='rgb('+tt.map((v,j)=>Math.round(v*(1-gy)+g[j]*gy)).join(',')+')';bot='rgb('+bb.map((v,j)=>Math.round(v*(1-gy)+(g[j]+30)*gy)).join(',')+')';}return [top,bot];};
    const rnd=(n)=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
    const drawSky=(day,f)=>{const c=SKY.image,x=c.getContext('2d'),w=c.width,h=c.height;const wx=C5W[day-1];const [top,bot]=skyCol(f,wx);const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,top);gr.addColorStop(1,bot);x.fillStyle=gr;x.fillRect(0,0,w,h);
      const night=f>0.8;x.lineWidth=4;x.strokeStyle='#121212';
      if(night){for(let i=0;i<26;i++){x.fillStyle='#FBFBF8';const sx=rnd(i+day)*w,sy=rnd(i*3+day)*h*0.6;x.fillRect(sx,sy,3,3);}x.fillStyle='#FBFBF8';x.beginPath();x.arc(w*0.72,h*0.26,34,0,7);x.fill();x.stroke();x.fillStyle=top;x.beginPath();x.arc(w*0.72+16,h*0.23,30,0,7);x.fill();}
      else if(wx>0){const u=Math.min(1,f/0.8);const sx=w*(0.08+0.84*u),sy=h*(0.78-0.58*Math.sin(Math.PI*u));x.fillStyle='#F4D35E';x.beginPath();x.arc(sx,sy,38,0,7);x.fill();x.stroke();for(let i=0;i<8;i++){const a=i/8*Math.PI*2+f*2;x.beginPath();x.moveTo(sx+Math.cos(a)*50,sy+Math.sin(a)*50);x.lineTo(sx+Math.cos(a)*66,sy+Math.sin(a)*66);x.stroke();}}
      const nc=wx===3?1:(wx===2?3:5);for(let i=0;i<nc;i++){const cx=((rnd(i+day*7)*w*1.3+f*w*0.6)%(w*1.3))-w*0.15,cy=h*(0.12+rnd(i*5+day)*0.38),s=0.7+rnd(i+2)*0.6;x.fillStyle=night?'#4A5A84':(wx===0?'#D9DEE6':'#FBFBF8');x.beginPath();x.ellipse(cx,cy,60*s,24*s,0,0,7);x.ellipse(cx-34*s,cy+6*s,34*s,18*s,0,0,7);x.ellipse(cx+36*s,cy+4*s,38*s,20*s,0,0,7);x.fill();x.lineWidth=3;x.stroke();}
      if(wx===0&&!night){x.strokeStyle='rgba(43,107,240,.55)';x.lineWidth=3;for(let i=0;i<46;i++){const rx=rnd(i+day*3)*w,ry=(rnd(i*7)*h+f*h*8)%h;x.beginPath();x.moveTo(rx,ry);x.lineTo(rx-8,ry+22);x.stroke();}}
      /* rooftops */
      x.fillStyle=night?'#121212':'#2A2A2E';x.beginPath();x.moveTo(0,h);const RF=[[0,0.78],[0.12,0.78],[0.12,0.66],[0.26,0.66],[0.26,0.74],[0.38,0.74],[0.38,0.58],[0.47,0.58],[0.47,0.7],[0.62,0.7],[0.62,0.62],[0.74,0.62],[0.74,0.76],[0.86,0.76],[0.86,0.68],[1,0.68]];RF.forEach(q=>x.lineTo(q[0]*w,q[1]*h));x.lineTo(w,h);x.fill();
      if(f>0.66){x.fillStyle='#F4D35E';for(let i=0;i<14;i++){if(rnd(i+day*11)<0.5)continue;const q=RF[(i*2)%RF.length];x.fillRect(q[0]*w+10+(i%3)*14,q[1]*h+14+(i%2)*18,8,10);}}
      SKY.needsUpdate=true;};
    const e7=(q)=>q<0.5?4*q*q*q:1-Math.pow(-2*q+2,3)/2;const cl7=(v)=>Math.min(1,Math.max(0,v));
    let c7day=0,c7key='',c7bound=false;const P0=0.05,P1=0.93;
    const SVGNS='http://www.w3.org/2000/svg';const sv7=(tag,attrs,parent)=>{const e=document.createElementNS(SVGNS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e;};
    const bind7=(sec)=>{if(c7bound&&sec.dataset.c5b)return;c7bound=true;sec.dataset.c5b='1';const feed=sec.querySelector('.c5-feed');if(feed){feed.innerHTML='';
      for(let d=1;d<=26;d++){const el=document.createElement('div');el.className='c5-note';el.innerHTML='<div class="c5-nh"><span>день '+(d<10?'0':'')+d+'</span><span class="c5-wx"></span></div><div class="c5-np"></div><p></p>';feed.appendChild(el);}}
      const bar=sec.querySelector('.c5-ticks');if(bar){bar.innerHTML='';for(let d=1;d<=26;d++){const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','День '+d);b.textContent=String(d);if(d===16||d===26)b.classList.add('mk');b.addEventListener('click',()=>{const st=sec.firstElementChild;const sr=sec.getBoundingClientRect();const stH=st.getBoundingClientRect().height;const pp=P0+(d-1+0.7)/26*(P1-P0);window.scrollTo({top:window.scrollY+sr.top-56+pp*(sr.height-stH),behavior:'smooth'});});bar.appendChild(b);}}
      /* overlay: progress ring, flight trail, impact rings and «+№» labels */
      const st=sec.firstElementChild;let ov=st.querySelector('.c5-ov');if(!ov){ov=sv7('svg',{class:'c5-ov','aria-hidden':'true'});st.insertBefore(ov,c7cv.nextSibling);}ov.innerHTML='';
      const trail=sv7('path',{class:'c5-tr'},ov);const hits=[];for(let i=0;i<4;i++){const c=sv7('circle',{class:'c5-hit',r:'0'},ov);const tx=sv7('text',{class:'c5-plus'},ov);hits.push({c,tx});}
      sec._ov={ov,trail,hits};
      const ecg=sec.querySelector('.c5-ecg canvas');sec._ecg=ecg?{cv:ecg,x:ecg.getContext('2d'),pts:[]}:null;};
    const WXT=['дождь','пасмурно','облачно','ясно'];
    const pv7=V3(0,0,0);const scr7=(v,W,H)=>{pv7.copy(v).project(cam7);return [(pv7.x+1)/2*W,(1-pv7.y)/2*H];};
    const wS=V3(0,0,0),wE=V3(0,0,0),wC=V3(0,0,0),wB=V3(0,0,0),hCw=V3(0,0,0),hT=V3(0,0,0);
    const bez=(o,a,c,b,k)=>{const u=1-k;o.set(u*u*a.x+2*u*k*c.x+k*k*b.x,u*u*a.y+2*u*k*c.y+k*k*b.y,u*u*a.z+2*u*k*c.z+k*k*b.z);return o;};
    const ecgY=(ph,health)=>{/* one heartbeat shape over phase 0..1 */const q=ph%1;let y=0;if(q<0.08)y=Math.sin(q/0.08*Math.PI)*0.12;else if(q<0.16)y=0;else if(q<0.19)y=-0.18*(q-0.16)/0.03;else if(q<0.23)y=-0.18+1.18*(q-0.19)/0.04;else if(q<0.27)y=1-1.35*(q-0.23)/0.04;else if(q<0.3)y=-0.35+0.35*(q-0.27)/0.03;else if(q<0.45)y=Math.sin((q-0.3)/0.15*Math.PI)*0.22;return y*(0.25+0.75*health);};
    let c7cam=null;const c5hit=[];let c5prevDone=0;const eo7=(q)=>1-Math.pow(1-q,3);
    this._c5=(t)=>{if(!R7){if(!hfNear('ch-05'))return;R7=mkR7();this._R7=R7;if(!R7)return;hfWarmR(R7,()=>[[sc7,cam7]]);}const sec=document.getElementById('ch-05');if(!sec)return;const sr=sec.getBoundingClientRect();const vh=window.innerHeight||800;if(sr.bottom<0||sr.top>vh)return;bind7(sec);
      const r=c7cv.getBoundingClientRect();const W=Math.round(r.width),H=Math.round(r.height);if(!W||!H)return;if(W!==this._c7w||H!==this._c7h){this._c7w=W;this._c7h=H;R7.setSize(W,H,false);if(sec._ov)sec._ov.ov.setAttribute('viewBox','0 0 '+W+' '+H);}
      const p=cl7((56-sr.top)/Math.max(1,sr.height-r.height));const D=cl7((p-P0)/(P1-P0))*26;const day=Math.max(1,Math.min(26,Math.floor(D)+1));const f=p<P0?0.3:(p>=P1?0.35:D-Math.floor(D));const started=p>=P0;
      const st=this.state||{};const sel=st.sel!=null?st.sel:0;
      const ph=!started?'intro':(p>=P1+0.02?'end':'days');if(sec.getAttribute('data-ph')!==ph)sec.setAttribute('data-ph',ph);
      /* sky + light */
      const key=day+':'+Math.round(f*48);if(key!==c7key){c7key=key;drawSky(day,f);}
      const bright=f<0.14?0.55+f*3:(f<0.66?1:(f<0.84?1-(f-0.66)*3.2:0.42));const wxk=C5W[day-1];const dim=wxk===0?0.8:1;am7.intensity=(0.32+0.26*bright)*dim;dl7.intensity=(0.35+0.65*bright)*dim;
      const lampOn=started&&f>0.74;BULB.material.color.set(lampOn?'#FFF3B0':'#8C939C');GLOW.material.opacity=lampOn?0.35:0;dl7b.intensity=lampOn?0.55:0.25;
      /* calendar: a sheet tears off when a new day starts */
      if(day!==c7day){if(day>c7day&&c7day>0){for(let d=c7day;d<day&&d<c7day+3;d++){const fs=FALL.find(o=>t-o.t0>1.2)||FALL[0];fs.t0=t+(d-c7day)*0.12;fs.d=d;}}c7day=day;SH0.material.map=STX[day-1];SH0.material.needsUpdate=true;}
      FALL.forEach((o,i)=>{const k=(t-o.t0)/1.1;if(k<0||k>1){o.g.visible=false;return;}o.g.visible=true;o.g.rotation.set(-k*1.9,0,(i%2?-1:1)*k*0.6);o.g.position.set((i%2?-1:1)*k*0.5,0.47-k*k*2.6,0.04+k*0.8);});
      /* repairs: one base part a day (1–16), then the module cartridge (17–26) */
      const done=started?(p>=P1?26:Math.min(26,Math.floor(D)+(D-Math.floor(D)>0.57?1:0))):0;
      const lid=e7(cl7((p-P0+0.01)/0.025))*(1-e7(cl7((D-16.35)/0.5)));if(HG7)HG7.rotation.x=-1.95*lid;
      /* heroine: today's pose, a soft crossfade on change, lit like the room */
      {const wk=winPick(day,f,wxk);if(wk!==winKey){winM[0].material.map=winM[1].material.map||WTX[winKey];winM[0].material.opacity=1;winM[0].material.needsUpdate=true;winM[1].material.map=WTX[wk];winM[1].material.needsUpdate=true;winKey=wk;winT0=t;}const wf=cl7((t-winT0)/0.9);winM[1].material.opacity=e7(wf);if(wf>=1){winM[0].material.opacity=0;}}
      const hk=!started?'floor_knees':(p>=P1?'joy':(window.HFPOSE?HFPOSE.DAY[day-1]:'stand_part'));heroSet(hk,t);const hf=cl7((t-heroT0)/0.55);heroM[1].material.opacity=e7(hf);heroM[0].material.opacity=hf<1?1-e7(hf):0;
      const lit=Math.min(1,0.62+0.38*bright*(wxk===0?0.9:1)+(lampOn?0.18:0));heroM.forEach(m=>m.material.color.setRGB(lit,lit,lit*(lampOn&&bright<0.6?0.9:1)));
      /* life: breathing, a small hop on each new pose, and a gesture of its own for some poses */
      {const sinceP=t-heroT0;const pop=hf<1?Math.sin(hf*Math.PI):0;let sy=1+0.009*Math.sin(t*2.2),sx=1,dx=0,dy=0,rz=0;
        const walkP=hk==='walk'||hk==='coffee_walk'||hk==='smile_bag';
        if(walkP){const k=cl7(sinceP/1.4);dx=-0.55*(1-e7(k));dy=Math.abs(Math.sin(t*6))*0.03*(1-k*0.6);}
        else if(hk==='sleep'){sy=1+0.022*Math.sin(t*1.2);}
        else if(hk==='joy'){dy=Math.abs(Math.sin(t*3.4))*0.09;}
        else if(hk==='sing'||hk==='laugh'||hk==='dream'){rz=Math.sin(t*1.6)*0.035;}
        else if(hk==='headphones_cry'||hk==='floor_knees'){dx=Math.sin(t*9)*0.004;sy=1+0.012*Math.sin(t*1.5);}
        else if(hk==='stretch'){sy=1+0.025*Math.max(0,Math.sin(t*1.1));}
        else if(hk==='wave'){rz=Math.sin(t*4)*0.02;}
        else if(hk==='tea'||hk==='read_candle'||hk==='write'||hk==='text_night'){sy=1+0.012*Math.sin(t*1.8);}
        HERO.scale.set(sx,sy+pop*0.03,1);HERO.rotation.z=rz;HERO.position.set(-1.39+dx,HUP7+dy+pop*0.05,1.0);
        heroM[1].scale.setScalar(0.97+0.03*e7(hf));}
      /* parts 1–16 leave her hand and fly into the hatch */
      cam7.updateMatrixWorld(true);sc7.updateMatrixWorld(true);
      MINI.forEach((w,i)=>{const sk=SK7[i]&&SK7[i].s;if(!sk)return;const k=started?cl7((D-i-0.12)/0.45):0;const on=done>i;w.visible=k>0;const base=w.userData.fit*0.26;
        if(k>0&&k<1){const e=e7(k);sk.getWorldPosition(wE);heroHand(wS);wC.set((wS.x+wE.x)/2,Math.max(wS.y,wE.y)+0.9,(wS.z+wE.z)/2+0.5);bez(wB,wS,wC,wE,e);w.position.copy(sk.worldToLocal(wB.clone()));w.scale.setScalar(base*(1+1.6*(1-e)));w.rotation.set((1-e)*5,(1-e)*7,(1-e)*2);}
        else{w.position.set(0,0,0);w.scale.setScalar(base);w.rotation.set(0,0,0);}
        if(SK7[i].led)SK7[i].led.material.color.set(on?'#2B6BF0':'#8C939C');});
      if(done!==c5prevDone){if(done>c5prevDone){for(let d=c5prevDone+1;d<=done&&d<=c5prevDone+3;d++)c5hit.push({d,t0:t});while(c5hit.length>4)c5hit.shift();}c5prevDone=done;}
      const lastHit=c5hit.length?c5hit[c5hit.length-1].t0:-9;const kick=Math.exp(-(t-lastHit)*7)*0.06;
      MCL.forEach((c,i)=>c.material.color.set(done>16+i?(D-(16+i)-0.35<0.4&&Math.sin(t*20)>0?'#FBFBF8':'#2B6BF0'):'#14233D'));
      const heal=cl7((D-0.4)/16);if(CR7){CR7.visible=heal<0.98;}ST7.forEach((s,i)=>{if(s)s.scale.setScalar(Math.max(0.001,cl7(heal*1.3-i*0.08)));});
      const gone=e7(cl7((D-25.5)/0.5));MC.position.x=0.52-gone*0.6;MC.position.z=0.15-gone*0.6;MC.visible=gone<0.99;
      {const ns=done<9?0:(done<19?1:2);if(ns!==plS){PL7.forEach((m,i)=>{m.userData.o=m.material.opacity;});plS=ns;plT0=t;}const pk=cl7((t-plT0)/0.8);PL7.forEach((m,i)=>{const tg=i===plS?1:0;m.material.opacity=(m.userData.o||0)+(tg-(m.userData.o||0))*e7(pk);m.rotation.z=Math.sin(t*1.1+i)*0.012;});}
      const beat=done>=26?1+0.05*Math.pow(Math.max(0,Math.sin(t*5.2)),8):1+0.012*Math.sin(t*2);H7.scale.setScalar(HS7*(beat+kick));H7.rotation.y=0.35+Math.sin(t*0.4)*0.08;
      /* framing: the room sits to the right of the day card + notes column; smoothed so phase changes glide */
      const nb=sec.querySelector('.c5-feed');const fr=nb?nb.getBoundingClientRect():null;const dyE=sec.querySelector(ph==='intro'?'.c5-intro':'.c5-day');const dyR=dyE?dyE.getBoundingClientRect():null;const barE=sec.querySelector('.c5-bar');const brR=barE?barE.getBoundingClientRect():null;
      let lx,rx,yt,yb;if(W<900){lx=6;rx=W-6;yt=6;const bx5=ph==='intro'?sec.querySelector('.c5-intro'):(ph==='end'?sec.querySelector('.c5-end'):sec.querySelector('.c5-day'));yb=(bx5?bx5.getBoundingClientRect().top-r.top:H*0.6)-6;if(ph==='days'&&fr&&fr.height)yb=Math.min(yb,fr.top-r.top-6);}
      else{const dE=sec.querySelector('.c5-day');const dR=dE?dE.getBoundingClientRect():null;if(dR&&dR.height){const ft=Math.round(dR.bottom-r.top+14)+'px';if(sec.style.getPropertyValue('--c5ft')!==ft)sec.style.setProperty('--c5ft',ft);}lx=Math.max(dyR&&dyR.width?dyR.right-r.left:W*0.3,dR&&dR.width?dR.right-r.left:0)+20;rx=(ph==='end'?(sec.querySelector('.c5-end').getBoundingClientRect().left-r.left):W)-20;yt=10;yb=(brR&&brR.height?brR.top-r.top:H-70)-8;}
      const aw=Math.max(240,rx-lx),ah=Math.max(200,yb-yt);const tg={vis:Math.max(4.6*H/ah,6.0*H/aw),cx:(lx+rx)/2,cy:(yt+yb)/2};if(!c7cam)c7cam={...tg};for(const k in tg)c7cam[k]+=(tg[k]-c7cam[k])*0.12;
      const vis=c7cam.vis;const dist=vis/(2*Math.tan(15*Math.PI/180));const visW=vis*W/H;const ox=(c7cam.cx/W-0.5)*visW;const oy=(c7cam.cy/H-0.5)*vis;const sway=Math.sin(t*0.16)*0.08;const rise=e7(cl7((sr.top-56)/(vh*0.85)))*vis*0.42;cam7.position.set(-ox+sway,0.95+oy+rise,dist);cam7.lookAt(-ox+sway*0.4,0.8+oy+rise,0);
      cam7.aspect=W/H;cam7.updateProjectionMatrix();R7.setScissorTest(false);R7.setViewport(0,0,W,H);R7.setClearColor(0,0);R7.clear();R7.render(sc7,cam7);
      /* overlay: dashed trail of the part in flight, impact rings and «+№» */
      const O=sec._ov;if(O){const fi=Math.floor(D-0.12);const fk=started?cl7((D-fi-0.12)/0.45):0;const flying=started&&fi>=0&&fi<26&&fk>0&&fk<1;
        if(flying){const isBase=fi<16;const tgt=isBase?(SK7[fi]&&SK7[fi].s):MCL[fi-16];if(tgt){tgt.getWorldPosition(wE);heroHand(wS);wC.set((wS.x+wE.x)/2,Math.max(wS.y,wE.y)+0.9,(wS.z+wE.z)/2+0.5);let d='';const e=e7(fk);for(let s=0;s<=24;s++){bez(wB,wS,wC,wE,e*s/24);const [px,py]=scr7(wB,W,H);d+=(s?'L':'M')+px.toFixed(1)+' '+py.toFixed(1);}O.trail.setAttribute('d',d);O.trail.style.opacity=String(Math.min(1,fk*4,(1-fk)*6+0.2));}}else O.trail.style.opacity='0';
        O.hits.forEach((h,j)=>{const ev=c5hit[c5hit.length-1-j];if(!ev){h.c.style.opacity='0';h.tx.style.opacity='0';return;}const k=(t-ev.t0)/0.9;if(k<0||k>1){h.c.style.opacity='0';h.tx.style.opacity='0';return;}
          const tgt=ev.d<=16?(SK7[ev.d-1]&&SK7[ev.d-1].s):MCL[ev.d-17];if(!tgt)return;tgt.getWorldPosition(wE);const [px,py]=scr7(wE,W,H);h.c.setAttribute('cx',px.toFixed(1));h.c.setAttribute('cy',py.toFixed(1));h.c.setAttribute('r',(6+44*eo7(k)).toFixed(1));h.c.style.opacity=String(1-k);
          h.tx.setAttribute('x',(px+12).toFixed(1));h.tx.setAttribute('y',(py-14-34*eo7(k)).toFixed(1));h.tx.textContent='+№'+(ev.d<10?'0':'')+ev.d;h.tx.style.opacity=String(k<0.7?1:(1-k)/0.3);});}
      /* ECG: flat and noisy at first, steadier with every installed part */
      const E=sec._ecg;if(E&&E.cv.offsetWidth){const cw=E.cv.offsetWidth,chh=E.cv.offsetHeight,dpr=Math.min(2,window.devicePixelRatio||1);if(E.cv.width!==Math.round(cw*dpr)){E.cv.width=Math.round(cw*dpr);E.cv.height=Math.round(chh*dpr);}const x=E.x;x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,cw,chh);
        x.strokeStyle='rgba(18,18,18,0.12)';x.lineWidth=1;for(let gx=0;gx<cw;gx+=12){x.beginPath();x.moveTo(gx+0.5,0);x.lineTo(gx+0.5,chh);x.stroke();}for(let gy=0;gy<chh;gy+=12){x.beginPath();x.moveTo(0,gy+0.5);x.lineTo(cw,gy+0.5);x.stroke();}
        const hl=done/26;const rate=0.55+0.45*hl;x.strokeStyle='#D8473F';x.lineWidth=2.4;x.lineJoin='round';x.beginPath();for(let px=0;px<=cw;px+=2){const tt=t*rate-(cw-px)/cw*2.4;const n=(1-hl)*0.22*(Math.sin(tt*37.1)*0.6+Math.sin(tt*91.7)*0.4);const y=chh*0.62-(ecgY(tt,hl)+n)*chh*0.5-kick*chh*2;px?x.lineTo(px,y):x.moveTo(px,y);}x.stroke();
        const lx2=cw-2,ly=chh*0.62-(ecgY(t*rate,hl))*chh*0.5;x.fillStyle='#D8473F';x.beginPath();x.arc(lx2,ly,3.5,0,7);x.fill();}
      /* DOM: day counter (flips), part, stage, pulse %, notes, ticks */
      const dc=sec.querySelector('.c5-dn');const dTxt=(started?(day<10?'0':'')+day:'00');if(dc&&dc.textContent!==dTxt){dc.textContent=dTxt;dc.classList.remove('flip');void dc.offsetWidth;dc.classList.add('flip');}
      const pn=sec.querySelector('.c5-pn');if(pn){const txt=!started?'ещё ничего не стоит':(done<1?'утро первого дня':(done<=16?'№'+(done<10?'0':'')+done+' · '+PARTS_INFO[done-1][0]:'№'+(done)+' · '+MODP[sel][done-17].n));if(pn.textContent!==txt)pn.textContent=txt;}
      const hp=Math.round(done/26*100);const hv=sec.querySelector('.c5-hpv');if(hv&&hv.textContent!==hp+'%')hv.textContent=hp+'%';
      const stg=sec.querySelector('.c5-stage');if(stg){const s2=done<16?'база · детали 01–16':(done<26?'модуль '+(OBJS[sel]?OBJS[sel].mod:'')+' · 17–26':'сердце целое');if(stg.textContent!==s2)stg.textContent=s2;}
      const notes=sec.querySelectorAll('.c5-note');const nk=done+':'+sel;if(sec._c5nk!==nk){sec._c5nk=nk;let y=0;for(let d=26;d>=1;d--){const el=notes[d-1];if(!el)continue;const show=d<=done;const age=done-d;
          if(show){const pnm=d<=16?'№'+(d<10?'0':'')+d+' '+PARTS_INFO[d-1][0]:'№'+d+' '+MODP[sel][d-17].n;el.querySelector('.c5-np').textContent='поставила '+pnm;el.querySelector('p').textContent=C5N[d-1];el.querySelector('.c5-wx').textContent=WXT[C5W[d-1]];}
          el.classList.toggle('on',show&&age<4);el.classList.toggle('new',show&&age===0);el.style.setProperty('--y',(show?y:-30)+'px');el.style.setProperty('--o',show?String(Math.max(0,1-age*0.28)):'0');if(show&&age<4)y+=el.offsetHeight+14;}}
      sec.querySelectorAll('.c5-ticks button').forEach((b,i)=>{const isD=i<done,isC=started&&i===day-1;if(b.classList.contains('d')!==isD)b.classList.toggle('d',isD);if(b.classList.contains('c')!==isC)b.classList.toggle('c',isC);});};
    /* chapter 06 «Правила»: a test bench. Each rule is a short trial run on the heart; a receipt printer logs the results */
    const T6R=[{t:'Три детали за вечер',a:'Пробуем вставить три детали за один вечер',d:'Винт «время» не ускоряется. Встанет одна деталь в день, остальные отскочат.',r:'1 ИЗ 3',ok:1,rule:'одна деталь в день'},
      {t:'Деталь №03 в одиночку',a:'Ставим деталь №03 сами, без близкого человека',d:'«Люди в 2 ночи» не встаёт без близкого человека. Позвонить или написать — это и есть установка.',r:'ТОЛЬКО ВДВОЁМ',ok:1,rule:'№03 ставит близкий'},
      {t:'Слёзы на корпус',a:'Льём слёзы прямо на корпус',d:'Корпус водонепроницаемый. Слёзы — смазка, а не поломка. Сборка от них не останавливается.',r:'ГЕРМЕТИЧНО',ok:1,rule:'плакать можно'},
      {t:'Плохой день',a:'Устраиваем плохой день: прогресс откатывается',d:'Прогресс может откатиться, но поставленные детали остаются на месте. Продолжай со следующей.',r:'ДЕТАЛИ НА МЕСТЕ',ok:1,rule:'откат — не поломка'},
      {t:'Вскрытие «для проверки»',a:'Открываем крышку, чтобы «просто проверить»',d:'Перечитывать переписки и пересматривать фото, чтобы проверить, болит ли, — значит открывать крышку и пускать пыль.',r:'НЕ ДЕЛАТЬ',ok:0,rule:'не вскрывать'},
      {t:'Сравнение с чужим сердцем',a:'Ставим рядом чужое сердце и сравниваем',d:'У каждого своя скорость и свой модуль. Рядом с чужим сердцем своё кажется меньше — но это только кажется.',r:'НЕ ДЕЛАТЬ',ok:0,rule:'не сравнивать'},
      {t:'Потеря детали',a:'Роняем деталь прямо со стенда',d:'Деталь потерялась — не значит начинать сначала. Любая запасная продаётся отдельно, цены в главе 03.',r:'ЗАМЕНА ЗА 1 ДЕНЬ',ok:1,rule:'есть запасные'},
      {t:'Гарантия',a:'Ставим финальную печать качества',d:'Действует, пока сердце снова не сможет любить и радоваться. Новую потерю не покрывает: для неё есть новый модуль.',r:'ГОДНО',ok:1,rule:'гарантия до полного восстановления'}];
    /* chapter 06 v3: a care label. One symbol at a time is explained as you scroll; crossed symbols are "don't". No 3D here. */
    {const V6=['НЕЛЬЗЯ','ТОЛЬКО ВДВОЁМ','МОЖНО','МОЖНО','НЕЛЬЗЯ','НЕЛЬЗЯ','МОЖНО','ГАРАНТИЯ'],X6=[1,0,0,0,1,1,0,0];
      const D6=['Винт «время» не ускоряется. В день встаёт одна деталь, остальные просто отскочат.',T6R[1].d,T6R[2].d,T6R[3].d,T6R[4].d,T6R[5].d,T6R[6].d,T6R[7].d];
      const S0=0.08,ST=0.1;let li=-2,lf=null,ang=0,vel=0,lt6=0,stW=0,stH=0;
      this._c6=(t)=>{const sec=document.getElementById('ch-06');if(!sec)return;const st=sec.firstElementChild;const r=sec.getBoundingClientRect();const vh=window.innerHeight||800;if(r.bottom<-50||r.top>vh+50)return;
        const sh=st.getBoundingClientRect().height;const span=Math.max(1,r.height-sh);const p=Math.max(0,Math.min(1,(56-r.top)/span));
        /* the label hangs on a thread: a soft pendulum, nudged each time the rule changes */
        const tag=sec.querySelector('.cl-tag');const dt=Math.min(0.05,Math.max(0.001,t-(lt6||t)));lt6=t;const calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
        if(tag){const tgt=calm?0:Math.sin(t*0.8)*0.5;vel+=((tgt-ang)*9-vel*2.2)*dt;ang+=vel*dt*10;const enter=calm?1:Math.min(1,Math.max(0,(vh-r.top)/(vh*0.9)));const ey=(1-enter*enter*(3-2*enter))*-60;tag.style.transform='translateY('+ey.toFixed(1)+'px) rotate('+ang.toFixed(2)+'deg)';
          const svg=tag.querySelector('.cl-stitch');if(svg){const w=tag.clientWidth,h=tag.clientHeight;if(w!==stW||h!==stH){stW=w;stH=h;const m=window.innerWidth<900?6:10,top=window.innerWidth<900?34:(window.innerWidth>1180?48:44);svg.setAttribute('viewBox','0 0 '+w+' '+h);const d='M'+(w/2)+' '+top+' H'+(w-m)+' V'+(h-m)+' H'+m+' V'+top+' Z';svg.querySelectorAll('path').forEach(pp=>{pp.setAttribute('d',d);pp.setAttribute('pathLength','1');});}
            const pr=Math.max(0,Math.min(1,(p-S0)/(ST*8)));const fg=svg.querySelector('.fg');fg.style.strokeDashoffset=String(1-pr);
            /* a needle rides on the end of the blue thread */
            const nd=sec.querySelector('.cl-needle'),wr=sec.querySelector('.cl-wrap');if(nd&&wr&&fg.getTotalLength){const L=fg.getTotalLength();const pt=fg.getPointAtLength(L*pr);const m=fg.getScreenCTM();const wb=wr.getBoundingClientRect();if(m){const x=m.a*pt.x+m.c*pt.y+m.e-wb.left,y=m.b*pt.x+m.d*pt.y+m.f-wb.top;nd.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)';nd.classList.toggle('on',pr>0.002&&pr<0.998);}}}
          if(!tag.dataset.nud){tag.dataset.nud='1';tag.addEventListener('pointermove',(ev)=>{if(ev.pointerType==='mouse')vel+=Math.max(-0.6,Math.min(0.6,(ev.movementX||0)*0.035));});}}
        /* the ink of the icons boils in the same 7 fps steps as the 3D outlines */
        {const tb=sec.querySelector('#clWob feTurbulence');const sd=String(Math.floor(t*7)%5+1);if(tb&&tb.getAttribute('seed')!==sd)tb.setAttribute('seed',sd);}
        /* a hand-drawn arrow from the active icon to the card */
        {const ln=sec.querySelector('.cl-link'),wr=sec.querySelector('.cl-wrap'),P0=sec.querySelector('.cl-panel'),bi=sec.querySelector('.cl-i.on');if(ln&&wr&&P0){const show=!!bi&&window.innerWidth>=900;ln.classList.toggle('on',show);if(show){const wb=wr.getBoundingClientRect(),ib=bi.getBoundingClientRect(),pb=P0.getBoundingClientRect();const right=pb.left>ib.right;const x1=(right?ib.right+6:ib.left-6)-wb.left,y1=ib.top+ib.height*0.42-wb.top,x2=(right?pb.left-12:pb.right+12)-wb.left,y2=pb.top+Math.min(90,pb.height*0.3)-wb.top;const dx=(x2-x1)*0.5;ln.setAttribute('viewBox','0 0 '+wb.width+' '+wb.height);ln.querySelector('.ln').setAttribute('d','M'+x1.toFixed(1)+' '+y1.toFixed(1)+' C'+(x1+dx).toFixed(1)+' '+(y1-40).toFixed(1)+' '+(x2-dx).toFixed(1)+' '+(y2+30).toFixed(1)+' '+x2.toFixed(1)+' '+y2.toFixed(1));const sg=right?-1:1;ln.querySelector('.hd').setAttribute('d','M'+(x2+sg*9).toFixed(1)+' '+(y2-6).toFixed(1)+' L'+x2.toFixed(1)+' '+y2.toFixed(1)+' L'+(x2+sg*9).toFixed(1)+' '+(y2+7).toFixed(1));}}}
        if(!sec.dataset.clb){sec.dataset.clb='1';sec.addEventListener('click',(ev)=>{const b=ev.target.closest('.cl-i');if(!b)return;const i=+b.dataset.i;const rr=sec.getBoundingClientRect();const sh2=sec.firstElementChild.getBoundingClientRect().height;window.scrollTo({top:window.scrollY+rr.top-56+(S0+ST*i+ST*0.45)*(rr.height-sh2),behavior:'smooth'});});}
        const fin=p>=S0+ST*8;const i=p<S0?-1:Math.min(7,Math.floor((p-S0)/ST));
        if(i===li&&fin===lf)return;{const ln=sec.querySelector('.cl-link');if(ln){ln.classList.remove('go');void ln.getBoundingClientRect();ln.classList.add('go');}}if(!calm&&li>-2)vel+=(i>li?1:-1)*(1.6+Math.random()*0.6);li=i;lf=fin;
        sec.querySelectorAll('.cl-i').forEach((b,k)=>{if(k===i&&!fin&&!b.classList.contains('drawn')){b.classList.add('drawn');}b.classList.toggle('on',k===i&&!fin);b.classList.toggle('done',fin||k<i);b.classList.toggle('next',!fin&&k>i&&i>=0);if(k===i&&!fin)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
        sec.dataset.ph=fin?'end':(i<0?'intro':'run');
        const P=sec.querySelector('.cl-panel');if(!P)return;const q=(c)=>P.querySelector(c);
        P.classList.remove('sw');void P.offsetWidth;P.classList.add('sw');
        if(fin){q('.cl-n').innerHTML='все <b>08</b> правил';q('.cl-ic').innerHTML='';q('.cl-pt').textContent='Ярлычок прочитан';const v=q('.cl-v');v.textContent='запомни главное';v.className='cl-v ok';q('.cl-pd').textContent='Одна деталь в день, №03 — вместе с близким, плакать можно, вскрывать и сравнивать нельзя.';q('.cl-pr').textContent='';return;}
        if(i<0){q('.cl-n').innerHTML='правило <b>00</b> / 08';q('.cl-ic').innerHTML='';q('.cl-pt').textContent='Листай вниз';const v=q('.cl-v');v.textContent='8 значков';v.className='cl-v ok';q('.cl-pd').textContent='Каждый значок — одно правило сборки. Запрещённые перечёркнуты, как на настоящем ярлыке.';q('.cl-pr').textContent='';return;}
        const b=sec.querySelectorAll('.cl-i')[i];q('.cl-n').innerHTML='правило <b>0'+(i+1)+'</b> / 08';q('.cl-ic').innerHTML=b?b.querySelector('svg').outerHTML:'';q('.cl-ic').className='cl-ic a'+i+(X6[i]?' no':'');
        q('.cl-pt').textContent=T6R[i].t;const v=q('.cl-v');v.textContent=V6[i];v.className='cl-v '+(X6[i]?'no':'ok');q('.cl-pd').textContent=D6[i];q('.cl-pr').innerHTML='запомни: <em>'+T6R[i].rule+'</em>';};}
    const sc6b=new T.Scene();sc6b.add(new T.AmbientLight(0xffffff,0.55));{const d=new T.DirectionalLight(0xffffff,0.95);d.position.set(3,5,6);sc6b.add(d);const d2=new T.DirectionalLight(0xffffff,0.3);d2.position.set(-4,2,3);sc6b.add(d2);}
    const cam6b=new T.PerspectiveCamera(30,1.6,0.1,60);
    const RIG=new T.Group();sc6b.add(RIG);
    /* the bench */
    box(4.2,0.28,1.8,'#2A2A2E',RIG,[0,-1.75,0]);box(4.0,0.06,1.6,'#E9EDF3',RIG,[0,-1.58,0]);
    for(const sx of [-1,1]){box(0.12,2.4,0.12,'#2A2A2E',RIG,[sx*1.55,-0.38,-0.2]);box(0.62,0.1,0.1,'#C7CCD4',RIG,[sx*1.18,-0.1,-0.2]);cyl(0.09,0.12,RD,RIG,[sx*0.88,-0.1,-0.2],[0,0,Math.PI/2]);}
    tl('СТЕНД HF-T1',1.0,0.16,RIG,[-1.3,-1.75,0.905],null,{bg:'#2A2A2E',fg:'#FBFBF8',s:0.62,f:'"IBM Plex Mono", monospace',wt:600});
    const LAMP=new T.Mesh(new T.SphereGeometry(0.13,16,12),new T.MeshBasicMaterial({color:'#5A6170'}));LAMP.position.set(1.6,-1.42,0.55);RIG.add(LAMP);cyl(0.16,0.08,'#2A2A2E',RIG,[1.6,-1.53,0.55]);
    const BAR0=box(2.0,0.14,0.06,'#FBFBF8',RIG,[0.2,-1.75,0.93]);const BAR=box(2.0,0.14,0.07,'#2B6BF0',RIG,[0.2,-1.75,0.935]);
    /* display board */
    const DSP=ctex(1024,256,(x,w,h)=>{x.fillStyle='#121212';x.fillRect(0,0,w,h);});let dspKey='';
    const dspDraw=(i,st)=>{const c=DSP.image,x=c.getContext('2d'),w=c.width,h=c.height;x.fillStyle='#121212';x.fillRect(0,0,w,h);x.fillStyle='rgba(169,199,241,.08)';for(let yy=0;yy<h;yy+=6)x.fillRect(0,yy,w,2);
      x.fillStyle='#A9C7F1';x.font='600 34px "IBM Plex Mono", monospace';x.textBaseline='middle';x.fillText(i<0?'СТЕНД ГОТОВ':'ИСПЫТАНИЕ '+(i<9?'0':'')+(i+1)+' / 08',36,52);x.fillStyle='#FBFBF8';x.font='800 64px "Rubik", sans-serif';x.fillText(i<0?'heartfix HF-01':T6R[i].t,36,132);
      x.font='600 40px "IBM Plex Mono", monospace';x.fillStyle=st==='run'?'#F4D35E':(st==='ok'?'#6FA0F5':(st==='no'?'#FBFBF8':'#8C939C'));x.fillText(st==='run'?'▶ идёт испытание…':(st==='ok'?'✓ '+T6R[i].r:(st==='no'?'✕ '+T6R[i].r:'● ожидание')),36,206);DSP.needsUpdate=true;};
    {const g=new T.Group();g.position.set(0,2.15,-0.6);RIG.add(g);box(2.9,0.8,0.1,'#2A2A2E',g);const m=new T.Mesh(new T.PlaneGeometry(2.76,0.68),new T.MeshBasicMaterial({map:DSP}));m.position.z=0.055;g.add(m);box(0.08,1.2,0.08,'#2A2A2E',g,[-1.2,-0.95,-0.02]);box(0.08,1.2,0.08,'#2A2A2E',g,[1.2,-0.95,-0.02]);}
    /* the heart on the bench */
    const hO6=[];heart.traverse(o=>hO6.push(o));const H6=ownMats(heart.clone(true));const hC6=[];H6.traverse(o=>hC6.push(o));const tw6=(o)=>hC6[hO6.indexOf(o)];
    const HG6=tw6(hinge),SK6=sockets.map(o=>({s:tw6(o.s),led:tw6(o.led)}));{const cr=tw6(crack);if(cr)cr.visible=false;stitches.forEach(s=>{const c=tw6(s);if(c)c.scale.setScalar(1);});}
    const HS6=0.36;H6.scale.setScalar(HS6);H6.position.set(0,-0.62,-0.2);H6.rotation.set(0.04,0.18,0.12);RIG.add(H6);
    /* props for the trials */
    const prop6=(pi,s)=>{const c=ownMats(parts[pi].clone(true));c.position.set(0,0,0);c.rotation.set(0,0,0);c.scale.set(1,1,1);const w=new T.Group();w.add(c);const bb=new T.Box3().setFromObject(w);const sz=bb.getSize(V3(0,0,0)),ct=bb.getCenter(V3(0,0,0));c.position.sub(ct);w.scale.setScalar((s||0.72)/Math.max(sz.x,sz.y,sz.z,0.01));w.userData.s0=w.scale.x;w.visible=false;RIG.add(w);return w;};
    const PA=prop6(0),PB=prop6(1),PC=prop6(4),PPH=prop6(2),PCD=prop6(6),PCD2=prop6(6);
    const BUD=new T.Group();RIG.add(BUD);hrt(0.4,0.14,'#A9C7F1',BUD);BUD.visible=false;
    const DROPS=[];for(let i=0;i<22;i++){const d=new T.Mesh(new T.SphereGeometry(0.07,10,8),new T.MeshBasicMaterial({color:'#2B6BF0'}));d.scale.y=1.5;d.visible=false;RIG.add(d);DROPS.push(d);}
    const DUST=[];for(let i=0;i<26;i++){const d=new T.Mesh(new T.IcosahedronGeometry(0.06,0),new T.MeshBasicMaterial({color:'#4C4C47'}));d.visible=false;RIG.add(d);DUST.push(d);}
    const H6B=ownMats(heart.clone(true));{const hb=[];H6B.traverse(o=>hb.push(o));const cr=hb[hO6.indexOf(crack)];if(cr)cr.visible=false;}H6B.scale.setScalar(HS6*1.15);H6B.visible=false;RIG.add(H6B);
    const SPARE=new T.Group();RIG.add(SPARE);box(0.5,0.36,0.5,'#2B6BF0',SPARE);box(0.54,0.06,0.54,'#A9C7F1',SPARE,[0,0.2,0]);SPARE.visible=false;
    const STAMP=new T.Group();RIG.add(STAMP);sph(0.14,RD,STAMP,[0,0.42,0]);cyl(0.05,0.3,'#C89B6D',STAMP,[0,0.2,0]);box(0.5,0.12,0.5,'#2A2A2E',STAMP,[0,0,0]);STAMP.visible=false;
    const OKD=ctex(256,256,(x,w,h)=>{x.clearRect(0,0,w,h);x.strokeStyle='#2B6BF0';x.lineWidth=14;x.beginPath();x.arc(w/2,h/2,108,0,7);x.stroke();x.lineWidth=5;x.beginPath();x.arc(w/2,h/2,86,0,7);x.stroke();x.fillStyle='#2B6BF0';x.font='900 84px "Rubik", sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('OK',w/2,h/2+6);});
    const OKM=new T.Mesh(new T.PlaneGeometry(0.7,0.7),new T.MeshBasicMaterial({map:OKD,transparent:true,depthWrite:false}));OKM.rotation.x=-Math.PI/2;OKM.position.set(1.05,-1.545,0.35);OKM.rotation.z=-0.3;RIG.add(OKM);
    const CLOUD=new T.Group();RIG.add(CLOUD);[[0,0,0.32],[-0.34,-0.06,0.24],[0.34,-0.05,0.26],[0.12,0.16,0.24],[-0.16,0.12,0.2]].forEach(([x,y,r])=>sph(r,'#C7CCD4',CLOUD,[x,y,0],[1,0.85,0.8]));CLOUD.visible=false;
    const MAG=new T.Group();RIG.add(MAG);mesh(new T.TorusGeometry(0.2,0.04,10,28),'#2A2A2E',MAG,true);{const gl=new T.Mesh(new T.CircleGeometry(0.19,28),new T.MeshBasicMaterial({color:'#A9C7F1',transparent:true,opacity:0.45}));MAG.add(gl);}cyl(0.04,0.38,'#2A2A2E',MAG,[0,-0.4,0]);MAG.visible=false;
    const v6a=V3(0,0,0),v6b=V3(0,0,0),v6c=V3(0,0,0);const FLY6=-1.27;
    let sock6=0;const inS6=(o)=>{if(!sock6){const bb=new T.Box3().setFromObject(SK6[0].s);const z=bb.getSize(V3(0,0,0));sock6=Math.max(0.05,Math.min(z.x,z.y)*0.7/0.72);}return o.userData.s0*sock6;};
    /* a part entering the socket: shrinks to socket size on the last stretch and sinks in */
    const into6=(o,from,k,h)=>{const e=e6(k);arc6(o,from,sk6,e,h);const sh=cl6((k-0.45)/0.55);o.scale.setScalar(o.userData.s0+(inS6(o)-o.userData.s0)*e6(sh));o.position.z-=0.1*e6(cl6((k-0.85)/0.15));};
    const arc6=(o,a,b,k,h)=>{o.position.lerpVectors(a,b,k);o.position.y+=h*4*k*(1-k);};
    /* a part that hits a full socket: kicked back toward the viewer, falls on the bench, one small bounce */
    const fall6=(o,a,gx,k)=>{if(k<0.75){const u=k/0.75;v6c.set(gx,FLY6,a.z+0.45);arc6(o,a,v6c,u,0.55);}else{const u=(k-0.75)/0.25;o.position.set(gx+u*0.16*Math.sign(gx-a.x||1),FLY6+0.12*4*u*(1-u),a.z+0.45);}};
    const c6cv=document.getElementById('hf3d6');let R6b=null;
    const mkR6b=()=>{if(!c6cv)return null;let r=null;try{r=new T.WebGLRenderer({canvas:c6cv,antialias:true,alpha:true});r.setPixelRatio(window.hfLite?1:Math.min(1.5,window.devicePixelRatio||1));r.setClearColor(0x000000,0);}catch(err){r=null;}return r;};
    this._R6b=R6b;
    const cl6=(v)=>Math.min(1,Math.max(0,v));const e6=(q)=>q<0.5?4*q*q*q:1-Math.pow(-2*q+2,3)/2;const rn6=(n)=>{const x=Math.sin(n*91.7+13.1)*43758.5;return x-Math.floor(x);};
    const S6=0.06,L6=0.11;const tA6=V3(0,0,0),tB6=V3(0,0,0),sk6=V3(0,0,0),pt6=V3(0,0,0);
    const sockW=(i,out)=>{SK6[i].s.getWorldPosition(out);RIG.worldToLocal(out);return out;};
    let c6bound=false,c6last=-2;
    const bind6=(sec)=>{if(c6bound&&sec.dataset.c6b)return;c6bound=true;sec.dataset.c6b='1';const pp=sec.querySelector('.c6-paper');if(!pp)return;pp.innerHTML='';
      T6R.forEach((r,i)=>{const li=document.createElement('div');li.className='c6-row';li.innerHTML='<div class="c6-rl"><span>'+(i<9?'0':'')+(i+1)+' '+r.t.toUpperCase()+'</span><b class="'+(r.ok?'ok':'no')+'">'+(r.ok?'✓ ':'✕ ')+r.r+'</b></div><div class="c6-rr">→ '+r.rule+'</div>';pp.appendChild(li);});
      const tot=document.createElement('div');tot.className='c6-row c6-tot';tot.innerHTML='<div class="c6-rl"><span>ИТОГО</span><b class="ok">8 / 8 · ИЗДЕЛИЕ ГОДНО</b></div><div class="c6-bc" aria-hidden="true"></div>';pp.appendChild(tot);};
    this._c6old=(t)=>{if(!R6b){if(!hfNear('ch-06'))return;R6b=mkR6b();this._R6b=R6b;if(!R6b)return;hfWarmR(R6b,()=>[[sc6b,cam6b]]);}const sec=document.getElementById('ch-06');if(!sec)return;const sr=sec.getBoundingClientRect();const vh=window.innerHeight||800;if(sr.bottom<0||sr.top>vh)return;bind6(sec);
      const r=c6cv.getBoundingClientRect();const W=Math.round(r.width),H=Math.round(r.height);if(!W||!H)return;if(W!==this._c6w||H!==this._c6h){this._c6w=W;this._c6h=H;R6b.setSize(W,H,false);}
      const p=cl6((56-sr.top)/Math.max(1,sr.height-r.height));const pos=(p-S6)/L6;const ti=p<S6?-1:Math.min(7,Math.floor(pos));const q=ti<0?0:(p>=S6+L6*8?1:cl6(pos-ti));const done=p<S6?0:Math.min(8,Math.floor(pos+0.2));
      const st=ti<0?'wait':(q<0.72?'run':(T6R[ti].ok?'ok':'no'));const key=ti+':'+st;if(key!==dspKey){dspKey=key;dspDraw(ti,st);}
      const ph=ti<0?'intro':(p>=S6+L6*8?'end':'test');if(sec.getAttribute('data-ph')!==ph)sec.setAttribute('data-ph',ph);
      /* reset */
      [PA,PB,PC,PPH,PCD,PCD2,BUD,H6B,SPARE,STAMP].forEach(o=>o.visible=false);DROPS.forEach(d=>d.visible=false);DUST.forEach(d=>d.visible=false);
      let lid=0,hs=1,shake=0,bar=0.7,lamp=st==='run'?(Math.sin(t*10)>0?'#F4D35E':'#5A6170'):(st==='ok'?'#2B6BF0':(st==='no'?'#121212':'#5A6170'));
      OKM.visible=ti===7&&q>0.28||p>=S6+L6*8;OKM.material.opacity=ti===7?cl6((q-0.28)/0.04):1;
      sockW(0,sk6);sk6.z+=0.08;
      CLOUD.visible=false;MAG.visible=false;let droop=0;SK6.forEach(s=>{if(s.led)s.led.scale.setScalar(1);});
      if(ti===0){ /* three parts in one evening: one clicks in, the other two bounce off */
        lid=cl6(q/0.08)*(1-cl6((q-0.68)/0.04));
        [PA,PB,PC].forEach((o,i)=>{o.visible=true;const ap=e6(cl6((q-0.01-i*0.025)/0.08));v6a.set(sk6.x-0.85+i*0.85,sk6.y+1.05,sk6.z+0.55);const t0=0.12+i*0.17;const go=cl6((q-t0)/0.1);
          if(go<=0){o.position.copy(v6a);o.position.y+=Math.sin(t*2+i)*0.03;o.scale.setScalar(o.userData.s0*Math.max(0.001,ap));o.rotation.set(0,t*0.6+i*2,0);}
          else if(i===0){into6(o,v6a,go,0.15);o.rotation.set(0,(1-e6(go))*3,0);if(go>=1&&lid<0.2)o.visible=false;}
          else{o.scale.setScalar(o.userData.s0);v6b.copy(sk6);v6b.z+=0.32;if(go<1){arc6(o,v6a,v6b,e6(go),0.1);o.rotation.set(0,(1-go)*2,0);}else{const k=cl6((q-t0-0.1)/0.13);fall6(o,v6b,sk6.x+(i===1?1.05:-1.05),k);o.rotation.set(Math.min(k,0.75)*7,Math.min(k,0.75)*4,0);}}});
        if((q>0.38&&q<0.42)||(q>0.55&&q<0.59)){shake=0.035;lamp='#F4D35E';}}
      else if(ti===1){ /* part 03 refuses to go in alone; a close person (blue heart) helps */
        lid=cl6(q/0.08)*(1-cl6((q-0.68)/0.04));PPH.visible=true;PPH.scale.setScalar(PPH.userData.s0);
        v6a.set(sk6.x+2.4,sk6.y+0.9,sk6.z+0.6);v6b.copy(sk6);v6b.z+=0.55;v6b.x+=0.15;arc6(PPH,v6a,v6b,e6(cl6((q-0.04)/0.14)),0.2);PPH.rotation.set(0,-0.3*(1-cl6((q-0.04)/0.14)),0);
        if(q>0.2&&q<0.36){const k=(q-0.2)/0.16;const push=Math.abs(Math.sin(k*Math.PI*2));PPH.position.z=v6b.z-0.24*push;lamp=Math.sin(t*14)>0?'#F4D35E':'#5A6170';if(push>0.85)shake=0.02;}
        BUD.visible=q>0.36;tA6.copy(v6b);tA6.x-=0.5;v6c.set(sk6.x-2.4,sk6.y+0.8,sk6.z+0.6);arc6(BUD,v6c,tA6,e6(cl6((q-0.36)/0.14)),0.25);BUD.rotation.y=Math.sin(t*3)*0.3;
        if(q>0.52){const c0=cl6((q-0.52)/0.14),c=e6(c0);into6(PPH,v6b,c0,0.05);PPH.rotation.set(0,0,0);tB6.copy(sk6);tB6.x-=0.42;tB6.z+=0.35;BUD.position.lerpVectors(tA6,tB6,c);if(c0>=1&&lid<0.2)PPH.visible=false;}
        if(q>0.66){const x=e6(cl6((q-0.66)/0.08));v6c.set(sk6.x-2.6,sk6.y+1.1,sk6.z+0.6);arc6(BUD,tB6,v6c,x,0.2);BUD.visible=x<1;}}
      else if(ti===2){ /* tears run down the case and drip off; nothing stops */
        DROPS.forEach((d,i)=>{d.material.color.set('#2B6BF0');d.scale.set(1,1.6,1);const lane=rn6(i)*2-1;const k=((q*2.2+rn6(i+5))%1);let y=1.35-k*2.9,x=H6.position.x+lane*0.42;if(y<-0.2)x+=Math.sign(lane||1)*(-0.2-y)*0.55;d.position.set(x,y,0.35+rn6(i+7)*0.15);d.visible=q>0.06&&q<0.68&&y>-1.5;});hs=1+0.012*Math.sin(t*6);}
      else if(ti===3){ /* a grey cloud: progress rolls back, the installed parts stay lit */
        const ci=e6(cl6((q-0.04)/0.12)),co=e6(cl6((q-0.5)/0.12));CLOUD.visible=q>0.04&&q<0.64;CLOUD.position.set(-2.8*(1-ci)+2.9*co,0.72+Math.sin(t*1.5)*0.03,0.15);
        DROPS.forEach((d,i)=>{d.material.color.set('#8C939C');d.scale.set(0.6,1.4,0.6);const k=((q*3.5+rn6(i))%1);d.position.set(CLOUD.position.x-0.45+rn6(i+3)*0.9,0.55-k*2.0,0.1+rn6(i+7)*0.3);d.visible=ci>=1&&co<0.3&&q>0.16;});
        bar=q<0.18?0.7:(q<0.36?0.7-0.35*e6((q-0.18)/0.18):(q<0.52?0.35:0.35+0.5*e6(cl6((q-0.52)/0.16))));droop=0.22*e6(cl6((q-0.18)/0.12))*(1-e6(cl6((q-0.5)/0.1)));
        if(q>0.3&&q<0.5)SK6.forEach((s,i)=>{if(s.led&&i<10)s.led.scale.setScalar(1+0.5*Math.max(0,Math.sin(t*8)));});}
      else if(ti===4){ /* opening the lid "to check": dust gets inside */
        const mi=e6(cl6((q-0.04)/0.14)),mo=e6(cl6((q-0.6)/0.1));MAG.visible=q<0.7;MAG.position.set(sk6.x+0.85+(1-mi)*2.2+mo*2.2,sk6.y+0.4,sk6.z+0.75);MAG.rotation.set(0,-0.35,0.45);
        lid=cl6((q-0.18)/0.08)*(1-cl6((q-0.62)/0.06));
        DUST.forEach((d,i)=>{const k=cl6((q-0.28-rn6(i)*0.14)/0.2);d.visible=k>0&&k<1;const r=(1-k)*1.7,an=rn6(i+2)*6.28+k*4;d.position.set(sk6.x+Math.cos(an)*r,sk6.y+Math.sin(an)*r*0.55+0.1*(1-k),sk6.z+0.2+(1-k)*0.6);d.rotation.set(t*3+i,t*2,0);});
        if(q>0.28&&q<0.62){lamp=Math.sin(t*12)>0?'#F4D35E':'#5A6170';shake=0.008;}}
      else if(ti===5){ /* someone else's bigger heart: ours only looks smaller */
        H6B.visible=true;const a=e6(cl6((q-0.08)/0.17))*(1-e6(cl6((q-0.56)/0.12)));H6B.position.set(1.55+(1-a)*2.6,-0.6,-0.3);H6B.rotation.set(0.04,-0.4+Math.sin(t*0.8)*0.1,-0.1);
        hs=1-0.18*e6(cl6((q-0.28)/0.14))*(1-e6(cl6((q-0.56)/0.12)));H6.position.x=-0.35*a;}
      else if(ti===6){ /* a part falls out and rolls away; a spare box drops in; the new part goes in */
        lid=cl6((q-0.04)/0.06)*(1-cl6((q-0.66)/0.06));PCD.visible=q>0.05&&q<0.38;PCD.scale.setScalar(PCD.userData.s0);
        if(q<0.12){PCD.position.copy(sk6);PCD.position.z-=0.1;PCD.rotation.set(0,0,0);PCD.scale.setScalar(inS6(PCD));}
        else if(q<0.22){const k0=(q-0.12)/0.1,k=e6(k0);v6a.set(sk6.x+0.9,FLY6,sk6.z+0.55);arc6(PCD,sk6,v6a,k,0.5);PCD.rotation.set(k*4,0,k*2);PCD.scale.setScalar(inS6(PCD)+(PCD.userData.s0-inS6(PCD))*e6(cl6(k0/0.5)));}
        else{const k=cl6((q-0.22)/0.15);PCD.position.set(sk6.x+0.9+k*1.7,FLY6-(k>0.6?Math.pow((k-0.6)/0.4,2)*1.6:0),sk6.z+0.55);PCD.rotation.set(4,0,2+k*10);}
        SPARE.visible=q>0.38;{const b=cl6((q-0.38)/0.1);const u=(b-0.75)/0.25;SPARE.position.set(sk6.x-1.05,b<0.75?1.6-Math.pow(b/0.75,2)*2.97:-1.37+0.12*4*u*(1-u),0.45);}
        PCD2.visible=q>0.5;{const c0=cl6((q-0.5)/0.14);v6b.set(sk6.x-1.05,-1.15,0.45);into6(PCD2,v6b,c0,0.5);PCD2.rotation.set(0,(1-e6(c0))*4,0);if(c0>=1&&lid<0.2)PCD2.visible=false;}
        if(q>0.47&&q<0.49)shake=0.02;}
      else if(ti===7){ /* the quality stamp presses an OK mark into the bench */
        STAMP.visible=q<0.62;const a=e6(cl6((q-0.12)/0.16)),u=e6(cl6((q-0.36)/0.16));STAMP.position.set(1.05,1.4-a*2.89+u*2.9,0.35);STAMP.rotation.y=-0.3;
        if(q>0.27&&q<0.33)shake=0.025;hs=1+(q>0.4?0.04*Math.pow(Math.max(0,Math.sin(t*5.2)),8):0);}
      if(p>=S6+L6*8){hs=1+0.04*Math.pow(Math.max(0,Math.sin(t*5.2)),8);bar=1;}
      if(ti!==5)H6.position.x=0;HG6.rotation.x=-1.95*lid;H6.scale.setScalar(HS6*hs);H6.position.y=-0.62-droop*0.25+(shake?Math.sin(t*50)*shake:0);H6.rotation.x=0.04+droop;H6.rotation.y=0.18+Math.sin(t*0.4)*0.08;
      SK6.forEach((s,i)=>{if(s.led)s.led.material.color.set(i<10?'#2B6BF0':'#8C939C');});LAMP.material.color.set(lamp);BAR.scale.x=Math.max(0.01,bar);BAR.position.x=0.2-1.0*(1-bar);
      /* framing: bench in the middle of the free area */
      const lwp=parseFloat(getComputedStyle(sec).paddingLeft)||0;const rcp=sec.querySelector('.c6-printer');const rb=rcp?rcp.getBoundingClientRect():null;let x0=W<900?10:lwp+20;{const ie=sec.querySelector('.c6-intro');if(W>=900&&ph==='intro'&&ie){x0=Math.max(x0,ie.getBoundingClientRect().right-r.left+24);}}const x1=W<900?W-10:(rb&&rb.width?rb.left-r.left:W-300)-10;const cE=sec.querySelector('.c6-cap');const cb=cE?cE.getBoundingClientRect():null;const iE6=sec.querySelector('.c6-intro');const y1=(W<900&&ph==='intro'&&iE6?iE6.getBoundingClientRect().top-r.top:(cb&&cb.height&&ph!=='intro'?cb.top-r.top:H-30))-6,y0=20;
      const vis=Math.max(5.0*H/Math.max(200,y1-y0),5.2*H/Math.max(240,x1-x0));const dist=vis/(2*Math.tan(15*Math.PI/180));const cx=(x0+x1)/2,cy=(y0+y1)/2;const visW=vis*W/H;const ox=(cx/W-0.5)*visW,oy=(cy/H-0.5)*vis;
      cam6b.position.set(-ox+0.4,0.45+oy+0.9,dist);cam6b.lookAt(-ox,0.15+oy,0);cam6b.aspect=W/H;cam6b.updateProjectionMatrix();RIG.rotation.y=-0.22+Math.sin(t*0.3)*0.03;
      R6b.setScissorTest(false);R6b.setViewport(0,0,W,H);R6b.setClearColor(0,0);R6b.clear();R6b.render(sc6b,cam6b);
      /* DOM: caption + receipt */
      if(ti!==c6last){c6last=ti;const i=Math.max(0,ti);const q2=(s)=>sec.querySelector(s);if(ti>=0){const R=T6R[i];q2('.c6-cn').textContent='испытание '+(i<9?'0':'')+(i+1)+' / 08';q2('.c6-ct').textContent=R.t;q2('.c6-ca').textContent=R.a;q2('.c6-cd').textContent=R.d;
          const vd=q2('.c6-vd');vd.textContent=(R.ok?'✓ ':'✕ ')+R.r.toLowerCase();vd.className='c6-vd '+(R.ok?'ok':'no');q2('.c6-rule em').textContent=R.rule;
          const sp=q2('.c6-stamp');if(sp){sp.className='c6-stamp '+(R.ok?'ok':'no');sp.querySelector('b').textContent=R.ok?'можно':'нельзя';sp.querySelector('span').textContent=R.rule;}
          if(cE){cE.classList.remove('flip');void cE.offsetWidth;cE.classList.add('flip');}}}
      if(cE){const cs=ti<0?'wait':(st==='run'?'run':'res');if(cE.dataset.st!==cs)cE.dataset.st=cs;cE.style.setProperty('--q',String(ti<0?0:Math.min(1,q/0.72)));
        cE.querySelectorAll('.c6-prog>i.cl').forEach((el,k)=>{const d=k<ti||(k===ti&&st!=='run')||p>=S6+L6*8;const ok=d&&!!T6R[k].ok,no=d&&!T6R[k].ok,c=k===ti&&p<S6+L6*8;if(el.classList.contains('ok')!==ok)el.classList.toggle('ok',ok);if(el.classList.contains('no')!==no)el.classList.toggle('no',no);if(el.classList.contains('c')!==c)el.classList.toggle('c',c);});}
      {const sp=sec.querySelector('.c6-stamp');if(sp){const fin=p>=S6+L6*8;const show=ti>=0&&(st==='ok'||st==='no'||fin);if(fin!==!!sp.dataset.fin){if(fin){sp.dataset.fin='1';sp.className='c6-stamp ok'+(show?' on':'');sp.querySelector('b').textContent='годно';sp.querySelector('span').textContent='8 из 8 испытаний пройдено';}else{delete sp.dataset.fin;c6last=-2;}}if(sp.classList.contains('on')!==show)sp.classList.toggle('on',show);
        if(show){H6.getWorldPosition(pt6);const hx=pt6.x;pt6.project(cam6b);const sx=(pt6.x+1)/2*W,sy=(1-pt6.y)/2*H;tA6.set(hx+0.75,0,0);H6.getWorldPosition(tB6);tB6.x+=0.75;tB6.project(cam6b);const rp=Math.abs((tB6.x+1)/2*W-sx);
          const sw=sp.offsetWidth||180,sh2=sp.offsetHeight||70;let lx=sx+rp*0.9,ly=sy-rp*1.25;if(lx+sw>W-12)lx=Math.max(12,sx-rp*0.9-sw);ly=Math.max(16,Math.min(H-sh2-16,ly));
          this._c6sp=this._c6sp||[lx,ly];this._c6sp[0]+=(lx-this._c6sp[0])*0.25;this._c6sp[1]+=(ly-this._c6sp[1])*0.25;sp.style.transform='translate('+this._c6sp[0].toFixed(1)+'px,'+this._c6sp[1].toFixed(1)+'px)';}}}
      const rows=sec.querySelectorAll('.c6-row');rows.forEach((el,i)=>{const on=i<8?(p>=S6+L6*(i+0.72)):(p>=S6+L6*8);if(el.classList.contains('on')!==on)el.classList.toggle('on',on);});};
    /* chapter 07 «Инструкция»: a booklet that opens and flips its pages on scroll; illustrations are rendered from the same 3D parts */
    const PW9=640,PH9=905,SC9=PW9/1024;const NL9=14;const PG9=[];for(let i=0;i<NL9*2;i++){const c=document.createElement('canvas');c.width=PW9;c.height=PH9;PG9.push(c);}[PG9[0],PG9[NL9*2-1]].forEach(c=>{c.width=1024;c.height=1448;});
    /* thumbnails of 3D objects, rendered once */
    const TH9={};
    const c7thumbs=()=>{let TR=null;try{TR=new T.WebGLRenderer({canvas:document.createElement('canvas'),alpha:true,antialias:true,preserveDrawingBuffer:true});TR.setPixelRatio(1);TR.setSize(320,320,false);TR.setClearColor(0,0);}catch(err){TR=null;}
      if(TR){const ts=new T.Scene();ts.add(new T.AmbientLight(0xffffff,0.6));const dl=new T.DirectionalLight(0xffffff,0.85);dl.position.set(3,4,6);ts.add(dl);const tc=new T.PerspectiveCamera(30,1,0.1,50);tc.position.set(0,0.3,4.2);tc.lookAt(0,0,0);
        const snap=(name,obj,ry,rx,zoom,px)=>{px=px||320;TR.setSize(px,px,false);const w=new T.Group();w.add(obj);const bb=new T.Box3().setFromObject(w);const sz=bb.getSize(V3(0,0,0)),ct=bb.getCenter(V3(0,0,0));obj.position.sub(ct);const g=new T.Group();g.add(w);w.scale.setScalar((zoom||1.75)/Math.max(sz.x,sz.y,sz.z,0.01));g.rotation.set(rx||0.2,ry||0.5,0);ts.add(g);TR.clear();TR.render(ts,tc);const c=document.createElement('canvas');c.width=px;c.height=px;c.getContext('2d').drawImage(TR.domElement,0,0);TH9[name]=c;ts.remove(g);};
        parts.forEach((pp,i)=>{const c=ownMats(pp.clone(true));c.position.set(0,0,0);c.rotation.set(0,0,0);c.scale.set(1,1,1);snap('p'+i,c,0.5,0.2);});
        {const h=ownMats(heart.clone(true));h.position.set(0,0,0);h.rotation.set(0,0,0);h.scale.setScalar(1);snap('hb',h,-0.25,0.05,1.9);}
        {const h=ownMats(H5.clone(true));h.position.set(0,0,0);h.rotation.set(0,0,0);h.scale.setScalar(1);snap('hw',h,-0.25,0.05,1.9,768);snap('hback',ownMats(H5.clone(true)),Math.PI-0.35,0.08,1.9);}
        {const c=ownMats(CT.clone(true));c.position.set(0,0,0);c.rotation.set(0,0,0);c.quaternion.identity();c.scale.setScalar(1);snap('cart',c,-0.45,0.55,1.9);}
        TH9._snap=snap;}};let c7ready=false;
    const INK9='#121212',GRY9='#4C4C47';
    const wrap9=(x,txt,X,Y,mw,lh)=>{const ws=String(txt).split(' ');let line='',y=Y;ws.forEach(w=>{const tt=line?line+' '+w:w;if(x.measureText(tt).width>mw&&line){x.fillText(line,X,y);line=w;y+=lh;}else line=tt;});if(line){x.fillText(line,X,y);y+=lh;}return y;};
    const arrow9=(x,x0,y0,x1,y1,c)=>{x.strokeStyle=c||INK9;x.lineWidth=5;x.lineCap='round';const mx=(x0+x1)/2+(y1-y0)*0.18,my=(y0+y1)/2-(x1-x0)*0.18;x.beginPath();x.moveTo(x0,y0);x.quadraticCurveTo(mx,my,x1,y1);x.stroke();const a=Math.atan2(y1-my,x1-mx);x.beginPath();x.moveTo(x1,y1);x.lineTo(x1-Math.cos(a-0.45)*26,y1-Math.sin(a-0.45)*26);x.moveTo(x1,y1);x.lineTo(x1-Math.cos(a+0.45)*26,y1-Math.sin(a+0.45)*26);x.stroke();};
    const num9=(x,n,X,Y,r,fill)=>{x.fillStyle=fill||'#FBFBF8';x.strokeStyle=INK9;x.lineWidth=5;x.beginPath();x.arc(X,Y,r,0,7);x.fill();x.stroke();x.fillStyle=INK9;x.font=`900 ${Math.round(r*1.1)}px "Rubik", sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(String(n),X,Y+3);x.textAlign='left';x.textBaseline='alphabetic';};
    const img9=(x,k,X,Y,s)=>{if(TH9[k])x.drawImage(TH9[k],X-s/2,Y-s/2,s,s);else{x.strokeStyle='#C9CDD4';x.lineWidth=3;x.strokeRect(X-s/2+10,Y-s/2+10,s-20,s-20);}};
    const frame9=(x,pg,title,kick,tw)=>{x.setTransform(x.canvas.width/1024,0,0,x.canvas.width/1024,0,0);x.fillStyle='#FBFBF8';x.fillRect(0,0,1024,1448);x.fillStyle='rgba(18,18,18,0.035)';for(let i=0;i<1448;i+=6)x.fillRect(0,i,1024,1);
      x.fillStyle=GRY9;x.font='600 24px "IBM Plex Mono", monospace';x.textAlign='left';x.fillText('heartfix® HF-01',70,80);x.textAlign='right';x.fillText('инструкция по сборке',954,80);x.textAlign='left';x.strokeStyle=INK9;x.lineWidth=3;x.beginPath();x.moveTo(70,100);x.lineTo(954,100);x.stroke();
      if(kick){x.fillStyle='#2B6BF0';x.font='600 26px "IBM Plex Mono", monospace';x.fillText(kick,70,170);}if(title){x.fillStyle=INK9;x.font='900 84px "Rubik", sans-serif';wrap9(x,title,70,kick?250:200,tw||884,84);}
      x.fillStyle=GRY9;x.font='600 24px "IBM Plex Mono", monospace';x.textAlign='center';x.fillText('— '+pg+' —',512,1400);x.textAlign='left';};
    const body9=(x,txt,X,Y,mw,sz)=>{x.fillStyle=INK9;x.font=`400 ${sz||36}px "Rubik", sans-serif`;return wrap9(x,txt,X,Y,mw,Math.round((sz||36)*1.32));};
    const stepPanel9=(x,n,pi,name,txt,X,Y,Wd,Hd)=>{x.strokeStyle=INK9;x.lineWidth=3;x.strokeRect(X,Y,Wd,Hd);num9(x,n,X+46,Y+46,32);img9(x,'p'+pi,X+Wd*0.5,Y+Hd*0.36,Math.min(Wd*0.62,Hd*0.56));x.fillStyle=INK9;x.font='800 30px "Rubik", sans-serif';let yy=wrap9(x,name,X+22,Y+Hd*0.7,Wd-44,34);x.fillStyle=GRY9;x.font='400 24px "Rubik", sans-serif';wrap9(x,txt,X+22,yy+4,Wd-44,30);x.fillStyle='#2B6BF0';x.font='600 20px "IBM Plex Mono", monospace';x.textAlign='right';x.fillText('день '+n,X+Wd-18,Y+40);x.textAlign='left';};
    const STEP9=[['день 1, первой — как только открыла коробку','Держит всю конструкцию и задаёт темп: одна деталь в день.','Вставь в гнездо 01 и не закручивай до конца — докрутится сам за 26 дней.'],
      ['день 2, когда первый шок прошёл','Склеивает трещины от «я сама виновата».','Нанеси сначала на себя, потом — по желанию — на других. Стыдно за хороший день? Нанеси ещё.'],
      ['день 3, лучше ночью, когда хуже всего','Одной сердце не собрать.','Эту деталь ставит близкий человек. Позвони или напиши — это и есть установка.'],
      ['день 4, утром перед выходом из дома','Временная — пока своя не вернулась.','Надень и не проверяй в зеркале, настоящая ли. Своя потом встанет на её место.'],
      ['день 5, вечером, в тишине','Слёзы — смазка, без них детали скрипят.','Включи и плачь столько, сколько нужно. Это не откат.'],
      ['день 6, лучше в выходной','Сердцу нужен день простоя.','Целый день ничего не делать. Сериалы можно, чувство вины — нельзя.'],
      ['день 7, в любое время','Возвращает вкус к простым вещам.','Съешь сама и поделись с тем, кто ставил деталь №03.'],
      ['день 8, вечером, когда есть время поговорить','Напоминает, что тебя любят просто так.','Позвони голосом, не текстом. Говорить можно не о грустном.'],
      ['день 9','Декоративный: чтобы ты увидела, что он не работает.','Поставь и не опирайся на него. Говорить «я в порядке», когда это не так, — не ремонт.'],
      ['день 10, утром','Питает все остальные детали.','Заряжай каждый день добрыми словами себе. Три в день — минимум.'],
      ['день 11, сразу после пробуждения','Запускает первое утро без тяжести.','Не бери телефон первые полчаса. Шестерёнка крутится сама, если ей не мешать.'],
      ['день 12','Заменяет плейлист №05.','Вынь №05 и поставь этот. Громкость — по желанию, петь можно.'],
      ['день 13, с друзьями','Первые слёзы — но уже от смеха.','Посмотрите вместе что-нибудь очень глупое. Пружина сработает сама.'],
      ['день 14, вечером','Учит быть одной без одиночества.','Вечер без телефона: ванна, книга, свеча. Зажигать регулярно.'],
      ['день 15, днём','Проветривает мысли, которые ходят по кругу.','Выйди без маршрута и без наушников. Иди, пока не захочется домой.'],
      ['день 16, последней из базовых','Первые планы после потери.','Запиши одно желание на лето. Не обязательно большое.']];
    /* socket layout of the front port, same as on the 3D heart: 10 outer, 5 inner, 1 centre */
    const SPX9=[];for(let i=0;i<10;i++){const a=i/10*Math.PI*2+0.2;SPX9.push([Math.cos(a)*0.66,-Math.sin(a)*0.66]);}for(let i=0;i<5;i++){const a=i/5*Math.PI*2+0.6;SPX9.push([Math.cos(a)*0.33,-Math.sin(a)*0.33]);}SPX9.push([0,0]);
    const port9=(x,cx,cy,R,hi)=>{x.lineWidth=5;x.strokeStyle=INK9;x.fillStyle='#D8473F';x.beginPath();x.arc(cx,cy,R*1.12,0,7);x.fill();x.stroke();x.fillStyle='#E9EDF3';x.beginPath();x.arc(cx,cy,R,0,7);x.fill();x.stroke();
      SPX9.forEach((q,i)=>{const X=cx+q[0]*R,Y=cy+q[1]*R;const on=i===hi,done=i<hi;x.fillStyle=on?'#2B6BF0':(done?'#A9C7F1':'#FBFBF8');x.lineWidth=on?5:3;x.beginPath();x.arc(X,Y,R*(on?0.16:0.12),0,7);x.fill();x.stroke();if(on){x.fillStyle='#FBFBF8';x.font=`700 ${Math.round(R*0.15)}px "IBM Plex Mono", monospace`;x.textAlign='center';x.textBaseline='middle';x.fillText(String(i+1),X,Y+1);}});x.textAlign='left';x.textBaseline='alphabetic';};
    const field9=(x,lab,txt,X,Y,mw)=>{x.fillStyle='#2B6BF0';x.font='600 26px "IBM Plex Mono", monospace';x.fillText(lab,X,Y);x.fillStyle=INK9;x.font='400 38px "Rubik", sans-serif';return wrap9(x,txt,X,Y+50,mw,48)+14;};
    let pSel9=-1;
    const drawPages9=(sel)=>{if(sel==null)sel=pSel9<0?0:pSel9;pSel9=sel;const P=PG9.map(c=>c.getContext('2d'));const MP=(typeof MODP!=='undefined'&&MODP[sel])?MODP[sel]:[];const MN=OBJS[sel]?OBJS[sel].mod:'';
      if(TH9._snap&&!TH9['m'+sel+'_0']&&MP.length){MP.forEach((o,i)=>{const w=buildPart(o);TH9._snap('m'+sel+'_'+i,w,0.35,0.25,1.6);});}
      /* 0 cover */
      {const x=P[0];x.setTransform(x.canvas.width/1024,0,0,x.canvas.width/1024,0,0);x.fillStyle='#A9C7F1';x.fillRect(0,0,1024,1448);x.strokeStyle=INK9;x.lineWidth=8;x.strokeRect(40,40,944,1368);x.fillStyle=INK9;x.font='600 28px "IBM Plex Mono", monospace';x.fillText('heartfix® HF-01',90,130);x.textAlign='right';x.fillText('RU',934,130);x.textAlign='left';
        x.font='900 120px "Rubik", sans-serif';wrap9(x,'Инструкция по сборке сердца',90,290,840,116);x.save();x.beginPath();x.ellipse(512,1172,210,30,0,0,7);x.clip();x.strokeStyle='rgba(18,18,18,.55)';x.lineWidth=3;for(let k=-300;k<1400;k+=13){x.beginPath();x.moveTo(k,1240);x.lineTo(k+90,1100);x.stroke();}x.restore();img9(x,'hw',512,880,680);x.fillStyle='#FBFBF8';x.strokeStyle=INK9;x.lineWidth=5;x.fillRect(90,1250,844,90);x.strokeRect(90,1250,844,90);x.fillStyle=INK9;x.font='600 30px "IBM Plex Mono", monospace';x.fillText('26 шагов · 26 дней · 1 сердце',120,1306);}
      /* 1 contents */
      {const x=P[1];frame9(x,1,'Комплектация','что в коробке');for(let i=0;i<16;i++){const cx=70+(i%4)*221+110,cy=330+Math.floor(i/4)*200+80;img9(x,'p'+i,cx,cy,150);x.fillStyle=INK9;x.font='600 24px "IBM Plex Mono", monospace';x.textAlign='center';x.fillText((i<9?'0':'')+(i+1),cx,cy+96);x.textAlign='left';}
        x.strokeStyle=INK9;x.lineWidth=3;x.strokeRect(70,1130,884,210);img9(x,'hw',170,1235,180);x.fillStyle=INK9;x.font='800 34px "Rubik", sans-serif';x.fillText('+ сердце-основа и подставка',280,1190);x.fillStyle=GRY9;x.font='400 28px "Rubik", sans-serif';x.fillText('+ модуль '+MN+': 10 деталей №17–26,',280,1240);x.fillText('   они вставляются в гнездо на спине',280,1278);x.fillText('+ эта инструкция',280,1316);}
      /* 2 before you start */
      {const x=P[2];frame9(x,2,'Как это работает','перед началом');let y=340;[['1','Это предмет, а не протез.','Сердце-основа стоит у тебя на полке. Оно показывает, как чинится твоё настоящее.'],['2','Одна деталь = одно задание.','Каждый день вставляешь деталь и делаешь маленькое дело со страницы этого дня.'],['3','№01–16 — спереди, в люк.','Базовые детали помогают при любой поломке.'],['4','№17–26 — сзади, в гнездо модуля.','Это детали под твою историю: каждая в свою ячейку на спине сердца.']].forEach(r=>{num9(x,r[0],110,y-12,40,'#A9C7F1');x.fillStyle=INK9;x.font='800 40px "Rubik", sans-serif';x.fillText(r[1],180,y);x.fillStyle=GRY9;x.font='400 34px "Rubik", sans-serif';y=wrap9(x,r[2],180,y+50,774,44)+46;});
        x.strokeStyle=INK9;x.lineWidth=3;x.setLineDash([10,8]);x.strokeRect(70,1160,884,170);x.setLineDash([]);x.fillStyle='#2B6BF0';x.font='600 26px "IBM Plex Mono", monospace';x.fillText('инструменты',100,1210);x.fillStyle=INK9;x.font='400 32px "Rubik", sans-serif';wrap9(x,'Не нужны. Нужно: время, вода, кто-то рядом и разрешение себе не торопиться.',100,1260,820,42);}
      /* 3–18 one step per page */
      for(let i=0;i<16;i++){const x=P[3+i];const nm=PARTS_INFO[i][0];frame9(x,3+i,nm,'шаг '+(i+1)+' из 26 · день '+(i+1),740);num9(x,i+1,900,200,58,'#A9C7F1');x.font='900 84px "Rubik", sans-serif';const ty=x.measureText(nm).width>740?440:390;
        img9(x,'p'+i,250,ty+150,300);arrow9(x,410,ty+150,560,ty+150);port9(x,760,ty+150,150,i);x.fillStyle=GRY9;x.font='600 22px "IBM Plex Mono", monospace';x.textAlign='center';x.fillText('гнездо '+(i<9?'0':'')+(i+1),760,ty+350);x.textAlign='left';
        let y=ty+420;y=field9(x,'КОГДА',STEP9[i][0],70,y,884);y=field9(x,'ЗАЧЕМ',STEP9[i][1],70,y,884);y=field9(x,'КАК',STEP9[i][2],70,y,884);
        x.fillStyle=i===8?'#D8473F':GRY9;x.font='600 26px "IBM Plex Mono", monospace';wrap9(x,'! '+PARTS_INFO[i][2],70,Math.min(1340,y+20),884,32);}
      /* 19 module intro */
      {const x=P[19];frame9(x,19,'Модуль '+MN,'шаги 17–26 · дни 17–26');img9(x,'hback',512,560,430);let y=830;y=field9(x,'КОГДА','С 17-го дня, когда 16 базовых деталей уже стоят в люке.',70,y,884);y=field9(x,'ЗАЧЕМ','База чинит любое сердце. Модуль — под твою историю: что именно сломалось и что нужно, чтобы стало целым.',70,y,884);field9(x,'КАК','Разверни сердце спиной. Каждый день вставляй одну деталь в свою ячейку гнезда модуля: сначала 17, последней — 26.',70,y,884);}
      /* 20–22 module parts */
      const MG=[[0,4],[4,7],[7,10]];MG.forEach((g,gi)=>{const x=P[20+gi];frame9(x,20+gi,null,null);x.fillStyle='#2B6BF0';x.font='600 26px "IBM Plex Mono", monospace';x.fillText('модуль '+MN+' · детали '+(17+g[0])+'–'+(16+g[1]),70,170);let y=200;
        for(let k=g[0];k<g[1];k++){const o=MP[k];if(!o)continue;const n=g[1]-g[0];const hh=(1340-200)/n;x.strokeStyle=INK9;x.lineWidth=3;x.strokeRect(70,y,884,hh-24);num9(x,17+k,116,y+46,30,k===9?'#F4D35E':'#A9C7F1');x.fillStyle='#2B6BF0';x.font='600 22px "IBM Plex Mono", monospace';x.fillText('день '+(17+k)+(k===9?' · финальная':''),160,y+54);img9(x,'m'+sel+'_'+k,190,y+(hh-24)/2+30,Math.min(200,hh-110));
          const big=n<4;x.fillStyle=INK9;x.font=`800 ${big?36:32}px "Rubik", sans-serif`;let yy=wrap9(x,o.n,330,y+(big?110:96),600,big?42:36);x.fillStyle=INK9;x.font=`400 ${big?30:27}px "Rubik", sans-serif`;wrap9(x,o.d,330,yy+2,600,big?38:33);y+=hh;}});
      /* 23 rules */
      {const x=P[23];frame9(x,23,'Правила сборки','и что делать с откатами');let y=330;[['1','Одна деталь в день.','Даже если хочется быстрее. Винт «время» не ускоряется.'],['2','Строго по номерам.','Пропустила день — продолжи со следующего номера, не догоняй.'],['3','Откат — это не поломка.','Стало хуже, хотя было лучше? Так бывает у всех. Вернись к детали №05 или №06 на вечер и иди дальше.'],['4','Не сравнивай сборку.','У кого-то 26 дней, у кого-то 34. Это одно и то же сердце.'],['5','Позови кого-то.','Деталь №03 ставит близкий. Это не слабость, а часть конструкции.']].forEach(r=>{num9(x,r[0],110,y-12,36,r[0]==='3'?'#F4D35E':'#A9C7F1');x.fillStyle=INK9;x.font='800 38px "Rubik", sans-serif';x.fillText(r[1],170,y);x.fillStyle=GRY9;x.font='400 31px "Rubik", sans-serif';y=wrap9(x,r[2],170,y+46,784,40)+40;});}
      /* 24 when it's hard */
      {const x=P[24];frame9(x,24,'Если тяжело','неисправности и помощь');const TS=[['Хочется написать в 2 ночи','Напиши тому, кто тебя любит. Это деталь №03.'],['Деталь не встаёт','Подожди день: возможно, сегодня не её день.'],['Потерялась деталь','Запасные — в магазине heartfix, от 99 ₽.'],['Хочется поговорить','Психолог heartfix: бесплатное знакомство 15 минут, онлайн или очно.']];
        let y=370;x.strokeStyle=INK9;x.lineWidth=3;TS.forEach(r=>{x.fillStyle=INK9;x.font='800 32px "Rubik", sans-serif';const y1=wrap9(x,r[0],70,y,330,38);x.fillStyle=GRY9;x.font='400 30px "Rubik", sans-serif';const y2=wrap9(x,r[1],430,y,524,38);y=Math.max(y1,y2)+26;x.beginPath();x.moveTo(70,y-40);x.lineTo(954,y-40);x.stroke();});
        const bY=Math.max(y+10,960);x.fillStyle='#FBE3E1';x.fillRect(70,bY,884,1340-bY);x.strokeStyle='#D8473F';x.lineWidth=5;x.strokeRect(70,bY,884,1340-bY);x.fillStyle='#D8473F';x.font='600 26px "IBM Plex Mono", monospace';x.fillText('СРОЧНО: ЕСЛИ СОВСЕМ ПЛОХО',100,bY+50);
        x.fillStyle=INK9;x.font='400 30px "Rubik", sans-serif';let yy=wrap9(x,'Если есть мысли причинить себе вред — не жди следующей детали, позвони сейчас:',100,bY+96,820,38);x.font='900 40px "Rubik", sans-serif';x.fillText('112',100,yy+14);x.font='400 28px "Rubik", sans-serif';x.fillText('экстренные службы',200,yy+12);x.font='900 40px "Rubik", sans-serif';x.fillText('8 800 333-44-34',100,yy+70);x.font='400 26px "Rubik", sans-serif';x.fillText('телефон доверия: бесплатно, круглосуточно',100,yy+110);}
      /* 25 words of support */
      {const x=P[25];frame9(x,25,'Слова поддержки','прочитай, когда трудно');const W9=['Ты не сломалась. Сломалось сердце — а его чинят.','Плакать — это ремонт, а не авария.','Хороший день не предательство.','Ты не обязана быть в порядке к понедельнику.','Тебе можно просить о помощи. Много раз.','То, что болит, значит, что ты умеешь любить.','Сегодня достаточно одной детали.'];
        let y=330;W9.forEach((w,i)=>{x.fillStyle=i%2?'#EEF3FB':'#FBFBF8';x.strokeStyle=INK9;x.lineWidth=3;x.font='600 34px "Rubik", sans-serif';const lines=Math.ceil(x.measureText(w).width/780);const hh=lines*44+40;x.fillRect(70,y,884,hh);x.strokeRect(70,y,884,hh);x.fillStyle=INK9;wrap9(x,'«'+w+'»',100,y+52,824,44);y+=hh+16;});}
      /* 26 my feelings */
      {const x=P[26];frame9(x,26,'Мои ощущения','место для записей');x.fillStyle=GRY9;x.font='400 30px "Rubik", sans-serif';wrap9(x,'Записывай, как ты. Не красиво — честно. Через 26 дней перечитаешь и увидишь, сколько уже починено.',70,330,884,40);
        let y=470;for(let k=0;k<4;k++){x.fillStyle='#2B6BF0';x.font='600 24px "IBM Plex Mono", monospace';x.fillText('день ___   как я: ☐ тяжело  ☐ так себе  ☐ легче',70,y);x.strokeStyle='#A9C7F1';x.lineWidth=3;for(let l=1;l<=3;l++){x.beginPath();x.moveTo(70,y+l*56);x.lineTo(954,y+l*56);x.stroke();}y+=230;}}
      /* 27 back cover */
      {const x=P[27];x.setTransform(x.canvas.width/1024,0,0,x.canvas.width/1024,0,0);x.fillStyle='#A9C7F1';x.fillRect(0,0,1024,1448);x.strokeStyle=INK9;x.lineWidth=8;x.strokeRect(40,40,944,1368);x.fillStyle=INK9;x.font='900 96px "Rubik", sans-serif';x.fillText('heartfix®',90,260);x.font='400 36px "Rubik", sans-serif';wrap9(x,'Готово: сердце собрано. Береги его, высыпайся и иногда проверяй заряд самоуважения (деталь №10). Гарантия действует, пока сердце снова не сможет любить. Если оно опять сломается — мы рядом.',90,350,800,46);
        x.fillStyle='#FBFBF8';x.fillRect(90,1080,420,240);x.strokeRect(90,1080,420,240);x.fillStyle=INK9;for(let i=0;i<46;i++){const w=[2,4,6,3][i%4]+(i%7===0?3:0);x.fillRect(120+i*8,1110,w,150);}x.font='600 22px "IBM Plex Mono", monospace';x.fillText('4 607001 260026',140,1300);x.font='600 26px "IBM Plex Mono", monospace';x.fillText('модель HF-01 · партия 2026',560,1300);}
      PG9.forEach((c,i)=>{if(i===0||i===NL9*2-1)return;const x=c.getContext('2d');x.save();x.setTransform(1,0,0,1,0,0);const lw=Math.max(4,c.width/150);x.strokeStyle='#121212';x.lineWidth=lw;x.strokeRect(lw/2,lw/2,c.width-lw,c.height-lw);x.restore();});
      PG9.forEach(c=>{if(c._tex)c._tex.needsUpdate=true;if(c._tex2)c._tex2.needsUpdate=true;});};
    
    /* book: 7 leaves, each with a front and a back page; leaf i turns around the spine (x=0) */
    const sc9=new T.Scene();sc9.add(new T.AmbientLight(0xffffff,1));const cam9=new T.PerspectiveCamera(30,1.6,0.1,60);
    const BK9=new T.Group();sc9.add(BK9);const BOOK9=new T.Group();BK9.add(BOOK9);const NS9=28,WP=1,HP=PH9/PW9;
    const texOf=(c,flip)=>{const t=new T.CanvasTexture(c);t.anisotropy=16;if(flip){t.wrapS=T.RepeatWrapping;t.repeat.x=-1;t.offset.x=1;}if(!flip)c._tex=t;else c._tex2=t;return t;};
    const LV9=[];for(let i=0;i<NL9;i++){const g=new T.PlaneGeometry(WP,HP,NS9,1);g.translate(WP/2,0,0);const col=new Float32Array(g.attributes.position.count*3).fill(1);g.setAttribute('color',new T.BufferAttribute(col,3));
      const fm=new T.MeshBasicMaterial({map:texOf(PG9[i*2]),side:T.FrontSide,vertexColors:true});const bm=new T.MeshBasicMaterial({map:texOf(PG9[i*2+1],true),side:T.BackSide,vertexColors:true});
      const a=new T.Mesh(g,fm),b=new T.Mesh(g,bm);const lg=new T.Group();lg.add(a,b);BOOK9.add(lg);LV9.push({g,lg,u:-1,base:g.attributes.position.array.slice()});}
    PG9.forEach(c=>{if(c._tex2)c._tex2.needsUpdate=true;});
    if(!PG9[1]._tex){PG9[1]._tex=new T.CanvasTexture(PG9[1]);PG9[1]._tex.anisotropy=16;}C2BK(PG9[0]._tex,PG9[1]._tex,PG9[2]._tex);
    const SHT9=ctex(256,256,(x,w,h)=>{const g=x.createRadialGradient(w/2,h/2,10,w/2,h/2,w/2);g.addColorStop(0,'rgba(18,18,18,0.42)');g.addColorStop(0.6,'rgba(18,18,18,0.2)');g.addColorStop(1,'rgba(18,18,18,0)');x.clearRect(0,0,w,h);x.fillStyle=g;x.fillRect(0,0,w,h);});const SHD9=new T.Mesh(new T.PlaneGeometry(2.7,HP*1.35),new T.MeshBasicMaterial({map:SHT9,transparent:true,depthWrite:false}));SHD9.position.set(0.05,-0.06,-0.05);BOOK9.add(SHD9);
    const HTX9=ctex(512,512,(x,w,h)=>{x.clearRect(0,0,w,h);x.strokeStyle='rgba(18,18,18,0.85)';x.lineWidth=5;x.beginPath();for(let k=-h;k<w;k+=22){x.moveTo(k,h);x.lineTo(k+h,0);}x.stroke();});HTX9.wrapS=HTX9.wrapT=T.RepeatWrapping;HTX9.repeat.set(4,4*HP/2);const HSH9=new T.Mesh(new T.PlaneGeometry(2*WP,HP),new T.MeshBasicMaterial({map:HTX9,transparent:true,depthWrite:false,opacity:0.55}));HSH9.position.set(0.045,-0.055,-0.03);BOOK9.add(HSH9);
        const bend9=(L,u,zOff)=>{if(Math.abs(L.u-u)<1e-4&&L.z===zOff)return;L.u=u;L.z=zOff;const pos=L.g.attributes.position.array,col=L.g.attributes.color.array,base=L.base;const ds=WP/NS9;const a0=u*Math.PI,b=Math.sin(u*Math.PI)*0.85;
      const X=[],Z=[],S=[];let x=0,z=0;for(let j=0;j<=NS9;j++){const s=j/NS9;X.push(x);Z.push(z);const ph=Math.min(Math.PI,Math.max(0,a0+b*s*(1-u*0.4)-(u>0.5?b*0.3*s:0)));S.push(ph);x+=Math.cos(ph)*ds;z+=Math.sin(ph)*ds;}
      for(let k=0;k<pos.length/3;k++){const bx=base[k*3];const j=Math.round(bx/ds);pos[k*3]=X[j];pos[k*3+2]=Z[j]+zOff;const sh=1-0.28*Math.sin(S[j])*Math.sin(u*Math.PI);col[k*3]=col[k*3+1]=col[k*3+2]=sh;}
      L.g.attributes.position.needsUpdate=true;L.g.attributes.color.needsUpdate=true;L.g.computeBoundingSphere();};
    let c9cv=document.getElementById('hf3d7');let R9=null;
    const mkR9=()=>{if(!c9cv)return null;let r=null;try{r=new T.WebGLRenderer({canvas:c9cv,antialias:true,alpha:true});r.setPixelRatio(window.hfLite?1:Math.min(1.5,window.devicePixelRatio||1));r.setClearColor(0x000000,0);}catch(err){r=null;}return r;};
    this._R9=R9;const cl9=(v)=>Math.min(1,Math.max(0,v));const e9=(q)=>q<0.5?4*q*q*q:1-Math.pow(-2*q+2,3)/2;
    const SPN9=['обложка','стр. 1–2 · комплектация','стр. 3–4 · шаг 1','стр. 5–6 · шаги 2–3','стр. 7–8 · шаги 4–5','стр. 9–10 · шаги 6–7','стр. 11–12 · шаги 8–9','стр. 13–14 · шаги 10–11','стр. 15–16 · шаги 12–13','стр. 17–18 · шаги 14–15','стр. 19–20 · шаг 16 и модуль','стр. 21–22 · детали модуля','стр. 23–24 · подключение и неполадки','стр. 25–26 · гарантия и финал','задняя обложка'];
    let c9bound=false,c9k=-1;const F0=0.06,F1=0.94;
    const goSpread9=(sec,k)=>{this._bkT=Math.max(0,Math.min(NL9,k));this._bkSide=-1;};
    /* one step: on a phone the open spread is read page by page (left, then right) */
    this._bkStep=(dir)=>{const mob=!!(c9cv&&c9cv.clientWidth<620);const cur=Math.round(this._bkT||0);if(mob&&cur>0&&cur<NL9){const sd=this._bkSide||-1;if(dir>0&&sd<0){this._bkSide=1;return;}if(dir<0&&sd>0){this._bkSide=-1;return;}}const nk=Math.max(0,Math.min(NL9,cur+dir));if(nk===cur)return;this._bkT=nk;this._bkSide=dir>0?-1:1;};
    const bind9=(sec)=>{if(c9bound&&sec.dataset.c7b)return;c9bound=true;sec.dataset.c7b='1';const pv=sec.querySelector('.c7-prev'),nx=sec.querySelector('.c7-next');if(pv)pv.addEventListener('click',()=>this._bkStep(-1));if(nx)nx.addEventListener('click',()=>this._bkStep(1));
      const dots=sec.querySelector('.c7-dots');if(dots){dots.innerHTML='';SPN9.forEach((n,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',n);b.addEventListener('click',()=>goSpread9(sec,i));dots.appendChild(b);});}
      sec.firstElementChild.addEventListener('click',(ev)=>{if(ev.target.closest('button,a'))return;const r=c9cv.getBoundingClientRect();const mid=r.left+r.width*parseFloat(sec.dataset.c7mid||'0.5');this._bkStep(ev.clientX>mid?1:-1);});};
    /* the booklet now opens as a viewer from chapter 02 (button, click on the 3D booklet) and from the menu links */
    {let lastF=null,wheelT=0;const BKE=()=>document.getElementById('ch-07');
      const setOpen=(on,k)=>{const bk=BKE();const c2=document.getElementById('ch-02');if(!bk||!c2)return;
        if(on){const st=c2.firstElementChild&&c2.querySelector(':scope>div[data-bt-style]')||c2;const r=c2.getBoundingClientRect();const sh=st.getBoundingClientRect().height||window.innerHeight;if(r.top>60||r.bottom<sh+40){window.scrollTo({top:window.scrollY+r.top-56+(r.height-sh)*0.97,behavior:'auto'});}
          this._bkOpen=1;this._bkF=0;this._bkT=k==null?1:k;this._bkSide=-1;this._bkSx=0;lastF=document.activeElement;bk.classList.add('open');bk.setAttribute('aria-hidden','false');c2.classList.add('c2-bk-on');document.documentElement.classList.add('hf-bk-open');setTimeout(()=>{const x=BKE()&&BKE().querySelector('.bk-x');if(x)x.focus({preventScroll:true});},80);}
        else{bk.classList.remove('open');bk.setAttribute('aria-hidden','true');c2.classList.remove('c2-bk-on');document.documentElement.classList.remove('hf-bk-open');setTimeout(()=>{const e=BKE();if(!e||!e.classList.contains('open'))this._bkOpen=0;},500);if(lastF&&lastF.focus)lastF.focus({preventScroll:true});}};
      this._bkSet=setOpen;
      {const hvE=()=>document.querySelector('#ch-02 .hv');let hvLast=null;
        const setHv=(on)=>{const hv=hvE(),c2=document.getElementById('ch-02');if(!hv||!c2)return;if(on){if(this._bkOpen)setOpen(false);const top=c2.getBoundingClientRect().top+scrollY;if(Math.abs(c2.getBoundingClientRect().top)>4&&c2.getBoundingClientRect().bottom<innerHeight){}
            {const st=hv.parentElement;const r=st.getBoundingClientRect();const hh=56;if(Math.abs(r.top-hh)>2&&r.top<innerHeight)window.scrollBy({top:r.top-hh,behavior:'auto'});}this._hvOpen=1;hvLast=document.activeElement;hv.classList.add('open');hv.setAttribute('aria-hidden','false');c2.classList.add('c2-hv-on');this._hvLid(1);setTimeout(()=>{const b=hv.querySelector('.hv-x');if(b)b.focus({preventScroll:true});},60);}
          else{this._hvOpen=0;hv.classList.remove('open');hv.setAttribute('aria-hidden','true');c2.classList.remove('c2-hv-on');if(hvLast&&hvLast.focus)try{hvLast.focus({preventScroll:true});}catch(e){}}};
        this._hvSet=setHv;
        document.addEventListener('click',(ev)=>{const a=ev.target.closest('[data-heart]');if(a){ev.preventDefault();setHv(true);return;}if(ev.target.closest('#ch-02 .hv-x')){setHv(false);return;}const lb=ev.target.closest('#ch-02 .hv-lid');if(lb){const v=this._hvLid();lb.querySelector('span').textContent=v>0.5?'Закрыть люк':'Открыть люк';lb.setAttribute('aria-pressed',String(v>0.5));}});
        document.addEventListener('keydown',(ev)=>{if(this._hvOpen&&ev.key==='Escape')setHv(false);});
        const cvE=()=>document.getElementById('hf3d2');const pts=new Map();let dr=null,pin=null;const zc=(v)=>Math.max(0.55,Math.min(1.5,v));
        document.addEventListener('pointerdown',(e)=>{if(!this._hvOpen||e.target!==cvE())return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});try{e.target.setPointerCapture(e.pointerId);}catch(er){}
          if(pts.size===2){const [a,b]=[...pts.values()];pin={d:Math.hypot(a.x-b.x,a.y-b.y)||1,z:hvZoomT};dr=null;}else dr={x:e.clientX,y:e.clientY,yw:hvYawT,pt:hvPitchT};this._hvDrag=1;hvAuto=false;e.preventDefault();});
        document.addEventListener('pointermove',(e)=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pin&&pts.size>=2){const [a,b]=[...pts.values()];hvZoomT=zc(pin.z*pin.d/(Math.hypot(a.x-b.x,a.y-b.y)||1));return;}if(!dr)return;hvYawT=dr.yw+(e.clientX-dr.x)*0.011;hvPitchT=Math.max(-0.7,Math.min(0.7,dr.pt+(e.clientY-dr.y)*0.007));});
        const up=(e)=>{pts.delete(e.pointerId);if(pts.size<2)pin=null;if(!pts.size){dr=null;this._hvDrag=0;}};document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);
        document.addEventListener('wheel',(e)=>{if(!this._hvOpen||e.target!==cvE())return;e.preventDefault();hvZoomT=zc(hvZoomT*Math.exp(e.deltaY*0.0012));},{passive:false});}
      document.addEventListener('click',(ev)=>{const bk=BKE();if(bk&&bk.classList.contains('open')){if(ev.target.closest('.bk-x'))setOpen(false);return;}const a=ev.target.closest('[data-book],a[href="#ch-07"]');if(!a)return;ev.preventDefault();setOpen(true);});
      document.addEventListener('wheel',(ev)=>{const bk=BKE();if(!bk||!bk.classList.contains('open'))return;ev.preventDefault();const n=performance.now();if(n-wheelT<420||Math.abs(ev.deltaY)<8)return;wheelT=n;this._bkStep(ev.deltaY>0?1:-1);},{passive:false});
      document.addEventListener('keydown',(ev)=>{const bk=BKE();if(!bk||!bk.classList.contains('open'))return;if(ev.key==='Escape'){setOpen(false);}else if(ev.key==='ArrowRight'){ev.preventDefault();this._bkStep(1);}else if(ev.key==='ArrowLeft'){ev.preventDefault();this._bkStep(-1);}else if(ev.key==='Tab'){const f=[...bk.querySelectorAll('button:not([disabled])')];if(!f.length)return;const i=f.indexOf(document.activeElement);if(ev.shiftKey&&i<=0){ev.preventDefault();f[f.length-1].focus();}else if(!ev.shiftKey&&i===f.length-1){ev.preventDefault();f[0].focus();}}});
      if(location.hash==='#ch-07')setTimeout(()=>setOpen(true),400);}
    this._c7prep=()=>{if(c7ready)return;c7ready=true;c7thumbs();drawPages9(0);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>drawPages9());};
    this._c7=(t)=>{if(!this._bkOpen)return;if(!c7ready)this._c7prep();{const cn=document.getElementById('hf3d7');if(cn&&cn!==c9cv){c9cv=cn;if(R9){try{R9.dispose();}catch(e){}}R9=null;}}if(!R9){R9=mkR9();this._R9=R9;if(!R9)return;hfWarmR(R9,()=>[[sc9,cam9]]);}const sec=document.getElementById('ch-07');if(!sec)return;bind9(sec);
      const r=c9cv.getBoundingClientRect();const W=Math.round(r.width),H=Math.round(r.height);if(!W||!H)return;if(W!==this._c9w||H!==this._c9h){this._c9w=W;this._c9h=H;R9.setSize(W,H,false);}
      {const tg=Math.max(0,Math.min(NL9,this._bkT||0));if(this._bkF==null)this._bkF=0;const dF=tg-this._bkF;this._bkF+=Math.sign(dF)*Math.min(Math.abs(dF),Math.max(0.03,Math.abs(dF)*0.09));}const p=1;const raw=this._bkF;const k0=Math.floor(raw);const fr=raw-k0;const f=Math.min(NL9,k0+e9(fr));
      const k=Math.min(NL9,Math.round(f));const st9=this.state||{};const sl9=st9.sel!=null?st9.sel:0;if(sl9!==pSel9)drawPages9(sl9);if(k!==c9k){c9k=k;const lab=sec.querySelector('.c7-lab');if(lab)lab.textContent=SPN9[k];sec.querySelectorAll('.c7-dots button').forEach((b,i)=>b.classList.toggle('on',i===k));const pv=sec.querySelector('.c7-prev'),nx=sec.querySelector('.c7-next');if(pv)pv.disabled=k===0;if(nx)nx.disabled=k===NL9;}
      const ph=f<0.5?'closed':(f>NL9-0.5?'back':'open');if(sec.getAttribute('data-ph')!==ph)sec.setAttribute('data-ph',ph);
      LV9.forEach((L,i)=>{const u=cl9(f-i);const z=u<0.5?(NL9-1-i)*0.003:i*0.003;bend9(L,u,z);});
      /* book pose: rises from lying flat, opens, closes at the end */
      const lwp=parseFloat(getComputedStyle(sec).paddingLeft)||0;const cE=sec.querySelector('.c7-ctrl');const MB9=W<620;const iE0=sec.querySelector('.c7-intro');let yb=(cE?cE.getBoundingClientRect().top-r.top:H-80)-16;if(W<900&&ph==='closed'&&iE0)yb=Math.min(yb,iE0.getBoundingClientRect().top-r.top-12);const yt=W<900?92:104;const x0=W<900?10:lwp+30,x1=W<900?W-10:W-40;const d9=raw-Math.round(raw);const sdT=MB9&&k>0&&k<NL9&&Math.abs(raw-Math.round(raw))<0.02?(this._bkSide||-1):0;this._bkSx=(this._bkSx||0)+(sdT-(this._bkSx||0))*0.12;const sd9=this._bkSx;const aw=x1-x0,ah=yb-yt;
      const open=cl9(f)*(1-cl9(f-(NL9-1)));const intro=e9(cl9(p/F0));const vis=Math.max(HP*1.24*H/ah*(1+0.1*(1-cl9(f))),(MB9?WP*1.16:(2*WP*1.2)*Math.max(0.55,open))*H/aw);const dist=vis/(2*Math.tan(15*Math.PI/180));
      const iE=sec.querySelector('.c7-intro');const ir=iE?iE.getBoundingClientRect():null;const cxC=W>=900&&ir&&ir.width?(ir.right-r.left+x1)/2:(x0+x1)/2;const cl1=cl9(f)*(1-0)-0;const cxO=(x0+x1)/2;const cx=cxO+(cxC-cxO)*(1-cl9(f*1.4)),cy=(yt+yb)/2;const visW=vis*W/H;const ox=(cx/W-0.5)*visW,oy=-((cy/H)-0.5)*vis;const sx9=sd9*WP/2*open;cam9.position.set(-ox+sx9,-oy,dist);cam9.lookAt(-ox+sx9,-oy,0);cam9.aspect=W/H;cam9.updateProjectionMatrix();
      const shift=-(WP/2)*(1-cl9(f))+(WP/2)*cl9(f-(NL9-1));BOOK9.position.x=shift;BK9.rotation.set(-0.22-(1-intro)*0.5-(1-cl9(f))*0.12+Math.sin(t*0.6)*0.015,(1-intro)*0.35-(1-cl9(f))*0.18+Math.sin(t*0.4)*0.03*(1-open*0.5),(1-intro)*0.08);BK9.position.y=(1-intro)*-0.3;
      SHD9.scale.x=0.5+0.5*open;SHD9.position.x=(1-cl9(f))*(WP/2)-cl9(f-(NL9-1))*(WP/2);HSH9.scale.x=0.5+0.5*open;HSH9.position.x=SHD9.position.x+0.045;
      sec.dataset.c7mid=String(((cx+0)/W).toFixed(3));
      R9.setScissorTest(false);R9.setViewport(0,0,W,H);R9.setClearColor(0,0);R9.clear();R9.render(sc9,cam9);};
    /* chapter 08 «Целое»: close-up of the stitched scar, pull back to the whole beating heart; its 26 parts circle it like a halo */
    const scA=new T.Scene();const amA=new T.AmbientLight(0xffffff,0.55);scA.add(amA);{const d=new T.DirectionalLight(0xffffff,0.95);d.position.set(3,4,6);scA.add(d);const d2=new T.DirectionalLight(0xffffff,0.35);d2.position.set(-5,1,3);scA.add(d2);}
    const camA=new T.PerspectiveCamera(30,1.6,0.05,80);
    const hOA=[];heart.traverse(o=>hOA.push(o));const HA=ownMats(heart.clone(true));const hCA=[];HA.traverse(o=>hCA.push(o));const twA=(o)=>hCA[hOA.indexOf(o)];
    {const hg=twA(hinge);if(hg)hg.rotation.x=0;const cr=twA(crack);if(cr)cr.visible=false;sockets.forEach(o=>{const l=twA(o.led);if(l)l.material.color.set('#2B6BF0');});}
    const STA=stitches.map(twA);STA.forEach(s=>{if(s)s.scale.setScalar(1.25);});
    const HLD=new T.Group();scA.add(HLD);HLD.add(HA);HA.rotation.set(0.05,0.62,0.12);
    /* the 16 base parts + the module cartridge, as a slow halo */
    const HALO=new T.Group();scA.add(HALO);
    const HPA=parts.map((pp,i)=>{const c=ownMats(pp.clone(true));c.position.set(0,0,0);c.rotation.set(0,0,0);c.scale.set(1,1,1);const w=new T.Group();w.add(c);const bb=new T.Box3().setFromObject(w);const sz=bb.getSize(V3(0,0,0)),ct=bb.getCenter(V3(0,0,0));c.position.sub(ct);w.userData.fit=1/Math.max(sz.x,sz.y,sz.z,0.01);HALO.add(w);return w;});
    {const c=ownMats(CT.clone(true));c.position.set(0,0,0);c.quaternion.identity();c.scale.setScalar(1);const w=new T.Group();w.add(c);const bb=new T.Box3().setFromObject(w);const sz=bb.getSize(V3(0,0,0)),ct=bb.getCenter(V3(0,0,0));c.position.sub(ct);w.userData.fit=1.4/Math.max(sz.x,sz.y,sz.z,0.01);HALO.add(w);HPA.push(w);}
    const cAcv=document.getElementById('hf3d8');let RA=null;
    const mkRA=()=>{if(!cAcv)return null;let r=null;try{r=new T.WebGLRenderer({canvas:cAcv,antialias:true,alpha:true});r.setPixelRatio(window.hfLite?1:Math.min(1.5,window.devicePixelRatio||1));r.setClearColor(0x000000,0);}catch(err){r=null;}return r;};
    this._RA=RA;const clA=(v)=>Math.min(1,Math.max(0,v));const eA=(q)=>q<0.5?4*q*q*q:1-Math.pow(-2*q+2,3)/2;
    const scarW=V3(0,0,0),scarN=V3(0,0,0),hcW=V3(0,0,0),cpA=V3(0,0,0),lkA=V3(0,0,0),cpB=V3(0,0,0),lkB=V3(0,0,0);let lineOn=-1;
    this._c8=(t)=>{if(!RA){if(!hfNear('ch-x8'))return;RA=mkRA();this._RA=RA;if(!RA)return;hfWarmR(RA,()=>[[scA,camA]]);}const sec=document.getElementById('ch-x8');if(!sec)return;const sr=sec.getBoundingClientRect();const vh=window.innerHeight||800;if(sr.bottom<0||sr.top>vh)return;
      const r=cAcv.getBoundingClientRect();const W=Math.round(r.width),H=Math.round(r.height);if(!W||!H)return;if(W!==this._cAw||H!==this._cAh){this._cAw=W;this._cAh=H;RA.setSize(W,H,false);}
      const p=clA((56-sr.top)/Math.max(1,sr.height-r.height));
      const li=p<0.2?0:(p<0.42?1:(p<0.64?2:(p<0.82?3:4)));if(String(li)!==sec.getAttribute('data-ph')){sec.setAttribute('data-ph',String(li));}
      if(li!==lineOn){sec.querySelectorAll('.c8-l').forEach((el,i)=>{el.classList.toggle('on',i===li);el.classList.toggle('out',i<li);});lineOn=li;}
      const pg=sec.querySelector('.c8-prog i');if(pg)pg.style.width=(p*100).toFixed(1)+'%';
      /* heart sits a bit above centre, leaving room for the line of text */
      const lwp=parseFloat(getComputedStyle(sec).paddingLeft)||0;const HS=1;const beatOn=p>0.2;const bt=1+(beatOn?0.035:0.008)*Math.pow(Math.max(0,Math.sin(t*(beatOn?5.2:1.4))),8);
      HA.scale.setScalar(HS*bt);HA.position.set(0,-0.67,0);HLD.rotation.y=Math.sin(t*0.25)*0.08+eA(clA((p-0.2)/0.5))*0.35;HLD.updateMatrixWorld(true);
      const s=STA[2]||STA[0];s.getWorldPosition(scarW);HA.getWorldPosition(hcW);hcW.y+=0.67*HS;scarN.copy(scarW).sub(hcW).normalize();
      /* camera: from a close-up on the scar to the full view */
      const pull=eA(clA((p-0.06)/0.36));const fin0=eA(clA((p-0.82)/0.1));const fov=30;const tn=Math.tan(fov/2*Math.PI/180);
      const Vh=Math.max(9.2,9.2*1.55/(W/H))*(1+0.12*fin0);const fullDist=Vh/(2*tn);
      cpA.copy(scarW).addScaledVector(scarN,2.4);cpA.y+=0.1;lkA.copy(scarW);
      lkB.set(hcW.x-(lwp/2)*(Vh/H),hcW.y-0.1*Vh-fin0*0.06*Vh,hcW.z);cpB.set(lkB.x,lkB.y+0.3,lkB.z+fullDist);
      camA.position.lerpVectors(cpA,cpB,pull);const lk=lkA.clone().lerp(lkB,pull);camA.fov=fov;camA.aspect=W/H;camA.updateProjectionMatrix();camA.lookAt(lk);
      /* halo appears with line 3 */
      const hal=clA((p-0.42)/0.16);const R0=2.9;HPA.forEach((w,i)=>{const n=HPA.length;const k=clA(hal*1.6-i/n*0.6);w.visible=k>0.001;if(!w.visible)return;const a=i/n*Math.PI*2+t*0.12;const rr=R0*(0.6+0.4*eA(k));w.position.set(hcW.x+Math.cos(a)*rr*1.12,hcW.y+Math.sin(a)*rr*0.62,hcW.z+Math.sin(a)*0.9);const sz=(i===n-1?0.8:0.56)*eA(k);w.scale.setScalar(Math.max(0.0001,w.userData.fit*sz));w.rotation.set(0.25,t*0.4+i,0.1);});
      const fin=fin0;sec.firstElementChild.style.backgroundColor=fin>0.5?'#F3F6FC':'';
      RA.setScissorTest(false);RA.setViewport(0,0,W,H);RA.setClearColor(0,0);RA.clear();RA.render(scA,camA);};
    /* chapter 09 «Вопросы»: questions become a chat with the service centre */
    /* chapter 10 «Заказ»: configurator; buy buttons elsewhere on the page preset it */
    const OBASE=4490,OWRAP=290,ODEL=[390,290,0],ODELN=['курьер по Москве','почта по России','самовывоз'];
    const rubO=(v)=>String(v).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' ₽';
    /* chapter 08 (shown as 07) «Вопросы»: a real support bot.
       Local engine: understands typos and the wrong keyboard layout, knows the product; works everywhere (also in the zip).
       In the Claude artifact it can also ask Claude (capability "sample") for free-text questions; the local engine stays the fallback.
       Crisis words are always handled locally first, with real help lines. */
    const FAQ9=[['Сколько идёт доставка?','delivery'],['Сколько стоит?','price'],['Можно подарить?','gift'],['Какой модуль мне нужен?','module'],['Можно собрать быстрее?','faster'],['Потеряла деталь','lost'],['Как вернуть?','ret'],['Мне сейчас плохо','sad']];
    const MODS9=OBJS.map((o,i)=>o.mod+' — '+o.sit+', '+rub(MPR[i]));
    const KB9={
      hello:{k:['привет','здравствуй','здрасьте','добрый день','добрый вечер','доброе утро','хай','салют','хелло','ку'],a:'Привет! Я оператор сервисного центра heartfix. Спроси что угодно своими словами — про набор, модули, доставку или если тебе сейчас непросто.',n:['what','price','module']},
      thanks:{k:['спасибо','благодарю','спс','пасиб','сенкс','thanks'],a:'Всегда пожалуйста. Если появится ещё вопрос — я здесь, 24/7.',n:['order','psy']},
      bye:{k:['пока','до свидания','увидимся','всего доброго'],a:'Береги себя. Одна деталь в день — и всё получится.',n:[]},
      how_are:{k:['как дела','как ты','как поживаешь'],a:'У меня всё по графику: чиню сердца по одной детали в день. А у тебя как? Если честно — можно и «плохо».',n:['sad','what']},
      what:{k:['что такое','что это','heartfix','хартфикс','что за набор','зачем','для чего','что внутри','комплект','набор'],a:'heartfix HF-01 — ремкомплект для разбитого сердца: 16 деталей базы и модуль на 10 деталей под твою историю. Каждая деталь — маленькое действие на один день: выспаться, написать подруге, выйти погулять. За 26 дней сердце снова целое.',n:['how','price','module']},
      how:{k:['как работает','как пользоваться','как собирать','сборка','по одной','одна в день','26 дней','сколько дней','как устроено','с чего начать'],a:'Каждый день — одна деталь: открываешь инструкцию, делаешь маленький шаг и ставишь деталь в сердце. Сначала 16 деталей базы, с 17-го дня — модуль. Пропущенный день не сгорает, просто продолжай со следующей.',n:['book','faster','bad']},
      price:{k:['цена','цены','стоит','скок','скока','скоко','сколько','по чем','сколько стоит','стоимость','почем','денег','рублей','дорого','скидка','прайс'],a:'Базовый набор — '+rub(OBASE)+'. Модули — от '+rub(Math.min(...MPR))+' до '+rub(Math.max(...MPR))+'. Второй модуль — со скидкой 20%. Подарочная упаковка — '+rub(OWRAP)+'. Запасные детали — от 99 ₽.',n:['module','delivery','order']},
      delivery:{k:['доставка','доставить','доставите','привезете','привезти','курьер','почта','срок','когда придет','самовывоз','отправка','отправите'],a:'По Москве курьером за 1–2 дня — '+rub(ODEL[0])+'. По России почтой 3–7 дней — '+rub(ODEL[1])+'. Самовывоз бесплатно. Упакуем так, что никто не догадается, что внутри.',n:['pay','gift','order']},
      pay:{k:['оплата','оплатить','платить','карта','картой','наличные','наличными','сбп','рассрочка','долями'],a:'Оплатить можно картой или через СБП на шаге заказа, а при курьерской доставке — и при получении.',n:['delivery','order']},
      gift:{k:['подарок','подарить','в подарок','подруге','сестре','маме','другу','открытка','сюрприз'],a:'Да! Выбери «в подарок»: положим открытку, уберём чек, а модуль получатель выберет сам — по QR-коду в коробке. Упаковка — '+rub(OWRAP)+'.',n:['price','order']},
      module:{k:['модуль','модули','какой выбрать','какой модуль','подобрать','не знаю какой','что выбрать','картридж','ситуация'],a:'Модуль — 10 деталей под твою историю. Есть шесть: '+MODS9.join('; ')+'. Не знаешь, какой — в главе 04 есть подбор: выбери, что случилось.',n:['two','price','order']},
      m0:{k:['расстались','расстался','рассталась','бросил','бросила','бывший','бывшего','парень','расставание','развод','разлюбил','изменил'],a:'Тогда тебе модуль '+OBJS[0].mod+' — '+rub(MPR[0])+'. Цель: '+OBJS[0].goal+' Важно: написать бывшему — откат на 3 детали.',n:['order','sad']},
      m1:{k:['поссорились','ссора','подруга','подругой','лучшая подруга','друг предал'],a:'Подойдёт модуль '+OBJS[1].mod+' — '+rub(MPR[1])+'. Цель: '+OBJS[1].goal,n:['order','sad']},
      m2:{k:['умер','умерла','смерть','похороны','утрата','потеряла близкого','бабушка','дедушка','горе','скончался'],a:'Мне очень жаль. Для этого есть модуль '+OBJS[2].mod+' — '+rub(MPR[2])+'. '+OBJS[2].goal+' И если тяжело — с горем правда лучше не оставаться одной: психолог heartfix рядом.',n:['psy','order']},
      m3:{k:['питомец','кот','кошка','собака','пес','щенок','котик','хомяк','попугай'],a:'Сочувствую. Модуль '+OBJS[3].mod+' — '+rub(MPR[3])+'. '+OBJS[3].goal,n:['order','sad']},
      m4:{k:['переезд','переехала','переехал','новый город','одна в городе','никого не знаю','другой город'],a:'Для этого модуль '+OBJS[4].mod+' — '+rub(MPR[4])+'. Цель: '+OBJS[4].goal,n:['order','sad']},
      m5:{k:['уволили','увольнение','провал','не поступила','не поступил','экзамен','завалила','работа','ничего не получается','неудача'],a:'Тогда модуль '+OBJS[5].mod+' — '+rub(MPR[5])+'. Цель: '+OBJS[5].goal+' Главная ловушка — сказать себе «я ничего не умею».',n:['order','sad']},
      two:{k:['два модуля','несколько','сразу всё','все сразу','второй модуль','много всего'],a:'Можно взять два модуля: база одна на всех, второй картридж встанет после первого. На второй модуль — скидка 20%.',n:['price','order']},
      faster:{k:['быстрее','ускорить','побыстрее','за вечер','сразу все детали','за один день','за неделю'],a:'Нет: винт «время» задаёт темп сам — одна деталь в день. А вот медленнее можно: пропущенный день не сгорает.',n:['how','bad']},
      lost:{k:['потеряла','потерял','потерялась','сломала','сломал','сломалась','пропала деталь','запасная','запаска','нет детали'],a:'Не страшно: запасные — от 99 ₽, список в магазине. Привезём за 1–2 дня, начинать сначала не нужно.',n:['shop','ret']},
      ret:{k:['вернуть','возврат','обмен','обменять','не подошло','не понравилось','деньги назад'],a:'В течение 14 дней, если коробка не вскрыта. Вскрытую тоже примем, если сердце всё ещё болит: просто заменим модуль.',n:['module','human']},
      guar:{k:['гарантия','гарантию','гарантии'],a:'Гарантия действует, пока сердце снова не сможет любить и радоваться. Новую потерю не покрывает — для неё есть новый модуль.',n:['ret','module']},
      p03:{k:['третья деталь','деталь 03','номер 3','03','близкий','люди в 2 ночи','одной ставить','одна не могу'],a:'Деталь №03 «Люди в 2 ночи» ставит кто-то из близких: позвонить или написать — это и есть установка. В одиночку она не встаёт, так задумано.',n:['psy','how']},
      bad:{k:['откат','плохой день','сорвалась','сорвался','написала бывшему','позвонила бывшему','все сначала','регресс'],a:'Откат — не поломка. Поставленные детали остаются на месте, прогресс просто проседает на время. Продолжай со следующей детали завтра.',n:['sad','psy']},
      tears:{k:['плакать','плачу','слезы','реву','ревела'],a:'Плакать можно. Корпус водонепроницаемый, слёзы — смазка, а не поломка. Сборка от них не останавливается.',n:['sad','psy']},
      book:{k:['инструкция','инструкцию','инструкции','книжка','буклет','шаги'],a:'Инструкция лежит в коробке — 26 шагов, по одному на день. Можно полистать её прямо сейчас.',n:['how'],act:['book']},
      shop:{k:['магазин','купить деталь','отдельно','отдельные детали','каталог'],a:'Все наборы, модули и запасные детали — в магазине.',n:['price'],act:['shop']},
      order:{k:['заказать','оформить','купить','хочу набор','беру','оформление','заказ'],a:'Отлично! Собери свой набор в главе 09: база, модуль, упаковка и доставка — цена посчитается сама.',n:['delivery','pay'],act:['order']},
      human:{k:['оператор','человек','живой человек','позвонить','телефон','связаться','почта','email','контакты'],a:'Звони: +7 (800) 000-26-26, ежедневно 10:00–22:00, звонок бесплатный. Или пиши на help@heartfix.example.',n:['psy']},
      real:{k:['настоящий','правда','реально','это шутка','метафора','на самом деле','серьезно'],a:'heartfix — метафора: в коробке не настоящие запчасти, а 26 маленьких шагов, которые правда помогают. Это учебный проект, но шаги в нём — настоящие.',n:['what','psy']},
      psy:{k:['психолог','психотерапевт','терапевт','специалист','заменяет психолога','консультация','поговорить с кем'],a:'heartfix не заменяет психолога — но у нас он есть. Психолог heartfix проводит бесплатную первую консультацию 30 минут для всех, у кого есть набор. Хочешь — запишу прямо здесь.',n:[],act:['psy']},
      sad:{k:['плохо','грустно','больно','тяжело','одиноко','не могу','тоскливо','депрессия','разбито','пусто','устала','сил нет','никому не нужна','помогите','помоги'],a:'Мне жаль, что тебе сейчас так. Это нормально — чувствовать плохо, когда что-то сломалось. Можно начать с маленького: стакан воды, тёплый душ, написать одному близкому человеку. А если хочется поговорить со специалистом — психолог heartfix рядом.',n:[],act:['psy']},
    };
    const CRISIS9=['не хочу жить','не хочется жить','покончить с собой','покончу','суицид','самоубийств','убить себя','убью себя','умереть хочу','хочу умереть','лучше бы меня не было','вскрыть вены','порезать себя','режу себя','причинить себе','навредить себе','повеситься','спрыгнуть'];
    const CRISIS_A='Мне очень важно, что ты это написала. Ты не одна. Пожалуйста, позвони прямо сейчас: 112 — если есть опасность; 8 800 333-44-34 — единый телефон доверия, бесплатно и круглосуточно; 8 800 600-31-41 — кризисная линия, круглосуточно. И если можешь — напиши или позвони кому-то близкому и скажи, что тебе плохо.';
    const EN9='qwertyuiop[]asdfghjkl;\'zxcvbnm,.`',RU9='йцукенгшщзхъфывапролджэячсмитьбюё';
    const lay9=(s)=>s.replace(/[a-z\[\];',.`]/g,c=>{const i=EN9.indexOf(c);return i<0?c:RU9[i];});
    const norm9=(s)=>{s=s.toLowerCase().replace(/ё/g,'е');const lat=(s.match(/[a-z]/g)||[]).length,cyr=(s.match(/[а-я]/g)||[]).length;if(lat>cyr&&!/heartfix|thanks|email/.test(s))s=lay9(s).replace(/ё/g,'е');return s.replace(/[^a-zа-я0-9 ]+/g,' ').replace(/\s+/g,' ').trim();};
    const lev9=(a,b)=>{const m=a.length,n=b.length;if(!m)return n;if(!n)return m;let p=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c;}return p[n];};
    /* one word of a key matches a word of the message: same stem, small typos allowed */
    const wm9=(w,k)=>{if(w===k)return 1;if(k.length<=3)return w===k||(w.startsWith(k)&&w.length<=k.length+2)?1:0;const st=k.slice(0,Math.max(4,k.length-2));const tol=st.length>=7?2:(st.length>=5?1:0);if(w.length>=st.length&&lev9(w.slice(0,st.length),st)<=tol)return 1;const tl2=k.length>=8?2:(k.length>=5?1:0);if(w.length>=4&&Math.abs(w.length-k.length)<=tl2&&lev9(w,k)<=tl2)return 1;return 0;};
    const km9=(ws,key)=>{const kw=key.split(' ');let at=-1,ex=true;for(const k of kw){const j=ws.findIndex((w,ix)=>ix>at&&wm9(w,k));if(j<0)return 0;if(ws[j]!==k)ex=false;at=j;}return (kw.length*1.2+key.length*0.04)*(ex?1.6:1);};
    const crisis9=(raw)=>{const t=norm9(raw);return CRISIS9.some(c=>t.includes(c)||km9(t.split(' '),c)>0&&c.split(' ').length>1);};
    const match9=(raw)=>{const t=norm9(raw);const ws=t.split(' ').filter(Boolean);if(!ws.length)return null;let best=null,bs=0;for(const id in KB9){let sc=0;for(const k of KB9[id].k){sc+=km9(ws,k);}if(/^m\d$/.test(id))sc*=1.15;if(sc>bs){bs=sc;best=id;}}return bs>=1?best:null;};
    const SYS9='Ты — оператор сервисного центра heartfix. heartfix HF-01 — вымышленный «ремкомплект для разбитого сердца» (учебный проект), метафора: 26 маленьких шагов-деталей, по одной в день. Отвечай по-русски, на «ты», тепло и по-человечески, коротко: 1–3 предложения, не больше 350 символов, без эмодзи, без markdown и списков. Человек может писать с опечатками или в неправильной раскладке — пойми смысл. Говори только о heartfix и о поддержке в его рамках; на посторонние темы мягко возвращай к продукту. Не придумывай цены, сроки и факты, которых нет в базе ниже. Если человеку плохо — посочувствуй, предложи маленький шаг и психолога heartfix. Если есть хоть намёк на мысли о самоубийстве или самоповреждении — без шуток дай номера: 112, 8 800 333-44-34 (единый телефон доверия), 8 800 600-31-41 (кризисная линия) и попроси связаться с близким. В самом конце ответа можешь добавить ОДИН тег действия, если он уместен: [psy] — предложить запись к психологу, [order] — перейти к заказу, [shop] — открыть магазин, [book] — открыть инструкцию.\nБАЗА:\n'+Object.keys(KB9).filter(k=>!['hello','thanks','bye','how_are'].includes(k)).map(k=>'- '+KB9[k].a).join('\n');
    let c9qb=false,c9qa=false,c9busy=false,c9flow=null,c9S=undefined,c9hist=[];const c9qq=[];
    (async()=>{try{if(window.claude&&window.claude.use){const s=await window.claude.use('sample');c9S=s||null;}else c9S=null;}catch(e){c9S=null;}})();
    const c9el=(sec,cls,html)=>{const body=sec.querySelector('.c9-body');const d=document.createElement('div');d.className='c9-m '+cls;if(html!=null)d.innerHTML=html;body.appendChild(d);body.scrollTop=body.scrollHeight;return d;};
    const ACTL={psy:'Записаться к психологу',order:'Перейти к заказу',shop:'Открыть магазин',book:'Полистать инструкцию'};
    const c9acts=(sec,box,acts,next)=>{const row=document.createElement('div');row.className='c9-acts';(acts||[]).forEach(a=>{const b=document.createElement('button');b.type='button';b.className='c9-act';b.textContent=ACTL[a];if(a==='book')b.setAttribute('data-book','');b.dataset.act=a;row.appendChild(b);});
      (next||[]).slice(0,3).forEach(id=>{const f=FAQ9.find(x=>x[1]===id);const lbl=f?f[0]:({what:'Что это такое?',how:'Как это работает?',module:'Какой модуль мне нужен?',two:'Можно два модуля?',order:'Как заказать?',pay:'Как оплатить?',bad:'А если сорвусь?',human:'Связаться с человеком',psy:'Есть психолог?',book:'Где инструкция?',shop:'Запасные детали'}[id]);if(!lbl)return;const b=document.createElement('button');b.type='button';b.className='c9-sug';b.textContent=lbl;b.dataset.q=lbl;row.appendChild(b);});
      if(row.children.length){box.appendChild(row);}};
    const c9type=(sec,txt,opts,done)=>{const op=c9el(sec,'op','<small>оператор · сервисный центр</small><span class="c9-dots" aria-label="печатает"><i></i><i></i><i></i></span>');const body=sec.querySelector('.c9-body');
      setTimeout(()=>{op.innerHTML='<small>оператор · сервисный центр</small><span class="tx"></span>';const sp=op.querySelector('.tx');let k=0;const t0=performance.now();const step=()=>{k=Math.min(txt.length,Math.max(k+1,Math.round((performance.now()-t0)/1000*120)));sp.textContent=txt.slice(0,k);body.scrollTop=body.scrollHeight;if(k<txt.length)setTimeout(step,16);else{if(opts)c9acts(sec,op,opts.act,opts.n);if(opts&&opts.cls)op.classList.add(opts.cls);body.scrollTop=body.scrollHeight;c9hist.push({role:'assistant',content:txt});if(done)done();}};step();},Math.min(1100,420+txt.length*2));};
    const c9me=(sec,txt)=>{const me=c9el(sec,'me');me.textContent=txt;c9hist.push({role:'user',content:txt});if(c9hist.length>12)c9hist=c9hist.slice(-12);};
    const c9local=(txt)=>{const id=match9(txt);if(id)return {txt:KB9[id].a,act:KB9[id].act,n:KB9[id].n,id};return {txt:'Хм, не совсем поняла. Я умею отвечать про набор, цены, модули, доставку, подарок, возврат — и могу позвать психолога, если тебе тяжело. Попробуй спросить по-другому или выбери:',n:['what','price','module'],act:[]};};
    const c9setPh=(sec,ph)=>{const i=sec.querySelector('.c9-inp');if(i)i.placeholder=ph||'напиши вопрос своими словами…';};
    const c9answer=(sec,txt)=>{
      if(c9flow){const f=c9flow;if(/^(отмена|отменить|стоп|не надо|передумала)$/i.test(norm9(txt))){c9flow=null;c9setPh(sec);c9type(sec,'Хорошо, отменила. Если передумаешь — просто напиши «психолог».',{n:['what']},c9free);return;}
        if(f.step===0){f.name=txt.trim().slice(0,40);f.step=1;c9setPh(sec,'телефон или @телеграм');c9type(sec,'Приятно познакомиться, '+f.name+'. Куда психологу написать — телефон или телеграм?',null,c9free);return;}
        if(f.step===1){f.contact=txt.trim().slice(0,60);c9flow=null;c9setPh(sec);c9type(sec,'Готово, '+f.name+'! Психолог heartfix напишет на '+f.contact+' в течение дня и предложит удобное время. Первая консультация — 30 минут, бесплатно.',{cls:'ok',n:['how','bad']},()=>{const n=c9el(sec,'note');n.textContent='Учебный проект: запись никуда не отправляется. Если тебе правда тяжело — 8 800 333-44-34, бесплатно и круглосуточно.';c9free();});return;}}
      if(crisis9(txt)){c9type(sec,CRISIS_A,{cls:'sos',act:['psy']},c9free);return;}
      const loc=c9local(txt);
      if(c9S&&!loc.id||c9S&&txt.length>60){/* ask Claude for free-form questions; the local engine answers if it fails */
        const op=c9el(sec,'op','<small>оператор · сервисный центр</small><span class="c9-dots" aria-label="печатает"><i></i><i></i><i></i></span>');const body=sec.querySelector('.c9-body');let got='';
        const msgs=[{role:'user',content:SYS9+'\n\nДиалог ниже. Ответь на последнее сообщение человека.'},{role:'assistant',content:'Поняла, отвечаю как оператор heartfix.'}].concat(c9hist.slice(-8));
        c9S(msgs,{modelTier:'quick',cache:false,onText:({text})=>{got=text;if(!op.querySelector('.tx'))op.innerHTML='<small>оператор · сервисный центр</small><span class="tx"></span>';op.querySelector('.tx').textContent=text.replace(/\[(psy|order|shop|book)\]/g,'').trim();body.scrollTop=body.scrollHeight;}})
          .then(r=>{const full=(r&&r.text)||got;const tag=(full.match(/\[(psy|order|shop|book)\]/)||[])[1];const clean=full.replace(/\[(psy|order|shop|book)\]/g,'').trim();if(!clean)throw 0;op.innerHTML='<small>оператор · сервисный центр</small><span class="tx"></span>';op.querySelector('.tx').textContent=clean;c9acts(sec,op,tag?[tag]:[],loc.id?loc.n:['price','module']);c9hist.push({role:'assistant',content:clean});body.scrollTop=body.scrollHeight;c9free();})
          .catch((e)=>{op.remove();if(e&&e.code==='not_granted')c9S=null;c9type(sec,loc.txt,loc,c9free);});return;}
      c9type(sec,loc.txt,loc,c9free);};
    const c9free=()=>{c9busy=false;const sec=document.getElementById('ch-08');if(sec&&c9qq.length){const q=c9qq.shift();c9ask(sec,q);}};
    this._c9ask=(txt)=>{const s=document.getElementById('ch-08');if(s)c9ask(s,txt);};
    const c9ask=(sec,txt)=>{txt=String(txt||'').trim();if(!txt)return;if(c9busy){c9qq.push(txt);return;}c9busy=true;c9me(sec,txt.slice(0,400));const f=FAQ9.find(x=>x[0]===txt);if(f){const ch=[...sec.querySelectorAll('.c9-chips button')].find(b=>b.textContent===txt);if(ch)ch.classList.add('asked');}setTimeout(()=>c9answer(sec,txt),250);};
    this._c9=()=>{const sec=document.getElementById('ch-08');if(!sec)return;
      if(!c9qb||!sec.dataset.c9b){c9qb=true;sec.dataset.c9b='1';const box=sec.querySelector('.c9-chips');if(box){box.innerHTML='';FAQ9.forEach((f)=>{const b=document.createElement('button');b.type='button';b.textContent=f[0];if(f[1]==='sad')b.className='sos';b.addEventListener('click',()=>c9ask(sec,f[0]));box.appendChild(b);});}
        const body=sec.querySelector('.c9-body');if(body){body.innerHTML='';c9hist=[];const hi=c9el(sec,'op','<small>оператор · сервисный центр</small><span class="tx"></span>');hi.querySelector('.tx').textContent='Привет! Я оператор сервисного центра heartfix. Пиши своими словами — даже с опечатками, я пойму. Или нажми быстрый вопрос.';c9acts(sec,hi,[],['what','price','module']);}
        body&&body.addEventListener('click',(ev)=>{const s=ev.target.closest('.c9-sug');if(s){c9ask(sec,s.dataset.q);return;}const a=ev.target.closest('.c9-act');if(!a)return;const act=a.dataset.act;
          if(act==='psy'){if(c9busy)return;c9busy=true;c9me(sec,'Хочу к психологу');c9flow={step:0};c9setPh(sec,'твоё имя');c9type(sec,'Запишу. Как к тебе обращаться? (написать «отмена» — передумать)',null,c9free);const inp=sec.querySelector('.c9-inp');if(inp)inp.focus({preventScroll:true});}
          else if(act==='order'){const o=document.getElementById('ch-10');if(o)o.scrollIntoView({behavior:'smooth'});}
          else if(act==='shop'){const l=document.querySelector('.hf-shoplink');if(l)l.click();}});
        const fm=sec.querySelector('.c9-form');if(fm){fm.addEventListener('submit',(ev)=>{ev.preventDefault();const i=fm.querySelector('.c9-inp');const v=i.value;i.value='';c9ask(sec,v);});}
        c9qa=false;}
      if(!c9qa){const r=sec.getBoundingClientRect();const vh=window.innerHeight||800;if(r.top<vh*0.45&&r.bottom>vh*0.5){c9qa=true;}}};
    let c10b=false;
    const c10calc=(sec)=>{const f=sec.querySelector('.c10-form');if(!f)return;const who=f.who.value,two=f.two.checked,wrap=f.wrap.checked;const m1=+(f.m1&&f.m1.value||0);const m2=two?+(f.m2&&f.m2.value||-1):-1;const dl=+f.del.value;
      sec.classList.toggle('gift',who==='gift');sec.classList.toggle('two',two);
      sec.querySelectorAll('.c10-mods2 input').forEach(inp=>{inp.disabled=+inp.value===m1;if(inp.disabled&&inp.checked){inp.checked=false;}});
      const L=[['Базовый набор HF-01','16 деталей · инструкция',OBASE],['Модуль '+OBJS[m1].mod,'10 деталей · картридж',MPR[m1]]];
      if(m2>=0&&m2!==m1)L.push(['Второй модуль '+OBJS[m2].mod,'−20%',Math.round(MPR[m2]*0.8/10)*10]);
      if(who==='gift'&&wrap)L.push(['Упаковка-сюрприз','без чека, с открыткой',OWRAP]);L.push(['Доставка',ODELN[dl],ODEL[dl]]);
      const CI=(window.hfCart&&window.hfCart.items||[]).filter(x=>x.id.indexOf('part:')===0);const cs=CI.reduce((a,b)=>a+b.p*b.q,0);if(cs)L.push(['Запасные детали из корзины',CI.reduce((a,b)=>a+b.q,0)+' шт.',cs]);
      const tot=L.reduce((a,b)=>a+b[2],0);const box=sec.querySelector('.c10-lines');if(box)box.innerHTML=L.map(l=>'<div class="c10-ln"><span>'+l[0]+'<br><small style="color:#4C4C47;font-size:12px">'+l[1]+'</small></span><span>'+(l[2]?rubO(l[2]):'0 ₽')+'</span></div>').join('');
      const sv=sec.querySelector('.c10-sumv');if(sv)sv.textContent=rubO(tot);const bm=sec.querySelector('.c10-bmod');if(bm)bm.textContent=OBJS[m1].mod+(m2>=0&&m2!==m1?' + '+OBJS[m2].mod:'');
      const to=sec.querySelector('.c10-to');if(to)to.textContent=who==='gift'?('кому: '+(f.to.value.trim()||'…')):'';
      const bx=sec.querySelector('.c10-box');if(bx){bx.classList.remove('bump');void bx.offsetWidth;bx.classList.add('bump');}sec.classList.remove('ok');};
    this._c10=()=>{const sec=document.getElementById('ch-10');if(!sec||(c10b&&sec.dataset.c10b))return;c10b=true;sec.dataset.c10b='1';const f=sec.querySelector('.c10-form');if(!f)return;
      const mk=(box,name,first)=>{box.innerHTML='';OBJS.forEach((o,i)=>{const l=document.createElement('label');l.className='c10-m';l.innerHTML='<input type="radio" name="'+name+'" value="'+i+'"'+(first&&i===0?' checked':'')+'><span><b>'+o.mod+'</b><i>'+o.sit+'</i><em>'+rubO(name==='m2'?Math.round(MPR[i]*0.8/10)*10:MPR[i])+'</em></span>';box.appendChild(l);});};
      mk(sec.querySelector('.c10-mods'),'m1',true);mk(sec.querySelector('.c10-mods2'),'m2',false);
      const st=this.state||{};if(st.sel!=null){const r=f.querySelector('input[name=m1][value="'+st.sel+'"]');if(r)r.checked=true;}
      f.addEventListener('input',()=>c10calc(sec));document.addEventListener('click',(ev)=>{if(ev.target.closest('.hf-ci,.c3-buyb'))setTimeout(()=>c10calc(sec),30);});f.addEventListener('change',()=>c10calc(sec));c10calc(sec);
      sec.querySelector('.c10-go').addEventListener('click',()=>{let ok=true;['name','tel'].forEach(n=>{const el=f[n];const bad=n==='tel'?el.value.replace(/\D/g,'').length<10:!el.value.trim();el.classList.toggle('bad',bad);if(bad)ok=false;});
        if(!ok){const b=f.querySelector('.bad');if(b)b.focus();return;}const no=sec.querySelector('.c10-no');if(no)no.textContent=String(1000+Math.floor(Math.random()*9000));sec.classList.add('ok');if(window.hfCart)window.hfCart.clear();});
      sec.querySelector('.c10-add').addEventListener('click',()=>{const who=f.who.value,two=f.two.checked,m1=+(f.m1.value||0),m2=two?+(f.m2&&f.m2.value||-1):-1;let p=OBASE+MPR[m1];let sub='база + модуль '+OBJS[m1].mod;if(m2>=0&&m2!==m1){p+=Math.round(MPR[m2]*0.8/10)*10;sub+=' + '+OBJS[m2].mod;}if(who==='gift'&&f.wrap.checked){p+=OWRAP;sub+=' · подарочная упаковка';}if(window.hfCart)window.hfCart.add({id:'set:'+m1+':'+m2+':'+who,n:'Набор heartfix HF-01'+(who==='gift'?' в подарок':''),s:sub,p});});
      /* put the decision off: the box is kept on this device; a reminder date is set a week ahead */
      {const KEY='hf-box-later',lm=sec.querySelector('.c10-lmsg'),rf=sec.querySelector('.c10-remf'),rb=sec.querySelector('.c10-rem'),em=sec.querySelector('input[name=remail]');
        const MON=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];const fd=(t)=>{const d=new Date(t);return d.getDate()+' '+MON[d.getMonth()];};
        const snap=()=>({who:f.who.value,to:f.to.value,wrap:f.wrap.checked,m1:f.m1.value,two:f.two.checked,m2:f.m2&&f.m2.value||'',del:f.del.value,at:Date.now()});
        const put=(o)=>{try{localStorage.setItem(KEY,JSON.stringify(o));return true;}catch(e){return false;}};
        const say=(html)=>{if(lm)lm.innerHTML=html;};
        const clearB=()=>{try{localStorage.removeItem(KEY);}catch(e){}say('Сохранённая коробка убрана.');};
        lm&&lm.addEventListener('click',(ev)=>{if(ev.target.closest('.c10-lclr'))clearB();});
        try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o){const set=(n,v)=>{const r=f.querySelector('input[name='+n+'][value="'+v+'"]');if(r)r.checked=true;};set('who',o.who);f.to.value=o.to||'';f.wrap.checked=!!o.wrap;set('m1',o.m1);f.two.checked=!!o.two;if(o.m2!=='')set('m2',o.m2);set('del',o.del);c10calc(sec);
          say('С возвращением! Это твоя коробка, сохранённая '+fd(o.at)+(o.remind?' (напоминание на '+fd(o.remind)+')':'')+'. <button type="button" class="c10-lclr">Убрать</button>');}}catch(e){}
        sec.querySelector('.c10-save').addEventListener('click',()=>{const o=snap();say(put(o)?'Коробка сохранена на этом устройстве. Вернёшься — соберём с того же места. <button type="button" class="c10-lclr">Убрать</button>':'Не получилось сохранить: браузер не даёт. Можно просто вернуться к главе 10 позже.');});
        rb.addEventListener('click',()=>{const on=rf.hidden;rf.hidden=!on;rb.setAttribute('aria-expanded',on);if(on)setTimeout(()=>em.focus(),30);});
        sec.querySelector('.c10-remok').addEventListener('click',()=>{const v=em.value.trim();const bad=!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);em.classList.toggle('bad',bad);if(bad){em.focus();say('Проверь почту — кажется, в ней опечатка.');return;}
          const o=snap();o.remind=Date.now()+7*864e5;put(o);rf.hidden=true;rb.setAttribute('aria-expanded','false');say('Готово: напомним '+fd(o.remind)+' на '+v.replace(/[<>&"]/g,'')+', а коробку сохранили. Это учебный проект — письмо не придёт. <button type="button" class="c10-lclr">Отменить</button>');});
        em.addEventListener('keydown',(ev)=>{if(ev.key==='Enter'){ev.preventDefault();sec.querySelector('.c10-remok').click();}});}
      /* every buy/gift button on the page leads here and presets the order */
      document.addEventListener('click',(ev)=>{const a=ev.target.closest('a[href="#ch-10"]');if(!a)return;const g=a.hasAttribute('data-gift');const w=f.querySelector('input[name=who][value="'+(g?'gift':'me')+'"]');if(w)w.checked=true;const s2=this.state||{};if(s2.sel!=null){const r=f.querySelector('input[name=m1][value="'+s2.sel+'"]');if(r)r.checked=true;}c10calc(sec);});};
    /* chapter «Отзывы»: museum hall with six repaired hearts on pedestals; the camera walks along them */
    const MUS=[{w:'Аня, 24',m:0,k:0,d:26,q:'Думала, фильтр «не пиши ему» — шутка. На девятый день он спас меня в 2 ночи. Сердце целое, номер удалён.'},
      {w:'Дима, 31',m:2,k:2,d:34,q:'Собирал медленнее, чем написано, — и это нормально. Свечу зажигаю до сих пор, в его день рождения.'},
      {w:'Лиза, 19',m:4,k:0,d:26,q:'Карта любимых мест заполнилась быстрее, чем я думала. Первый «свой» человек — соседка с собакой.'},
      {w:'Марина, 42',m:3,k:0,d:29,q:'Разрешение горевать всерьёз — самая важная деталь. Ошейник висит у двери, и это уже тепло, а не больно.'},
      {w:'Костя, 27',m:5,k:1,d:26,q:'Ступенька 14 на лестнице маленьких побед — новая работа. Список «что я умею» перечитываю перед собеседованиями.'},
      {w:'Соня, 22',m:1,k:0,d:28,q:'Письмо так и не отправила. А через месяц мы случайно встретились и проговорили до утра.'}];
    const scM=new T.Scene();scM.add(new T.AmbientLight(0xffffff,0.5));{const d=new T.DirectionalLight(0xffffff,0.7);d.position.set(2,6,5);scM.add(d);}
    const camM=new T.PerspectiveCamera(32,1.6,0.1,90);
    const GAP=5.2;const HALL=new T.Group();scM.add(HALL);
    {const fl=new T.Mesh(new T.PlaneGeometry(60,14),toon('#E7E4DC'));fl.rotation.x=-Math.PI/2;fl.position.set(GAP*2.5,-2.05,0);HALL.add(fl);const wl=new T.Mesh(new T.PlaneGeometry(60,16),toon('#F1F1EC'));wl.position.set(GAP*2.5,4,-3.2);HALL.add(wl);
      const base=new T.Mesh(new T.PlaneGeometry(60,0.16),new T.MeshBasicMaterial({color:'#2A2A2E'}));base.position.set(GAP*2.5,-1.88,-3.19);HALL.add(base);
      for(let i=-1;i<=12;i++){const ln=new T.Mesh(new T.PlaneGeometry(0.03,14),new T.MeshBasicMaterial({color:'#D8D4CA'}));ln.rotation.x=-Math.PI/2;ln.position.set(i*GAP/2-1.3,-2.04,0);HALL.add(ln);}}
    const EXH=MUS.map((e,i)=>{const g=new T.Group();g.position.x=i*GAP;HALL.add(g);
      box(1.6,2.0,1.6,'#FBFBF8',g,[0,-1.05,0]);box(1.75,0.12,1.75,'#2A2A2E',g,[0,-0.02,0]);box(1.7,0.1,1.7,'#2A2A2E',g,[0,-2.0,0]);
      tl('№'+(i+1<10?'0':'')+(i+1),0.5,0.16,g,[0,-0.55,0.805],null,{s:0.7,f:'"IBM Plex Mono", monospace',wt:700});
      const hO=[];heart.traverse(o=>hO.push(o));const h=ownMats(heart.clone(true));const hC=[];h.traverse(o=>hC.push(o));const tw=(o)=>hC[hO.indexOf(o)];{const hg=tw(hinge);if(hg)hg.rotation.x=0;const cr=tw(crack);if(cr)cr.visible=false;stitches.forEach((s,j)=>{const c=tw(s);if(c)c.scale.setScalar(1+((i+j)%3)*0.2);});}
      h.scale.setScalar(0.42);h.position.set(-0.15,0.06+1.72*0.42,0);h.rotation.set(0.04,0.3+(i%3-1)*0.35,0.1*(i%2?1:-1));g.add(h);
      const kp=buildPart(MODP[e.m][e.k]);kp.scale.setScalar(kp.userData.fit*0.5);kp.position.set(0.55,0.34,0.45);kp.rotation.set(0.2,-0.5,0);g.add(kp);
      const cone=new T.Mesh(new T.ConeGeometry(1.5,4.6,32,1,true),new T.MeshBasicMaterial({color:'#F4D35E',transparent:true,opacity:0.12,depthWrite:false,side:T.DoubleSide}));cone.position.set(0,2.4,0);g.add(cone);
      const lamp=new T.Mesh(new T.CylinderGeometry(0.18,0.3,0.3,20),toon('#2A2A2E'));lamp.position.set(0,4.75,0);g.add(lamp);
      return {g,h,kp,cone};});
    {const g=new T.Group();g.position.x=MUS.length*GAP;HALL.add(g);box(1.6,2.0,1.6,'#FBFBF8',g,[0,-1.05,0]);box(1.75,0.12,1.75,'#2A2A2E',g,[0,-0.02,0]);box(1.7,0.1,1.7,'#2A2A2E',g,[0,-2.0,0]);tl('№07 · твоё',0.9,0.16,g,[0,-0.55,0.805],null,{s:0.62,f:'"IBM Plex Mono", monospace',wt:700});const ph=new T.Mesh(new T.CircleGeometry(0.5,32),new T.MeshBasicMaterial({color:'#D8D8D2'}));ph.rotation.x=-Math.PI/2;ph.position.y=0.065;g.add(ph);const cone=new T.Mesh(new T.ConeGeometry(1.5,4.6,32,1,true),new T.MeshBasicMaterial({color:'#A9C7F1',transparent:true,opacity:0.2,depthWrite:false,side:T.DoubleSide}));cone.position.set(0,2.4,0);g.add(cone);}
    /* the owner of each heart stands next to it: straight while you walk up, then changes pose (img/rev/r{N}a / r{N}b) */
    const PPL=MUS.map((e,i)=>{const g=new T.Group();g.position.set(i*GAP-1.85,-2.04,0.95);HALL.add(g);const o={g,ms:[],H:4.0,k:0,t0:-9,on:false};
      ['a','b'].forEach((v,j)=>{TLR.load('img/rev/r'+(i+1)+v+'.webp',(tx)=>{tx.anisotropy=8;const ar=tx.image.width/tx.image.height;const hh=o.H*tx.image.height/980;const ms=new T.Mesh(new T.PlaneGeometry(hh*ar,hh),new T.MeshBasicMaterial({map:tx,transparent:true,alphaTest:0.04,depthWrite:false}));ms.renderOrder=5;ms.position.y=hh/2;ms.material.opacity=j?0:1;g.add(ms);o.ms[j]=ms;},undefined,()=>{});});
      const sh=new T.Mesh(new T.CircleGeometry(0.55,28),new T.MeshBasicMaterial({color:'#121212',transparent:true,opacity:0.12,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.scale.set(1,0.35,1);sh.position.y=0.01;g.add(sh);o.sh=sh;return o;});
    const pplTick=(t,cur)=>{PPL.forEach((o,i)=>{const on=i===cur;if(on!==o.on){o.on=on;o.t0=t;}const k=on?Math.min(1,Math.max(0,(t-o.t0-0.9)/0.35)):Math.max(0,1-(t-o.t0)/0.3);o.k=k;
        const vis=cur<0?1:(on?Math.min(1,(t-o.t0)/0.35):Math.max(0,1-(t-o.t0)/0.3));o.g.visible=vis>0.01;const a=o.ms[0],b=o.ms[1];if(a)a.material.opacity=(b?1-k:1)*vis;if(b)b.material.opacity=k*vis;o.sh.material.opacity=0.12*vis;const hop=Math.sin(Math.min(1,k)*Math.PI)*0.18;o.g.position.y=-2.04+hop*1.2;o.sh.position.y=0.01-hop;o.sh.scale.set(1-hop,0.35*(1-hop),1);
        o.g.quaternion.copy(camM.quaternion);o.g.rotation.x=0;o.g.rotation.z=0;});};
    /* wall frames «до → после» behind every exhibit */
    MUS.forEach((e,i)=>{const tx=ctex(512,384,(x,w,h)=>{x.fillStyle='#FBFBF8';x.fillRect(0,0,w,h);x.strokeStyle='#121212';x.lineWidth=12;x.strokeRect(6,6,w-12,h-12);x.lineWidth=3;x.strokeRect(28,28,w-56,h-56);
        const hs=(cx,cy,s,col,crack)=>{x.save();x.translate(cx,cy);x.scale(s,s);x.beginPath();x.moveTo(0,40);x.bezierCurveTo(-62,0,-54,-46,-22,-46);x.bezierCurveTo(-8,-46,0,-36,0,-24);x.bezierCurveTo(0,-36,8,-46,22,-46);x.bezierCurveTo(54,-46,62,0,0,40);x.closePath();x.fillStyle=col;x.fill();x.lineWidth=6/s;x.strokeStyle='#121212';x.stroke();if(crack){x.beginPath();x.moveTo(0,-24);x.lineTo(-10,-4);x.lineTo(8,10);x.lineTo(-4,38);x.stroke();}x.restore();};
        hs(150,170,1.25,'#E9EDF3',true);hs(362,170,1.25,'#D8473F',false);x.strokeStyle='#121212';x.lineWidth=6;x.beginPath();x.moveTo(222,170);x.lineTo(290,170);x.moveTo(274,154);x.lineTo(292,170);x.lineTo(274,186);x.stroke();
        x.fillStyle='#121212';x.font='600 28px "IBM Plex Mono", monospace';x.textAlign='center';x.fillText('до',150,290);x.fillText('после',362,290);x.fillStyle='#2B6BF0';x.font='600 24px "IBM Plex Mono", monospace';x.fillText(e.w+' · '+e.d+' дней',w/2,334);});
      const m=new T.Mesh(new T.PlaneGeometry(1.7,1.275),new T.MeshBasicMaterial({map:tx}));m.position.set(i*GAP-1.65,2.3,-3.15);HALL.add(m);});
    const pvM=V3(0,0,0);
    const cMcv=document.getElementById('hf3d9');let RM=null;
    const mkRM=()=>{if(!cMcv)return null;let r=null;try{r=new T.WebGLRenderer({canvas:cMcv,antialias:true,alpha:true});r.setPixelRatio(window.hfLite?1:Math.min(1.5,window.devicePixelRatio||1));r.setClearColor(0x000000,0);}catch(err){r=null;}return r;};
    this._RM=RM;const clM=(v)=>Math.min(1,Math.max(0,v));const eM=(q)=>q<0.5?4*q*q*q:1-Math.pow(-2*q+2,3)/2;
    let mLast=-2,mBound=false;const M0=0.08,ML=0.14;
    const bindM=(sec)=>{if(mBound&&sec.dataset.c11b)return;mBound=true;sec.dataset.c11b='1';const mp=sec.querySelector('.c11-map');if(!mp)return;mp.innerHTML='';MUS.forEach((e,i)=>{const b=document.createElement('button');b.type='button';b.textContent=(i<9?'0':'')+(i+1);b.setAttribute('aria-label','Экспонат '+(i+1));b.addEventListener('click',()=>{const st=sec.firstElementChild;const sr=sec.getBoundingClientRect();const stH=st.getBoundingClientRect().height;window.scrollTo({top:window.scrollY+sr.top-56+(M0+(i+0.5)*ML)*(sr.height-stH),behavior:'smooth'});});mp.appendChild(b);});};
    this._c11=(t)=>{if(!RM){if(!hfNear('ch-09'))return;RM=mkRM();this._RM=RM;if(!RM)return;hfWarmR(RM,()=>[[scM,camM]]);}const sec=document.getElementById('ch-09');if(!sec)return;const sr=sec.getBoundingClientRect();const vh=window.innerHeight||800;if(sr.bottom<0||sr.top>vh)return;bindM(sec);
      const r=cMcv.getBoundingClientRect();const W=Math.round(r.width),H=Math.round(r.height);if(!W||!H)return;if(W!==this._cMw||H!==this._cMh){this._cMw=W;this._cMh=H;RM.setSize(W,H,false);}
      const p=clM((56-sr.top)/Math.max(1,sr.height-r.height));const f=(p-M0)/ML;const n=MUS.length;const i0=Math.max(0,Math.min(n-1,Math.floor(f)));const fr=f-Math.floor(f);
      /* the camera rests at each exhibit and walks between them */
      const pos=p<M0?-0.9+eM(clM(p/M0))*0.9:(p>=M0+ML*n?(n-1)+eM(clM((p-M0-ML*n)/0.06)):Math.floor(f)+eM(clM((fr-0.6)/0.4)));const cur=Math.max(0,Math.min(n-1,Math.round(pos)));
      const ph=p<M0-0.01?'intro':(p>=M0+ML*n?'end':'hall');if(sec.getAttribute('data-ph')!==ph)sec.setAttribute('data-ph',ph);
      const lwp=parseFloat(getComputedStyle(sec).paddingLeft)||0;const pq=sec.querySelector('.c11-plaque');if(pq&&W>=900&&!pq.classList.contains('near'))pq.classList.add('near');if(pq&&W<900&&pq.classList.contains('near'))pq.classList.remove('near');const cxS=W<900?W/2:lwp+(W-lwp)*(ph==='end'?0.36:0.34);
      const dist=W<900?12.5*1.0/(W/H):Math.max(12.5,12.5*1.5/(W/H));const visW=2*Math.tan(16*Math.PI/180)*dist*W/H;const ox=(cxS/W-0.5)*visW;
      const camX=pos*GAP-ox;const walk=Math.sin(clM(fr<0.6?0:(fr-0.6)/0.4)*Math.PI);camM.position.set(camX,2.1+walk*0.12,dist);camM.lookAt(camX,0.55,0);camM.aspect=W/H;if(W<900)camM.setViewOffset(W,H,0,H*0.17,W,H);else camM.clearViewOffset();camM.updateProjectionMatrix();
      EXH.forEach((e,i)=>{const on=Math.abs(pos-i)<0.5;e.cone.material.opacity=on?0.2:0.07;const bt=on?1+0.03*Math.pow(Math.max(0,Math.sin(t*5.2+i)),8):1;e.h.scale.setScalar(0.42*bt);e.kp.rotation.y=-0.5+Math.sin(t*0.7+i)*0.3;});
      
      RM.setScissorTest(false);RM.setViewport(0,0,W,H);RM.setClearColor(0,0);RM.clear();pplTick(t,this._mCur!=null?this._mCur:-1),RM.render(scM,camM);
      /* plaque next to the current heart, joined by a dashed line */
      if(pq&&W>=900){const e=EXH[cur];e.h.getWorldPosition(pvM);pvM.y+=0.75;pvM.project(camM);const hx=(pvM.x+1)/2*W,hy=(1-pvM.y)/2*H;const pw=pq.offsetWidth,phh=pq.offsetHeight;
        const tx=Math.max(lwp+20,Math.min(W-pw-24,hx+Math.max(150,W*0.11))),ty=Math.max(70,Math.min(H-phh-70,hy-phh*0.45));if(!this._c11p)this._c11p={x:tx,y:ty};const P=this._c11p;P.x+=(tx-P.x)*0.14;P.y+=(ty-P.y)*0.14;pq.style.transform='translate('+P.x.toFixed(1)+'px,'+P.y.toFixed(1)+'px)';
        let lk=sec.querySelector('.c11-link');if(!lk){lk=document.createElementNS('http://www.w3.org/2000/svg','svg');lk.setAttribute('class','c11-link');lk.setAttribute('aria-hidden','true');lk.innerHTML='<path/><circle r="5"/>';pq.parentNode.insertBefore(lk,pq);}
        const ax=P.x,ay=P.y+phh*0.45,bx=hx+30,by=hy;lk.firstChild.setAttribute('d','M'+ax.toFixed(1)+' '+ay.toFixed(1)+' C'+((ax+bx)/2).toFixed(1)+' '+ay.toFixed(1)+' '+((ax+bx)/2).toFixed(1)+' '+by.toFixed(1)+' '+bx.toFixed(1)+' '+by.toFixed(1));lk.lastChild.setAttribute('cx',bx.toFixed(1));lk.lastChild.setAttribute('cy',by.toFixed(1));}
      this._mCur=cur;if(cur!==mLast){mLast=cur;const e=MUS[cur];const q=(s)=>sec.querySelector(s);q('.c11-no').textContent='экспонат '+(cur<9?'0':'')+(cur+1)+' / 0'+n;q('.c11-who').textContent=e.w;q('.c11-meta').innerHTML='модуль '+OBJS[e.m].mod+'<br>собрано за '+e.d+' дней · '+OBJS[e.m].sit;q('.c11-q').textContent=e.q;q('.c11-rate').textContent='♥♥♥♥♥';const dv=q('.c11-days');if(dv){let hh='';for(let k=0;k<Math.max(26,e.d);k++)hh+='<i class="'+(k<26?'d':'x')+'"></i>';dv.innerHTML=hh+'<span>'+(e.d>26?'26 по плану · +'+(e.d-26)+' своим темпом':'ровно 26 дней')+'</span>';}
        if(pq){pq.classList.remove('flip');void pq.offsetWidth;pq.classList.add('flip');}sec.querySelectorAll('.c11-map button').forEach((b,i)=>b.classList.toggle('on',i===cur));}};
    /* cart: kept in localStorage when it works, otherwise in memory */
    const HFC={items:[]};try{const raw=localStorage.getItem('hf-cart');if(raw)HFC.items=JSON.parse(raw)||[];}catch(err){}
    const rubC=(v)=>String(v).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' ₽';
    const cSave=()=>{try{localStorage.setItem('hf-cart',JSON.stringify(HFC.items));}catch(err){}};
    const cToast=(txt)=>{const t=document.querySelector('.hf-toast');if(!t)return;t.textContent=txt;t.classList.add('on');clearTimeout(cToast._t);cToast._t=setTimeout(()=>t.classList.remove('on'),1800);};
    const cDraw=()=>{const n=HFC.items.reduce((a,b)=>a+b.q,0);document.querySelectorAll('.hf-cartbtn b').forEach(b=>{b.textContent=String(n);});
      const box=document.getElementById('hf-cart');if(!box)return;box.classList.toggle('empty',!n);const nn=box.querySelector('.hf-cart-n');if(nn)nn.textContent=n?n+' шт.':'';
      const list=box.querySelector('.hf-cart-list');if(list){list.innerHTML='';HFC.items.forEach((it,i)=>{const d=document.createElement('div');d.className='hf-ci';d.innerHTML='<b></b><span class="pr"></span><small></small><div class="q"><button type="button" aria-label="Меньше">−</button><span></span><button type="button" aria-label="Больше">+</button><button type="button" class="del">убрать</button></div>';d.querySelector('b').textContent=it.n;d.querySelector('small').textContent=it.s||'';d.querySelector('.pr').textContent=rubC(it.p*it.q);d.querySelector('.q span').textContent=String(it.q);
        d.dataset.ci=String(i);const bs=d.querySelectorAll('.q button');bs[0].dataset.ca='-';bs[1].dataset.ca='+';bs[2].dataset.ca='x';if(it.one){bs[0].hidden=true;bs[1].hidden=true;}list.appendChild(d);});}
      const sm=box.querySelector('.hf-cart-sum');if(sm)sm.textContent=rubC(HFC.items.reduce((a,b)=>a+b.p*b.q,0));};
    const cAdd=(it)=>{if(window.hfSnd)window.hfSnd.play('pling');const ex=HFC.items.find(x=>x.id===it.id);if(ex&&!it.one)ex.q=Math.min(9,ex.q+1);else if(ex)Object.assign(ex,it);else HFC.items.push(Object.assign({q:1},it));cSave();cDraw();document.querySelectorAll('.hf-cartbtn').forEach(b=>{b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump');});cToast('Добавлено в корзину: '+it.n);};
    const cOpen=(on)=>{const box=document.getElementById('hf-cart');if(!box)return;box.classList.toggle('open',on);box.setAttribute('aria-hidden',on?'false':'true');if(on){const x=box.querySelector('.hf-cart-x');if(x)x.focus();}};
    window.hfCart={add:cAdd,items:HFC.items,clear:()=>{HFC.items.length=0;cSave();cDraw();},open:()=>{cDraw();cOpen(true);}};
    if(!document.body.dataset.cdel){document.body.dataset.cdel='1';document.addEventListener('click',(ev)=>{const b=ev.target.closest('#hf-cart [data-ca]');if(!b)return;ev.preventDefault();ev.stopPropagation();const row=b.closest('[data-ci]');const i=row?+row.dataset.ci:-1;const it=HFC.items[i];if(!it)return;
      if(b.dataset.ca==='-')it.q=Math.max(1,it.q-1);else if(b.dataset.ca==='+')it.q=Math.min(9,it.q+1);else HFC.items.splice(i,1);cSave();cDraw();},true);}
    let c12b=false;
    this._c12=()=>{{const ft=document.getElementById('hf-foot');const wh=document.querySelector('.wheel');if(ft&&wh){const on=ft.getBoundingClientRect().top<(window.innerHeight||800)*0.75;if(wh.classList.contains('hf-off')!==on)wh.classList.toggle('hf-off',on);}}if(c12b&&document.body.dataset.c12b)return;c12b=true;document.body.dataset.c12b='1';cDraw();
      document.addEventListener('click',(ev)=>{
        if(ev.target.closest('.hf-cartbtn')){ev.preventDefault();cOpen(true);return;}
        if(ev.target.closest('.hf-cart-x,.hf-cart-dim')){cOpen(false);return;}
        if(ev.target.closest('.hf-cart-go')){cOpen(false);return;}
        const sp=ev.target.closest('a.c3-buyb');if(sp){ev.preventDefault();if(sp.classList.contains('off')||sp.getAttribute('aria-disabled')==='true'){cToast('Эта деталь не продаётся отдельно');return;}const sec=document.getElementById('ch-03');const nm=sec?sec.querySelector('.c3-name'):null,no=sec?sec.querySelector('.c3-no'):null,pr=sp.parentElement?sp.parentElement.querySelector('span'):null;const price=pr?parseInt(pr.textContent.replace(/\D/g,''),10)||0:0;const t=(no?no.textContent.trim():'')+' · '+(nm?nm.textContent.trim():'деталь');cAdd({id:'part:'+t,n:'Запасная деталь '+t,s:'привезём за 2–3 дня',p:price});return;}});
      document.addEventListener('keydown',(ev)=>{if(ev.key==='Escape')cOpen(false);});
      const mf=document.querySelector('.hf-ft-mail');if(mf)mf.addEventListener('submit',(ev)=>{ev.preventDefault();const i=mf.querySelector('input');const ok=mf.querySelector('.hf-ft-ok');const v=(i.value||'').trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){ok.textContent='Проверь почту — кажется, в ней опечатка.';i.focus();return;}ok.textContent='Готово! (Это учебный проект — письма не придут, но спасибо.)';i.value='';});
      const lw=parseFloat(getComputedStyle(document.getElementById('ch-04')||document.body).getPropertyValue('--lw'))||0;const ft=document.getElementById('hf-foot');if(ft)ft.style.setProperty('--hf-lw',lw+'px');};
    /* quiet sound everywhere (synthesised, no files) + calm mode + stitched seams between chapters */
    const SND={on:true,ctx:null,master:null};try{const v=localStorage.getItem('hf-snd');if(v==='0')SND.on=false;}catch(err){}
    let CALM=false;try{const v=localStorage.getItem('hf-calm');CALM=v==='1'||(v==null&&window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);}catch(err){}
    window.hfCalm=CALM;document.documentElement.classList.toggle('hf-calm',CALM);
    const aInit=()=>{if(SND.ctx)return SND.ctx;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;SND.ctx=new AC();SND.master=SND.ctx.createGain();SND.master.gain.value=0.55;SND.master.connect(SND.ctx.destination);}catch(err){SND.ctx=null;}return SND.ctx;};
    const unlock=()=>{const c=aInit();if(c&&c.state==='suspended')c.resume();};['pointerdown','keydown','touchstart'].forEach(e=>window.addEventListener(e,unlock,{passive:true}));
    const env=(g,t0,a,peak,d)=>{g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(peak,t0+a);g.gain.exponentialRampToValueAtTime(0.0001,t0+a+d);};
    const tone=(f,dur,peak,type,f2,delay)=>{const c=SND.ctx;const t0=c.currentTime+(delay||0);const o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+dur);env(g,t0,0.008,peak,dur);o.connect(g);g.connect(SND.master);o.start(t0);o.stop(t0+dur+0.05);};
    let NB=null;const noise=(dur,peak,ftype,freq,q,delay,f2)=>{const c=SND.ctx;if(!NB){NB=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}const t0=c.currentTime+(delay||0);const s=c.createBufferSource();s.buffer=NB;const fl=c.createBiquadFilter();fl.type=ftype||'bandpass';fl.frequency.setValueAtTime(freq||1800,t0);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t0+dur);fl.Q.value=q||0.8;const g=c.createGain();env(g,t0,0.006,peak,dur);s.connect(fl);fl.connect(g);g.connect(SND.master);s.start(t0,Math.random()*0.5);s.stop(t0+dur+0.05);};
    const SFX={tick:()=>tone(1900,0.03,0.018),pop:()=>tone(560,0.08,0.045,'sine',880),pling:()=>{tone(880,0.25,0.04);tone(1320,0.3,0.03,'sine',0,0.07);},
      paper:()=>{noise(0.16,0.05,'bandpass',2600,0.7,0,900);},tear:()=>{noise(0.22,0.045,'highpass',1500,0.5,0,3500);},
      click:()=>{noise(0.02,0.08,'highpass',3000,0.7);tone(130,0.08,0.09,'sine',70,0.01);},printer:()=>{for(let i=0;i<6;i++)noise(0.012,0.035,'highpass',4000,0.6,i*0.035);},
      beat:()=>{tone(68,0.12,0.13,'sine',48);tone(60,0.12,0.09,'sine',44,0.2);},whoosh:()=>noise(0.32,0.028,'lowpass',300,0.7,0,2200),step:()=>tone(95,0.06,0.05,'sine',60)};
    const snd=(k)=>{if(!SND.on||!SFX[k])return;const c=SND.ctx;if(!c||c.state!=='running')return;const n=performance.now();if(snd._l&&snd._l[k]&&n-snd._l[k]<70)return;(snd._l=snd._l||{})[k]=n;try{SFX[k]();}catch(err){}};
    window.hfSnd={play:snd};

    const W13={};let c13b=false;
    const watch=(key,val,fn)=>{if(W13[key]===undefined){W13[key]=val;return;}if(W13[key]!==val){const old=W13[key];W13[key]=val;fn(old,val);}};
    this._c13=()=>{const vh=window.innerHeight||800;
      if(!c13b||!document.body.dataset.c13b){c13b=true;document.body.dataset.c13b='1';
        const sb=document.querySelector('.hf-snd'),cb=document.querySelector('.hf-calmb');const say=(t)=>{const el=document.querySelector('.hf-toast');if(!el)return;el.textContent=t;el.classList.add('on');clearTimeout(say._t);say._t=setTimeout(()=>el.classList.remove('on'),1600);};
        const sync=()=>{if(sb){sb.setAttribute('aria-pressed',SND.on?'true':'false');sb.classList.toggle('off',!SND.on);}if(cb){cb.setAttribute('aria-pressed',CALM?'true':'false');cb.classList.toggle('on',CALM);}};sync();
        if(sb)sb.addEventListener('click',()=>{SND.on=!SND.on;try{localStorage.setItem('hf-snd',SND.on?'1':'0');}catch(err){}unlock();sync();say(SND.on?'Звук включён — тихо':'Звук выключен');if(SND.on)setTimeout(()=>snd('pling'),30);});
        if(cb)cb.addEventListener('click',()=>{CALM=!CALM;window.hfCalm=CALM;document.documentElement.classList.toggle('hf-calm',CALM);try{localStorage.setItem('hf-calm',CALM?'1':'0');}catch(err){}sync();say(CALM?'Режим без анимаций: всё стоит спокойно':'Анимации снова включены');});
        document.addEventListener('click',(ev)=>{const el=ev.target.closest('button,a,.sk,label');if(!el||el.closest('.hf-snd'))return;if(el.closest('.c10-add,.c3-buyb'))return;snd('tick');},true);
        const lw=parseFloat(getComputedStyle(document.getElementById('ch-04')||document.body).getPropertyValue('--lw'))||0;document.documentElement.style.setProperty('--hf-lw',lw+'px');}
      /* seams: the needle sews while the seam crosses the screen */
      document.querySelectorAll('.hf-seam').forEach(sm=>{const b=sm.getBoundingClientRect();if(b.bottom<-50||b.top>vh+50)return;const k=CALM?1:Math.min(1,Math.max(0,(vh*0.92-b.top)/(vh*0.55)));if(sm._k===k)return;sm._k=k;sm.style.setProperty('--k',k.toFixed(3));sm.classList.toggle('done',k>=1);});
      /* sounds tied to what happens on screen */
      let act='';document.querySelectorAll('main section[id^="ch-"],section[id^="ch-"]').forEach(s=>{if(s.getBoundingClientRect().top<vh*0.5)act=s.id;});watch('act',act,(o)=>{if(o)snd('whoosh');});
      const q=(s)=>document.querySelector(s);
      const l7=q('#ch-07 .c7-lab');if(l7)watch('l7',l7.textContent,()=>snd('paper'));
      const d5=q('#ch-05 .c5-dn');if(d5)watch('d5',d5.textContent,()=>snd('pop'));
      watch('r6',document.querySelectorAll('#ch-06 .c6-row.on').length,(o,n)=>{if(n>o)snd('printer');});
      watch('m9',document.querySelectorAll('#ch-08 .c9-m').length,(o,n)=>{if(n>o)snd('pop');});
      const s4=q('#ch-04');if(s4)watch('p4',s4.getAttribute('data-ph'),(o,n)=>{if(n==='fin'){snd('click');setTimeout(()=>snd('beat'),250);}});
      const s8=q('#ch-x8');if(s8)watch('p8',s8.getAttribute('data-ph'),(o,n)=>{if(n==='1'||n==='4')snd('beat');});
      const s2=q('#ch-02');if(s2)watch('p2',s2.getAttribute('data-step'),(o,n)=>{if(n==='1')snd('paper');});
      const m10=q('#ch-09 .c11-no');if(m10)watch('m10',m10.textContent,()=>snd('step'));};
    /* shop tab: catalogue of sets, modules and parts, with filters; thumbnails are rendered from the same 3D models */
    const SHC=[];{const KIT=4490;
      SHC.push({id:'kit',cat:'set',n:'Базовый набор HF-01',d:'16 базовых деталей и инструкция. Модуль можно докупить позже — он понадобится к 17-му дню.',p:KIT,img:'hw',pop:9,mod:-1});
      OBJS.forEach((o,m)=>{const full=KIT+MPR[m];SHC.push({id:'set'+m,cat:'set',n:'Набор + модуль '+o.mod,d:'Всё для истории «'+o.sit+'»: 16 базовых деталей, картридж с 10 деталями и инструкция.',p:Math.round(full*0.9/10)*10,old:full,img:'set'+m,pop:8-m*0.3,mod:m,hit:m===0});});
      OBJS.forEach((o,m)=>SHC.push({id:'mod'+m,cat:'mod',n:'Модуль '+o.mod,d:'Картридж с 10 деталями №17–26 для истории «'+o.sit+'». Вставляется в разъём на спине сердца.',p:MPR[m],img:'cart'+m,pop:6-m*0.2,mod:m}));
      const SHPR=[590,390,-1,290,190,790,250,-2,99,490,350,190,320,450,270,390];PARTS_INFO.forEach((x,i)=>SHC.push({id:'b'+i,cat:'base',num:i+1,n:'№'+(i<9?'0':'')+(i+1)+' · '+x[0],d:x[1],p:SHPR[i],img:'p'+i,pop:3-i*0.05,mod:-1,why:SHPR[i]===-1?'ставит близкий — не продаётся':(SHPR[i]===-2?'только голосом — не продаётся':'')}));
      MODP.forEach((L,m)=>L.forEach((o,k)=>SHC.push({id:'m'+m+'_'+k,cat:'mpart',num:17+k,n:'№'+(17+k)+' · '+o.n,d:o.d,p:PPR[m][k],img:'m'+m+'_'+k,pop:1-k*0.02,mod:m,why:PPR[m][k]<0?'только с целым модулем':''})));}
    const SHCAT=[['set','наборы'],['mod','модули'],['base','детали базы'],['mpart','детали модулей']];
    const SF={cat:'all',mod:-9,q:'',min:null,max:null,avail:true,sort:'pop'};
    const SIMG={};let shR=null,shScene=null,shCam=null,shQueue=[],shBound=false;
    const shSnap=(key)=>{if(SIMG[key])return SIMG[key];if(!shR){try{const cv=document.createElement('canvas');shR=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,preserveDrawingBuffer:true});shR.setPixelRatio(1);shR.setSize(300,225,false);shR.setClearColor(0,0);shScene=new T.Scene();shScene.add(new T.AmbientLight(0xffffff,0.6));const d=new T.DirectionalLight(0xffffff,0.85);d.position.set(3,4,6);shScene.add(d);shCam=new T.PerspectiveCamera(30,300/225,0.1,50);shCam.position.set(0,0.3,4.2);shCam.lookAt(0,0,0);}catch(err){shR=null;return null;}}
      const one=(obj,ry,rx,z)=>{const w=new T.Group();w.add(obj);const bb=new T.Box3().setFromObject(w);const sz=bb.getSize(V3(0,0,0)),ct=bb.getCenter(V3(0,0,0));obj.position.sub(ct);const g=new T.Group();g.add(w);w.scale.setScalar((z||1.7)/Math.max(sz.x,sz.y,sz.z,0.01));g.rotation.set(rx||0.2,ry||0.5,0);return g;};
      const shoot=(g)=>{shScene.add(g);shR.clear();shR.render(shScene,shCam);const url=shR.domElement.toDataURL('image/png');shScene.remove(g);return url;};
      const clone=(o)=>{const c=ownMats(o.clone(true));c.position.set(0,0,0);c.rotation.set(0,0,0);c.quaternion.identity();c.scale.set(1,1,1);return c;};
      let url='';if(key==='hw'){const h=clone(H5);url=shoot(one(h,-0.25,0.05,1.9));}else if(/^(cart|set)\d$/.test(key)){const m=+key.slice(-1),isSet=key[0]==='s';const nm=OBJS[m].mod;
        /* each module gets its own label and three of its own parts in front, so the cards read as different sets */
        ctLabDraw(nm);endDraw(nm,'0'+(m+1));const PK=[[0,2,4],[0,1,3],[0,2,5],[0,1,2],[0,1,3],[0,2,3]][m]||[0,1,2];const g=new T.Group();
        if(isSet){const hw=one(clone(H5),-0.25,0.05,1.45);hw.position.set(-0.6,0.22,0);const c=one(clone(CT),-0.55,0.5,1.05);c.position.set(0.72,0.05,0.3);g.add(hw,c);
          PK.forEach((k,i)=>{const q=one(buildPart(MODP[m][k]),0.35,0.25,0.5);q.position.set(-0.85+i*0.78,-0.72,0.85);g.add(q);});}
        else{const c=one(clone(CT),-0.55,0.5,1.75);c.position.set(0,0.3,0);g.add(c);
          PK.forEach((k,i)=>{const q=one(buildPart(MODP[m][k]),0.35,0.25,0.6);q.position.set(-0.85+i*0.85,-0.62,0.8);g.add(q);});}
        url=shoot(g);if(pMod>=0&&OBJS[pMod]){ctLabDraw(OBJS[pMod].mod);endDraw(OBJS[pMod].mod,'0'+(pMod+1));}}
      else if(key[0]==='p'){url=shoot(one(clone(parts[+key.slice(1)]),0.5,0.2));}
      else if(key[0]==='m'){const a=key.slice(1).split('_');url=shoot(one(buildPart(MODP[+a[0]][+a[1]]),0.35,0.25,1.6));}
      SIMG[key]=url;return url;};
    const shPump=()=>{const t0=performance.now();while(shQueue.length&&performance.now()-t0<14){const im=shQueue.shift();if(!im.isConnected)continue;const u=shSnap(im.dataset.k);if(u){im.src=u;im.hidden=false;const ph=im.parentElement.querySelector('.ph');if(ph)ph.remove();}}if(shQueue.length)requestAnimationFrame(shPump);};
    const rubS=(v)=>String(v).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' ₽';
    const shCard=(x,i)=>{const c=document.createElement('article');c.className='sh-card'+(x.cat==='set'?' set':'');c.style.animationDelay=Math.min(i,10)*0.03+'s';
        const tag={set:'набор',mod:'модуль',base:'деталь базы',mpart:'деталь модуля'}[x.cat];const sold=x.p>0;
        c.innerHTML='<div class="sh-img"><span class="sh-tag">'+tag+'</span>'+(x.hit?'<span class="sh-tag hit">хит</span>':'')+'<span class="ph" aria-hidden="true"></span><img alt="" hidden>'+((x.cat==='set'||x.cat==='mod')&&x.mod>=0?'<span class="sh-stry"><b>0'+(x.mod+1)+'</b>'+OBJS[x.mod].sit+'</span>':'')+'</div><div class="sh-cb">'+(x.cat==='mpart'?'<span class="sh-no">модуль '+OBJS[x.mod].mod+'</span>':'')+'<b class="sh-nm"></b><p class="sh-ds"></p><div class="sh-row">'+(sold?'<span class="sh-pr">'+(x.old?'<s>'+rubS(x.old)+'</s>':'')+rubS(x.p)+'</span><button type="button" class="sh-add">в корзину</button>':'<span class="sh-pr na">'+(x.why||'не продаётся отдельно')+'</span>')+'</div></div>';
        c.querySelector('.sh-nm').textContent=x.n;c.querySelector('.sh-ds').textContent=x.d;const im=c.querySelector('img');im.dataset.k=x.img;
        if(SIMG[x.img]){im.src=SIMG[x.img];im.hidden=false;c.querySelector('.ph').remove();}else shQueue.push(im);
        if(sold)c.querySelector('.sh-add').addEventListener('click',(ev)=>{const b=ev.currentTarget;if(window.hfCart)window.hfCart.add({id:'shop:'+x.id,n:x.n,s:tag,p:x.p});b.textContent='✓ в корзине';b.classList.add('done');setTimeout(()=>{b.textContent='в корзину';b.classList.remove('done');},1400);});return c;};
    const shRender=(root)=>{const box=root.querySelector('.sh-list');if(!box)return;const q=SF.q.trim().toLowerCase();
      let L=SHC.filter(x=>(SF.cat==='all'||SF.cat===x.cat)&&(SF.mod===-9||x.mod===SF.mod||(SF.mod===-1&&x.mod===-1))&&(!SF.avail||x.p>0)&&(SF.min==null||x.p>=SF.min)&&(SF.max==null||x.p<=SF.max)&&(!q||(x.n+' '+x.d).toLowerCase().indexOf(q)>=0));
      if(SF.sort==='asc')L.sort((a,b)=>(a.p<0?1e9:a.p)-(b.p<0?1e9:b.p));else if(SF.sort==='desc')L.sort((a,b)=>b.p-a.p);else if(SF.sort==='num')L.sort((a,b)=>(a.num||0)-(b.num||0));else L.sort((a,b)=>b.pop-a.pop);
      const cnt=root.querySelector('.sh-count');if(cnt)cnt.textContent='найдено: '+L.length;root.querySelector('.sh-none').classList.toggle('on',!L.length);
      box.innerHTML='';shQueue=[];const GN={set:'Наборы',mod:'Модули',base:'Детали базы',mpart:'Детали модулей'};
      const groups=(SF.cat==='all')?SHCAT.map(([k])=>[k,L.filter(x=>x.cat===k)]).filter(g=>g[1].length):[[SF.cat,L]];
      groups.forEach(([k,items])=>{const g=document.createElement('div');g.className='sh-grp';if(groups.length>1){const h=document.createElement('div');h.className='sh-gh';h.innerHTML='<h3>'+GN[k]+'</h3><span>'+items.length+'</span>';g.appendChild(h);}const gr=document.createElement('div');gr.className='sh-grid';items.slice(0,80).forEach((x,i)=>gr.appendChild(shCard(x,i)));g.appendChild(gr);box.appendChild(g);});
      if(shQueue.length)requestAnimationFrame(shPump);};
    const shChips=(root)=>{const tabs=root.querySelector('.sh-tabs'),mods=root.querySelector('.sh-mods');tabs.innerHTML='';mods.innerHTML='';
      [['all','Всё']].concat(SHCAT).forEach(([k,nm])=>{const b=document.createElement('button');b.type='button';b.className='sh-tab';b.setAttribute('role','tab');b.setAttribute('aria-selected',SF.cat===k?'true':'false');b.innerHTML=nm.charAt(0).toUpperCase()+nm.slice(1)+'<i>'+(k==='all'?SHC.length:SHC.filter(x=>x.cat===k).length)+'</i>';b.addEventListener('click',()=>{SF.cat=k;tabs.querySelectorAll('.sh-tab').forEach(t=>t.setAttribute('aria-selected',t===b?'true':'false'));shRender(root);});tabs.appendChild(b);});
      [[-9,'Все истории'],[-1,'Без модуля (база)']].concat(OBJS.map((o,m)=>[m,o.mod])).forEach(([m,nm])=>{const b=document.createElement('button');b.type='button';b.className='sh-mod';b.setAttribute('role','radio');b.setAttribute('aria-checked',SF.mod===m?'true':'false');const n=m===-9?SHC.length:SHC.filter(x=>x.mod===m).length;b.innerHTML='<span></span><i>'+n+'</i>';b.querySelector('span').textContent=nm;if(m>=0)b.title=OBJS[m].sit;b.addEventListener('click',()=>{SF.mod=m;mods.querySelectorAll('.sh-mod').forEach(t=>t.setAttribute('aria-checked',t===b?'true':'false'));shRender(root);});mods.appendChild(b);});
      const pq=root.querySelector('.sh-pq');pq.innerHTML='';[['до 300',null,300],['300–1000',300,1000],['от 1000',1000,null]].forEach(([nm,a,b])=>{const bt=document.createElement('button');bt.type='button';bt.className='sh-chip';bt.textContent=nm;bt.setAttribute('aria-pressed','false');bt.addEventListener('click',()=>{const on=bt.getAttribute('aria-pressed')!=='true';pq.querySelectorAll('.sh-chip').forEach(x=>x.setAttribute('aria-pressed','false'));bt.setAttribute('aria-pressed',on?'true':'false');SF.min=on?a:null;SF.max=on?b:null;root.querySelector('.sh-pmin').value=SF.min==null?'':SF.min;root.querySelector('.sh-pmax').value=SF.max==null?'':SF.max;shRender(root);});pq.appendChild(bt);});};
    const shOpen=(on)=>{const root=document.getElementById('hf-shop');if(!root)return;
      if(!shBound||!root.dataset.shb){shBound=true;root.dataset.shb='1';shChips(root);
        root.querySelector('.sh-search input').addEventListener('input',(e)=>{SF.q=e.target.value;shRender(root);});
        const num=(v)=>{const n=parseInt(v,10);return isNaN(n)?null:n;};root.querySelector('.sh-pmin').addEventListener('input',(e)=>{SF.min=num(e.target.value);shRender(root);});root.querySelector('.sh-pmax').addEventListener('input',(e)=>{SF.max=num(e.target.value);shRender(root);});
        root.querySelector('.sh-avail').addEventListener('change',(e)=>{SF.avail=e.target.checked;shRender(root);});root.querySelector('.sh-sort select').addEventListener('change',(e)=>{SF.sort=e.target.value;shRender(root);});
        root.querySelector('.sh-reset').addEventListener('click',()=>{SF.cat='all';SF.mod=-9;SF.q='';SF.min=null;SF.max=null;SF.avail=true;root.querySelector('.sh-search input').value='';root.querySelector('.sh-pmin').value='';root.querySelector('.sh-pmax').value='';root.querySelector('.sh-avail').checked=true;shChips(root);shRender(root);});
        root.querySelector('.sh-back').addEventListener('click',()=>shOpen(false));
        root.querySelectorAll('.sh-chat,.sh-tel,.sh-mail').forEach(b=>b.addEventListener('click',(ev)=>{ev.preventDefault();shOpen(false);const c=document.getElementById('ch-08');if(c)setTimeout(()=>c.scrollIntoView({behavior:window.hfCalm?'auto':'smooth'}),60);}));
        {const ft=document.getElementById('hf-foot'),slot=root.querySelector('.sh-ft');if(ft&&slot&&!slot.children.length){const c=ft.cloneNode(true);c.removeAttribute('id');const f=c.querySelector('.hf-ft-mail');if(f)f.remove();c.querySelectorAll('.hf-ft-set').forEach(e=>e.remove());slot.appendChild(c);}}
        {const bi=root.querySelector('.sh-bn-img');if(bi){const u=shSnap('hw');if(u){bi.src=u;bi.hidden=false;}}}
        shRender(root);}
      root.classList.toggle('open',on);root.setAttribute('aria-hidden',on?'false':'true');document.documentElement.classList.toggle('hf-shop-open',on||!!(document.getElementById('hf-psy')&&document.getElementById('hf-psy').classList.contains('open')));
      if(on){shRender(root);setTimeout(()=>{const b=root.querySelector('.sh-back');if(b)b.focus();},60);}
      try{if(on&&location.hash!=='#shop')history.replaceState(null,'','#shop');if(!on&&location.hash==='#shop')history.replaceState(null,'',location.pathname+location.search);}catch(err){}};
    window.hfShop={open:()=>shOpen(true),close:()=>shOpen(false)};
    /* app band: start loops when visible; store / prototype buttons are placeholders */
    if(!document.body.dataset.hfab){document.body.dataset.hfab='1';
      document.addEventListener('click',(ev)=>{const a=ev.target.closest('[data-app]');if(!a)return;ev.preventDefault();const t=document.querySelector('.hf-toast');if(t){t.textContent='Прототип приложения скоро появится 💙';t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),2200);}});
      const ioA=('IntersectionObserver' in window)?new IntersectionObserver((es)=>es.forEach(e=>e.target.classList.toggle('on',e.isIntersecting)),{threshold:0.25}):null;
      const hookA=()=>{const el=document.getElementById('ch-app');if(!el||el.dataset.io)return;el.dataset.io='1';if(ioA)ioA.observe(el);else el.classList.add('on');};hookA();setInterval(hookA,1500);}
    /* app chapter: a 3D phone shows first in the middle, then turns and flies right while the text comes in line by line */
    {let aDx=0,mx=0,my=0,tmx=0,tmy=0;const ease=(k)=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
      document.addEventListener('pointermove',(ev)=>{const sec=document.getElementById('ch-app');if(!sec)return;const r=sec.querySelector('.hfa-stk').getBoundingClientRect();if(ev.clientY<r.top||ev.clientY>r.bottom){tmx=tmy=0;return;}tmx=(ev.clientX/innerWidth-0.5)*2;tmy=((ev.clientY-r.top)/r.height-0.5)*2;},{passive:true});
      const appTick=(now)=>{requestAnimationFrame(appTick);const sec=document.getElementById('ch-app');if(!sec)return;const r=sec.getBoundingClientRect();const vh=innerHeight||800;if(r.bottom<-50||r.top>vh+50)return;
      const vis=sec.querySelector('.hfa-vis'),inn=sec.querySelector('.hfa-in'),tx=sec.querySelector('.hfa-tx'),ph=sec.querySelector('.hfa-ph');if(!vis||!inn||!ph)return;const kids=[...tx.children];
      if(innerWidth<900||window.hfCalm){vis.style.transform='';ph.style.transform='rotateY(-14deg) rotateX(6deg)';kids.forEach(c=>{c.style.opacity='';c.style.transform='';});return;}
      const stH=vh-56;const p=Math.min(1,Math.max(0,(56-r.top)/Math.max(1,sec.offsetHeight-stH)));const k=Math.min(1,Math.max(0,(p-0.12)/0.5));const e=ease(k);
      const vr=vis.getBoundingClientRect(),ir=inn.getBoundingClientRect();const natural=vr.left+vr.width/2-aDx;aDx=(ir.left+ir.width/2-natural)*(1-e);
      const arc=Math.sin(k*Math.PI);vis.style.transform='translate3d('+aDx.toFixed(1)+'px,'+(-30*arc).toFixed(1)+'px,0) scale('+(1+0.14*(1-e)).toFixed(3)+')';
      mx+=(tmx-mx)*0.06;my+=(tmy-my)*0.06;const t=(now||0)/1000;
      const ry=-8*(1-e)-16*e+arc*-38+mx*10,rx=10-4*e+my*-6+Math.sin(t*1.1)*1.2,rz=-2*e+arc*4;
      ph.style.transform='translateY('+(Math.sin(t*1.3)*6).toFixed(1)+'px) rotateX('+rx.toFixed(2)+'deg) rotateY('+ry.toFixed(2)+'deg) rotateZ('+rz.toFixed(2)+'deg)';
      sec.classList.toggle('hfa-landed',e>0.97);
      kids.forEach((c,i)=>{const q=Math.min(1,Math.max(0,(e-0.3-i*0.09)/0.35));const qe=1-Math.pow(1-q,3);c.style.opacity=qe.toFixed(3);c.style.transform='translate3d('+(-50*(1-qe)).toFixed(1)+'px,0,0)';});};requestAnimationFrame(appTick);}
    /* «Психологи»: catalogue page — format (online / in person), languages, modules, free 15-min intro, booking */
    {const LN={ru:'русский',en:'английский',de:'немецкий',ko:'корейский',fr:'французский',ja:'японский',es:'испанский',no:'норвежский',ka:'грузинский',sw:'суахили',is:'исландский'};
      const PS=[
        {n:'Ева Бьянки',r:'психолог heartfix',c:'Москва',a:'м. Чистые пруды',y:6,on:1,off:1,l:['ru','en','de'],m:[0,1,2,3,4,5],p:3500,img:'img/psy/doctor_av.webp',top:1,ab:'Ведёт клиенток heartfix с первого дня: знает каждую деталь набора и все шесть модулей.'},
        {n:'Анна Келлер',r:'клинический психолог',c:'Берлин',a:'Пренцлауэр-Берг',y:14,on:1,off:1,l:['de','en','ru'],m:[0,2],p:4200,img:'img/psy/p01.webp',ab:'Работает с горем и расставаниями. Спокойная, структурная, любит домашние задания.'},
        {n:'Мин-джун Пак',r:'КПТ-терапевт',c:'Сеул',a:'Каннам',y:9,on:1,off:1,l:['ko','en'],m:[5,4],p:3600,img:'img/psy/p02.webp',ab:'Когнитивно-поведенческая терапия: тревога, сон, режим, мысли «я всё испортил».'},
        {n:'Амара Окафор',r:'семейный терапевт',c:'Торонто',y:17,on:1,off:0,l:['en','fr'],m:[1,0],p:4800,img:'img/psy/p03.webp',ab:'Отношения с близкими и друзьями: как поговорить, отпустить или помириться.'},
        {n:'Илья Северов',r:'психолог-исследователь',c:'Москва',a:'м. Тверская',y:22,on:1,off:1,l:['ru','en'],m:[5,0],p:5200,img:'img/psy/p04.webp',ab:'Привычки и срывы. Соавтор метода heartfix: знает, почему пропуск дня — не катастрофа.'},
        {n:'Юки Мори',r:'арт-терапевт',c:'Токио',y:11,on:1,off:0,l:['ja','en'],m:[2,3],p:3900,img:'img/psy/p05.webp',ab:'Когда словами не получается: рисунок, коллаж, письма. Мягко, без спешки.'},
        {n:'Хавьер Руис',r:'психотерапевт',c:'Мехико',a:'Кондеса',y:8,on:1,off:1,l:['es','en'],m:[0,4],p:3200,img:'img/psy/p06.webp',ab:'Расставания и переезды. Много юмора, никакого осуждения.'},
        {n:'Ингрид Берг',r:'нейропсихолог',c:'Осло',y:12,on:1,off:0,l:['no','en','de'],m:[5,2],p:4600,img:'img/psy/p07.webp',ab:'Как стресс влияет на сон, память и концентрацию — и что с этим делать по шагам.'},
        {n:'Конор Уолш',r:'специалист по горю',c:'Дублин',a:'Ратмайнс',y:19,on:1,off:1,l:['en'],m:[2,3],p:4400,img:'img/psy/p08.webp',ab:'Потеря близких и питомцев. Помогает горевать всерьёз и без чувства вины.'},
        {n:'Нино Беридзе',r:'гештальт-терапевт',c:'Тбилиси',a:'Сололаки',y:10,on:1,off:1,l:['ka','ru','en'],m:[1,0],p:3000,img:'img/psy/p09.webp',ab:'Незаконченные разговоры и неотправленные письма — её специальность.'},
        {n:'Джек Уилсон',r:'психолог для студентов',c:'Мельбурн',y:7,on:1,off:0,l:['en'],m:[4,0],p:3400,img:'img/psy/p10.webp',ab:'Первый переезд, первое расставание, первая сессия. Говорит просто и по делу.'},
        {n:'Ванджику Мванги',r:'травма-терапевт',c:'Найроби',y:15,on:1,off:0,l:['en','sw'],m:[2,1],p:3700,img:'img/psy/p11.webp',ab:'Когда случилось что-то тяжёлое и внезапное. Бережно и очень надёжно.'},
        {n:'Эйнар Олафссон',r:'коуч по привычкам',c:'Рейкьявик',y:13,on:1,off:0,l:['is','en'],m:[5,4],p:4100,img:'img/psy/p12.webp',ab:'Режим, спорт, сон и маленькие победы. Помогает дойти до 26-й детали.'}];
      const PF={f:'all',q:'',l:new Set(),m:-1};const yrs=(n)=>n%10===1&&n%100!==11?'год':((n%10>=2&&n%10<=4&&(n%100<12||n%100>14))?'года':'лет');
      const esc=(s)=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
      const MODN=OBJS.map(o=>o.mod);
      const card=(o,i)=>'<article class="ps-card'+(o.top?' top':'')+'" data-i="'+i+'">'+(o.top?'<span class="ps-flag">ведёт больше всех</span>':'')+'<div class="ps-ch"><b>heartfix</b><span>психолог</span></div>'
        +'<div class="ps-av"><img src="'+o.img+'" alt="" loading="lazy"></div><h3>'+esc(o.n)+'</h3><div class="ps-r">'+esc(o.r)+'</div><div class="ps-meta">'+esc(o.c)+' · '+o.y+' '+yrs(o.y)+' практики</div>'
        +'<div class="ps-fm">'+(o.on?'<span class="on">онлайн</span>':'')+(o.off?'<span class="off">очно · '+esc(o.c)+'</span>':'')+'</div>'
        +'<div class="ps-ln">'+o.l.map(k=>'<span>'+LN[k]+'</span>').join('')+'</div>'
        +'<div class="ps-pr"><b>'+rubO(o.p)+'</b> / 50&nbsp;мин</div>'
        +'<div class="ps-btns"><button type="button" class="ps-trial" data-psbook="trial">Знакомство · бесплатно</button><button type="button" class="ps-more" data-psbook="full">Профиль и&nbsp;запись</button></div></article>';
      const render=(root)=>{const list=root.querySelector('.ps-list');const q=PF.q.trim().toLowerCase();
        const r=PS.map((o,i)=>[o,i]).filter(([o])=>(PF.f==='all'||(PF.f==='on'?o.on:o.off))&&(!PF.l.size||o.l.some(k=>PF.l.has(k)))&&(PF.m<0||o.m.includes(PF.m))&&(!q||(o.n+' '+o.r+' '+o.c+' '+o.l.map(k=>LN[k]).join(' ')).toLowerCase().includes(q)));
        list.innerHTML=r.map(([o,i])=>card(o,i)).join('');root.querySelector('.ps-none').classList.toggle('on',!r.length);
        const n=r.length;root.querySelector('.ps-count').textContent=n+' '+(n%10===1&&n%100!==11?'психолог':((n%10>=2&&n%10<=4&&(n%100<12||n%100>14))?'психолога':'психологов'));};
      const chips=(root)=>{const lw=root.querySelector('.ps-langs');const used=[...new Set(PS.flatMap(o=>o.l))];
        lw.innerHTML=used.map(k=>'<label class="sh-ck"><input type="checkbox" value="'+k+'"'+(PF.l.has(k)?' checked':'')+'><span>'+LN[k]+'</span></label>').join('');
        const md=root.querySelector('.ps-mods');md.innerHTML='<button type="button" class="sh-mod" role="radio" data-m="-1" aria-checked="'+(PF.m<0)+'">любой</button>'+MODN.map((nm,k)=>'<button type="button" class="sh-mod" role="radio" data-m="'+k+'" aria-checked="'+(PF.m===k)+'">'+nm+'</button>').join('');
        root.querySelectorAll('.ps-fmt .sh-tab').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.f===PF.f)));};
      /* booking dialog */
      const DAYS=['вс','пн','вт','ср','чт','пт','сб'],MON=['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'];
      let B=null,lastFocus=null;
      const packP=(o)=>Math.round(o.p*4*0.85/10)*10;
      const slots=(i,d)=>{const base=[10,11,12,14,15,17,18,19,20];return base.filter((h,k)=>((i*7+d*3+k*5)%4)!==0).slice(0,5).map(h=>h+':00');};
      const dlgHTML=(root)=>{const o=PS[B.i];const now=new Date();const days=[];for(let d=1;d<=6;d++){const dt=new Date(now.getTime()+d*864e5);days.push({d,lab:DAYS[dt.getDay()]+' '+dt.getDate()+' '+MON[dt.getMonth()]});}
        if(B.day==null)B.day=1;const tr=B.kind==='trial';const fmts=[o.on?'on':null,o.off?'off':null].filter(Boolean);if(!fmts.includes(B.fmt))B.fmt=fmts[0];if(!o.l.includes(B.lang))B.lang=o.l[0];
        if(B.done)return '<button type="button" class="ps-x" aria-label="Закрыть">×</button><div class="ps-ok"><div class="ps-av big"><img src="'+o.img+'" alt=""></div><h3>'+(tr?'Готово! Ты&nbsp;записана':'Сессия в&nbsp;корзине')+'</h3><p>'+(tr?'Бесплатное знакомство, 15&nbsp;минут':(B.kind==='pack'?'Пакет из&nbsp;4&nbsp;сессий, первая':'Сессия, 50&nbsp;минут'))+' · '+esc(B.dlab)+', '+B.t+' · '+(B.fmt==='on'?'онлайн':'очно, '+esc(o.c)+(o.a?', '+esc(o.a):''))+' · '+LN[B.lang]+'.</p><p>'+esc(o.n.split(' ')[0])+' напишет тебе за&nbsp;день до&nbsp;встречи'+(B.sync?' и&nbsp;уже видит твой прогресс по&nbsp;деталям':'')+'.'+(tr?'':' Время держим за&nbsp;тобой 24&nbsp;часа&nbsp;— оплати в&nbsp;корзине.')+'</p><div class="ps-gos">'+(tr?'':'<button type="button" class="ps-go" data-opencart>Открыть корзину</button>')+'<button type="button" class="ps-go ps-pay ps-x2">'+(tr?'Хорошо':'Выбрать ещё')+'</button></div></div>';
        return '<button type="button" class="ps-x" aria-label="Закрыть">×</button><div class="ps-dl"><div class="ps-dhd"><div class="ps-av big"><img src="'+o.img+'" alt=""></div><div><h3>'+esc(o.n)+'</h3><div class="ps-r">'+esc(o.r)+' · '+esc(o.c)+' · '+o.y+' '+yrs(o.y)+'</div><p>'+esc(o.ab)+'</p>'
          +'<div class="ps-ln">'+o.l.map(k=>'<span>'+LN[k]+'</span>').join('')+'</div><div class="ps-tags">с&nbsp;модулями: '+o.m.map(k=>MODN[k]).join(', ')+'</div></div></div>'
          +'<div class="ps-step"><div class="ps-sk">1 · что записываем</div><div class="ps-kinds k3"><button type="button" data-k="trial" aria-pressed="'+tr+'"><b>Знакомство</b><span>15&nbsp;мин · бесплатно</span><small>поговорить и&nbsp;понять, подходите ли вы друг другу</small></button><button type="button" data-k="full" aria-pressed="'+(B.kind==='full')+'"><b>Сессия</b><span>50&nbsp;мин · '+rubO(o.p)+'</span><small>одна встреча по&nbsp;твоей истории</small></button><button type="button" data-k="pack" aria-pressed="'+(B.kind==='pack')+'"><b>Пакет на&nbsp;26&nbsp;дней</b><span>4 сессии · '+rubO(packP(o))+'</span><small>раз в&nbsp;неделю, пока идёт набор · −15%</small></button></div></div>'
          +'<div class="ps-step"><div class="ps-sk">2 · формат и&nbsp;язык</div><div class="ps-row"><div class="pb-seg ps-seg" role="group" aria-label="Формат">'+fmts.map(f=>'<button type="button" class="pb-b" data-fmt="'+f+'" aria-pressed="'+(B.fmt===f)+'">'+(f==='on'?'онлайн':'очно · '+esc(o.c))+'</button>').join('')+'</div>'
          +'<div class="pb-seg ps-seg" role="group" aria-label="Язык">'+o.l.map(k=>'<button type="button" class="pb-b" data-lang="'+k+'" aria-pressed="'+(B.lang===k)+'">'+LN[k]+'</button>').join('')+'</div></div>'+(B.fmt==='off'&&o.a?'<div class="ps-addr">адрес: '+esc(o.c)+', '+esc(o.a)+'</div>':'')+(o.off?'':'<div class="ps-addr">очно не&nbsp;принимает&nbsp;— только онлайн</div>')+'</div>'
          +'<div class="ps-step"><div class="ps-sk">3 · день и&nbsp;время <i>(по&nbsp;твоему часовому поясу)</i></div><div class="ps-days">'+days.map(x=>'<button type="button" data-day="'+x.d+'" data-lab="'+x.lab+'" aria-pressed="'+(B.day===x.d)+'">'+x.lab+'</button>').join('')+'</div><div class="ps-times">'+slots(B.i,B.day).map(t=>'<button type="button" data-t="'+t+'" aria-pressed="'+(B.t===t)+'">'+t+'</button>').join('')+'</div></div>'
          +'<div class="ps-step"><div class="ps-sk">4 · контакты</div><div class="ps-row"><label class="ps-f"><span>Имя</span><input type="text" class="ps-name" autocomplete="name" value="'+esc(B.name||'')+'"></label><label class="ps-f"><span>Телефон или Telegram</span><input type="text" class="ps-tel" autocomplete="tel" value="'+esc(B.tel||'')+'"></label></div>'
          +'<label class="sh-ck ps-sync"><input type="checkbox" class="ps-syncb"'+(B.sync?' checked':'')+'><span>Проходить набор вместе: психолог видит, какие детали я&nbsp;поставила</span></label></div>'
          +'<div class="ps-foot"><div class="ps-sum">'+(tr?'<b>0&nbsp;₽</b> знакомство':(B.kind==='pack'?'<b>'+rubO(packP(o))+'</b> 4 сессии, первая · '+esc(B.dlab||'')+'':'<b>'+rubO(o.p)+'</b> сессия'))+'</div>'+(tr?'<button type="button" class="ps-go">Записаться на&nbsp;знакомство</button>':'<div class="ps-gos"><button type="button" class="ps-go ps-pay" data-pay="cart">В&nbsp;корзину</button><button type="button" class="ps-go" data-pay="now">Оплатить сейчас</button></div>')+'</div><p class="ps-err" aria-live="polite"></p></div>';};
      const dlgDraw=(root)=>{const d=root.querySelector('.ps-dlg');d.querySelector('.ps-dbox').innerHTML=dlgHTML(root);};
      const dlgOpen=(root,i,kind)=>{B={i,kind,day:1,t:null,fmt:null,lang:null,sync:true,done:false};lastFocus=document.activeElement;const d=root.querySelector('.ps-dlg');d.hidden=false;dlgDraw(root);requestAnimationFrame(()=>d.classList.add('open'));setTimeout(()=>{const x=d.querySelector('.ps-x');if(x)x.focus();},60);};
      const dlgClose=(root)=>{const d=root.querySelector('.ps-dlg');d.classList.remove('open');setTimeout(()=>{d.hidden=true;},250);B=null;if(lastFocus&&lastFocus.focus)try{lastFocus.focus();}catch(e){}};
const psTop=(root)=>{requestAnimationFrame(()=>{if(root.scrollTop<4)return;root.scrollTo({top:0,behavior:'smooth'});setTimeout(()=>{if(root.scrollTop>4)root.scrollTop=0;},700);});};
      let psB=false;
      let psState=false;
      const psOpen=(on,pre)=>{const root=document.getElementById('hf-psy');psState=!!on;if(!root){document.documentElement.classList.toggle('hf-shop-open',!!(document.getElementById('hf-shop')&&document.getElementById('hf-shop').classList.contains('open')));return;}
        if(on&&window.hfShop&&document.getElementById('hf-shop').classList.contains('open'))window.hfShop.close();
        if(!root.dataset.psb){psB=true;root.dataset.psb='1';
          root.querySelector('.ps-back').addEventListener('click',()=>psOpen(false));
          root.querySelector('.ps-q').addEventListener('input',(e)=>{PF.q=e.target.value;render(root);});
          root.addEventListener('change',(e)=>{const c=e.target.closest('.ps-langs input');if(c){c.checked?PF.l.add(c.value):PF.l.delete(c.value);render(root);psTop(root);}const sb=e.target.closest('.ps-syncb');if(sb&&B)B.sync=sb.checked;});
          root.addEventListener('input',(e)=>{if(!B)return;if(e.target.classList.contains('ps-name'))B.name=e.target.value;if(e.target.classList.contains('ps-tel'))B.tel=e.target.value;});
          root.addEventListener('click',(e)=>{const t=e.target;
            const tb=t.closest('.ps-fmt .sh-tab');if(tb){PF.f=tb.dataset.f;chips(root);render(root);psTop(root);return;}
            const md=t.closest('.ps-mods .sh-mod');if(md){PF.m=+md.dataset.m;chips(root);render(root);psTop(root);return;}
            if(t.closest('.ps-reset')){PF.f='all';PF.q='';PF.l.clear();PF.m=-1;root.querySelector('.ps-q').value='';chips(root);render(root);psTop(root);return;}
            const bk=t.closest('.ps-card [data-psbook]');if(bk){e.stopPropagation();dlgOpen(root,+bk.closest('.ps-card').dataset.i,bk.dataset.psbook);return;}
            const cd=t.closest('.ps-card');if(cd&&!t.closest('button')){dlgOpen(root,+cd.dataset.i,'trial');return;}
            if(!B)return;
            if(t.closest('.ps-x,.ps-x2')||t.classList.contains('ps-dlg')){dlgClose(root);return;}
            const k=t.closest('[data-k]');if(k){B.kind=k.dataset.k;dlgDraw(root);return;}
            const f=t.closest('[data-fmt]');if(f){B.fmt=f.dataset.fmt;dlgDraw(root);return;}
            const l=t.closest('[data-lang]');if(l){B.lang=l.dataset.lang;dlgDraw(root);return;}
            const d=t.closest('[data-day]');if(d){B.day=+d.dataset.day;B.dlab=d.dataset.lab;B.t=null;dlgDraw(root);return;}
            const tm=t.closest('[data-t]');if(tm){B.t=tm.dataset.t;if(!B.dlab){const db=root.querySelector('.ps-days [aria-pressed=true]');B.dlab=db?db.dataset.lab:'';}dlgDraw(root);return;}
            if(t.closest('[data-opencart]')){dlgClose(root);psOpen(false);setTimeout(()=>window.hfCart.open(),350);return;}
            if(t.closest('.ps-go')){const er=root.querySelector('.ps-err');const miss=!B.t?'Выбери время':(!(B.name||'').trim()?'Напиши имя':(!(B.tel||'').trim()?'Оставь телефон или Telegram':''));if(miss){er.textContent=miss;return;}
              if(!B.dlab){const db=root.querySelector('.ps-days [aria-pressed=true]');B.dlab=db?db.dataset.lab:'';}if(B.kind!=='trial'){const o=PS[B.i];const pk=B.kind==='pack';cAdd({id:'psy-'+B.i+'-'+B.kind+'-'+B.day+'-'+B.t,one:true,n:(pk?'Пакет 4 сессии · ':'Сессия · ')+o.n,s:B.dlab+', '+B.t+' · '+(B.fmt==='on'?'онлайн':'очно, '+o.c)+' · '+LN[B.lang],p:pk?packP(o):o.p});
                if(t.closest('[data-pay=now]')){dlgClose(root);psOpen(false);setTimeout(()=>window.hfCart.open(),350);return;}}
              B.done=true;dlgDraw(root);const x=root.querySelector('.ps-x2');if(x)x.focus();return;}});
          document.addEventListener('keydown',(ev)=>{if(ev.key!=='Escape'||!root.classList.contains('open'))return;if(B){dlgClose(root);return;}psOpen(false);});
          {const ft=document.getElementById('hf-foot');if(ft&&!root.querySelector('.ps-ftc')){const c=ft.cloneNode(true);c.removeAttribute('id');c.classList.add('ps-ftc');const f=c.querySelector('.hf-ft-mail');if(f)f.remove();c.querySelectorAll('.hf-ft-set').forEach(e=>e.remove());root.appendChild(c);}}}
        if(on){chips(root);render(root);}
        root.classList.toggle('open',on);root.setAttribute('aria-hidden',on?'false':'true');document.documentElement.classList.toggle('hf-shop-open',on||document.getElementById('hf-shop').classList.contains('open'));
        if(on){root.scrollTop=0;if(pre!=null)setTimeout(()=>dlgOpen(root,pre,'trial'),300);else setTimeout(()=>{const b=root.querySelector('.ps-back');if(b)b.focus();},60);}else if(B)dlgClose(root);
        try{if(on&&location.hash!=='#psy')history.replaceState(null,'','#psy');if(!on&&location.hash==='#psy')history.replaceState(null,'',location.pathname+location.search);}catch(err){}};
      window.hfPsy={open:(i)=>psOpen(true,i),close:()=>psOpen(false)};
      /* the page template can re-render this block: keep the open state and the listeners in sync with it */
      setInterval(()=>{const r=document.getElementById('hf-psy');const sh=document.getElementById('hf-shop');const shOn=!!(sh&&sh.classList.contains('open'));
        if(r){if(psState&&!r.dataset.psb){psOpen(true);return;}if(r.classList.contains('open')!==psState){r.classList.toggle('open',psState);r.setAttribute('aria-hidden',psState?'false':'true');}
          if(psState&&!r.querySelector('.ps-card')&&!r.querySelector('.ps-none.on')){chips(r);render(r);}if(!B){const d=r.querySelector('.ps-dlg');if(d&&!d.hidden){d.hidden=true;d.classList.remove('open');}}}
        else if(psState)psState=false;
        const want=psState||shOn;if(document.documentElement.classList.contains('hf-shop-open')!==want)document.documentElement.classList.toggle('hf-shop-open',want);},400);
      if(!document.body.dataset.psyb){document.body.dataset.psyb='1';
        document.addEventListener('click',(ev)=>{const a=ev.target.closest('.hf-psylink,[data-psypage]');if(a){ev.preventDefault();{const sh=document.getElementById('hf-shop');if(sh&&sh.classList.contains('open')&&window.hfShop)window.hfShop.close();}psOpen(true,a.dataset.psypage===''||a.dataset.psypage==null?null:+a.dataset.psypage);return;}
          const nav=ev.target.closest('a[href^="#ch-"],.hf-shoplink,[data-shop]');const r=document.getElementById('hf-psy');if(nav&&r&&r.classList.contains('open'))psOpen(false);});
        if(location.hash==='#psy')setTimeout(()=>psOpen(true),300);}}
    let c14b=false;
    this._c14=()=>{if(c14b&&document.body.dataset.c14b)return;c14b=true;document.body.dataset.c14b='1';
      document.addEventListener('click',(ev)=>{const a=ev.target.closest('.hf-shoplink,[data-shop]');if(a){ev.preventDefault();shOpen(true);return;}const nav=ev.target.closest('a[href^="#ch-"]');if(nav&&document.getElementById('hf-shop')&&document.getElementById('hf-shop').classList.contains('open'))shOpen(false);});
      document.addEventListener('keydown',(ev)=>{if(ev.key==='Escape'&&document.getElementById('hf-shop').classList.contains('open')&&!document.querySelector('.hf-cart.open'))shOpen(false);});
      if(location.hash==='#shop')setTimeout(()=>shOpen(true),300);};
    /* mobile: burger menu with every chapter + shop + sound/calm toggles */
    {const hd=document.querySelector('header>div');if(hd&&!hd.querySelector('.hf-burger')){const b=document.createElement('button');b.type='button';b.className='hf-burger';b.setAttribute('aria-label','Меню');b.setAttribute('aria-expanded','false');b.innerHTML='<i></i>';hd.appendChild(b);
      const L=[['x1','О методе','01'],['02','Знакомство'],['03','Комплект'],['01','Модули','04'],['05','Сборка'],['06','Правила'],['app','Приложение','07'],['09','Отзывы','08'],['08','Вопросы','09'],['10','Заказ','10']];
      const nav=document.createElement('nav');nav.className='hf-mnav';nav.setAttribute('aria-label','Главы');
      nav.innerHTML=L.map(c=>'<a href="#ch-'+c[0]+'"><span>'+(c[2]||c[0])+'</span>'+c[1]+'</a>').join('')+'<a href="#ch-07" data-book><span>☰</span>Инструкция</a>'+'<a href="#psy" class="shop hf-psylink"><span>→</span>Психологи</a>'+'<a href="#shop" class="shop hf-shoplink"><span>→</span>Магазин</a>';
      document.body.appendChild(nav);
      const set=(o)=>{document.documentElement.classList.toggle('hf-menu',o);b.setAttribute('aria-expanded',o?'true':'false');};
      b.addEventListener('click',()=>set(!document.documentElement.classList.contains('hf-menu')));
      nav.addEventListener('click',(e)=>{if(e.target.closest('a'))set(false);});
      document.addEventListener('keydown',(e)=>{if(e.key==='Escape')set(false);});
      window.addEventListener('resize',()=>{if(window.innerWidth>=900)set(false);});}}
    /* portrait screens: cameras flagged with userData.fitRef pull back so the scene keeps its width */
    if(typeof T!=='undefined'&&T.PerspectiveCamera&&!T.PerspectiveCamera.prototype._hfFit){const up0=T.PerspectiveCamera.prototype.updateProjectionMatrix;T.PerspectiveCamera.prototype._hfFit=true;
      T.PerspectiveCamera.prototype.updateProjectionMatrix=function(){const f=this.userData&&this.userData.fitRef;if(f){this.zoom=(window.innerWidth<900&&this.aspect<f)?Math.max(0.3,this.aspect/f):1;}return up0.call(this);};}
    /* shop on phones: filters fold behind one button */
    {const fl=document.querySelector('#hf-shop .sh-filters');if(fl&&!document.querySelector('.sh-ftog')){const b=document.createElement('button');b.type='button';b.className='sh-ftog';b.setAttribute('aria-expanded','false');b.innerHTML='<span>Фильтры</span><b>+</b>';fl.parentNode.insertBefore(b,fl);
      b.addEventListener('click',()=>{const o=!document.documentElement.classList.contains('sh-fopen');document.documentElement.classList.toggle('sh-fopen',o);b.setAttribute('aria-expanded',o?'true':'false');});}}
    const DOCK=[[-1.45,0.75,0.62,0.3],[-0.95,1.15,0.7,-0.2],[-0.4,0.95,0.86,0.4],[0.4,0.95,0.86,-0.3],[0.95,1.15,0.7,0.25],[1.45,0.75,0.62,-0.4],[-1.55,0.15,0.6,0.1],[-0.95,0.4,0.88,-0.15],[-0.35,0.25,0.95,0.2],[0.25,-0.25,0.95,-0.3],[-1.15,-0.45,0.72,0.35],[-0.5,-0.55,0.92,-0.1],[0.45,-0.7,0.9,0.3],[1.05,-0.55,0.7,-0.25],[-0.6,-1.15,0.74,0.15],[0.2,-1.35,0.7,-0.35]];
    parts.forEach((p,i)=>{p.userData.a=-Math.PI/2+i/parts.length*Math.PI*2;p.userData.z=(i%2?0.9:-0.3);p.userData.rx=0.3+((i*37)%10)/14;p.userData.ry=0.4+((i*53)%10)/12;p.userData.t0=0.12+i*0.036;});
    const rack=new T.Group();scene.add(cam);cam.add(rack);const RX=[3.45,4.83],RY0=3.0,RS=0.94;
    mesh(new T.BoxGeometry(2.86,8*RS+0.2,0.1),'#FBFBF8',rack,true,[4.14,RY0-3.5*RS,-0.62]);
    for(let r=0;r<=8;r++)mesh(new T.BoxGeometry(2.8,0.035,0.2),'#2A2A2E',rack,true,[4.14,RY0+RS/2-r*RS,-0.5]);
    mesh(new T.BoxGeometry(0.035,8*RS,0.2),'#2A2A2E',rack,true,[4.14,RY0-3.5*RS,-0.5]);
    const ntag=(n)=>{const tx=ctex(96,64,(x,w,h)=>{x.fillStyle='#121212';x.font='500 40px "IBM Plex Mono", monospace';x.textBaseline='middle';x.fillText(n,6,34);});const sp=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true}));sp.scale.set(0.27,0.18,1);return sp;};
    const CELL=[];for(let i=0;i<16;i++){const c=V3(RX[i%2],RY0-Math.floor(i/2)*RS,-0.3);CELL.push(c);const tg=ntag((i<9?'0':'')+(i+1));tg.position.set(c.x-0.5,c.y+0.31,-0.38);rack.add(tg);}
    const sh2=ctex(512,128,(x,w,h)=>{x.clearRect(0,0,w,h);x.save();x.beginPath();x.ellipse(w/2,h/2,w/2-8,h/2-10,0,0,7);x.clip();x.strokeStyle='rgba(18,18,18,.55)';x.lineWidth=3;for(let i=-h;i<w+h;i+=11){x.beginPath();x.moveTo(i,h);x.lineTo(i+h,0);x.stroke();}x.restore();});
    const shadow=new T.Mesh(new T.PlaneGeometry(4.6,0.95),new T.MeshBasicMaterial({map:sh2,transparent:true,depthWrite:false}));shadow.position.set(0.3,-3.02,-0.8);scene.add(shadow);
    this._mx=0;this._my=0;const onMove=(ev)=>{this._mx=(ev.clientX/window.innerWidth-0.5);this._my=(ev.clientY/window.innerHeight-0.5);};window.addEventListener('pointermove',onMove);
    const sm=(v)=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v);};
    const tmp=V3(0,0,0),pw=V3(0,0,0),look=V3(0,0,0);
    if(this._sel==null)this._sel=-1;
    const pc=document.getElementById('hfPart');let R2=null,sc2=null,cam2=null,holder=null,shown=-2;
    if(pc){try{R2=new T.WebGLRenderer({canvas:pc,antialias:true,alpha:true});R2.setPixelRatio(window.hfLite?1:Math.min(2,window.devicePixelRatio||1));R2.setClearColor(0x000000,0);}catch(err){R2=null;}
      if(R2){sc2=new T.Scene();sc2.add(new T.AmbientLight(0xffffff,0.55));const d2=new T.DirectionalLight(0xffffff,0.95);d2.position.set(3,4,5);sc2.add(d2);cam2=new T.PerspectiveCamera(30,1.5,0.1,50);cam2.position.set(0,0.25,4.4);cam2.lookAt(0,0,0);holder=new T.Group();sc2.add(holder);}}
    this._R2=R2;
    const ray=new T.Raycaster();const ndc=new T.Vector2();
    const pick=(ev)=>{const r=cv.getBoundingClientRect();ndc.set(((ev.clientX-r.left)/r.width)*2-1,-((ev.clientY-r.top)/r.height)*2+1);ray.setFromCamera(ndc,cam);const hits=ray.intersectObjects(parts,true);if(!hits.length)return -1;let o=hits[0].object;while(o&&parts.indexOf(o)<0)o=o.parent;return o?parts.indexOf(o):-1;};
    const onDown=(ev)=>{const i=pick(ev);if(i>=0){this._sel=i;this._photo=i;this.setState({selPart:i,pop:true});}};
    const onHover=(ev)=>{cv.style.cursor=(pick(ev)>=0)?'pointer':'default';};
    cv.addEventListener('pointerdown',onDown);cv.addEventListener('pointermove',onHover);
    const clock=new T.Clock();
    const loop=()=>{if(this._dead){window.removeEventListener('pointermove',onMove);return;}if(document.getElementById('hf3d')!==cv||(cv1&&document.getElementById('hf3d1')!==cv1)||(b3cv3&&document.getElementById('hf3d2')!==b3cv3)||(c4cv&&document.getElementById('hf3d3')!==c4cv)||(c5cv&&document.getElementById('hf3d4')!==c5cv)||(c7cv&&document.getElementById('hf3d5')!==c7cv)||(c6cv&&document.getElementById('hf3d6')!==c6cv)||(c9cv&&document.getElementById('hf3d7')!==c9cv)||(cAcv&&document.getElementById('hf3d8')!==cAcv)||(cMcv&&document.getElementById('hf3d9')!==cMcv)||(pc&&document.getElementById('hfPart')!==pc)){window.removeEventListener('pointermove',onMove);try{R.dispose();if(R2)R2.dispose();if(this._R1)this._R1.dispose();if(this._R3)this._R3.dispose();if(this._R4)this._R4.dispose();if(this._R5)this._R5.dispose();if(this._R7)this._R7.dispose();if(this._R6b)this._R6b.dispose();if(this._R9)this._R9.dispose();if(this._RA)this._RA.dispose();if(this._RM)this._RM.dispose();if(this._RX)this._RX.dispose();}catch(err){}this._RX=null;this._cX=null;this._RM=null;this._c11=null;this._c12=null;this._c13=null;this._c14=null;this._RA=null;this._c8=null;this._c9=null;this._c10=null;this._R9=null;this._c7=null;this._R6b=null;this._c6=null;this._R7=null;this._c5=null;this._R5=null;this._c4=null;this._R4=null;this._c3=null;this._R1=null;this._c1=null;this._R3=null;this._c2=null;this._R2=null;this._R=null;this._w=0;this._h=0;this.init3D();return;}this._rafG=requestAnimationFrame(loop);
      if(window.hfLite){this._fk=(this._fk||0)+1;if(this._fk%2)return;}
      const t=window.hfCalm?(this._tCalm!=null?this._tCalm:(this._tCalm=clock.getElapsedTime())):(this._tCalm=null,clock.getElapsedTime());const dt=Math.min(0.05,t-(this._lt||t));this._lt=t;const tg=this._tA||0;const cur=this._Ac||0;const sp=tg>cur?0.13:0.3;this._Ac=cur+Math.sign(tg-cur)*Math.min(Math.abs(tg-cur),dt*sp);const A=this._Ac;const e=1-A;if(Math.abs((this._lastPa||0)-A)>0.01||(A===tg&&this._lastPa!==A)){this._lastPa=A;this.setState({pa:A});}SEED.value=(Math.floor(t*7)%5)*0.73;
      const w=cv.clientWidth,h=cv.clientHeight;if(w&&h&&(w!==this._w||h!==this._h)){this._w=w;this._h=h;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
      const ti=this._insp||0;const icur=this._ic||0;this._ic=icur+Math.sign(ti-icur)*Math.min(Math.abs(ti-icur),dt*1.3);const ic=sm(this._ic);const open=Math.max(sm((A-0.02)/0.09)*(1-sm((A-0.74)/0.1)),ic);const zoom=Math.max(sm((A-0.03)/0.1)*(1-sm((A-0.76)/0.12)),ic);
      root.rotation.y=(Math.sin(t*0.45)*0.4+this._mx*0.5)*(1-zoom*0.85);root.rotation.x=(Math.sin(t*0.33)*0.08+this._my*0.25)*(1-zoom*0.85);
      hinge.rotation.x=-1.95*open;
      port.updateMatrixWorld(true);port.getWorldPosition(pw);
      const zr=sm((A-0.03)/0.1)*(1-sm((A-0.76)/0.12));const fx=0.35*zr*(1-ic)+ic;const dz=2.2*zr*(1-ic)+7.4*ic;cam.position.set(pw.x*fx,0.4+(pw.y-0.4)*fx,12.3-dz);look.set(pw.x*Math.max(0.6*zr,ic),pw.y*Math.max(0.6*zr,ic),0);cam.lookAt(look);if(this._w&&this._w<900&&cam.aspect<1.05){const w=this._w,h=this._h;const cr=cv.getBoundingClientRect();const lfE=cv.parentElement.querySelector('.beatw');const brE=cv.parentElement.querySelector('.hf-bar');const topPx=lfE?Math.min(h*0.5,lfE.parentElement.getBoundingClientRect().bottom-cr.top+6):h*0.3;const botPx=brE?Math.max(56,cr.bottom-brE.getBoundingClientRect().top+6):80;const V0=Math.tan(15*Math.PI/180)*12.3*2;const rw=Math.min(w,500);const rackPx=0.348*rw;const hrp=Math.max(140,h-topPx-botPx-rackPx-8);const upp=6.1/hrp;cam.zoom=V0/(h*upp);const offY=(h/2-(topPx+hrp/2)+0.15/upp)*(1-ic);const rs=0.94*rw*upp/7.72;rack.scale.setScalar(rs);this._rs=rs;rack.rotation.z=Math.PI/2;const ry=h-botPx-rackPx/2+ic*h*0.8;const Yc=(h/2-(ry+offY))*upp;rack.position.set(-0.29*rs,Yc-4.14*rs,-12.3);cam.updateMatrixWorld(true);cam.setViewOffset(w,h,0,offY,w,h);cam.updateProjectionMatrix();}else{cam.zoom=1;rack.rotation.z=0;{const hw=Math.tan(15*Math.PI/180)*12.3*cam.aspect;const vh2=Math.tan(15*Math.PI/180)*12.3*2;const rs=Math.min(1.05,vh2*0.86/7.75);rack.scale.setScalar(rs);this._rs=rs;rack.position.set(hw*0.9-5.57*rs+ic*hw*1.3,0.45*rs-0.4,-12.3);cam.updateMatrixWorld(true);}if(this._w){cam.setViewOffset(this._w,this._h,-0.035*this._w*(1-ic),0.02*this._h*(1-ic),this._w,this._h);cam.updateProjectionMatrix();}}
      let done=0;
      parts.forEach((p,i)=>{const u=p.userData;const q=Math.max(sm((A-u.t0)/0.1),ic);const isSel=this._sel===i;
        const cw=CELL[i].clone();rack.localToWorld(cw);root.worldToLocal(cw);const ox=cw.x,oy=cw.y+Math.sin(t*1.6+i)*0.025,oz=cw.z;
        const s=sockets[i];tmp.set(0,0,0);s.s.localToWorld(tmp);root.worldToLocal(tmp);
        const lift=Math.sin(q*Math.PI)*0.9;
        p.position.set(ox+(tmp.x-ox)*q,oy+(tmp.y-oy)*q+lift*0.3,oz+(tmp.z+0.05-oz)*q+lift);
        if(u.fit==null){p.scale.setScalar(1);p.rotation.set(0,0,0);p.position.set(0,0,0);p.updateMatrixWorld(true);const bx=new T.Box3().setFromObject(p);const sz=bx.getSize(V3(0,0,0));u.cOff=bx.getCenter(V3(0,0,0));u.fit=Math.min(0.92/Math.max(Math.hypot(sz.x,sz.z),0.01),0.58/Math.max(sz.y,0.01));}const sCell=u.fit*(this._rs||1);const sSock=0.25*u.s;const scl=(sCell+(sSock-sCell)*q)*(isSel?(q<0.5?1.1:1.5):1);p.scale.setScalar(scl);p.rotation.set(0.12*(1-q),Math.sin(t*0.7+i)*0.35*(1-q)+(isSel?Math.sin(t*3)*0.3:0),0);{const off=u.cOff.clone().applyEuler(p.rotation).multiplyScalar(scl*(1-q));p.position.sub(off);p.position.y-=0.06*(this._rs||1)*(1-q);}if(isSel&&q>0.5)p.position.addScaledVector(V3(0,0,1),0.3+Math.sin(t*4)*0.05);
        const inn=q>0.98;if(inn)done++;s.led.material.color.set(inn?'#2B6BF0':'#8C939C');if(isSel)s.led.material.color.set(Math.sin(t*8)>0?'#2B6BF0':'#FBFBF8');});
      this._done=done;
      const heal=sm((A-0.86)/0.1);crack.visible=heal<0.99;crack.scale.setScalar(1);stitches.forEach((st,i)=>{st.scale.setScalar(Math.max(0.001,sm(heal*1.4-i*0.1)));});
      const bt2=A>0.97?1+0.06*Math.pow(Math.max(0,Math.sin(t*5.2)),8):1+0.015*Math.pow(Math.max(0,Math.sin(t*3.1+Math.sin(t*1.7)*2)),6);heart.scale.setScalar(bt2);
      shadow.scale.set(0.9+0.15*A,1,1);
      if(R2){const sl=this._photo==null?0:this._photo;if(sl!==shown){shown=sl;while(holder.children.length)holder.remove(holder.children[0]);const c=parts[sl].clone(true);c.position.set(0,0,0);c.rotation.set(0,0,0);c.scale.setScalar(1);c.updateMatrixWorld(true);const box=new T.Box3().setFromObject(c);const sz=box.getSize(V3(0,0,0));const ct=box.getCenter(V3(0,0,0));c.position.sub(ct);const wr=new T.Group();wr.add(c);wr.scale.setScalar(1.3/Math.max(sz.x,sz.y,sz.z,0.01));holder.add(wr);}
        holder.rotation.y=t*0.8;holder.rotation.x=Math.sin(t*0.6)*0.25;const pw2=pc.clientWidth,ph2=pc.clientHeight;if(pw2&&ph2&&(pw2!==this._pw||ph2!==this._ph)){this._pw=pw2;this._ph=ph2;R2.setSize(pw2,ph2,false);cam2.aspect=pw2/ph2;cam2.updateProjectionMatrix();}R2.render(sc2,cam2);}
      if(cv.getBoundingClientRect().bottom>-20)R.render(scene,cam);if(this._c1)this._c1(t);if(this._c2)this._c2(t);if(this._cX)this._cX(t);if(this._c3)this._c3(t);if(this._c4)this._c4(t);if(this._c5)this._c5(t);if(this._c6)this._c6(t);if(this._c7)this._c7(t);if(this._c8)this._c8(t);if(this._c9)this._c9(t);if(this._c10)this._c10(t);if(this._c11)this._c11(t);if(this._c12)this._c12(t);if(this._c13)this._c13(t);if(this._c14)this._c14(t);};
    loop();this.setState({three:true});
  }
  renderVals(){
    const s=this.state||{};const active=s.active||0;const a=s.pa||0;const e=1-a;const seen=s.seen||{};
    const W=1440,H=780;const vh0=Math.min(s.vh||900,1000);const stage=Math.max(420,vh0-56);const k=(s.vw||1440)/W;const HH=stage/k;const lineH=Math.max(150,Math.min(330,(HH-112)/2));const lw=(s.vw||1440)>=1180?200:0;const k1=Math.min(((s.vw||1440)-lw-40)/W,(stage-24)/H);const MOB=(s.vw||1440)<900,VW=s.vw||1440;
    const wheel=CH.map((c,i)=>{const d=i-active;const ad=Math.abs(d);const th=d*25*Math.PI/180;const r=ad===0?100:108;
      const x=r*Math.cos(th);const y=190+r*Math.sin(th)-(ad===0?14:10);const op=ad===0?1:(ad===1?0.45:(ad===2?0.2:0));
      return {href:'#ch-'+c[0],small:(c[2]||c[0])+' · '+c[1],big:c[1],cls:'wl'+(ad===0?' on':''),style:`position:absolute;left:0;top:0;transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px);white-space:nowrap;text-decoration:none;color:#121212;opacity:${op};pointer-events:${ad<3?'auto':'none'}`};});
    const pp={};POS.forEach((p,i)=>{const x=p[0]*e+CX*(1-e),y=p[1]*e+(CY+10)*(1-e);const sc=0.25+0.75*e;pp['p'+(i+1)]=`transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${sc.toFixed(3)});opacity:${Math.min(1,e*1.8).toFixed(2)}`;});
    const sh=(dx,dy,r)=>`transform-box:fill-box;transform-origin:center;transform:translate(${(dx*e).toFixed(1)}px,${(dy*e).toFixed(1)}px) rotate(${(r*e).toFixed(2)}deg)`;
    const nums=POS.map((p,i)=>{const lx=CX+292*Math.cos(p[2]),ly=CY+268*Math.sin(p[2]);return {n:String(i+1),style:`position:absolute;left:${(lx/620*100).toFixed(2)}%;top:${(ly/600*100).toFixed(2)}%;transform:translate(-50%,-50%);border:1px solid #121212;background:#FBFBF8;font-size:10px;line-height:1;padding:3px 4px;min-width:18px;text-align:center;opacity:${e.toFixed(2)};transition:opacity .2s`};});
    const tiles=TILES.map((k,ti)=>{const last=ti===TILES.length-1;const on=last?'#121212':'#FBFBF8';const bg=last?'#86B2EE':'#121212';
      return {arrow:last?'▶':'',style:`display:grid;grid-template-columns:repeat(7,1fr);width:58px;height:58px;padding:6px;background:${bg};gap:0`,cells:PIX[k].join('').split('').map(ch=>`display:block;aspect-ratio:1;background:${ch==='X'?on:'transparent'}`)};});
    const sel=s.sel==null?0:s.sel;const C=OBJS[sel];
    return {
      wheel,curNum:CH[active][2]||CH[active][0],numStrip:`transform:translateY(${(-active*176).toFixed(0)}px)`,heartD:HEART_D,gearD:GEAR_D,springD:SPRING_D,leadD:LEAD_D,pp,nums,tiles,
      leadStyle:`opacity:${e.toFixed(2)}`,shL:sh(-74,8,-7),shR:sh(74,-8,6),
      c1Section:`position:relative;height:${stage}px;background:#FBFBF8;overflow:hidden;display:flex;align-items:center;justify-content:center;padding-left:${lw}px`,
      c2Section:`position:relative;height:${Math.round(stage*5.6)}px;background:#FBFBF8;padding-left:${lw}px`,c2Sticky:`position:sticky;top:56px;height:${stage}px;overflow:hidden;margin-left:-${lw}px;width:calc(100% + ${lw}px)`,c2Mod:s.sel!=null?('Твой — '+OBJS[s.sel].mod+', 10 деталей именно под эту историю.'):'Выбираешь при заказе: расставание, ссора, потеря, переезд или провал.',c3Section:`position:relative;height:${stage}px;background:#FBFBF8;background-image:radial-gradient(rgba(110,159,230,.22) 1px,transparent 1.3px);background-size:14px 14px;overflow:hidden;display:flex;align-items:center;justify-content:center;padding-left:${lw}px`,c3Cls:'c3-card k'+(s.p3||0),p3:(()=>{const i=s.p3||0;const d=PARTS_INFO[i];const PR=[590,390,-1,290,190,790,250,-2,99,490,350,190,320,450,270,390];const pr=PR[i];const price=pr===-1?'не продаётся':(pr===-2?'0 ₽':pr+' ₽');const buy=pr===-1?'ставит только близкий':(pr===-2?'просто позвони':'Докупить деталь');return {n:String(i+1).padStart(2,'0'),day:String(i+1),name:d[0],desc:d[1],note:d[2],price,buy,off:pr<0?'true':'false',priceCls:'c3-price'+(pr===-1?' free':''),buyCls:'c3-buyb'+(pr<0?' off':'')};})(),c3prev:()=>this.setState({p3:((s.p3||0)+15)%16}),c3next:()=>this.setState({p3:((s.p3||0)+1)%16}),c3cells:PARTS_INFO.map((d,i)=>({n:String(i+1).padStart(2,'0'),label:'№'+String(i+1).padStart(2,'0')+' — '+d[0],cls:'c3cell'+(i===(s.p3||0)?' on':''),pressed:i===(s.p3||0)?'true':'false',pick:()=>this.setState({p3:i})})),c4Section:`position:relative;height:${Math.round(stage*6.2)}px;background:#FBFBF8;padding-left:${lw}px;--lw:${lw}px`,c4Sticky:`position:sticky;top:56px;height:${stage}px;overflow:hidden;margin-left:-${lw}px;width:calc(100% + ${lw}px)`,c4Cls:'c4-txt k'+(s.sel!=null?s.sel:0),m4:(()=>{const i=s.sel!=null?s.sel:0;const o=OBJS[i];return {price:['3 490','3 290','3 990','3 290','3 490','2 990'][i]+' ₽',n:'0'+(i+1),sit:o.sit.charAt(0).toUpperCase()+o.sit.slice(1),mod:o.mod,goal:o.goal,fin:o.fin,trap:o.trap};})(),m4x:([["фильтр «не пиши ему»", "предохранитель от сторис", "кнопка «удалить переписку»", "стекло «он был не идеальным»"], ["письмо, которое можно не отправлять", "ластик «кто виноват»", "мостик «первый шаг» — по желанию"], ["рамка для фото", "шкатулка для историй о нём", "свеча на особые даты", "разговор с теми, кто тоже помнит"], ["ошейник-память", "альбом смешных фото", "разрешение горевать всерьёз"], ["карта любимых мест", "видеозвонок домой", "первый «свой» человек"], ["список «что я умею»", "лестница маленьких побед", "новая стрижка"]])[s.sel!=null?s.sel:0].map(t=>({t})),c4tabs:OBJS.map((o,i)=>{const cur=s.sel!=null?s.sel:0;return {n:'0'+(i+1),mod:o.mod,sit:o.sit,price:'модуль '+['3 490','3 290','3 990','3 290','3 490','2 990'][i]+' ₽',cls:'c4tab'+(i===cur?' on':''),pressed:i===cur?'true':'false',pick:()=>this.setState({sel:i})};}),c5Section:`position:relative;height:${Math.round(stage*4.5)}px;background:#FBFBF8;padding-left:${lw}px;--lw:${lw}px`,c5Sticky:`position:sticky;top:56px;height:${stage}px;overflow:hidden;margin-left:-${lw}px;width:calc(100% + ${lw}px)`,c6Section:`position:relative;height:${Math.round(stage*5)}px;background:#FBFBF8;padding-left:${lw}px;--lw:${lw}px`,c6Sticky:`position:sticky;top:56px;height:${stage}px;overflow:hidden;margin-left:-${lw}px;width:calc(100% + ${lw}px)`,c7Section:`position:relative;height:${Math.round(stage*6)}px;background:#FBFBF8;padding-left:${lw}px;--lw:${lw}px`,c7Sticky:`position:sticky;top:56px;height:${stage}px;overflow:hidden;margin-left:-${lw}px;width:calc(100% + ${lw}px)`,c8Section:`position:relative;height:${Math.round(stage*5.5)}px;background:#FBFBF8;padding-left:${lw}px;--lw:${lw}px`,c8Sticky:`position:sticky;top:56px;height:${stage}px;overflow:hidden;margin-left:-${lw}px;width:calc(100% + ${lw}px)`,c9Section:`position:relative;height:${stage}px;background:#FBFBF8;--lw:${lw}px`,c10Section:`position:relative;min-height:${stage}px;background:#FBFBF8;--lw:${lw}px`,c11Section:`position:relative;height:${Math.round(stage*5)}px;background:#FBFBF8;padding-left:${lw}px;--lw:${lw}px`,c11Sticky:`position:sticky;top:56px;height:${stage}px;overflow:hidden;margin-left:-${lw}px;width:calc(100% + ${lw}px)`,c1Box:`position:relative;width:${(W*k1).toFixed(0)}px;height:${(H*k1).toFixed(0)}px`,
      c1Inner:`position:absolute;left:0;top:0;width:${W}px;height:${H}px;transform-origin:top left;transform:scale(${k1.toFixed(4)})`,
      flatStyle:s.three?'display:none':'position:absolute;left:452px;top:246px;width:500px;height:490px',
      tag3d:s.three?'position:absolute;left:452px;top:712px;font-size:10px;color:#4C4C47':'display:none',
      heroStyle:`position:relative;height:${stage}px;background-image:radial-gradient(rgba(255,255,255,.55) 1px,transparent 1.3px);background-size:12px 12px`,
      stageStyle:`position:sticky;top:56px;height:${stage}px;display:flex;align-items:center;justify-content:center;overflow:hidden`,
      boxStyle:`position:relative;width:${(s.vw||1440)}px;height:${stage}px`,
      sheetStyle:MOB?`position:absolute;left:0;top:0;width:${VW}px;height:${stage}px;background:#FBFBF8;overflow:hidden`:`position:absolute;left:0;top:0;width:${W}px;height:${HH.toFixed(1)}px;background:#FBFBF8;overflow:hidden;transform-origin:top left;transform:scale(${k.toFixed(4)})`,
      heartWordStyle:`position:absolute;left:20px;top:44px;width:1400px;height:${lineH.toFixed(0)}px;overflow:visible;z-index:1;opacity:.22`,
      fixStyle:`position:absolute;right:20px;bottom:48px;width:900px;height:${lineH.toFixed(0)}px;overflow:visible;z-index:1;opacity:.22;transform:translateX(${(60*e).toFixed(1)}px);transition:transform .2s linear`,
      wL:`transform-box:fill-box;transform-origin:center;transform:translate(${(-34*e).toFixed(1)}px,${(10*e).toFixed(1)}px) rotate(${(-2.2*e).toFixed(2)}deg);transition:transform .2s linear`,
      wR:`transform-box:fill-box;transform-origin:center;transform:translate(${(34*e).toFixed(1)}px,${(-10*e).toFixed(1)}px) rotate(${(2*e).toFixed(2)}deg);transition:transform .2s linear`,
      canvasStyle:MOB?`position:absolute;left:0;top:0;width:${VW}px;height:${stage}px;pointer-events:auto;filter:url(#wob3);z-index:2`:`position:absolute;left:0;top:0;width:1440px;height:${(HH-40).toFixed(0)}px;pointer-events:auto;filter:url(#wob3);z-index:2`,
      toggleAsm:()=>{if(this._insp)return;this._tA=(this._tA||0)>0.5?0:1;this._sel=-1;this.setState({tgt:this._tA,pop:false});},
      showAsm:!s.insp,
      asmLabel:(s.tgt||0)>0.5?(a<0.995?'Собирается…':'Разобрать обратно'):(a>0.005?'Разбирается…':'Собрать сердце'),asmOn:(s.tgt||0)>0.5?'true':'false',brokeOn:(s.tgt||0)>0.5?'false':'true',inspOn:s.insp?'true':'false',asmBuild:()=>{if(this._insp||(this._tA||0)>0.5)return;this._tA=1;this._sel=-1;this.setState({tgt:1,pop:false});},asmBreak:()=>{if(this._insp||!((this._tA||0)>0.5))return;this._tA=0;this._sel=-1;this.setState({tgt:0,pop:false});},asmNote:(s.tgt||0)>0.5?(a<0.995?'детали встают на места…':'сердце снова целое'):(a>0.005?'разбираем обратно…':'нажми «собрать»'),
      toggleInsp:()=>{this._insp=this._insp?0:1;if(!this._insp){this._sel=-1;}this.setState({insp:this._insp,pop:this._insp?s.pop:false});},
      inspLabel:s.insp?'закрыть':'что внутри',
      
      sel:(()=>{const i=s.selPart==null?0:s.selPart;const P=PARTS_INFO[i];return {n:'№'+(i<9?'0':'')+(i+1),name:P[0],does:P[1],note:P[2]};})(),
      panelKicker:s.insp?'деталь внутри':'что внутри',
      panelHint:s.insp?'Нажми на любую деталь внутри сердца — здесь появится, что это и зачем.':'Внутри 16 деталей. Нажми «что внутри» под сердцем, чтобы открыть его и рассмотреть каждую.',
      panelStyle:`position:absolute;right:40px;top:50%;transform:translateY(-60%) rotate(${s.insp?0:1.5}deg);width:250px;z-index:6;background:#FBFBF8;border:1.5px solid #121212;box-shadow:6px 6px 0 ${s.insp?'#A9C7F1':'#121212'};padding:14px 16px 16px;transition:transform .3s,box-shadow .3s`,
      leftStyle:MOB?`position:absolute;left:18px;right:18px;top:14px;z-index:4;display:flex;flex-direction:column;opacity:${(s.insp||s.pop)?0:1};pointer-events:${(s.insp||s.pop)?'none':'auto'};transition:opacity .5s`:`position:absolute;left:64px;top:0;bottom:40px;width:380px;z-index:4;display:flex;flex-direction:column;justify-content:center;opacity:${(s.insp||s.pop)?0:1};transform:translateX(${(s.insp||s.pop)?-30:0}px);pointer-events:${(s.insp||s.pop)?'none':'auto'};transition:opacity .5s,transform .5s`,
      popStyle:MOB?`position:absolute;left:12px;right:12px;top:12px;z-index:8;background:#FBFBF8;border:1.5px solid #121212;box-shadow:5px 5px 0 #121212;transform:scale(${s.pop?1:0.94});opacity:${s.pop?1:0};pointer-events:${s.pop?'auto':'none'};transition:opacity .25s,transform .3s`:`position:absolute;left:64px;top:50%;width:340px;z-index:8;background:#FBFBF8;border:1.5px solid #121212;box-shadow:7px 7px 0 #121212;transform:translateY(-58%) scale(${s.pop?1:0.92});opacity:${s.pop?1:0};pointer-events:${s.pop?'auto':'none'};transition:opacity .25s,transform .3s cubic-bezier(.3,1.4,.5,1)`,
      closePop:()=>{this._sel=-1;this.setState({pop:false});},
      ctrlStyle:`position:absolute;left:${s.insp?50:63}%;bottom:58px;transform:translateX(-50%);z-index:7;display:flex;flex-direction:column;gap:12px;align-items:center;transition:left .6s cubic-bezier(.3,1,.4,1)`,
      pct:Math.round(a*100)+'%',
      barPos:MOB?`position:absolute;left:10px;right:10px;bottom:10px;z-index:7;display:flex;align-items:center;background:transparent;isolation:isolate`:`position:absolute;left:${s.insp?47:49}%;bottom:58px;transform:translateX(-50%);z-index:7;display:flex;align-items:center;gap:14px;background:transparent;isolation:isolate;padding:12px 18px 12px 16px;white-space:nowrap;transition:left .6s cubic-bezier(.3,1,.4,1)`,
      statusUp:e<0.03?'ASSEMBLED':'BROKEN',
      stampStyle:`position:absolute;left:50%;bottom:64px;z-index:5;padding:4px;border:3px solid ${e<0.03?'#2457C9':'#121212'};color:${e<0.03?'#2457C9':'#121212'};background:${e<0.03?'#E4EEFC':'rgba(251,251,248,.94)'};transform:translateX(-50%) rotate(${e<0.03?-2:-6}deg) scale(${e<0.03?1.06:1});transition:all .35s cubic-bezier(.3,1.4,.5,1)`,
      stampBar:`position:absolute;left:0;top:0;bottom:0;width:${(a*100).toFixed(1)}%;background:currentColor`,
      stWord:`text-transform:uppercase;letter-spacing:.08em;font-weight:500;color:#121212;padding:2px 7px;background:${e<0.03?'#A9C7F1':'transparent'};border:1.2px solid ${e<0.03?'#121212':'transparent'};transition:background .3s`,
      segs:Array.from({length:26},(_,i)=>`display:block;flex:1;height:14px;border-right:1.2px solid #121212;background:${i<Math.round(a*26)?'#2B6BF0 repeating-linear-gradient(-45deg,rgba(18,18,18,.25) 0 1.3px,transparent 1.3px 5px)':'#FBFBF8'};transition:background .15s`),
      barStyle:`position:absolute;left:0;top:0;bottom:0;width:${(a*100).toFixed(1)}%;background:#121212`,
      ticker:MATS.concat(MATS).map((t,i)=>({n:CIRC[i%16],t})),
      wheelBox:`position:fixed;left:0;top:50%;margin-top:-190px;width:240px;height:380px;z-index:50;transform:translateX(${active>=1?0:-260}px);opacity:${active>=1?1:0};transition:transform .7s cubic-bezier(.2,.9,.25,1.1),opacity .4s;pointer-events:${active>=1?'auto':'none'}`,
      status:e<0.03?'сердце целое':'сердце разбито',count:Math.round(a*26),approval:e<0.03?'complete':'pending',
      mats:MATS.map((t,i)=>({n:CIRC[i],t})),
      rvT:'rv'+(seen.t?' in':''),rvS:'rv'+(seen.s?' in':''),rvB:'rv'+(seen.b?' in':''),
      objs:OBJS.map((o,i)=>{const key='o'+i;return {key,n:'0'+(i+1),item:o.item,sit:o.sit,sel:i===sel,aria:'Поломка '+(i+1)+': '+o.sit,
        is1:i===0,is2:i===1,is3:i===2,is4:i===3,is5:i===4,is6:i===5,
        cls:'obj rv'+(seen[key]?' in':'')+(i===sel?' sel':''),pick:()=>this.setState({sel:i}),
        style:`position:absolute;left:${o.x}px;top:${o.y}px;width:${o.w}px;rotate:${o.r}deg;transition-delay:${(i*0.08).toFixed(2)}s`};}),
      c1Has:s.sel!=null,c1None:s.sel==null,step2Cls:'c1-dot'+(s.sel!=null?' on':''),diagCls:'c1-res k'+sel,reset:()=>this.setState({sel:null}),d:{n:'0'+(sel+1),sit:C.sit.charAt(0).toUpperCase()+C.sit.slice(1),mod:C.mod,goal:C.goal,fin:C.fin,trap:C.trap},cards:OBJS.map((o,i)=>{const key='o'+i;const has=s.sel!=null;return {key,n:'0'+(i+1),sit:o.sit.charAt(0).toUpperCase()+o.sit.slice(1),item:o.item,is1:i===0,is2:i===1,is3:i===2,is4:i===3,is5:i===4,is6:i===5,pressed:has&&i===sel?'true':'false',cls:'c1card'+(seen[key]?' in':'')+(has?(i===sel?' sel':' dim'):''),style:`transition-delay:${(i*0.07).toFixed(2)}s,${(i*0.07).toFixed(2)}s,0s,0s,0s`,pick:()=>this.setState({sel:i})};}),cur:{n:'0'+(sel+1),sit:C.sit,mod:C.mod,goal:C.goal,fin:C.fin}
    };
  }
}

/* ---------- запуск ---------- */
const comp = new Component();
const rootEl = document.getElementById('app');
const items = window.HFBinder.bindTree([rootEl]);
let pending = false;
function render() { window.HFBinder.update(items, comp.renderVals()); }
function scheduleRender() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(function () { pending = false; render(); });
}
render();
if (comp.componentDidMount) comp.componentDidMount();
window.addEventListener('beforeunload', function () { if (comp.componentWillUnmount) comp.componentWillUnmount(); });
})();
