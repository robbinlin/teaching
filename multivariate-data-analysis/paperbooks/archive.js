/* ---------- ARCANE ARCHIVE: gothic windows, star-map rose window, floating books, orbs, ladder ---------- */
const ARCH=(function(){
  const glowTex=canvasTex(128,128,(g,w,h)=>{const r=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(0.25,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,w,h);});
  const glow=(c,s,o)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:c,transparent:true,opacity:o===undefined?1:o,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));m.scale.setScalar(s);m.raycast=()=>{};return m;};
  const gold=new THREE.MeshStandardMaterial({color:0xc9a14a,metalness:.75,roughness:.35});
  // gold trim on the shelf
  const shelfTrim=[];
  [0.04,1.0,1.96,2.92].forEach(y=>{const s=new THREE.Mesh(new THREE.BoxGeometry(SW+0.32,0.025,0.02),gold);s.position.set(0,y+0.045,SHELF_Z+0.315);scene.add(s);shelfTrim.push(s);});
  const crown=new THREE.Mesh(new THREE.BoxGeometry(SW+0.64,0.04,0.03),gold);crown.position.set(0,3.2,SHELF_Z+0.37);scene.add(crown);shelfTrim.push(crown);
  // gothic arched windows (night sky)
  const archTex=canvasTex(256,576,(g,w,h)=>{g.save();g.beginPath();g.moveTo(8,h-4);g.lineTo(8,w/2);g.quadraticCurveTo(8,6,w/2,4);g.quadraticCurveTo(w-8,6,w-8,w/2);g.lineTo(w-8,h-4);g.closePath();g.clip();
    const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#0b1640');gr.addColorStop(0.6,'#1d2f6a');gr.addColorStop(1,'#3a4f8a');g.fillStyle=gr;g.fillRect(0,0,w,h);
    for(let i=0;i<120;i++){g.fillStyle=`rgba(255,255,240,${0.3+Math.random()*0.7})`;const r=Math.random()*1.6;g.beginPath();g.arc(Math.random()*w,Math.random()*h*0.8,r,0,7);g.fill();}
    g.fillStyle='rgba(255,245,210,.95)';g.beginPath();g.arc(w*0.68,h*0.2,22,0,7);g.fill();g.fillStyle='#0b1640';g.beginPath();g.arc(w*0.68+9,h*0.2-5,20,0,7);g.fill();g.restore();
    g.strokeStyle='#2a1c12';g.lineWidth=12;g.beginPath();g.moveTo(8,h-4);g.lineTo(8,w/2);g.quadraticCurveTo(8,6,w/2,4);g.quadraticCurveTo(w-8,6,w-8,w/2);g.lineTo(w-8,h-4);g.closePath();g.stroke();
    g.lineWidth=6;g.beginPath();g.moveTo(w/2,4);g.lineTo(w/2,h);g.moveTo(8,h*0.5);g.lineTo(w-8,h*0.5);g.moveTo(8,h*0.75);g.lineTo(w-8,h*0.75);g.stroke();
    g.strokeStyle='rgba(201,161,74,.8)';g.lineWidth=3;g.beginPath();g.arc(w/2,w*0.55,w*0.22,0,7);g.stroke();});
  const winMat=new THREE.MeshBasicMaterial({map:archTex,transparent:true,toneMapped:false});
  [-5.9,5.9].forEach(x=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,3.4),winMat);m.position.set(x,3.0,-5.16);scene.add(m);const gl=glow(0x6f8cff,2.6,0.25);gl.position.set(x,3.2,-5.0);scene.add(gl);});
  const moon=new THREE.DirectionalLight(0x8ea8ff,0.35);moon.position.set(0,6,-8);moon.target.position.set(0,0,2);scene.add(moon,moon.target);
  // rose window = star map with statistical glyphs
  const SYM=['μ','σ','β','χ²','r','ρ','λ','Σ','α','η²','F','t','R²','ω','κ','π'];
  const roseTex=canvasTex(1024,1024,(g,w,h)=>{const c=w/2;g.fillStyle='#0d1238';g.beginPath();g.arc(c,c,c-6,0,7);g.fill();
    const gr=g.createRadialGradient(c,c,0,c,c,c);gr.addColorStop(0,'rgba(90,110,220,.35)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);
    g.strokeStyle='#c9a14a';[c-10,c-70,c-80,c*0.42].forEach((r,i)=>{g.lineWidth=i===0?14:4;g.beginPath();g.arc(c,c,r,0,7);g.stroke();});
    g.font='bold 46px "Noto Serif TC",serif';g.fillStyle='#f0d890';g.textAlign='center';g.textBaseline='middle';SYM.forEach((s,i)=>{const a=i/SYM.length*Math.PI*2-Math.PI/2;g.fillText(s,c+Math.cos(a)*(c-40),c+Math.sin(a)*(c-40));});
    for(let i=0;i<48;i++){const a=i/48*Math.PI*2;g.lineWidth=2;g.beginPath();g.moveTo(c+Math.cos(a)*(c-80),c+Math.sin(a)*(c-80));g.lineTo(c+Math.cos(a)*(c-(i%4?96:116)),c+Math.sin(a)*(c-(i%4?96:116)));g.stroke();}
    for(let i=0;i<260;i++){const a=Math.random()*7,r=Math.random()*(c-100);g.fillStyle=`rgba(255,250,230,${0.25+Math.random()*0.6})`;g.beginPath();g.arc(c+Math.cos(a)*r,c+Math.sin(a)*r,Math.random()*2.2,0,7);g.fill();}});
  const rose=new THREE.Mesh(new THREE.CircleGeometry(1.08,64),new THREE.MeshBasicMaterial({map:roseTex,toneMapped:false}));rose.position.set(0,4.42,-5.15);scene.add(rose);
  const roseRing=new THREE.Mesh(new THREE.TorusGeometry(1.1,0.045,8,64),gold);roseRing.position.copy(rose.position);scene.add(roseRing);
  // inner constellation = a rotating scatter + regression line (data as stars)
  const con=new THREE.Group();con.position.set(0,4.42,-5.1);con.scale.setScalar(0.86);scene.add(con);const cp=[];for(let i=0;i<22;i++){const x=(Math.random()-.5)*0.95,y=x*0.6+(Math.random()-.5)*0.3;if(Math.hypot(x,y)>0.5)continue;const s=glow(0xfff2c0,0.09+Math.random()*0.06);s.position.set(x,y,0.01);con.add(s);cp.push(s);}
  const cl=new THREE.Mesh(new THREE.BoxGeometry(1.0,0.012,0.005),new THREE.MeshBasicMaterial({color:0xffc86a,toneMapped:false}));cl.rotation.z=Math.atan(0.6);con.add(cl);
  const roseGlow=glow(0x6070ff,3.6,0.22);roseGlow.position.set(0,4.42,-5.0);scene.add(roseGlow);
  // rolling ladder at the right end of the shelf
  let ladderPrim=null;(function(){const g=new THREE.Group();ladderPrim=g;const wood=0x5a3a22;[-0.22,0.22].forEach(x=>{const r=new THREE.Mesh(new THREE.BoxGeometry(0.05,3.5,0.05),new THREE.MeshStandardMaterial({color:wood,roughness:.8}));r.position.set(x,1.75,0);g.add(r);});
    for(let i=0;i<9;i++){const s=new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.018,0.44,6),gold);s.rotation.z=Math.PI/2;s.position.set(0,0.3+i*0.38,0);g.add(s);}
    g.position.set(4.35,0,-4.1);g.rotation.x=-0.17;scene.add(g);})();
  // floating books with flapping pages
  const flyers=[];const pageMat=new THREE.MeshStandardMaterial({color:0xf2e6c6,roughness:.9,side:THREE.DoubleSide});
  const fcol=[0x5a1f2a,0x1f3a5a,0x2a4a2a,0x4a2a5a,0x6a4a1a,0x1a4a4a,0x5a2a1a];
  for(let i=0;i<7;i++){const g=new THREE.Group();const cm=new THREE.MeshStandardMaterial({color:fcol[i],roughness:.6});
    const L=new THREE.Group(),R=new THREE.Group();[L,R].forEach((h,k)=>{const c=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.015,0.42),cm);c.position.x=(k?1:-1)*0.15;h.add(c);const p=new THREE.Mesh(new THREE.BoxGeometry(0.28,0.03,0.4),pageMat);p.position.set((k?1:-1)*0.14,0.02,0);h.add(p);const tr=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.016,0.012),gold);tr.position.set((k?1:-1)*0.15,0,0.205);h.add(tr);g.add(h);});
    const flap=new THREE.Mesh(new THREE.PlaneGeometry(0.27,0.38),pageMat);flap.rotation.x=-Math.PI/2;flap.position.x=0.135;const fp=new THREE.Group();fp.position.y=0.04;fp.add(flap);g.add(fp);
    const gl=glow([0xffd27a,0x8fe0d0,0xc6a2ff][i%3],0.5,0.5);gl.position.y=0.12;g.add(gl);
    const a=i/7*Math.PI*2;const base=new THREE.Vector3(Math.cos(a)*4.8,3.3+(i%3)*0.5,-1.6+Math.sin(a)*2.0);g.position.copy(base);scene.add(g);flyers.push({g,L,R,fp,base,ph:Math.random()*6,sp:0.12+Math.random()*0.1,a});}
  // orbs + extra warm light pools (replacing the pendant lamps)
  const orbs=[];for(let i=0;i<14;i++){const c=[0xffc86a,0x8fe0d0,0xc6a2ff][i%3];const o=glow(c,0.22+Math.random()*0.2,0.8);const b=new THREE.Vector3((Math.random()-.5)*13,1.4+Math.random()*3.4,-4.4+Math.random()*7);o.position.copy(b);scene.add(o);orbs.push({o,b,ph:Math.random()*6,sp:0.3+Math.random()*0.4});}
  [[-3,3.2,-1.2,0xffc88a],[3,3.2,-1.2,0xffc88a],[0,2.6,-3.4,0xb8a0ff]].forEach(([x,y,z,c])=>{const l=new THREE.PointLight(c,0.5,9,1.6);l.position.set(x,y,z);scene.add(l);});
  // generated 3D models (Tripo), embedded as base64 GLB; primitives stay as fallback if loading fails
  let flame=null,flameL=null,owl=null,armil=null,heroM=null;
  (function(){if(typeof MODELS==='undefined'||!window.__desk)return;
    const urls=['https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js','https://unpkg.com/three@0.128.0/examples/js/loaders/GLTFLoader.js'];
    const put=(k,cb)=>{if(!MODELS[k])return;try{const bs=atob(MODELS[k]),u=new Uint8Array(bs.length);for(let i=0;i<bs.length;i++)u[i]=bs.charCodeAt(i);
      new THREE.GLTFLoader().parse(u.buffer,'',g=>{const m=g.scene;m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.raycast=()=>{};}});cb(m);window.__models=(window.__models||0)+1;},e=>console.warn('model',k,e));}catch(e){console.warn('model',k,e);}};
    const go=()=>{
      put('candle',m=>{m.scale.setScalar(0.5);m.position.set(-0.6,0.9,-0.2);window.__desk.add(m);window.__deskLamp.visible=false;
        flame=glow(0xffc070,0.5,0.95);flame.position.set(-0.6,0.9+0.5*1.03,-0.2);window.__desk.add(flame);const core=glow(0xfff4d0,0.16,1);core.position.copy(flame.position);window.__desk.add(core);
        flameL=new THREE.PointLight(0xffb060,0.9,4.5,1.8);flameL.position.copy(flame.position);window.__desk.add(flameL);});
      put('owl',m=>{m.scale.setScalar(1.15);owl=new THREE.Group();owl.add(m);owl.position.set(2.75,0,2.1);owl.rotation.y=-0.45;scene.add(owl);OBST.push({x:2.75,z:2.1,r:0.6});
        const l=new THREE.PointLight(0xffe0b0,0.5,3.5,1.6);l.position.set(2.6,1.6,3.0);scene.add(l);});
      put('desk',m=>{m.scale.set(1.95,1.125,1.6);m.position.set(0,0,0);window.__desk.add(m);if(window.__deskPrim)window.__deskPrim.visible=false;});
      put('hero',m=>{m.scale.setScalar(1.22);hero.body.children.forEach(c=>c.visible=false);hero.body.add(m);heroM=m;});
      put('armchair',m=>{m.scale.setScalar(1.35);m.position.set(-4.8,0,1.4);m.rotation.y=0.6;scene.add(m);if(window.__chairPrim)window.__chairPrim.visible=false;});
      put('plant',m=>{m.scale.setScalar(1.5);m.position.set(-6.6,0,-4.0);scene.add(m);if(window.__potPrim)window.__potPrim.visible=false;});
      put('ladder',m=>{const g=new THREE.Group();m.scale.set(1.3,3.5,1.3);g.add(m);g.position.set(4.35,0,-4.1);g.rotation.x=-0.17;scene.add(g);if(ladderPrim)ladderPrim.visible=false;});
      put('telescope',m=>{m.scale.setScalar(2.3);m.position.set(6.0,0,3.2);m.rotation.y=-0.3;scene.add(m);OBST.push({x:6.1,z:3.3,r:0.95});});
      put('lectern',m=>{m.scale.setScalar(1.35);m.position.set(-3.3,0,-0.5);m.rotation.y=0.5;scene.add(m);OBST.push({x:-3.3,z:-0.5,r:0.5});});
      put('bookpile',m=>{m.scale.setScalar(1.45);m.position.set(5.1,0,-4.2);m.rotation.y=-0.4;scene.add(m);OBST.push({x:5.1,z:-4.2,r:0.6});});
      put('clock',m=>{m.scale.setScalar(2.6);m.position.set(-4.95,0,-4.75);scene.add(m);OBST.push({x:-4.95,z:-4.75,r:0.5});});
      put('bookcase',m=>{m.scale.set(8.48,7.085,3.6);m.position.set(0.07,-3.065,-4.62);m.traverse(o=>{if(o.isMesh)o.receiveShadow=true;});scene.add(m);if(window.__shelfPrim)window.__shelfPrim.visible=false;shelfTrim.forEach(o=>o.visible=false);});
      put('bookrow',m=>{const tints=[0xd8ccc0,0xb0a89c,0xbcc6e0,0xe0c8a0,0xa8c4b0,0xd0b0c0,0x9aa0b4];let k=0,sd=5;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
        const bb=new THREE.Box3().setFromObject(m),L0=bb.max.x-bb.min.x,cx=(bb.max.x+bb.min.x)/2,H0=bb.max.y-bb.min.y,D0=bb.max.z-bb.min.z;
        ROWS.forEach((y,row)=>{const ob=[[-1.45,-1.09],[1.09,1.45]];for(let j=0;j<12;j++)if(Math.floor(j/4)===row)ob.push([BOOKX(j)-0.15,BOOKX(j)+0.15]);ob.sort((a,b)=>a[0]-b[0]);let x=-3.84;ob.concat([[3.84,9]]).forEach(([a,b])=>{let L=a-x;const x0=x;x=Math.max(x,b);if(L<0.22)return;
          const n=Math.max(1,Math.round(L/0.72)),w=(L-0.03)/n;for(let i=0;i<n;i++){const c=m.clone();c.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color.setHex(tints[k%tints.length]);}});k++;
            const flip=rnd()<0.5,hs=(0.56+rnd()*0.14)/H0;const sx=(flip?-1:1)*w/L0;c.scale.set(sx,hs,0.36/D0);c.position.set(x0+0.015+w*(i+0.5)-cx*sx,y+BOARD/2-bb.min.y*hs,SHELF_Z+0.02-((bb.max.z+bb.min.z)/2)*(0.36/D0));scene.add(c);}});});
        if(window.__fillers)window.__fillers.visible=false;});
      put('casebook',m=>{m.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position,n=o.material.name,uv=new Float32Array(p.count*2);
          for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);uv[i*2]=n==='cover'?Math.min(1,Math.max(0,(0.158-z)/0.368)):(x+0.125)/0.25;uv[i*2+1]=(y+0.37)/0.74;}o.geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));});
        BOOKS.forEach(B=>{const mm=B.mesh.material,map={cover:mm[0],leather:mm[1],pages:mm[2],spine:mm[4],gold:gold};const c=m.clone();c.traverse(o=>{if(o.isMesh){o.material=map[o.material.name]||mm[1];o.receiveShadow=true;}});c.scale.y=B.H/0.74;B.grp.add(c);B.mesh.visible=false;});});
      put('armillary',m=>{m.scale.setScalar(1.7);armil=m;m.position.set(-6.4,0,2.8);m.rotation.y=0.5;scene.add(m);if(window.__globeStand)window.__globeStand.visible=false;});};
    const tryLoad=i=>{if(i>=urls.length)return;const s=document.createElement('script');s.src=urls[i];s.onload=go;s.onerror=()=>tryLoad(i+1);document.head.appendChild(s);};tryLoad(0);})();
  return {tick(dt,t){if(flame){const f=0.85+0.15*Math.sin(t*9)+0.08*Math.sin(t*23.7);flame.material.opacity=0.8*f;flame.scale.setScalar(0.5*(0.9+0.12*f));flameL.intensity=0.9*f;}if(heroM){heroM.rotation.z=hero.legs[0].rotation.x*0.16;heroM.rotation.x=Math.abs(hero.legs[0].rotation.x)*0.08;}if(owl){owl.position.y=0.02+Math.sin(t*1.6)*0.02;owl.rotation.y=-0.45+Math.sin(t*0.5)*0.12;owl.rotation.z=Math.sin(t*1.1)*0.025;}flyers.forEach(f=>{const a=f.a+t*f.sp;f.g.position.set(Math.cos(a)*4.8,f.base.y+Math.sin(t*0.9+f.ph)*0.18,-1.6+Math.sin(a)*2.0);f.g.rotation.set(0.25+Math.sin(t*0.7+f.ph)*0.12,-a+Math.PI/2,Math.sin(t+f.ph)*0.1);const o=0.55+Math.sin(t*2.2+f.ph)*0.25;f.L.rotation.z=o;f.R.rotation.z=-o;f.fp.rotation.z=-(0.2+((t*0.9+f.ph)%1)*2.6);});
    orbs.forEach(q=>{q.o.position.set(q.b.x+Math.sin(t*q.sp+q.ph)*0.3,q.b.y+Math.sin(t*q.sp*1.4+q.ph)*0.2,q.b.z+Math.cos(t*q.sp+q.ph)*0.3);q.o.material.opacity=0.5+0.3*Math.sin(t*1.6+q.ph);});
    con.rotation.z=Math.sin(t*0.15)*0.25;cp.forEach((s,i)=>s.material.opacity=0.6+0.4*Math.sin(t*2+i));roseGlow.material.opacity=0.18+0.06*Math.sin(t*0.8);}};})();
