// V1.0: additional station and crash-site geometry; existing city stays untouched.
const station={x:271,z:98,w:12,d:8},crash={x:511,z:654},evidence={x:555,z:654};
function storyBox(x,y,z,w,h,d,col,mat=2,a=0,e=0){material=mat;emit=e;box(x,y,z,w,h,d,rgb(col),a);emit=0;material=0;}
function stationWall(x,z,w,d){storyBox(x,.09,z,w,3.25,d,'9c9f91');obstacle(x/S,z/S,w/S,d/S);}
const sx=station.x*S,sz=station.z*S;
storyBox(sx,.015,sz,12.4,.11,8.4,'77796e',11);storyBox(sx,3.34,sz,12.6,.28,8.6,'60645d',12);
stationWall(sx-6,sz,.25,8);stationWall(sx+6,sz,.25,8);stationWall(sx,sz+4,12,.25);
// Wide open north-facing double door. Frame, lintel and porch.
for(let side of [-1,1])stationWall(sx+side*3.85,sz-4,4.3,.25);
storyBox(sx,2.65,sz-4,3.4,.68,.25,'a1a498');storyBox(sx,.04,sz-5,3.8,.10,2,'929087',11);
for(let s of [-1,1])storyBox(sx+s*1.75,0,sz-4,.12,2.7,.32,'3c4e55',5);
storyBox(sx,3.06,sz-4.22,6.1,.25,.24,'314954',5);material=0;signFace(sx,2.69,sz-4.27,5.6,.40,PI,24);
// Desks, storage cabinet, chairs, radio dispatch console, wall-mounted fluorescent lamps.
function desk(x,z,a=0){storyBox(x,.76,z,2.35,.13,.94,'685b49',13,a);for(let u of [-.95,.95])for(let v of [-.33,.33])storyBox(x+u,.10,z+v,.09,.66,.09,'4c5453',5,a);obstacle(x/S,z/S,2.35/S,.94/S,a);}
desk(sx-3.6,sz+1.5);desk(sx+3.6,sz+.7);
storyBox(sx-3.7,.89,sz+1.56,.64,.38,.38,'394849',5);storyBox(sx-3.7,1.02,sz+1.34,.49,.18,.015,'88bc92',0,0,.65);
storyBox(sx-4.0,1.28,sz+1.6,.035,.6,.035,'353b3b',5);
storyBox(sx+3.7,.89,sz+.7,.52,.31,.20,'3f4b49',5);storyBox(sx+3.7,1.02,sz+.58,.44,.18,.015,'83a6a7',0,0,.4);
for(let i=0;i<4;i++){storyBox(sx-4.6+i*.61,.1,sz+3.43,.56,2.1,.60,'566363',5);obstacle((sx-4.6+i*.61)/S,(sz+3.43)/S,.6/S,.65/S);}
for(let x of [-3.6,3.6]){storyBox(sx+x,.44,sz-1,.50,.12,.51,'485453',13);storyBox(sx+x,.56,sz-1.22,.50,.55,.09,'485453',13);storyBox(sx+x,.12,sz-1,.09,.32,.09,'4b5050',5);obstacle((sx+x)/S,(sz-1)/S,.55/S,.55/S);}
for(let x of [-3.4,3.4]){storyBox(sx+x,3.17,sz,2.2,.075,.24,'c5d6ce',0,0,1.4);}
// Add a map footprint only for the new station (not a solid full-building collider).
const stationFootprint=[station.x,station.z,12/S,8/S,0];
// Broken craft: curved ribbed hull, fractured opening towards the road and submerged lower section.
const cx=crash.x*S,cz=crash.z*S;
function hullP(r,h,a){return [cx+Math.cos(a)*r*1.24,h+Math.cos(a)*r*.19,cz+Math.sin(a)*r*.80]}
const shellR=[[0,3.85],[2.2,3.7],[4.7,2.9],[7.3,1.65],[8.2,.8],[7.7,.25],[5.4,-.55]];
for(let i=0;i<64;i++){let a=i*2*PI/64,b=(i+1)*2*PI/64;if(i<8||i>57)continue;for(let j=1;j<shellR.length;j++){let [r,h]=shellR[j-1],[r2,h2]=shellR[j];material=5;quad(hullP(r,h,a),hullP(r2,h2,a),hullP(r2,h2,b),hullP(r,h,b),rgb(j%2?'4b5558':'343d43'));}if(i%4===0){material=5;for(let j=1;j<shellR.length-1;j++){let [r,h]=shellR[j-1],[r2,h2]=shellR[j];beam(hullP(r,h+.045,a),hullP(r2,h2+.045,a),.045,rgb('151d21'));}}if(i%3===0){material=0;emit=.75;let p=hullP(6.2,2.32,a);blob(p[0],p[1],p[2],.17,.055,.10,rgb('3e9892'));emit=0;}}
// The exposed interior: open cavity, jagged ribs, damaged power core and cables.
for(let i=0;i<8;i++){let a=-.65+i*.19;let p=hullP(2.0,2.0,a),q=hullP(7.4,.75,a);material=5;beam(p,q,.12,rgb('5b6260'));beam([p[0],p[1]+.8,p[2]],[q[0],q[1]+.33,q[2]],.065,rgb('32393d'));}
material=5;cyl(cx+1.5,.3,cz,.82,2.3,rgb('34434a'),16,.52);material=0;emit=1.2;blob(cx+2.25,1.7,cz,.50,.72,.48,rgb('63a79b'));emit=0;
// Floating torn plates, burnt fragments and scattered residue on the accessible shore.
for(let i=0;i<14;i++){let a=i*2.399,x=cx+6.0+Math.cos(a)*(2.0+i*.21),z=cz+Math.sin(a)*(2.2+i*.27);material=5;box(x,.035,z,.8+i%3*.26,.08,.65,rgb('42494a'),a);}
const ex=evidence.x*S,ez=evidence.z*S;
for(let i=0;i<18;i++){let x=ex+Math.cos(i*2.399)*(.15+i*.09),z=ez+Math.sin(i*2.399)*(.2+i*.115);material=25;emit=.45;let p=[x,.071,z];for(let j=0;j<9;j++){let a=j*2*PI/9,b=(j+1)*2*PI/9,r=.12+(i%4)*.075;tri(p,[x+Math.cos(a)*r,.071,z+Math.sin(a)*r*.7],[x+Math.cos(b)*r,.071,z+Math.sin(b)*r*.7],rgb('3a9b43'),[0,1,0]);}emit=0;material=0;}
for(let i=0;i<9;i++){let x=ex-1.5-i*.32,z=ez+1.6+Math.sin(i*.8)*.75;material=25;emit=.35;groundQuad(x,z,.20+.03*(i%3),.12,.074,rgb('4e943c'),i*.39);emit=0;material=0;}
material=0;emit=0;
