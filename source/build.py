from pathlib import Path
import re,base64,shutil
P=Path(__file__).resolve().parents[1]; s=(P/'source'/'base_v04.html').read_text()
s=s.replace('VERSION 0.4 · LOST NEIGHBORHOOD','VERSION 0.7 · THE ABANDONED CITY').replace('NO ENEMIES · TEXTURED CITY · QUIET FOOTSTEPS','FREE EXPLORATION · NIGHTFALL · NO OBJECTIVES')
s=re.sub(r'<p>The power grid.*?</p>','<p>02:17 AM. Laksam is silent. Explore the familiar streets beneath a failed power grid, drifting mist and the lights of a sealed quarantine perimeter.</p>',s,count=1)
# Remove artificial highway markings on small local roads, muted uneven shoulders.
s=s.replace('groundQuad(x,z,l*S/n+.025,(w+3)*S,.029,C.curb,ang);groundQuad',"material=13;groundQuad(x,z,l*S/n+.025,(w+2.0)*S,.029,rgb('716c5b'),ang);material=3;groundQuad")
s=s.replace("if(w>=12&&j%3===1)groundQuad(x,z,1.1,.09,.051,rgb('9b9270'),ang)","if(w>=14&&j%7===1){material=0;groundQuad(x,z,.78,.065,.051,rgb('777566'),ang);material=3}")
s=s.replace('cyl(a[0]*S,.025,a[1]*S,(w+2)*S/2,.018,C.curb,10);cyl','material=13;cyl(a[0]*S,.025,a[1]*S,(w+1)*S/2,.018,rgb(\'716c5b\'),10);material=3;cyl')
# Different facade types, no new random calls: old footprint placement deterministic.
s=s.replace('material=2;box(X,0,Z,ww,h,dd,col,a);', '''let style=Math.abs(Math.floor(x*3.7+z*7.9))%9;let wallMat=special?2:(style===1||style===6?8:style===2||style===7?14:style===4?0:2);if(!special&&wallMat===8)col=rgb('ac8e78');else if(!special&&style===4)col=rgb('a2b6a9');else if(!special&&style===5)col=rgb('c0a88b');material=wallMat;box(X,0,Z,ww,h,dd,col,a);material=2;''')
s=s.replace('rc=pick([rgb(\'80554b\'),rgb(\'656d70\'),rgb(\'496776\')]);quad','rc=pick([rgb(\'80554b\'),rgb(\'656d70\'),rgb(\'496776\')]);material=12;quad')
s=s.replace('for(let side=0;side<4;side++){let wide','material=2;for(let side=0;side<4;side++){let wide')
s=s.replace('plate(xx,yy,zz,wwin+.15,hh+.14,col.map(v=>v*.62),angle);emit=lit?.25:0;plate','material=2;plate(xx,yy,zz,wwin+.23,hh+.24,col.map(v=>v*.47),angle);material=9;emit=lit?.38:0;plate')
s=s.replace("lit?rgb('a58a57'):rgb('232e34'),angle);emit=0;if(rand()<.55)","lit?rgb('ba9b6b'):rgb('47565d'),angle);emit=0;material=5;if(rand()<.55)")
s=s.replace('if(f>0&&rand()<.17){box','if(f>0&&rand()<.17){material=2;box')
s=s.replace('material=0;\n // doorway and shutters','material=10;\n // doorway and shutters')
s=s.replace("Math.min(2.25,h*.8),.11,C.black,a);if(h<5", "Math.min(2.25,h*.8),.11,rgb('5f6761'),a);if(h<5")
# Smooth foliage normals while preserving existing geometry and RNG. Fix inward bottom hemisphere normals.
old="for(let i=0;i<n;i++){let p=ring[i],q=ring[(i+1)%n];tri(top,q,p,col);tri(bot,p,q,col.map(v=>v*.76))}"
new="""for(let i=0;i<n;i++){let p=ring[i],q=ring[(i+1)%n];if(material===7){let normal=v=>{let a=(v[0]-x)/rx,b=(v[1]-y)/ry,c=(v[2]-z)/rz,l=Math.hypot(a,b,c)||1;return [a/l,b/l,c/l]};let mid=(a,b)=>{let k=a.map((v,i)=>(v+b[i])*.5),nn=normal(k);return [x+nn[0]*rx*.99,y+nn[1]*ry*.99,z+nn[2]*rz*.99]};let u=mid(top,p),v=mid(top,q),m=mid(p,q),l=mid(bot,p),r=mid(bot,q);let face=(a,b,c,k)=>{V(...a,normal(a),k);V(...b,normal(b),k);V(...c,normal(c),k)};let k=col.map(v=>v*.72);face(top,v,u,col);face(u,v,m,col);face(u,m,p,col);face(v,q,m,col);face(bot,l,r,k);face(l,m,r,k);face(l,p,m,k);face(r,m,q,k)}else{tri(top,q,p,col);tri(bot,p,q,col.map(v=>v*.76))}}"""
assert old in s;s=s.replace(old,new)
# Real-world map layout unchanged. Add street-facing details using fixed coordinate-based variations.
extra=r'''
// V0.7 detail pass: locally inspired facades, shop signs, utility infrastructure and tropical plants.
let signs=0,utilityPoles=0,detailProps=0;
function signFace(x,y,z,w,h,a,id){let c=Math.cos(a),q=Math.sin(a),P=(u,v)=>[x+u*c,y+v,z+u*q],n=[-q,0,c];let points=[P(-w/2,0),P(w/2,0),P(w/2,h),P(-w/2,h)],uv=[[0,1],[1,1],[1,0],[0,0]];for(let k of [0,1,2,0,2,3]){let p=points[k];verts.push(...p,...n,1,1,1,...uv[k],0,0,id)}signs++;}
function sideFacingRoad(r){let [x,z,w,d,a]=r,best=null;for(let i=0;i<4;i++){let ang=a+i*PI/2,dep=i%2? w:d,sp=i%2?d:w,px=x-Math.sin(ang)*dep/2,pz=z+Math.cos(ang)*dep/2,rd=roadDist(px,pz);if(!best||rd<best.rd)best={ang,dep,sp,px,pz,rd}}return best}
function beam(a,b,width,col){let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz)||1,dir=[dx/len,dy/len,dz/len],u=[-dir[2],0,dir[0]],ul=Math.hypot(...u);if(ul<.01)u=[1,0,0];else u=u.map(v=>v/ul);let v=[dir[1]*u[2]-dir[2]*u[1],dir[2]*u[0]-dir[0]*u[2],dir[0]*u[1]-dir[1]*u[0]];for(let k=0;k<4;k++){let m=k*PI/2,n=(k+1)*PI/2,p=u.map((x,i)=>(x*Math.cos(m)+v[i]*Math.sin(m))*width),q=u.map((x,i)=>(x*Math.cos(n)+v[i]*Math.sin(n))*width);quad(a.map((x,i)=>x+p[i]),a.map((x,i)=>x+q[i]),b.map((x,i)=>x+q[i]),b.map((x,i)=>x+p[i]),col)}}
const signage=[[481,530,16],[530,238,17],[918,414,18],[522,800,19]];
for(const r of footprints){let [x,z,w,d,a,h]=r,face=sideFacingRoad(r),{ang,dep,sp,px,pz,rd}=face, X=px*S,Z=pz*S, co=Math.cos(ang),si=Math.sin(ang),span=sp*S,style=Math.abs(Math.floor(x*3.7+z*7.9))%9;let P=(u,v)=>[X+u*co-v*si,Z+u*si+v*co];if(rd>27)continue;
 // Varied plinth, sills, brick piers, recess-like doorway borders, shop shutters and tin awnings.
 if(style%3===0){let p=P(0,.035);material=14;box(p[0],0,p[1],span,.48,.085,rgb('87917c'),ang)}
 if(h>6&&style%3===1){material=2;for(let u of [-span*.43,span*.43]){let p=P(u,.12);box(p[0],0,p[1],.24,h,.24,rgb('c1b7a3'),ang)}}
 let found=signage.find(s=>Math.hypot(x-s[0],z-s[1])<7), shop=!!found&&found[2]>=18||(!found&&h<6.1&&span>3.8&&rd<9&&style%3===0);
 if(shop){let p=P(0,.14),sw=Math.min(span*.68,3.7);material=10;box(p[0],.16,p[1],sw,2.15,.12,rgb('858579'),ang);material=5;for(let u of [-sw/2,sw/2]){let p=P(u,.20);box(p[0],.12,p[1],.12,2.35,.14,rgb('696e66'),ang)}let q=P(0,.48);material=12;box(q[0],2.5,q[1],Math.min(span*.94,5.8),.11,.85,rgb(style%2?'84624e':'546d70'),ang);let b=P(0,.25);signFace(b[0],2.62,b[1],Math.min(span*.85,4.5),.62,ang,found?found[2]:21);detailProps++;}
 else if(found){let p=P(0,.14);signFace(p[0],2.65,p[1],Math.min(span*.84,7),.95,ang,found[2]);}
 if(h>7&&style%3===2&&span>4){let levels=Math.round(h/2.9);for(let f=1;f<levels;f++){let yy=f*h/levels+.45,sw=Math.min(span*.55,3.8),q=P(0,.55);material=2;box(q[0],yy,q[1],sw,.19,1.02,rgb('9e9c8b'),ang);material=5;let p=P(0,1.02);box(p[0],yy+.78,p[1],sw,.06,.065,C.metal,ang);for(let u=-sw/2+.12;u<sw/2;u+=.24){let k=P(u,1.02);box(k[0],yy+.18,k[1],.035,.60,.035,C.metal,ang)}}}
 material=0;
}
// Street utility poles with sagging cables. Placement stays outside vehicle/walking corridor.
const utility=[];
for(const [name,w,p] of roads.slice(0,4)){let lastPole=null;for(let i=1;i<p.length;i++){let A=p[i-1],B=p[i],dx=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dx,dz),a=Math.atan2(dz,dx);for(let j=12;j<l-7;j+=32){let x=A[0]+dx*j/l-Math.sin(a)*(w/2+3.9),z=A[1]+dz*j/l+Math.cos(a)*(w/2+3.9);if(!propClear(x,z,1.6)||utility.some(q=>Math.hypot(q[0]-x,q[1]-z)<19))continue;utility.push([x,z]);utilityPoles++;let X=x*S,Z=z*S;material=2;cyl(X,0,Z,.12,7.2,rgb('98988b'),8,.075);material=5;box(X,6.98,Z,1.3,.12,.11,rgb('535c56'),a);for(let k of [-.45,.45]){let xx=X+Math.cos(a)*k,zz=Z+Math.sin(a)*k;cyl(xx,7.08,zz,.10,.18,rgb('777c67'),6,.08)}obstacle(x,z,.55,.55);if(lastPole&&Math.hypot(lastPole[0]-x,lastPole[1]-z)<63){for(let k of [-.4,.4]){let A=[lastPole[0]*S+Math.cos(a)*k,7.22,lastPole[1]*S+Math.sin(a)*k],B=[X+Math.cos(a)*k,7.22,Z+Math.sin(a)*k],prev=A;for(let t=1;t<=6;t++){let u=t/6,Q=A.map((v,i)=>v+(B[i]-v)*u);Q[1]-=Math.sin(u*PI)*.72;beam(prev,Q,.023,rgb('292e2c'));prev=Q;}}}lastPole=[x,z];material=0;}}}
// Pond edges: intermittent masonry rail and steps, no new barriers across main roads.
for(const p of ponds.slice(0,3)){for(let i=0;i<p.length;i++){let a=p[i],b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),ang=Math.atan2(dz,dx);if(l<18)continue;for(let k=12;k<l-8;k+=12){let x=a[0]+dx*k/l,z=a[1]+dz*k/l;if(roadDist(x,z)<2.4)continue;material=14;box(x*S,0,z*S,.26,.91,.27,rgb('b0a99b'),ang);material=5;box(x*S,.67,z*S,4.0,.07,.07,C.metal,ang);box(x*S,.36,z*S,4.0,.05,.05,C.metal,ang);material=0;detailProps++;}}}
// More varied tropical silhouettes: banana plants and palms among existing trees.
for(let i=0;i<trees.length;i+=11){let [x,z,r]=trees[i];let X=x*S,Z=z*S,h=2.7+(i%7)*.34;let ox=X+.65,oz=Z+.45;material=6;cyl(ox,0,oz,.085,h,rgb('8b9271'),7,.045);material=7;for(let k=0;k<7;k++){let a=k*2.4+i*.38,dx=Math.cos(a),dz=Math.sin(a),len=1.4+(k%3)*.32,base=[ox,h,oz],mid=[ox+dx*len*.55,h+.22,oz+dz*len*.55],tip=[ox+dx*len,h-.7,oz+dz*len],p=[mid[0]-dz*.31,mid[1]-.04,mid[2]+dx*.31],q=[mid[0]+dz*.31,mid[1]-.04,mid[2]-dx*.31],c=rgb(k%2?'577d44':'486f3e');tri(base,p,mid,c);tri(base,mid,q,c);tri(mid,p,tip,c);tri(mid,tip,q,c);}material=0;}
// Road surface detail: small cracks / repairs / verge pavers, not bright highway sidewalks.
for(const [name,w,p] of roads.slice(0,4))for(let i=1;i<p.length;i++){let A=p[i-1],B=p[i],dx=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dx,dz),a=Math.atan2(dz,dx);for(let j=7;j<l-7;j+=12){let t=j/l,x=A[0]+dx*t,z=A[1]+dz*t;if(wet(x,z))continue;material=3;groundQuad(x*S,z*S,1.1+(j%3)*.2,.36,.058,rgb('4a4c48'),a+.18);for(let side of [-1,1]){let off=w/2+1.5,px=x-Math.sin(a)*side*off,pz=z+Math.cos(a)*side*off;if(!clear(px,pz,.7))continue;material=11;groundQuad(px*S,pz*S,2.4,.44,.049,rgb('918c7b'),a);}}}material=0;
'''
s=s.replace('// GPU renderer, no external libraries or network required.',extra+'\n// GPU renderer, no external libraries or network required.')
# Real albedo and normal atlas with bump, specular, roughness and physically scaled UV.
s=s.replace('uniform sampler2D uTex;', 'uniform sampler2D uTex,uNormal;uniform float uAssets;')
a=s.index(' float moon=max(dot(n,'); b=s.index(' float mist=noise',a)
frag=r'''
 float mat=floor(vMat+.5); float t=uTime;float grid=hash(floor(vPos.xz/18.0));
 vec3 orig=n;vec2 uv;vec3 tangent,bitan;
 if(abs(n.y)>.65){uv=vPos.xz;tangent=vec3(1,0,0);bitan=vec3(0,0,1);}
 else if(abs(n.x)>.65){uv=vPos.zy;tangent=vec3(0,0,1);bitan=vec3(0,1,0);}
 else{uv=vPos.xy;tangent=vec3(1,0,0);bitan=vec3(0,1,0);}
 tangent=normalize(tangent-orig*dot(tangent,orig));bitan=normalize(bitan-orig*dot(bitan,orig));
 float scale=.32;if(mat==3.)scale=.35;else if(mat==8.)scale=1.05;else if(mat==10.||mat==12.)scale=.65;else if(mat==11.)scale=.8;else if(mat==7.||mat==6.)scale=.55;
 vec2 local=fract(uv*scale);if(mat==4.)local=fract(uv*.18+vec2(t*.009,-t*.006));if(mat>=16.)local=clamp(vLight.xy,0.001,.999);
 vec2 at=(vec2(mod(mat,8.),floor(mat/8.))+(.015625+local*.96875))/vec2(8.,4.);
 vec3 tex=texture2D(uTex,at).rgb;vec3 bump=texture2D(uNormal,at).rgb*2.-1.;
 float bumpStrength=mat==3.?1.2:mat==7.?1.35:mat==8.?1.3:mat==9.?.14:.85;
 if(uAssets>.5&&mat<16.)n=normalize(orig+bumpStrength*(tangent*bump.x+bitan*bump.y));
 vec3 moonDir=normalize(vec3(-.45,.78,-.38));float moon=max(dot(n,moonDir),0.);
 float power=.91+.09*sin(t*.51+grid*17.);power*=mix(.56,1.,smoothstep(-.99,-.94,sin(t*1.2+grid*30.)));
 vec3 lamp=mat>=16.?vec3(.1):vLight*power;float groundShade=mat>=16.?1.:mix(.78,1.,smoothstep(.05,1.8,vPos.y));
 vec3 illum=(vec3(.34,.39,.48)+moon*vec3(.33,.36,.45))*groundShade+lamp*1.45;
 float cone=smoothstep(.86,.985,dot(ray,uDir));float falloff=exp(-dist*.034);float flash=cone*max(.12,dot(n,-ray))*falloff*2.4*uFlash;
 float em=max(0.,vEmit);if(vEmit>1.6&&vEmit<2.5)em=.12+2.3*step(0.,sin(t*9.));else if(vEmit>2.5)em=.12+2.3*step(0.,-sin(t*9.));else if(vEmit>1.)em*=power;
 vec3 albedo=vCol; if(uAssets>.5){float base=mat==1.? .43:mat==3.? .41:mat==6.? .40:mat==7.? .50:mat==8.? .47:mat==9.? .39:mat==13.? .48:.66; vec3 factor=tex/max(base,.1);albedo=mat>=16.?tex:vCol*clamp(factor,.35,1.55);if(mat==8.)albedo=mix(albedo,tex*.84,.65);if(mat==13.)albedo=mix(albedo,tex*.7,.32);}
 float rough=mat==4.?.17:mat==9.?.23:mat==5.||mat==10.||mat==12.?.42:mat==3.?.66:.85;
 if(mat==3.)rough=mix(.24,.87,smoothstep(.24,.75,noise(vPos.xz*.31)));vec3 halfV=normalize(moonDir-ray);float spec=pow(max(0.,dot(n,halfV)),mix(90.,7.,rough))*(1.-rough)*.36;
 float flashSpec=pow(max(0.,dot(n,-ray)),mix(90.,6.,rough))*cone*falloff*(1.-rough)*uFlash*.32;
 vec3 col=albedo*(illum+vec3(1.,.96,.85)*flash)+albedo*em+vec3(.45,.58,.72)*spec+vec3(1.,.92,.75)*flashSpec;
 if(mat==4.){float fresnel=pow(1.-max(dot(n,-ray),0.),3.);float wave=sin(vPos.x*4.+t*.85+sin(vPos.z*1.2))*sin(vPos.z*2.4-t*.65);col=mix(col,vec3(.08,.13,.20)+vec3(.08,.10,.13)*wave*.3,fresnel*.72);col+=spec*vec3(.4,.55,.65);}
 if(vEmit<-.1){float wetness=noise(vPos.xz*.65);col=mix(col,col*.78+vec3(.09,.12,.15)*(spec+.25)*wetness,.5);}
 col=pow(max(col,vec3(0.)),vec3(.91));
'''
s=s[:a]+frag+s[b:]
s=s.replace("'uTime','uFog','uTex']", "'uTime','uFog','uTex','uNormal','uAssets']")
# Async embedded assets loaded before gameplay; fallback renders until then. Texture atlas 4096x2048.
a=s.index('const texture=gl.createTexture()');b=s.index('const skyProgram=',a)
tex=r'''
let assetsReady=0;const atlasTextures=[];
function loadAtlas(unit,src,normal=false){let tx=gl.createTexture();atlasTextures[unit]=tx;gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(normal?[128,128,255,255]:[170,170,170,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);let img=new Image();img.onload=()=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);let ext=gl.getExtension('EXT_texture_filter_anisotropic');if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));assetsReady++;};img.onerror=()=>console.warn('Material atlas failed to load');img.src=src;}
loadAtlas(0,'__ALBEDO__');loadAtlas(1,'__NORMAL__',true);gl.useProgram(program);gl.uniform1i(uni.uTex,0);gl.uniform1i(uni.uNormal,1);gl.uniform1f(uni.uAssets,0);
'''
s=s[:a]+tex+s[b:]
s=s.replace('gl.uniform1f(uni.uFog,fogSettings[fogLevel].density);gl.drawArrays', 'gl.uniform1f(uni.uFog,fogSettings[fogLevel].density);gl.uniform1f(uni.uAssets,assetsReady===2?1:0);gl.drawArrays')
# Spatially batched triangles: only submit cells near the view, while keeping all map geometry and collisions.
old='gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);const count=verts.length/14;verts.length=0;'
new='''const count=verts.length/14;const chunks=new Map(),cell=32;for(let i=0;i<verts.length;i+=42){let x=(verts[i]+verts[i+14]+verts[i+28])/3,z=(verts[i+2]+verts[i+16]+verts[i+30])/3,cx=Math.floor(x/cell),cz=Math.floor(z/cell),k=cx+','+cz;let ch=chunks.get(k);if(!ch){ch={x:(cx+.5)*cell,z:(cz+.5)*cell,data:[],radius:0};chunks.set(k,ch)}for(let j=0;j<42;j++)ch.data.push(verts[i+j]);for(let j of [0,14,28])ch.radius=Math.max(ch.radius,Math.hypot(verts[i+j]-ch.x,verts[i+j+2]-ch.z));}verts.length=0;let packed=new Float32Array(count*14),ptr=0;for(const ch of chunks.values()){ch.start=ptr/14;ch.count=ch.data.length/14;packed.set(ch.data,ptr);ptr+=ch.data.length;ch.data=null}gl.bufferData(gl.ARRAY_BUFFER,packed,gl.STATIC_DRAW);packed=null;let drawnVertices=0;function drawWorld(){drawnVertices=0;let maxDist=fogLevel===2?150:fogLevel===1?245:325,halfTan=Math.tan(36*PI/180)*canvas.width/Math.max(1,canvas.height);for(const ch of chunks.values()){let dx=ch.x-player.x,dz=ch.z-player.z,d=Math.hypot(dx,dz),front=dx*Math.sin(player.yaw)-dz*Math.cos(player.yaw);let side=Math.abs(dx*Math.cos(player.yaw)+dz*Math.sin(player.yaw));if(d-ch.radius>maxDist||front< -ch.radius-10||(Math.abs(player.pitch)<.45&&side>Math.max(0,front)*halfTan+ch.radius*(1+halfTan)+20))continue;gl.drawArrays(gl.TRIANGLES,ch.start,ch.count);drawnVertices+=ch.count}}'''
assert old in s;s=s.replace(old,new)
s=s.replace('gl.drawArrays(gl.TRIANGLES,0,count);\n updateAudio','drawWorld();\n updateAudio')
# Remove repeated footstep entirely as requested earlier; stable wind unchanged, subtle footstep toggled optional.
s=s.replace('if(distWalked-lastStep>(running?2.25:1.43)){lastStep=distWalked;stepSound(running)}','if(distWalked-lastStep>(running?2.25:1.43)){lastStep=distWalked;}')
s=s.replace("let fogLevel=1;const fogSettings=[{name:'LOW',density:.009},{name:'HIGH',density:.019}","let fogLevel=1;const fogSettings=[{name:'LOW',density:.007},{name:'HIGH',density:.014}")
s=s.replace("vertices:count,fog:","vertices:count,drawnVertices,materialAtlases:assetsReady,signs,utilityPoles,detailProps,fog:")
# Default flashlight on, preserve V0.4 key bindings. Source and offline build.
(P/'source'/'game_template.html').write_text(s)
for key,filename in [('__ALBEDO__','albedo_atlas.jpg'),('__NORMAL__','normal_atlas.jpg')]:
 data=base64.b64encode((P/'assets'/filename).read_bytes()).decode();s=s.replace(key,'data:image/jpeg;base64,'+data)
(P/'index.html').write_text(s)
(P.parent/'Laksam_The_Silent_District_V0.7.html').write_text(s)
(P/'source'/'check.js').write_text(s.split('<script>',1)[1].split('</script>',1)[0]);print('built',len(s))
