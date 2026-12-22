/* V2.0: The Last Signal. Story, shelter, equipment and navigation recovery. */
const V20=(()=>{
let shelter=null,stage=0,ammo=0,reserve=0,armed=false,stun=0,cooldown=0,reload=0,radioTime=0,line='',sprint=false,stall=0,escape=null,voiceTimer=0,amb=0,interactHint='',lastSafe=null,progressPoint=null,progressTime=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function build(){
 // An accessible emergency relay cabin in a surveyed vacant plot near the crash.
 let candidates=[];for(const [name,w,p] of roads)for(let j=1;j<p.length;j++){let a=p[j-1],b=p[j],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);for(let t=14;t<l-12;t+=8)for(let side of [-1,1]){let x=a[0]+dx*t/l-dz/l*side*(w/2+19),z=a[1]+dz*t/l+dx/l*side*(w/2+19);let d=Math.hypot(x-evidence.x,z-evidence.z);if(d>45&&d<240&&propClear(x,z,Math.max(12,5.8/S))&&propClear(x,z-5.8/S,2.0/S))candidates.push({x:x*S,z:z*S,d});}}
 candidates.sort((a,b)=>a.d-b.d);
 for(let p of candidates){let X=p.x,Z=p.z;if([[-5,-5],[5,-5],[-5,5],[5,5],[0,-7],[0,-4],[0,0]].some(([u,v])=>wet((X+u)/S,(Z+v)/S)||coll.some(q=>Math.hypot(X+u-q.x,Z+v-q.z)<Math.hypot(q.w,q.d)+.8)))continue;shelter={x:X,z:Z};break;}
 if(!shelter)return;
 const X=shelter.x,Z=shelter.z;const b=(x,y,z,w,h,d,col,mat=2,e=0)=>storyBox(X+x,y,Z+z,w,h,d,col,mat,0,e);
 const wall=(x,z,w,d)=>{b(x,.04,z,w,3.2,d,'7c8178');obstacle((X+x)/S,(Z+z)/S,w/S,d/S);};
 b(0,.01,0,10.4,.10,8.4,'777c76',11);b(0,3.25,0,10.7,.23,8.7,'414b4d',12);
 wall(-5,0,.25,8);wall(5,0,.25,8);wall(0,4,10,.25);wall(-3.25,-4,3.5,.25);wall(3.25,-4,3.5,.25);
 b(0,2.5,-4,3,.73,.25,'84918a');b(0,.02,-5,3.2,.10,2,'858d84',11);
 b(0,2.85,-4.22,4,.23,.2,'46665b',0,.55);
 b(-3.2,.05,1.9,2.6,.85,.8,'444e47',5);obstacle((X-3.2)/S,(Z+1.9)/S,2.6/S,.8/S);
 b(-3.2,.91,1.9,.65,.48,.4,'293839',5);b(-3.2,1.02,1.68,.51,.26,.025,'82b6a5',0,.9);
 b(3.3,.04,2.5,1.9,.72,1.2,'5d5342',13);obstacle((X+3.3)/S,(Z+2.5)/S,1.9/S,1.2/S);
 b(3.3,.77,2.5,.84,.28,.42,'344a36',5);b(3.3,1.06,2.5,.55,.04,.27,'b6b291',0,.35);
 b(0,3.1,0,1.8,.08,.2,'a0b0a2',0,.65);
 b(4.3,3.48,2,.08,2.2,.08,'555e5b',5);b(4.3,5.5,2,1.9,.06,.08,'555e5b',5);
 footprints.push([X/S,Z/S,10/S,8/S,0,3.4]);
 // Clear grass inside the room.
 let write=0;for(let i=0;i<verts.length;i+=42){let x=(verts[i]+verts[i+14]+verts[i+28])/3,z=(verts[i+2]+verts[i+16]+verts[i+30])/3;if(verts[i+13]===23&&Math.abs(x-X)<5.3&&Math.abs(z-Z)<4.3)continue;for(let k=0;k<42;k++)verts[write++]=verts[i+k];}verts.length=write;
}
function say(s,seconds=7){line=s;radioTime=seconds;if(s.startsWith('Unit One, this is emergency relay')){V21.relay();return;} if(audio&&sound&&master&&audio.state==='running'){try{burst(master,audio.currentTime,.22,1500,.06);tone(master,audio.currentTime+.25,.16,620,540,.035);}catch(_){}}try{if(sound&&window.speechSynthesis&&typeof SpeechSynthesisUtterance!=='undefined'){window.speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(s);u.rate=.91;u.pitch=.72;u.volume=.85;window.speechSynthesis.speak(u);}}catch(_){}}
function reset(){stage=0;ammo=reserve=0;armed=false;stun=cooldown=reload=radioTime=voiceTimer=amb=stall=0;sprint=false;escape=lastSafe=progressPoint=null;progressTime=0;line='';interactHint='';try{window.speechSynthesis?.cancel()}catch(_){}if($('runToggle'))$('runToggle').setAttribute('aria-pressed','false');}
function goal(){if(!shelter)return station;if(stage===1||stage===2)return {x:shelter.x/S,z:shelter.z/S};if(stage===3)return station;return null;}
function sprintToggle(){sprint=!sprint;$('runToggle').setAttribute('aria-pressed',String(sprint));}
function axis(x,y){let l=Math.hypot(x,y);if(l<.14)return [0,0];let q=Math.pow(clamp((l-.14)/.86,0,1),1.65);return [x/l*q,y/l*q];}
function interact(){if(!active||big||story.dead||V12.car.inside)return;let d=shelter?Math.hypot(player.x-shelter.x,player.z-shelter.z):Infinity;if(stage===1&&d<4.3&&Math.abs(player.x-shelter.x)<4.6&&Math.abs(player.z-shelter.z)<3.8){stage=2;armed=true;ammo=8;reserve=24;say('Emergency relay online. Take the service pistol. The signal is coming from the police station. Return to dispatch and transmit the evidence.',10);setObjective('CHAPTER 3 / RETURN TO FIELD STATION');stage=3;}else if(stage===3&&Math.hypot(player.x-sx,player.z-sz)<3.4){stage=4;say('Transmission received. Evacuation convoy diverted. Something is answering our signal. Stay alive, officer.',9);setObjective('SIGNAL TRANSMITTED / SURVIVE THE NIGHT');}else if(armed&&reserve>0&&ammo<8&&reload<=0){reload=1.45;}}
function fire(){if(!active||big||story.dead||!armed||V12.car.inside||cooldown>0||reload>0)return;if(ammo<=0){if(reserve>0)reload=1.45;return;}ammo--;cooldown=.32;V21.shot();let dx=alien.x-player.x,dz=alien.z-player.z,d=Math.hypot(dx,dz);let forward=[Math.sin(player.yaw)*Math.cos(player.pitch),Math.sin(player.pitch),-Math.cos(player.yaw)*Math.cos(player.pitch)],hit=false;if(alien.enabled&&d<45){let height=2.65-1.45*alien.crouch;for(let y=.35;y<=height;y+=.22){let rel=[dx,y-1.72,dz],t=rel.reduce((s,x,i)=>s+x*forward[i],0),miss=Math.hypot(...rel.map((x,i)=>x-t*forward[i]));if(t>0&&miss<.58&&clearLine(player.x,player.z,alien.x,alien.z)){hit=true;break;}}}if(hit){stun=3.4;alien.hitClock=3.4;alienScream(alien.x,alien.z,true);V21.hit();alien.attack=0;alien.speed=0;alien.stamina=Math.max(.12,alien.stamina-.22);creatureNotice('CREATURE STAGGERED',1.2);}else if(alien.enabled&&d<45){alien.waypoint=[player.x,player.z];alien.waypointUntil=alien.clock+8;alien.plan=0;}
 if(audio&&sound&&master&&audio.state==='running'){try{let n=audio.currentTime;burst(master,n,.19,1200,.5);burst(master,n,.35,220,.24,'lowpass');}catch(_){}}}
function tick(dt){if(!active||big||story.dead)return;stun=Math.max(0,stun-dt);cooldown=Math.max(0,cooldown-dt);if(reload>0){reload-=dt;if(reload<=0){let n=Math.min(8-ammo,reserve);ammo+=n;reserve-=n;}}
 if(story.stage==='survive'&&stage===0){stage=1;say('Unit One, this is emergency relay. The main grid is gone. Find the relay shelter near the pond. Its backup transmitter is still active.',9);setObjective('CHAPTER 2 / FIND THE EMERGENCY RELAY');}
 if(radioTime>0){radioTime-=dt;radioText.textContent='RELAY / '+line;radioText.style.opacity=1;if(radioTime<=0){radioText.style.opacity=0;radioText.textContent='';}}
 const d=shelter?Math.hypot(player.x-shelter.x,player.z-shelter.z):Infinity;
 interactHint=stage===1&&d<4.0?'COLLECT EQUIPMENT / E':stage===3&&Math.hypot(player.x-sx,player.z-sz)<3.4?'TRANSMIT EVIDENCE / E':'';
 $('missionInteract').style.display=interactHint&&!V12.car.inside?'block':'none';$('missionPrompt').textContent=interactHint;
 $('weaponHud').style.display=armed&&!V12.car.inside?'flex':'none';$('ammo').textContent=reload>0?'RELOADING':ammo+' / '+reserve;
 if(story.stage==='survive'&&sound&&audio&&audio.state==='running'&&master){amb-=dt;if(amb<=0){amb=5+Math.random()*6;try{let n=audio.currentTime;burst(master,n,1.4,190,.055,'lowpass');if(alien.enabled&&Math.hypot(alien.x-player.x,alien.z-player.z)<24){tone(master,n,.22,61,42,.055,'sine');tone(master,n+.31,.22,60,42,.045,'sine');}}catch(_){}}}
}
// Local avoidance tests swept segments, not just endpoints. The watchdog abandons stale targets.
function steer(target,step){let x=alien.x,z=alien.z;if(!target||step<=0)return 0;let dx=target[0]-x,dz=target[1]-z,base=Math.atan2(dz,dx),best=null,score=-Infinity;for(let a of [0,.38,-.38,.78,-.78,1.2,-1.2,1.65,-1.65,2.3,-2.3,Math.PI]){let theta=base+a,nx=x+Math.cos(theta)*step,nz=z+Math.sin(theta)*step;if(!alienClear(nx,nz)||V12.contains(nx,nz,.30)||!clearLine(x,z,nx,nz,true))continue;let ahead=[x+Math.cos(theta)*Math.max(step,.95),z+Math.sin(theta)*Math.max(step,.95)],clear=alienClear(...ahead)&&!V12.contains(...ahead,.30);let value=Math.cos(a)*2+(clear?2:-2)-(escape?Math.abs(Math.atan2(Math.sin(theta-escape),Math.cos(theta-escape)))*.35:0);if(value>score){score=value;best=[nx,nz,theta];}}
 if(!best)return 0;alien.x=best[0];alien.z=best[1];lastSafe=[alien.x,alien.z];return step;}
function recover(dt,moved,desired){if(!desired||alien.state==='resting'||alien.state==='detecting'||stun>0){stall=progressTime=0;progressPoint=null;return;}if(!progressPoint)progressPoint=[alien.x,alien.z];progressTime+=dt;if(progressTime>=1.3){let progress=dist(progressPoint,[alien.x,alien.z]);stall=progress<.42?stall+progressTime:0;progressTime=0;progressPoint=[alien.x,alien.z];}if(stall>1.1){alien.path=[];alien.plan=0;escape=(escape??Math.random()*Math.PI*2)+1.1;let x=alien.x,z=alien.z,opts=[];for(let i=0;i<16;i++){let a=escape+i*Math.PI/8,p=[x+Math.cos(a)*3,z+Math.sin(a)*3];if(alienClear(...p)&&clearLine(x,z,...p,true)&&!V12.contains(...p,.3))opts.push(p);}if(opts.length){let p=opts[0];alien.waypoint=p;alien.waypointUntil=alien.clock+5;alien.escapePoint=p;alien.escapeUntil=alien.clock+2.5;}if(stall>3.5&&!opts.length){alien.state='patrolling';alien.lastSeen=null;alien.waypoint=null;alien.alert=0;alien.attack=0;stall=0;}else if(opts.length)stall=0;}}
function reloadWeapon(){if(active&&!big&&!story.dead&&armed&&!V12.car.inside&&reserve>0&&ammo<8&&reload<=0)reload=1.45;}
function setup(){for(const [id,fn] of [['runToggle',sprintToggle],['missionInteract',interact],['fireBtn',fire],['reloadBtn',reloadWeapon]])$(id).onclick=fn;document.addEventListener('keydown',e=>{if(e.repeat)return;if(e.code==='KeyE')interact();if(e.code==='KeyQ')fire();if(e.code==='KeyR')reloadWeapon();});canvas.addEventListener('pointerdown',e=>{if(!touch&&document.pointerLockElement===canvas&&e.button===0)fire();});}
return {build,reset,goal,axis,tick,steer,recover,setup,interact,fire,sprintToggle,get sprint(){return sprint},get armed(){return armed},get stunned(){return stun>0},get state(){return {shelter,stage,armed,ammo,reserve,stun,reload,sprint,stall,radioTime}}};
})();