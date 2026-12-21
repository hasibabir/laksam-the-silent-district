/* Touch controls share the existing keyboard input path. */
(()=>{if(!touch)return;
const body=document.body,stickEl=$('stick'),toggle=$('hideStick');
$('instructions').textContent='Landscape recommended. Left joystick: move / steer. Drag right side to look. RUN to sprint. STICK hides the joystick without disabling it. Enter the police car using ENTER; use ENGINE, GAS, REV, BRAKE and steering joystick.';
toggle.onclick=()=>{const hidden=stickEl.classList.toggle('invisible');toggle.textContent=hidden?'SHOW':'STICK';};
const held=new Map();
function bind(id,code){const el=$(id);el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);held.set(e.pointerId,code);keys[code]=true;};const release=e=>{const k=held.get(e.pointerId);if(k){held.delete(e.pointerId);keys[k]=[...held.values()].includes(k);}};el.onpointerup=el.onpointercancel=el.onlostpointercapture=release;}
bind('accelerate','KeyW');bind('reverse','KeyS');bind('brakeBtn','Space');
function reset(){for(const k of held.values())keys[k]=false;held.clear();joy=[0,0];touchRun=false;$('knob').style.transform='';}
window.addEventListener('blur',reset);document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
let previous=false;function update(){const driving=!!V12.car.inside;if(driving!==previous){reset();previous=driving;body.classList.toggle('driving',driving);}if(!active||big)reset();requestAnimationFrame(update);}requestAnimationFrame(update);
})();