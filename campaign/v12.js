/* V1.2: vehicle, atmosphere, and stealth. No external runtime dependencies. */
const V12=(()=>{
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), mix=(a,b,t)=>a+(b-a)*t, wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)), identity=()=>at(0,0,0);
 const car={fuel:65,x:0,z:0,yaw:0,speed:0,steer:0,spin:0,roll:0,lean:0,engine:false,lights:false,siren:false,inside:false,known:false,look:0,cam:0,impact:0};
 let parking=null, body=null, cabin=null, glass=null, wheel=null, loaded=0, available=false, added=0, voice={}, voiceReady=false, nextBreath=0, nextNoise=0, motor=null, hintUntil=0, hintText='', lastUI=0;
 const buttons=['enterCar','ignition','headlamps','sirenBtn','cameraBtn','brakeBtn'];
 const point=(x,z,yaw,u,v)=>[x+Math.cos(yaw)*u-Math.sin(yaw)*v,z+Math.sin(yaw)*u+Math.cos(yaw)*v];
 function clearPose(x,z,yaw){
   for(const u of [-.82,0,.82])for(const v of [-1.99,-1.0,0,1.0,1.99]){const p=point(x,z,yaw,u,v);if(blocked(...p))return false;}
   return true;
 }
 function contains(x,z,pad=0){if(!available)return false;let dx=x-car.x,dz=z-car.z,c=Math.cos(car.yaw),s=Math.sin(car.yaw);return Math.abs(dx*c+dz*s)<.96+pad&&Math.abs(-dx*s+dz*c)<2.18+pad;}
 function walkBlocked(x,z){return blocked(x,z)||contains(x,z,.32);}
 function exitPoints(x,z,yaw){return [[1.75,0],[-1.75,0],[0,2.95],[0,-2.95],[1.6,1.55],[-1.6,1.55]].map(([u,v])=>point(x,z,yaw,u,v));}
 function chooseParking(){
   const candidates=[];for(const [,w,p] of roads){if(w<10)continue;for(let j=1;j<p.length;j++){let a=p[j-1],b=p[j],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),yaw=Math.atan2(dx,-dz);for(let t=5;t<len-5;t+=4){let x=(a[0]+dx*t/len)*S,z=(a[1]+dz*t/len)*S,d=Math.hypot(x-station.x*S,z-station.z*S);if(d<9||d>65)continue;for(let off of [1.0,-1.0,0]){let q=point(x,z,yaw,off,0);if(clearPose(...q,yaw))candidates.push({x:q[0],z:q[1],yaw,d:d+Math.abs(off-1)*.2});}}}}
   candidates.sort((a,b)=>a.d-b.d);for(const c of candidates){for(const p of exitPoints(c.x,c.z,c.yaw)){if(blocked(...p)||!clearLine(c.x,c.z,...p))continue;let path=routeTo(spawn.x,spawn.z,...p),end=path.at(-1);if(end&&Math.hypot(end[0]-p[0],end[1]-p[1])<3)return c;}}
   return null;
 }
 function tell(s,sec=2.6){hintText=s;hintUntil=performance.now()+sec*1000;}
 function resetVehicle(){if(parking)Object.assign(car,parking);Object.assign(car,{fuel:65,speed:0,steer:0,spin:0,roll:0,lean:0,engine:false,lights:false,siren:false,inside:false,known:false,look:0,cam:0,impact:0});nextNoise=0;nextBreath=0;hintUntil=0;syncUI();}
 function dark(){return car.inside&&!car.engine&&!car.lights&&!car.siren&&Math.abs(car.speed)<.12;}
 function witnessed(){
   if(!alien.enabled)return false;let dx=player.x-alien.x,dz=player.z-alien.z,d=Math.hypot(dx,dz);
   let f=(-Math.sin(alien.yaw)*dx-Math.cos(alien.yaw)*dz)/Math.max(.01,d);
   return (d<38&&f>.48&&clearLine(alien.x,alien.z,player.x,player.z))||(alien.lastSeen&&Math.hypot(alien.lastSeen[0]-player.x,alien.lastSeen[1]-player.z)<3&&alien.lost<2);
 }
 function interact(){
   if(!active||big||story.dead||!available||floorY>1.0)return;
   if(car.inside){if(Math.abs(car.speed)>.45){tell('Stop the vehicle before exiting');return;}
     let out=exitPoints(car.x,car.z,car.yaw).find(p=>!walkBlocked(...p)&&clearLine(car.x,car.z,...p)&&(!alien.enabled||Math.hypot(p[0]-alien.x,p[1]-alien.z)>1.15));
     if(!out){tell('Exit obstructed');return;}
     car.inside=false;car.known=false;car.speed=0;player.x=out[0];player.z=out[1];player.yaw=car.yaw;player.pitch=0;tell('Vehicle secured');keys={};joy=[0,0];syncUI();return;
   }
   if(Math.hypot(player.x-car.x,player.z-car.z)>3.7||!clearLine(player.x,player.z,car.x,car.z)){tell('Approach the police vehicle');return;}
   car.known=!!witnessed();car.inside=true;car.look=0;car.cam=0;player.x=car.x;player.z=car.z;player.yaw=car.yaw;player.pitch=0;flash=false;$('light').textContent='LIGHT OFF';$('meter').textContent='FLASHLIGHT OFF';keys={};joy=[0,0];tell(car.known?'It may have seen you enter':'Press I to start the engine');syncUI();
 }
 function control(k){if(!active||big||story.dead||V20.cinematic)return;if(k==='E'){if(!V20.wantsInteract)interact();return;}if(!car.inside)return;
   if(k==='I'){if(car.fuel<=0){tell('Fuel empty. Find the fuel depot.');return;}car.engine=!car.engine;tell(car.engine?'Engine running':'Engine stopped');}
   if(k==='L'){car.lights=!car.lights;tell(car.lights?'Headlamps on':'Headlamps off');}
   if(k==='B'){car.siren=!car.siren;tell(car.siren?'Siren on: audible across the district':'Siren off');}
   if(k==='C'){car.cam=1-car.cam;car.look=0;player.pitch=0;}
   syncUI();
 }
 function lookAround(dx,dy){car.look=clamp(car.look+dx*.0025,-1.25,1.25);player.pitch=clamp(player.pitch-dy*.0025,-.48,.55);player.yaw=car.yaw+car.look;}
 function physics(dt,input){
   let n=Math.max(1,Math.ceil(dt/.015)),h=dt/n;for(let i=0;i<n;i++){
     const forward=clamp(input.forward,-1,1), turn=clamp(input.turn,-1,1);if(car.engine){car.fuel=Math.max(0,car.fuel-h*(.005+Math.abs(forward)*.045));if(car.fuel===0)car.engine=false;}
     car.steer=mix(car.steer,turn*.51,Math.min(1,h*5.5));let rd=roadDist(car.x/S,car.z/S);
     const cap=touch?Math.min(5.5,rd<.5?11.1:rd<4?6.5:3.8):rd<.5?11.1:rd<4?6.5:3.8,old=car.speed;
     if(input.brake)car.speed*=Math.exp(-h*10);
     else if(car.engine&&Math.abs(forward)>.05){if(car.speed*forward<-.15)car.speed+=Math.sign(forward)*7.2*h;else car.speed+=forward*(3.8-Math.min(2.5,Math.abs(car.speed)*.19))*h;}
     else car.speed*=Math.exp(-h*(car.engine?.47:1.15));
     car.speed=clamp(car.speed,touch?-2:-3.2,cap);if(Math.abs(car.speed)<.035&&(!car.engine||input.brake||Math.abs(forward)<=.05))car.speed=0;
     let yaw=car.yaw+car.speed/2.65*Math.tan(car.steer)*h, mid=(car.yaw+yaw)*.5;
     let x=car.x+Math.sin(mid)*car.speed*h,z=car.z-Math.cos(mid)*car.speed*h;
     if(clearPose(x,z,yaw)){car.x=x;car.z=z;car.yaw=wrap(yaw);car.spin=wrap(car.spin+car.speed*h/.39);}
     else if(clearPose(x,z,car.yaw)){car.x=x;car.z=z;car.speed*=.88;}
     else if(clearPose(x,car.z,car.yaw)&&Math.abs(x-car.x)>.001){car.x=x;car.speed*=.72;}
     else if(clearPose(car.x,z,car.yaw)&&Math.abs(z-car.z)>.001){car.z=z;car.speed*=.72;}
     else if(Math.abs(car.speed)>.04){if(car.impact<=0&&Math.abs(old)>.9){tell('Obstruction');impactSound(Math.abs(old));car.impact=.65;}car.speed=0;}
     car.roll=mix(car.roll,-car.steer*car.speed*.011,h*5);car.lean=mix(car.lean,clamp((old-car.speed)*.09,-.05,.05),h*6);car.impact=Math.max(0,car.impact-h);
   }
 }
 function move(dt){
   if(!car.inside)return false;
   let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-(touch?0:joy[1]),r=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+(touch?0:joy[0]);
   if(!car.engine&&Math.abs(f)>.1)tell('ENGINE OFF — press I to start',1);physics(dt,{forward:f,turn:r,brake:!!(keys.Space||touchRun||keys.ShiftLeft||keys.ShiftRight)});
   car.look=mix(car.look,0,Math.abs(car.speed)>.4?dt*2.1:0);
   player.x=car.x;player.z=car.z;player.yaw=car.yaw+car.look;return true;
 }
 function visualExposure(d){if(!car.inside)return true;if(!dark())return true;return car.known&&d<6.2;}
 function attackRange(){return car.inside?2.9:1.8;}
 function hearing(dt){
   if(!active||big||story.dead||!alien.enabled)return;
   if(car.known&&alien.state==='patrolling'&&!alien.lastSeen&&alien.lost>10)car.known=false;
   nextNoise-=dt;if(nextNoise>0)return;nextNoise=2.6+Math.random()*2;
   if(!car.engine&&!car.siren)return;
   let d=Math.hypot(alien.x-car.x,alien.z-car.z),radius=car.siren?100:24+Math.abs(car.speed)*2.1;
   if(d>radius||alien.state==='resting'||alien.state==='crawling'||alien.state==='detecting')return;
   // Noise leads to a patrol investigation, never visual acquisition.
   let p=getPatrolPoints().filter(q=>Math.hypot(q[0]-car.x,q[1]-car.z)<10).sort((a,b)=>Math.hypot(a[0]-car.x,a[1]-car.z)-Math.hypot(b[0]-car.x,b[1]-car.z))[0];
   if(p){alien.state='patrolling';alien.waypoint=p;alien.waypointUntil=alien.clock+18;alien.plan=0;alien.path=[];}
 }
 function camera(y){
   if(!car.inside)return {x:player.x,y,z:player.z,yaw:player.yaw,pitch:player.pitch,inside:false};
   if(car.cam){let p=point(car.x,car.z,car.yaw,0,5.6);if(!blocked(...p)&&clearLine(car.x,car.z,...p))return {x:p[0],y:3.05,z:p[1],yaw:car.yaw,pitch:-.17,inside:false};}
   let p=point(car.x,car.z,car.yaw,.38,.12);return {x:p[0],y:1.49+car.lean*.3,z:p[1],yaw:player.yaw,pitch:player.pitch,inside:true};
 }
 // New static scenery is placed outside every mapped road and existing footprint.
 function buildScenery(){
   let seed=128319;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
   const ok=(x,z,p)=>propClear(x,z,p)&&Math.hypot(x-station.x,z-station.z)>48&&Math.hypot(x-evidence.x,z-evidence.z)>25;
   for(const [,w,p] of roads.slice(0,9))for(let j=1;j<p.length;j++){let a=p[j-1],b=p[j],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),angle=Math.atan2(dz,dx);for(let t=14;t<l-14;t+=18+random()*15){
     let side=random()<.5?-1:1,off=w/2+8+random()*9,x=a[0]+dx*t/l-dz/l*side*off,z=a[1]+dz*t/l+dx/l*side*off;
     if(!ok(x,z,5.5))continue;let X=x*S,Z=z*S;
     if(random()<.43){let len=3.4+random()*1.6,h=1.35+random()*.55;material=8;box(X,0,Z,len,h,.31,rgb('79756b'),angle);material=2;box(X,h,Z,len+.08,.11,.43,rgb('99988b'),angle);for(let q of [-len/2+.14,len/2-.14])box(X+Math.cos(angle)*q,0,Z+Math.sin(angle)*q,.32,h+.18,.44,rgb('969384'),angle);obstacle(x,z,len/S,.42/S,angle);added++;}
     else{material=1;let r=1.6+random()*.8;blob(X,.02,Z,r,.52,r*.74,rgb('6b6c53'));obstacle(x,z,r*1.25/S,r*.88/S);material=7;for(let k=0;k<3;k++)blob(X+(random()-.5)*1.6,.6+random()*.5,Z+(random()-.5)*1.5,.65+random()*.4,.65+random()*.5,.65,rgb('43563c'));added++;}
     material=0;emit=0;
   }}
   for(const p of ponds.slice(0,3))for(let i=0;i<p.length;i++){let a=p[i],b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);for(let t=8;t<l-8;t+=14){let side=random()<.5?-1:1,x=a[0]+dx*t/l-dz/l*side*7,z=a[1]+dz*t/l+dx/l*side*7;if(!ok(x,z,4))continue;let X=x*S,Z=z*S;material=7;for(let k=0;k<5;k++){let xx=X+(random()-.5)*1.3,zz=Z+(random()-.5)*1.3,h=.8+random()*.9;tri([xx-.09,.02,zz],[xx+.09,.02,zz],[xx+.14,h,zz+.16],rgb('63734b'),[0,0,1]);tri([xx,.02,zz-.09],[xx,.02,zz+.09],[xx-.14,h,zz+.1],rgb('526643'),[1,0,0]);}material=0;added++;}}
 }
 function mesh(fn){verts.length=0;fn();const data=new Float32Array(verts);verts.length=0;const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);return {b,n:data.length/14};}
 function part(x,y,z,w,h,d,col,mat=30,a=0){material=mat;emit=0;box(x,y,z,w,h,d,rgb(col),a);material=0;}
 function face(a,b,c,d,col,mat=30){material=mat;quad(a,b,c,d,rgb(col));material=0;}
 function shellRows(rows,colors,mat=30){material=mat;const shapes=rows.map(([z,w,y0,y1])=>[[-w*.83,y0,z],[w*.83,y0,z],[w,y0+.12,z],[w,y1-.12,z],[w*.81,y1,z],[-w*.81,y1,z],[-w,y1-.12,z],[-w,y0+.12,z]]);for(let j=1;j<shapes.length;j++)for(let k=0;k<8;k++){let n=(k+1)%8;quad(shapes[j-1][k],shapes[j-1][n],shapes[j][n],shapes[j][k],rgb(colors[k%colors.length]));}for(let j of [0,shapes.length-1])for(let k=1;k<7;k++)tri(shapes[j][0],shapes[j][j===0?k+1:k],shapes[j][j===0?k:k+1],rgb(colors[0]));material=0;}
 function lampPart(x,y,z,w,h,d,col,mat){part(x,y,z,w,h,d,col,mat);}
 function torusXY(x,y,z,R,r,col){material=30;for(let i=0;i<32;i++)for(let j=0;j<8;j++){let p=(a,b)=>[x+(R+r*Math.cos(b))*Math.cos(a),y+(R+r*Math.cos(b))*Math.sin(a),z+r*Math.sin(b)],a=i*PI/16,b=(i+1)*PI/16,c=j*PI/4,d=(j+1)*PI/4;quad(p(a,c),p(b,c),p(b,d),p(a,d),rgb(col));}material=0;}
 function exterior(){
   shellRows([[-2.15,.74,.38,.83],[-1.98,.91,.32,.91],[-1.38,.94,.32,.99],[1.52,.94,.32,1.0],[2.03,.87,.37,.91],[2.17,.76,.43,.76]],['303a40','283640','34444e','d0d6ce','c1c8c2','bfc7c0','34444e','283640']);
   // Sculpted cabin: slanted front/rear glass and distinct pillars.
   const A=[[-.78,.97,-1.29],[.78,.97,-1.29],[.68,1.69,-.72],[-.68,1.69,-.72]],B=[[-.78,.97,1.49],[.78,.97,1.49],[.66,1.69,1.14],[-.66,1.69,1.14]];
   face(...A,'283e49',31);face(B[1],B[0],B[3],B[2],'273942',31);
   for(let s of [-1,1]){let x=s*.78,top=s*.68;face([x,1,-1.28],[x,1,1.49],[top,1.69,1.14],[top,1.69,-.72],'2b3e46',31);
     for(let [u,v] of [[-1.28,-.72],[-.12,-.12],[.80,.80],[1.49,1.14]]){material=30;beam([x,1,u],[top,1.69,v],.044,rgb('c7cec6'));material=0;}
     part(s*.946,.48,.06,.035,.20,2.9,'153e52');part(s*.956,.71,.11,.035,.038,.20,'7e888b');part(s*.96,1.16,-.79,.24,.12,.29,'334046');
     for(let z of [-.10,1.03])part(s*.945,.40,z,.022,.53,.025,'334047');
     // Side POLICE identifier using geometric lettering on the metal band.
     const letters={P:[[0,0,0,1],[0,1,.65,1],[.65,1,.65,.52],[.65,.52,0,.52]],O:[[0,0,0,1],[0,1,.65,1],[.65,1,.65,0],[.65,0,0,0]],L:[[0,1,0,0],[0,0,.65,0]],I:[[.3,0,.3,1]],C:[[.65,1,0,1],[0,1,0,0],[0,0,.65,0]],E:[[0,0,0,1],[0,1,.65,1],[0,.5,.55,.5],[0,0,.65,0]]};let zz=-.69;for(let l of 'POLICE'){for(let [a,b,c,d] of letters[l]){material=30;beam([s*.967,.53+b*.17,zz+a*.19],[s*.967,.53+d*.17,zz+c*.19],.009,rgb('e6ebdf'));material=0;}zz+=.20;}
   }
   face([-.69,1.69,-.74],[.69,1.69,-.74],[.67,1.69,1.15],[-.67,1.69,1.15],'d4d8cd');
   part(0,1.67,.20,1.30,.08,.28,'334047');lampPart(-.38,1.75,.20,.47,.12,.22,'b52c32',28);lampPart(.38,1.75,.20,.47,.12,.22,'2856c5',29);
   part(0,.47,-2.17,1.46,.20,.09,'273137');part(0,.71,-2.172,.75,.15,.022,'39474c');for(let j=0;j<5;j++)part(0,.73+j*.026,-2.19,.73,.009,.018,'9aa39f');
   for(let s of [-1,1]){lampPart(s*.59,.75,-2.15,.32,.13,.09,'d6e3d9',26);lampPart(s*.65,.71,2.17,.23,.19,.06,'8e292d',27);part(s*.59,.37,-2.16,.31,.11,.06,'525f5d');}
   part(0,.41,2.16,1.49,.21,.13,'333f45');part(0,.56,2.235,.44,.13,.015,'c3c9ba');part(0,.36,2.23,.34,.045,.025,'4a5353');
 }
 function cockpit(){
   // Camera sits behind actual dash, with no opaque windshield over the view.
   shellRows([[-2.15,.73,.45,.83],[-1.9,.9,.50,.91],[-1.28,.93,.51,.97]],['33434d','33434d','42515a','bfc9c0','bfc9c0','bfc9c0','42515a','33434d']);
   part(0,.71,-.91,1.62,.28,.52,'303b3e');part(.38,.96,-.78,.53,.14,.15,'18252a');part(.38,1.04,-.69,.38,.035,.02,'879b86');
   part(0,.79,-.70,.32,.15,.09,'26373a');part(0,.84,-.645,.23,.075,.014,'5d8179');
   for(let s of [-1,1]){material=30;beam([s*.79,.99,-1.28],[s*.67,1.73,-.71],.045,rgb('536165'));beam([s*.67,1.73,-.71],[s*.67,1.73,.80],.035,rgb('3e4d4f'));material=0;part(s*.79,.45,.25,.15,.56,1.9,'334044');part(s*.42,.38,.63,.51,.17,.55,'4a514d');part(s*.42,.48,.91,.49,.75,.17,'444e4b');}
   part(0,1.70,-.10,1.35,.07,1.24,'364144');part(0,1.62,-.63,.30,.10,.055,'455354');
   torusXY(.38,1.13,-.57,.20,.024,'182224');part(.38,1.115,-.58,.30,.034,.04,'283438');part(.38,1.06,-.58,.035,.16,.04,'283438');
   part(0,.78,-.45,.10,.26,.10,'344145');part(0,1.00,-.45,.10,.09,.10,'253437');
 }
 function glassMesh(){face([-.78,.97,-1.29],[.78,.97,-1.29],[.68,1.69,-.72],[-.68,1.69,-.72],'46636b',32);for(let s of [-1,1])face([s*.78,1,-1.28],[s*.78,1,1.49],[s*.68,1.69,1.14],[s*.68,1.69,-.72],'46636b',32);}
 function wheelMesh(){material=30;let rings=[[-.15,.27],[-.145,.36],[-.10,.39],[.10,.39],[.145,.36],[.15,.27]],p=(r,j)=>[r[0],Math.cos(j*PI/16)*r[1],Math.sin(j*PI/16)*r[1]];for(let i=1;i<rings.length;i++)for(let j=0;j<32;j++)quad(p(rings[i-1],j),p(rings[i-1],j+1),p(rings[i],j+1),p(rings[i],j),rgb(i===3?'20272a':'293034'));for(let s of [-1,1])for(let j=0;j<32;j++)tri([s*.151,0,0],p([s*.151,.265],j),p([s*.151,.265],j+1),rgb(j%6<2?'98a3a3':'4d5b60'));material=0;}
 function bindWorld(b){gl.bindBuffer(gl.ARRAY_BUFFER,b);for(const [name,size,off] of [['aPos',3,0],['aNorm',3,3],['aCol',3,6],['aLight',3,9],['aEmit',1,12],['aMat',1,13]]){let l=gl.getAttribLocation(program,name);if(l<0)continue;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,size,gl.FLOAT,false,56,off*4);}}
 function drawMesh(m,model){bindWorld(m.b);gl.uniformMatrix4fv(uni.uModel,false,model);gl.drawArrays(gl.TRIANGLES,0,m.n);}
 function draw(cam){
   if(!available||!body)return;
   let root=mul(at(car.x,.01,car.z),ay(-car.yaw)),m=mul(root,mul(az(car.roll),ax(car.lean)));
   if(cam.inside)drawMesh(cabin,m);else if(Math.hypot(car.x-cam.x,car.z-cam.z)<115){drawMesh(body,m);for(let s of [-1,1])for(let v of [-1.38,1.35]){let pivot=mul(root,at(s*.82,.39,v)),steering=v<0?ay(-car.steer):identity();drawMesh(wheel,mul(pivot,mul(steering,ax(-car.spin))));}}
   for(const v of V20.backupVehicles()){if(Math.hypot(v.x-cam.x,v.z-cam.z)>130)continue;let m=mul(at(v.x,.01,v.z),ay(-v.yaw));drawMesh(body,m);for(let side of [-1,1])for(let offset of [-1.38,1.35])drawMesh(wheel,mul(m,mul(at(side*.82,.39,offset),ax(-v.spin))));}
   gl.uniformMatrix4fv(uni.uModel,false,identity());bindWorld(buf);
 }
 function drawGlass(cam){if(!cam.inside||!glass)return;gl.useProgram(program);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);drawMesh(glass,mul(mul(at(car.x,.01,car.z),ay(-car.yaw)),mul(az(car.roll),ax(car.lean))));gl.depthMask(true);gl.disable(gl.BLEND);gl.uniformMatrix4fv(uni.uModel,false,identity());bindWorld(buf);}
 function uniforms(){gl.uniformMatrix4fv(uni.uModel,false,identity());gl.uniform4f(uni.uVehicleLight,car.x,car.z,car.yaw,available&&car.lights?1:0);gl.uniform1f(uni.uSiren,available&&car.siren?1:0);gl.uniform1f(uni.uDetail,loaded===4?1:0);}
 function loadTexture(unit,name,normal){let tx=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(normal?[128,128,255,255]:[132,132,132,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);let img=new Image();img.onload=()=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);if(img.width>0&&!(img.width&(img.width-1))&&!(img.height&(img.height-1))){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);}loaded++;};img.onerror=()=>console.warn('Optional detail texture missing: '+name);img.src=window.LAKSAM_ASSET('assets/v12/'+name);}
 function initVoice(){if(voiceReady||!audio)return;voiceReady=true;if(typeof fetch!=='function')return;for(let k of ['shriek','breathing'])fetch(window.LAKSAM_ASSET('assets/v12/'+k+'.ogg')).then(r=>{if(!r.ok)throw Error('audio HTTP '+r.status);return r.arrayBuffer();}).then(b=>audio.decodeAudioData(b)).then(b=>voice[k]=b).catch(()=>{});}
 function spatialSample(kind,x,z,close=false){
   if(!audio||!sound||audio.state!=='running'||!master)return false;
   initVoice();if(!voice[kind])return false;
   let dx=x-player.x,dz=z-player.z,d=Math.hypot(dx,dz),occluded=!clearLine(player.x,player.z,x,z),src=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain(),t=audio.currentTime;
   src.buffer=voice[kind];src.playbackRate.value=kind==='shriek'?(close?.73:.61)+Math.random()*.07:.85+Math.random()*.12;f.type='lowpass';f.frequency.value=occluded?680:close?2200:1400;g.gain.value=(kind==='shriek'?.75:.40)*Math.exp(-d/(kind==='shriek'?90:16))*(occluded?.48:1)*(car.inside?.45:1);
   src.connect(f);f.connect(g);let pan=audio.createStereoPanner?audio.createStereoPanner():null;if(pan){pan.pan.value=clamp((dx*Math.cos(player.yaw)+dz*Math.sin(player.yaw))/Math.max(1,d),-.8,.8);g.connect(pan);pan.connect(master);}else g.connect(master);
   let delay=audio.createDelay(.75),echo=audio.createGain();delay.delayTime.value=occluded?.28:.15;echo.gain.value=.17;g.connect(delay);delay.connect(echo);echo.connect(master);
   src.onended=()=>{src.disconnect();f.disconnect();g.disconnect();if(pan)pan.disconnect();setTimeout(()=>{delay.disconnect();echo.disconnect();},800);};src.start(t);return true;
 }
 function scream(x,z,close){if(spatialSample('shriek',x,z,close))return;if(!audio||!sound||!master||audio.state!=='running')return;try{let t=audio.currentTime,d=Math.hypot(x-player.x,z-player.z),vol=(close?.23:.14)*Math.exp(-d/125);burst(master,t,1.8,420,vol,'bandpass');burst(master,t+.23,1.2,950,vol*.46);tone(master,t,1.5,94,39,vol*.27,'triangle');}catch(e){}}
 function impactSound(speed){if(!audio||!sound||audio.state!=='running')return;try{burst(master,audio.currentTime,.26,130,Math.min(.12,speed*.018),'lowpass');}catch(e){}}
 function audioTick(dt){
   if(!audio||!master||audio.state!=='running')return;initVoice();if(!motor){let g=audio.createGain(),filter=audio.createBiquadFilter();g.gain.value=0;filter.type='lowpass';filter.frequency.value=160;filter.connect(g);g.connect(master);let a=audio.createOscillator(),b=audio.createOscillator();a.type='triangle';b.type='sine';a.frequency.value=34;b.frequency.value=67;a.connect(filter);b.connect(filter);a.start();b.start();let sg=audio.createGain(),s=audio.createOscillator();sg.gain.value=0;s.type='sine';s.connect(sg);sg.connect(master);s.start();motor={g,filter,a,b,sg,s};}
   let t=audio.currentTime,d=Math.hypot(player.x-car.x,player.z-car.z),audible=active&&!big&&!story.dead&&sound,volume=car.inside?.095:.055*Math.exp(-d/18),rpm=34+Math.abs(car.speed)*8;
   motor.g.gain.setTargetAtTime(audible&&car.engine?volume:0,t,.14);motor.a.frequency.setTargetAtTime(rpm,t,.12);motor.b.frequency.setTargetAtTime(rpm*2.04,t,.12);motor.filter.frequency.setTargetAtTime(180+Math.abs(car.speed)*35,t,.16);
   motor.sg.gain.setTargetAtTime(audible&&car.siren?(car.inside?.033:.065)*Math.exp(-d/45):0,t,.11);motor.s.frequency.setTargetAtTime(620+260*Math.sin(t*2.6),t,.12);
   if(!audible||!alien.enabled)return;nextBreath-=dt;if(nextBreath<=0){nextBreath=7+Math.random()*12;let q=Math.hypot(alien.x-player.x,alien.z-player.z);if(q<40&&!spatialSample('breathing',alien.x,alien.z,false)){try{burst(master,t,1.25,360,.055*Math.exp(-q/28),'bandpass');}catch(_){}}}
 }
 function syncUI(){
   if(!$('vehicleHud'))return;let near=available&&Math.hypot(player.x-car.x,player.z-car.z)<3.7;
   $('vehicleHud').style.display=car.inside?'block':'none';$('vehicleControls').style.display=car.inside?'flex':'none';$('enterCar').style.display=near||car.inside?'inline-flex':'none';$('enterCar').setAttribute('aria-label',car.inside?(touch?'EXIT':'EXIT [E]'):(touch?'ENTER':'ENTER [E]'));
   $('ignition').setAttribute('aria-label',car.engine?'ENGINE ON':'ENGINE OFF');$('headlamps').setAttribute('aria-label',car.lights?'LIGHTS ON':'LIGHTS OFF');$('sirenBtn').setAttribute('aria-label',car.siren?'SIREN ON':'SIREN OFF');$('cameraBtn').setAttribute('aria-label',car.cam?'CHASE CAM':'CABIN CAM');$('speed').textContent=String(Math.round(Math.abs(car.speed)*3.6)).padStart(2,'0');$('fuelLevel').textContent='FUEL '+Math.round(car.fuel)+'%';
   $('stealth').textContent=dark()?(car.known?'ENTRY WITNESSED':'DARK / QUIET'):car.inside?'EXPOSED BY SOUND OR LIGHT':'';
   $('vehiclePrompt').textContent=performance.now()<hintUntil?hintText:!car.inside&&near?'E  /  ENTER POLICE UNIT':car.inside&&dark()?'ENGINE + LIGHTS OFF  /  STAY STILL':'';
 }
 function mapCar(el){if(!available)return;let ctx=el.getContext('2d'),w=el.width,h=el.height,x,z;if(el.id==='map'){let dx=car.x-player.x,dz=car.z-player.z,c=Math.cos(player.yaw),s=Math.sin(player.yaw),scale=w/132;x=w/2+(dx*c+dz*s)*scale;z=h/2+(-dx*s+dz*c)*scale;if(Math.hypot(x-w/2,z-h/2)>w/2-12||car.inside)return;}else{x=car.x/S*w/W;z=car.z/S*h/H;}ctx.save();ctx.fillStyle='#75b8cd';ctx.strokeStyle='#0d2227';ctx.lineWidth=2;ctx.beginPath();ctx.rect(x-4,z-3,8,6);ctx.fill();ctx.stroke();ctx.restore();}
 function setup(){
   parking=chooseParking();available=!!parking;if(parking){Object.assign(car,parking);body=mesh(exterior);cabin=mesh(cockpit);glass=mesh(glassMesh);wheel=mesh(wheelMesh);bindWorld(buf);}
   const names=['uRoadColor','uRoadNormal','uConcreteColor','uConcreteNormal'];gl.useProgram(program);for(let i=0;i<4;i++)gl.uniform1i(uni[names[i]],i+2);for(let [i,n] of ['asphalt_diff.jpg','asphalt_normal.jpg','concrete_diff.jpg','concrete_normal.jpg'].entries())loadTexture(i+2,n,i%2===1);
   document.addEventListener('keydown',e=>{if(!e.repeat&&['KeyE','KeyI','KeyL','KeyB','KeyC'].includes(e.code))control(e.code.slice(-1));});
   for(let [id,k] of [['enterCar','E'],['ignition','I'],['headlamps','L'],['sirenBtn','B'],['cameraBtn','C']])$(id).onclick=()=>control(k);
   $('brakeBtn').onpointerdown=e=>{keys.Space=true;$('brakeBtn').setPointerCapture(e.pointerId);};$('brakeBtn').onpointerup=$('brakeBtn').onpointercancel=()=>keys.Space=false;
   resetVehicle();if(!available)tell('No safe parking position found',5);
 }
 function tick(dt){hearing(dt);audioTick(dt);let now=performance.now();if(now-lastUI>100){lastUI=now;syncUI();}}
 return {car,buildScenery,setup,resetVehicle,interact,control,lookAround,move,physics,clearPose,walkBlocked,contains,visualExposure,attackRange,camera,draw,drawGlass,uniforms,scream,tick,mapCar,dark,syncUI,get state(){return {...car,available,parking,detailTextures:loaded,newScenery:added,recordedSounds:Object.keys(voice),bodyVertices:body?.n||0};}};
})();
