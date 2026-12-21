from pathlib import Path
import sys

def upgrade(s):
 def change(a,b):
  nonlocal s
  assert s.count(a)==1,(a[:100],s.count(a))
  s=s.replace(a,b,1)
 change('VERSION 0.7 · THE ABANDONED CITY','VERSION 0.8 · THE BREATHING CITY')
 change('SECTOR MAP · M</small><canvas id="map" width="369" height="279">','LOCAL RADAR · M</small><canvas id="map" width="320" height="320">')
 change('</style>','''#mapbox{background:none;border:0;box-shadow:none;padding:0;text-align:center}#mapbox small{display:block;margin:0 0 7px;color:#acbfbd;letter-spacing:2px}#map{width:194px;height:194px;border-radius:50%;border:1px solid #92a9a7a0;box-shadow:0 4px 18px #0009,0 0 0 4px #09131688;background:#101b20}.touchmode #map{width:122px;height:122px}@media(max-width:650px){#map{width:122px;height:122px}#mapbox small{font-size:8px}}
</style>''')
 # New geometry at the end of the existing city generation; independent random seed, no map/collision changes.
 change('// GPU renderer, no external libraries or network required.', '''// V0.8: independently seeded, root-anchored grass ribbons. No solid obstacles.
let grassSeed=810273,grassClumps=0,grassBlades=0;function gr(){grassSeed=(Math.imul(1664525,grassSeed)+1013904223)>>>0;return grassSeed/4294967296}function grr(a,b){return a+(b-a)*gr()}
function grassClump(x,z,tall=false){let X=x*S,Z=z*S;material=23;let n=tall?8:6;for(let j=0;j<n;j++){let a=grr(0,2*PI),dx=Math.cos(a),dz=Math.sin(a),bx=X+grr(-.23,.23),bz=Z+grr(-.23,.23),h=grr(.19,tall?.78:.43),w=grr(.025,.064),lean=grr(.06,.25),normal=[-dz,.18,dx],c=pickGrass();let root=[bx,.015,bz],mid=[bx+dx*lean*.35,h*.53,bz+dz*lean*.35],tip=[bx+dx*lean,h,bz+dz*lean],L=(p,v)=>[p[0]-dz*v,p[1],p[2]+dx*v];function G(p,weight,shade){emit=weight;V(...p,normal,c.map(v=>v*shade))}let A=L(root,w),B=L(root,-w),C1=L(mid,-w*.54),D=L(mid,w*.54);G(A,0,.63);G(B,0,.63);G(C1,.35,.91);G(A,0,.63);G(C1,.35,.91);G(D,.35,.91);G(D,.35,.91);G(C1,.35,.91);G(tip,1,1.17);grassBlades++}emit=0;material=0;grassClumps++}
function pickGrass(){return [rgb('526544'),rgb('61734a'),rgb('465e40'),rgb('75805a')][Math.floor(gr()*4)]}
function grassClear(x,z){return x>6&&z>6&&x<W-6&&z<H-6&&clear(x,z,2.0)&&!coll.some(q=>{let dx=x*S-q.x,dz=z*S-q.z;if(Math.abs(dx)>q.w+q.d+.4||Math.abs(dz)>q.w+q.d+.4)return false;let c=Math.cos(q.a),s=Math.sin(q.a);return Math.abs(dx*c+dz*s)<q.w+.22&&Math.abs(-dx*s+dz*c)<q.d+.22})}
// Dense irregular roadside strips, plus softer patches on open ground and pond banks.
for(const [,w,p] of roads)for(let i=1;i<p.length;i++){let A=p[i-1],B=p[i],dx=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dx,dz);for(let j=3;j<l-2;j+=grr(2.4,5.8)){for(let side of [-1,1]){let off=w/2+grr(3.3,9.8),x=A[0]+dx*j/l-dz/l*side*off,z=A[1]+dz*j/l+dx/l*side*off;if(grassClear(x,z))grassClump(x,z,gr()<.25)}}}
for(let i=0;i<2100;i++){let x=grr(8,W-8),z=grr(8,H-8);if(grassClear(x,z))grassClump(x,z,gr()<.35)}
for(const p of ponds.slice(0,3))for(let i=0;i<p.length;i++){let A=p[i],B=p[(i+1)%p.length],dx=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dx,dz);for(let j=4;j<l-3;j+=grr(2.5,5)){for(let side of [-1,1]){let off=grr(2.5,5.5),x=A[0]+dx*j/l-dz/l*side*off,z=A[1]+dz*j/l+dx/l*side*off;if(grassClear(x,z))grassClump(x,z,true)}}}
// GPU renderer, no external libraries or network required.''')
 change('uniform mat4 uVP;varying vec3 vPos,vNorm,vCol,vLight;varying float vEmit,vMat;void main(){vPos=aPos;vNorm=aNorm;vCol=aCol;vLight=aLight;vEmit=aEmit;vMat=aMat;gl_Position=uVP*vec4(aPos,1.0);}', '''uniform mat4 uVP;uniform float uTime;varying vec3 vPos,vNorm,vCol,vLight;varying float vEmit,vMat;void main(){vec3 p=aPos;float g=step(22.5,aMat)*step(aMat,23.5);if(g>.5){float phase=dot(p.xz,vec2(.47,.31));float gust=.065+.13*sin(uTime*1.35+phase)+.055*sin(uTime*2.8-phase*.67);p.x+=aEmit*gust;p.z+=aEmit*(.055*sin(uTime*1.9+phase*.8)+gust*.48);}vPos=p;vNorm=aNorm;vCol=aCol;vLight=aLight;vEmit=mix(aEmit,0.,g);vMat=aMat;gl_Position=uVP*vec4(p,1.0);}''')
 change('float mat=floor(vMat+.5); float t=uTime;', 'float mat=floor(vMat+.5); bool grass=mat==23.;if(grass)mat=7.; float t=uTime;')
 change('if(uAssets>.5&&mat<16.)n=normalize(orig+bumpStrength*(tangent*bump.x+bitan*bump.y));','''if(uAssets>.5&&mat<16.&&!grass)n=normalize(orig+bumpStrength*(tangent*bump.x+bitan*bump.y));
 if(grass)n=normalize(vec3(orig.x,.58,orig.z));
 if(mat==4.){vec2 p=vPos.xz;float w1=dot(p,vec2(1.45,.83))-t*1.55;float w2=dot(p,vec2(-.68,2.2))+t*1.12;float w3=dot(p,vec2(3.1,-1.4))-t*2.15;vec2 slope=vec2(1.45,.83)*cos(w1)*.038+vec2(-.68,2.2)*cos(w2)*.022+vec2(3.1,-1.4)*cos(w3)*.009;n=normalize(vec3(-slope.x+bump.x*.075,1.,-slope.y+bump.y*.075));}''')
 change('if(mat==4.){float fresnel=pow(1.-max(dot(n,-ray),0.),3.);float wave=sin(vPos.x*4.+t*.85+sin(vPos.z*1.2))*sin(vPos.z*2.4-t*.65);col=mix(col,vec3(.08,.13,.20)+vec3(.08,.10,.13)*wave*.3,fresnel*.72);col+=spec*vec3(.4,.55,.65);}', '''if(mat==4.){float fresnel=.035+.92*pow(1.-max(dot(n,-ray),0.),4.);vec3 reflected=reflect(ray,n);float skyHeight=clamp(reflected.y,0.,1.);vec3 sky=mix(vec3(.105,.145,.185),vec3(.035,.062,.10),skyHeight);float cloud=noise(reflected.xz*4.5/(.3+skyHeight)+vec2(t*.012,-t*.007));sky+=vec3(.025,.034,.047)*cloud;float moonGlint=pow(max(dot(reflected,normalize(vec3(-.45,.52,-.62))),0.),95.);vec3 deep=col*.72+vec3(.012,.025,.031);float ripple=sin(dot(vPos.xz,vec2(1.45,.83))-t*1.55)*sin(dot(vPos.xz,vec2(-.68,2.2))+t*1.12);col=mix(deep,sky,fresnel)+vec3(.018,.031,.039)*ripple*.45;col+=vec3(.47,.56,.65)*moonGlint*.56+lamp*vec3(.08,.055,.023)*(.65+.35*ripple)+vec3(.46,.54,.60)*flashSpec*.55;}''')
 # preserve full map rendering, draw a local copy before annotations
 change("mc.font='bold 16px Arial';", "const localMap=document.createElement('canvas');localMap.width=W;localMap.height=H;localMap.getContext('2d').drawImage(mapBase,0,0);mc.font='bold 16px Arial';")
 change('function drawMap(el){', '''function drawLocalMap(el){let ctx=el.getContext('2d'),w=el.width,h=el.height,cx=w/2,cy=h/2,R=Math.min(cx,cy)-3,scale=w/(132/S);ctx.clearRect(0,0,w,h);ctx.save();ctx.beginPath();ctx.arc(cx,cy,R,0,2*PI);ctx.clip();ctx.fillStyle='#101b20';ctx.fillRect(0,0,w,h);ctx.save();ctx.translate(cx,cy);ctx.rotate(-player.yaw);ctx.scale(scale,scale);ctx.translate(-player.x/S,-player.z/S);ctx.drawImage(localMap,0,0);ctx.restore();let grad=ctx.createRadialGradient(cx,cy,R*.58,cx,cy,R);grad.addColorStop(0,'#07111400');grad.addColorStop(1,'#071114a6');ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);ctx.strokeStyle='#a6c8bc33';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(cx,cy,R*.5,0,2*PI);ctx.stroke();ctx.strokeStyle='#a6c8bc55';ctx.beginPath();ctx.arc(cx,cy,R-7,0,2*PI);ctx.stroke();let nx=cx-Math.sin(player.yaw)*(R-22),ny=cy-Math.cos(player.yaw)*(R-22);ctx.font='bold 17px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#dce9df';ctx.fillText('N',nx,ny);ctx.fillStyle='#f1dda3';ctx.strokeStyle='#07130f';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx,cy-15);ctx.lineTo(cx+10,cy+10);ctx.lineTo(cx,cy+5);ctx.lineTo(cx-10,cy+10);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
function drawMap(el){if(el.id==='map'){drawLocalMap(el);return;}''')
 change('updateAudio(t*.001);if(t-ui>120){ui=t;drawMap($(\'map\'));','updateAudio(t*.001);drawMap($(\'map\'));if(t-ui>120){ui=t;')
 change('vertices:count,drawnVertices,','vertices:count,grassClumps,grassBlades,drawnVertices,')
 return s
if __name__=='__main__':
 p=Path(sys.argv[1]);out=Path(sys.argv[2]);out.write_text(upgrade(p.read_text()))
