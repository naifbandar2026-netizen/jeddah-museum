// عارض المجسّم المشترك بين خيارات القسم: الجناح كمجسّم معماري على قاعدة
window.V3D=function(cv,ready){
const {THREE,GLTFLoader,OrbitControls,RoomEnvironment,RectAreaLightUniformsLib}=P3D,MeshoptDecoder=window.MeshoptDecoder;
const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});r.setPixelRatio(Math.min(devicePixelRatio,2));
r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.1;r.outputColorSpace=THREE.SRGBColorSpace;r.shadowMap.enabled=true;r.shadowMap.autoUpdate=false; // المشهد ثابت: الظلال تُحسب مرة واحدة
r.shadowMap.type=THREE.PCFSoftShadowMap;
const sc=new THREE.Scene(),bg=new THREE.Color('#17110d');sc.background=bg;sc.fog=new THREE.Fog(bg,30,60);
sc.environment=new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture;sc.environmentIntensity=.24;
// ضوء رئيسي دافئ من الأمام وضوء خلفي خافت يرسم حافة المجسّم
const key=new THREE.SpotLight('#ffd9ad',150,40,.62,.55,1.6);key.position.set(9,11,9);key.target.position.set(3,0,-1);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0002;key.shadow.radius=4;sc.add(key,key.target);
const rim=new THREE.DirectionalLight('#c9a27a',.5);rim.position.set(-6,6,-10);sc.add(rim);
sc.add(new THREE.HemisphereLight('#fff1dc','#2a1d15',.22));
// إضاءة العرض كما في التصميم: ضوء دافئ لكل صورة، وغسل لأعمدة الشبك والشعارين، يسقط من خط الروشن
const wash=(p,t,i,a)=>{const l=new THREE.SpotLight('#ffcf98',i,6,a,.85,2);l.position.set(...p);l.target.position.set(...t);sc.add(l,l.target)};
for(const z of [.78,-.81,-2.4])wash([1.1,2.75,z],[.23,1.4,z],7,.5);
for(const x of [.67,5.72])wash([x,2.75,-2.9],[x,1.2,-3.65],10,.42);
// الروشن على الجدارين يُضاء بالتساوي بضوء مساحي ناعم بدل بقعة واحدة على المنتصف
RectAreaLightUniformsLib.init();
const band=(w,p,t,i)=>{const l=new THREE.RectAreaLight('#ffd3a0',i,w,.55);l.position.set(...p);l.lookAt(...t);sc.add(l)};
band(6.2,[3.3,2.88,-2.95],[3.3,2.88,-3.7],2.6);band(5.6,[1.05,2.88,-.8],[.2,2.88,-.8],2.6);
// القاعدة: سطح رملي وحواف خشبية بخط برونزي، وأرض تلتقط الظل
const base=new THREE.Group();
const top=new THREE.Mesh(new THREE.BoxGeometry(7.6,.06,7.2),new THREE.MeshStandardMaterial({color:'#b9a586',roughness:.9}));top.position.set(3.2,-.05,-.95);top.receiveShadow=true;
const body=new THREE.Mesh(new THREE.BoxGeometry(7.8,.55,7.4),new THREE.MeshStandardMaterial({color:'#2e2119',roughness:.55,metalness:.05}));body.position.set(3.2,-.36,-.95);body.castShadow=body.receiveShadow=true;
const lip=new THREE.Mesh(new THREE.BoxGeometry(7.84,.025,7.44),new THREE.MeshStandardMaterial({color:'#a68a68',roughness:.35,metalness:.8}));lip.position.set(3.2,-.1,-.95);
const gnd=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.ShadowMaterial({opacity:.45}));gnd.rotation.x=-Math.PI/2;gnd.position.y=-.635;gnd.receiveShadow=true;
base.add(top,body,lip,gnd);sc.add(base);
const cam=new THREE.PerspectiveCamera(30,1,.05,120),ctl=new OrbitControls(cam,cv);
Object.assign(ctl,{enableDamping:true,dampingFactor:.06,enablePan:false,minDistance:2.2,maxDistance:40,minPolarAngle:.3,maxPolarAngle:1.5,minAzimuthAngle:-.2,maxAzimuthAngle:1.77,autoRotate:false,autoRotateSpeed:.35,rotateSpeed:.7});
const V={all:[[13,7.4,10.5],[3.2,.9,-1]],screen:[[3.2,1.7,5.2],[3.2,1.4,-3.6]],leaders:[[8.2,1.7,-.8],[.25,1.4,-.8]],roshan:[[6.6,2.3,3.2],[.6,2.6,-3.3]]};
const v3=a=>new THREE.Vector3(...a);
// على الشاشات الطولية تبتعد الكاميرا قليلاً حتى يظهر المجسّم كاملاً
const far=k=>{const t=v3(V[k][1]);return v3(V[k][0]).sub(t).multiplyScalar(cv.clientWidth<cv.clientHeight*.8?1.3:1).add(t)};
cam.position.copy(far('all'));ctl.target.copy(v3(V.all[1]));ctl.update();
// يتوقف الدوران عند لمس المستخدم ويعود بعد 6 ثوانٍ، ويرتد عند حدود الزاوية
let fl=null,idle;const hold=()=>{ctl.autoRotate=false;clearTimeout(idle);idle=setTimeout(()=>{if(api.auto)ctl.autoRotate=true},6000)};
ctl.addEventListener('start',()=>{fl=null;hold()});
const api={THREE,cam,ctl,V,auto:true,shift:0,
 fly(k,ms=1600){hold();const [p,t]=V[k];fl={p0:cam.position.clone(),t0:ctl.target.clone(),p1:far(k),t1:v3(t),s:performance.now(),ms}},
 mix(a,b,u){u=u*u*(3-2*u);cam.position.lerpVectors(far(a),far(b),u);ctl.target.lerpVectors(v3(V[a][1]),v3(V[b][1]),u);fl=null},
 project(a){const v=v3(a).project(cam);return {x:(v.x+1)/2*cv.clientWidth,y:(1-v.y)/2*cv.clientHeight,on:v.z<1}},
 tick:null};
// بلا معالجة لاحقة، ويُرسم الإطار فقط عند تحرك الكاميرا: المشهد ثابت فلا داعي لإعادة رسمه
let last='';
const bin=atob(PAV),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);const buf=u8.buffer;
new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(buf,'',async g=>{const m=g.scene;sc.add(m);const drop=[];
 m.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;const n=o.material.name;if(o.material.map)o.material.map.anisotropy=r.capabilities.getMaxAnisotropy();
  if(n==='Atrium floor')drop.push(o);
  if(n.includes('زجاج')){o.material=new THREE.MeshPhysicalMaterial({color:'#ffffff',roughness:.04,transparent:true,opacity:.1,depthWrite:false,envMapIntensity:1.5});o.castShadow=false}
  if(n.includes('glow'))o.castShadow=false});
 drop.forEach(o=>o.removeFromParent());
 // تجهيز المواد والظلال في وقت الفراغ قبل أن يصل الزائر للقسم
 await r.compileAsync(sc,cam).catch(()=>{});r.shadowMap.needsUpdate=true;r.render(sc,cam);
 cv.classList.add('ok');api.dirty=1;ready&&ready(api)},e=>console.error(e));
let vis=true;new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(cv);
(function loop(){requestAnimationFrame(loop);if(!vis)return;
 const w=cv.clientWidth,h=cv.clientHeight,pr=r.getPixelRatio();
 if(cv.width!==Math.round(w*pr)||cv.height!==Math.round(h*pr)){r.setSize(w,h,false);last='';cam.aspect=w/h;cam.fov=w<h*.8?50:w<h*1.2?38:30;// على الجوال: المجسّم يميل لليسار قليلاً ويرتفع فوق النص السفلي
const sh=w<h*.8?-.03:api.shift,sv=0;if(sh||sv)cam.setViewOffset(w,h,w*sh,h*sv,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix()}
 if(fl){let u=Math.min((performance.now()-fl.s)/fl.ms,1);const e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;cam.position.lerpVectors(fl.p0,fl.p1,e);ctl.target.lerpVectors(fl.t0,fl.t1,e);if(u===1)fl=null}
 const az=ctl.getAzimuthalAngle();if(az>ctl.maxAzimuthAngle-.05)ctl.autoRotateSpeed=Math.abs(ctl.autoRotateSpeed);if(az<ctl.minAzimuthAngle+.05)ctl.autoRotateSpeed=-Math.abs(ctl.autoRotateSpeed);
 ctl.update();const k=cam.position.toArray().concat(ctl.target.toArray()).map(x=>x.toFixed(4)).join();if(k!==last||api.dirty){last=k;api.dirty=0;r.render(sc,cam);api.tick&&api.tick()}})();
return api};
