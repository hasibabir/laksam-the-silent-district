// Recovery: preserve original renderer and city geometry. Extra structures are built with original primitives and materials.
function recoveryWidenRoads(){for(const r of roads)r[1]=Math.max(11,r[1]+(r[0]==='College Rd'||r[0]==='Dorga Rd'||r[0]==='Upazila Rd'?3:2));}
function recoveryFoliage(x,y,z,rx,ry,rz,col){
 // Textured cutout clusters, replacing faceted solid leaf balls. Independent seeded sampling keeps the original layout deterministic.
 let k=(Math.floor(x*7919)^Math.floor(y*104729)^Math.floor(z*6553))>>>0;
 const rnd=()=>((k=(Math.imul(k,1664525)+1013904223)>>>0)/4294967296);
 for(let j=0;j<7;j++)rand();
 const N=Math.max(18,Math.min(65,Math.round((rx+rz)*9)));
 for(let i=0;i<N;i++){let a=rnd()*PI*2,b=(rnd()-.5)*PI,rad=.25+.76*Math.cbrt(rnd()),X=x+Math.cos(a)*Math.cos(b)*rx*rad,Y=y+Math.sin(b)*ry*rad,Z=z+Math.sin(a)*Math.cos(b)*rz*rad,ang=rnd()*PI*2,tilt=(rnd()-.5)*1.9,sz=Math.max(.23,Math.min(1.65,(rx+rz)*(.13+rnd()*.08))),u=[Math.cos(ang),0,Math.sin(ang)],v=[-Math.sin(ang)*Math.sin(tilt),Math.cos(tilt),Math.cos(ang)*Math.sin(tilt)],normal=[-Math.sin(ang)*Math.cos(tilt),Math.sin(tilt),Math.cos(ang)*Math.cos(tilt)],P=(a,b)=>[X+(u[0]*a+v[0]*b)*sz,Y+(u[1]*a+v[1]*b)*sz,Z+(u[2]*a+v[2]*b)*sz];let shade=.73+rnd()*.39,cc=col.map(v=>v*shade),ps=[P(-1,-1),P(1,-1),P(1,1),P(-1,1)],uv=[[0,0],[1,0],[1,1],[0,1]];
 for(let j of [0,1,2,0,2,3])verts.push(...ps[j],...normal,...cc,...uv[j],0,0,34);
 }
}
function recoveryScene(){
 const oldSeed=seed;
 function officer(x,z,a,uniform,face,scale=1){
 const c=Math.cos(a),s=Math.sin(a),skin=['b38d73','a77d66','c19a80'][face],shirt=uniform?'7d7d78':'28727a',pants='283746';
 const P=(u,y,v)=>[x+(u*c-v*s)*scale,y*scale,z+(u*s+v*c)*scale];
 function B(u,y,v,w,h,d,k,mat=30){const p=P(u,y,v);storyBox(...p,w*scale,h*scale,d*scale,k,mat,a);}
 function R(rings,k,N=24,mat=35){material=mat;let rows=rings.map(([y,u,v,rx,rz])=>Array.from({length:N},(_,j)=>{let t=j*2*PI/N;return {p:P(u+rx*Math.cos(t),y,v+rz*Math.sin(t)),n:[Math.cos(t)*c-Math.sin(t)*s,0,Math.cos(t)*s+Math.sin(t)*c]}}));for(let i=0;i<rows.length;i++)for(let j=0;j<N;j++){let prev=rows[Math.max(0,i-1)][j].p,next=rows[Math.min(rows.length-1,i+1)][j].p,l=rows[i][(j+N-1)%N].p,r=rows[i][(j+1)%N].p,u=next.map((v,k)=>v-prev[k]),v=r.map((v,k)=>v-l[k]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],len=Math.hypot(...n)||1;n=n.map(v=>v/len);if(n.reduce((a,v,k)=>a+v*rows[i][j].n[k],0)<0)n=n.map(v=>-v);rows[i][j].n=n;}for(let i=1;i<rows.length;i++)for(let j=0;j<N;j++){let q=(j+1)%N,A=rows[i-1][j],D=rows[i-1][q],E=rows[i][j],F=rows[i][q];for(let v of [A,E,F,A,F,D])V(...v.p,v.n,rgb(k));}material=0;}
 function ell(u,y,v,rx,ry,rz,k){let rings=[];for(let i=0;i<=12;i++){let t=-PI/2+i*PI/12;rings.push([y+Math.sin(t)*ry,u,v,Math.max(.002,Math.cos(t)*rx),Math.max(.002,Math.cos(t)*rz)]);}R(rings,k,28,30);}
 R([[.92,0,0,.155,.104],[1.02,0,0,.17,.115],[1.15,0,0,.18,.12],[1.36,0,0,.215,.105],[1.43,0,0,.19,.09],[1.48,0,0,.073,.075]],shirt,28);
 R([[1.44,0,0,.065,.067],[1.55,0,0,.066,.066]],skin);ell(0,1.665,0,.114,.145,.118,skin);
 // Curved photo surface, front faces positive local z. UV is stored in the original atlas coordinate attributes.
 {const N=12;function fp(i,j){let u=i/N,v=j/N,xx=(u-.5)*.19,yy=(v-.5)*.252,zz=.118*Math.sqrt(Math.max(.08,1-(xx/.114)**2-(yy/.145)**2))+.003;return{p:P(xx,1.665+yy,zz),n:[(xx/.114)*c-(zz/.118)*s,yy/.145,(xx/.114)*s+(zz/.118)*c],uv:[(face+u*.96+.02)/3,1-v]};}for(let j=0;j<N;j++)for(let i=0;i<N;i++){let A=fp(i,j),B=fp(i+1,j),D=fp(i,j+1),E=fp(i+1,j+1);for(const q of [A,B,E,A,E,D])verts.push(...q.p,...q.n,...rgb(skin),...q.uv,0,0,33);}}
 for(let side of [-1,1]){ell(side*.114,1.66,0,.021,.037,.024,skin);R([[.73,side*.246,.055,.045,.039],[.86,side*.245,.04,.051,.048],[1.02,side*.233,.015,.054,.05],[1.17,side*.224,0,.059,.055],[1.36,side*.205,0,.077,.079],[1.43,side*.19,0,.065,.065]],shirt,20);ell(side*.246,.73,.052,.041,.065,.034,skin);
 R([[.14,side*.091,.0,.062,.065],[.28,side*.09,0,.064,.067],[.48,side*.09,0,.075,.08],[.7,side*.087,0,.083,.09],[.95,side*.08,0,.094,.097]],pants,20);ell(side*.09,.105,.057,.070,.084,.128,'20292d');B(side*.09,.028,.055,.13,.025,.245,'141a1d');B(side*.105,1.22,.109,.115,.12,.012,shirt);B(side*.105,1.32,.118,.12,.023,.012,'253d46');B(side*.15,1.436,0,.12,.025,.16,pants);}
 B(0,.96,0,.34,.065,.24,'19272c');B(0,.969,.127,.06,.045,.015,'7f8d91');B(0,1.04,.119,.022,.36,.014,'324952');for(let i=0;i<3;i++)B(0,1.12+i*.10,.133,.018,.018,.013,'929b98');B(-.105,1.365,.109,.056,.058,.014,'b8b4a1');B(.105,1.37,.11,.11,.024,.014,'232b2d');B(-.184,1.06,.115,.067,.13,.04,'263439');
 if(face!==0){R([[1.776,0,0,.117,.116],[1.80,0,0,.125,.125],[1.854,0,0,.108,.11],[1.866,0,0,.088,.09]],pants,24);B(0,1.776,.103,.205,.022,.145,'253944');}else ell(0,1.766,-.025,.112,.041,.10,'716c60');
 material=0;obstacle(x/S,z/S,.56*scale/S,.38*scale/S,a);
 }
 // Keep the entry corridor and existing furniture clear. Officers face the player from either side.
 officer(sx-2.0,sz-1.4,-.34,0,1);officer(sx+2.0,sz-1.4,.34,1,2);officer(sx-2.0,sz+2.3,2.9,1,0);officer(sx+2.0,sz+2.5,-2.9,0,1);
 // Interior paint band, noticeboard and emergency equipment are added without blocking doors.
 for(const side of [-1,1]){storyBox(sx+side*5.84,.10,sz,.025,1.03,7.7,'42646a',30);storyBox(sx+side*5.83,1.16,sz,.024,.055,7.7,'b2b0a0',30);}
 storyBox(sx,.12,sz+3.85,11.7,.98,.025,'42646a',30);storyBox(sx,1.30,sz+3.80,2.8,1.5,.075,'26363b',30);for(let i=0;i<4;i++){storyBox(sx-1.02+i*.64,1.6,sz+3.75,.44,.63,.025,'bdbba9',30);for(let k=0;k<4;k++)storyBox(sx-1.02+i*.64,1.71+k*.09,sz+3.73,.33,.016,.012,'6e7775',30);}
 for(let x of [-1.4,1.4]){storyBox(sx+x,.12,sz+3.38,.82,.55,.62,'414e42',30);storyBox(sx+x,.68,sz+3.38,.86,.06,.66,'657164',30);obstacle((sx+x)/S,(sz+3.38)/S,.85/S,.66/S);}
 // Add distinct hospital and grocery/medical supply locations using existing textures and real door openings.
 function findLot(px,pz,w,d){let candidates=[];for(const [,rw,p] of roads)for(let i=1;i<p.length;i++){let A=p[i-1],B=p[i],dx=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dx,dz);for(let t=8;t<l-8;t+=8)for(let side of [-1,1])for(let extra of [8,16,26]){let x=A[0]+dx*t/l-dz/l*side*(rw/2+d/2/S+extra),z=A[1]+dz*t/l+dx/l*side*(rw/2+d/2/S+extra);if(x<20||x>W-20||z<20||z>H-20||Math.hypot(x-station.x,z-station.z)<35||Math.hypot(x-evidence.x,z-evidence.z)<22||wet(x,z))continue;candidates.push({x:x*S,z:z*S,score:Math.hypot(x-px,z-pz)});}}candidates.sort((a,b)=>a.score-b.score);for(const q of candidates){let nearby=coll.filter(o=>Math.abs(o.x-q.x)<w/2+o.w+o.d+4&&Math.abs(o.z-q.z)<d/2+o.w+o.d+5),ok=true;for(let u of [-w/2-.6,0,w/2+.6])for(let v of [-d/2-3.5,-d/2-.5,0,d/2+.6]){let X=q.x+u,Z=q.z+v;if(wet(X/S,Z/S)||roadDist(X/S,Z/S)<1.8||nearby.some(o=>{let dx=X-o.x,dz=Z-o.z,c=Math.cos(o.a),s=Math.sin(o.a);return Math.abs(dx*c+dz*s)<o.w+.7&&Math.abs(-dx*s+dz*c)<o.d+.7;}))ok=false;}if(ok&&nearby.every(o=>Math.abs(o.x-q.x)>w/2+o.w+.3||Math.abs(o.z-q.z)>d/2+o.d+.3))return q;}return null;}
 function clinic(px,pz,w,d,type){let q=findLot(px,pz,w,d);if(!q)return;let {x,z}=q,h=3.25,wall=type===0?'a8b4ad':type===1?'9c927d':'788e89';const b=(u,y,v,ww,hh,dd,col,mat=2)=>storyBox(x+u,y,z+v,ww,hh,dd,col,mat);const Wl=(u,v,ww,dd)=>{b(u,.08,v,ww,h,dd,wall);obstacle((x+u)/S,(z+v)/S,ww/S,dd/S);};b(0,.015,0,w+.2,.11,d+.2,'858a80',11);b(0,h+.08,0,w+.35,.25,d+.35,'5a6261',12);Wl(-w/2,0,.25,d);Wl(w/2,0,.25,d);Wl(0,d/2,w,.25);Wl(-(w+2.7)/4,-d/2,(w-2.7)/2,.25);Wl((w+2.7)/4,-d/2,(w-2.7)/2,.25);b(0,2.55,-d/2,2.7,.78,.25,wall);b(0,2.95,-d/2-.15,w*.83,.28,.2,type===0?'54796d':type===1?'665443':'32656c',30);b(0,.035,-d/2-.75,3.2,.1,1.4,'9b9c8c',11);
 for(let side of [-1,1]){b(side*w*.31,1.25,-d/2-.14,w*.23,1.02,.045,'344a50',31);b(side*w*.31,1.20,-d/2-.23,w*.25,.08,.20,'bfc4b4',30);}
 if(type===0){b(0,h+.38,-d/2,.32,1.1,.14,'9e3f39',30);b(0,h+.76,-d/2,1.1,.32,.14,'9e3f39',30);for(let j=0;j<2;j++){b(-w*.28,.40,-.9+j*2,1.1,.18,1.9,'b7beb2',30);b(-w*.28,.6,-1.5+j*2,.84,.14,.40,'d0d3c6',30);b(-w*.28,.10,-.9+j*2,.93,.28,1.8,'6a7976',30);}}
 if(type===1){for(let j=0;j<3;j++){b(w*.29,.1,-1.1+j*1.25,.75,1.6,.9,'63513e',13);for(let k=0;k<3;k++)b(w*.29,.62+k*.40,-1.1+j*1.25,.82,.055,.94,'b5a48e',30);}}
 if(type===2){b(0,3.2,-d/2-3,w,.24,4.2,'567c79',30);for(let s of [-1,1]){b(s*w*.38,.02,-d/2-3,.23,3.2,.23,'b1b8ad',30);b(s*w*.28,.05,-d/2-2.7,.7,1.4,.7,'345f62',30);obstacle((x+s*w*.28)/S,(z-d/2-2.7)/S,.7/S,.7/S);}}
 footprints.push([x/S,z/S,w/S,d/S,0,h]);landmarks.push([['District Hospital','Supply Store','Fuel Station'][type],x/S,z/S]);let write=0;for(let i=0;i<verts.length;i+=42){let xx=(verts[i]+verts[i+14]+verts[i+28])/3,zz=(verts[i+2]+verts[i+16]+verts[i+30])/3;if(verts[i+13]===23&&Math.abs(xx-x)<w/2+.3&&Math.abs(zz-z)<d/2+.3)continue;for(let k=0;k<42;k++)verts[write++]=verts[i+k];}verts.length=write;
 }
 clinic(820,650,10,7,0);clinic(926,401,8,6,1);clinic(310,290,9,6,2);
 seed=oldSeed;material=0;emit=0;
}
