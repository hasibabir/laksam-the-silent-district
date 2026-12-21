(()=>{if(!touch)return;const body=document.body,held=new Map(),codes=['KeyW','KeyS','KeyA','KeyD','Space'];const stickEl=$('stick');$('instructions').textContent='Landscape recommended. Move with the left joystick; tap the sprint toggle to run. Swipe right to look. In the car use steering buttons and pedals. Icons control engine, lights, siren and camera.';
const iconIds=["accelerate","reverse","steerLeft","steerRight","brakeBtn","ignition","headlamps","sirenBtn","cameraBtn","enterCar","light","mapbtn","fogbtn","sound","pause","hideStick"];const saved={};for(const id of iconIds){const el=$(id);saved[id]=window.mobileIcons?.[id]||el.innerHTML;if(saved[id].includes('<svg'))el.innerHTML=saved[id];el.type='button';el.draggable=false;el.title=el.getAttribute('aria-label')||id;}
function restoreIcons(){for(const id of iconIds){const el=$(id);if(saved[id].includes('<svg')&&!el.querySelector('svg')){const label=el.textContent;el.innerHTML=saved[id];if(label)el.setAttribute('aria-label',label);}}}
const observer=new MutationObserver(restoreIcons);for(const id of iconIds)observer.observe($(id),{childList:true});
$('hideStick').onclick=()=>{const hidden=stickEl.classList.toggle('invisible');$('hideStick').setAttribute('aria-pressed',String(hidden));};
function sync(){for(const code of codes)keys[code]=[...held.values()].some(p=>p.code===code);}
function release(e){const p=held.get(e.pointerId);if(!p)return;held.delete(e.pointerId);p.el.classList.remove('pressed');sync();}
function bind(id,code){const el=$(id);el.onpointerdown=e=>{e.preventDefault();if(!active||big||!V12.car.inside)return;try{el.setPointerCapture(e.pointerId);}catch(_){}held.set(e.pointerId,{code,el});el.classList.add('pressed');sync();};el.onpointerup=el.onpointercancel=el.onlostpointercapture=release;}
for(const [id,code] of [['accelerate','KeyW'],['reverse','KeyS'],['steerLeft','KeyA'],['steerRight','KeyD'],['brakeBtn','Space']])bind(id,code);
function reset(){for(const p of held.values())p.el.classList.remove('pressed');held.clear();sync();joy=[0,0];touchRun=false;sid=null;lid=null;$('knob').style.transform='';}
for(const event of ['contextmenu','selectstart','dragstart'])document.addEventListener(event,e=>e.preventDefault(),true);
document.addEventListener('touchstart',e=>{if(e.target.closest('#stick,#look,#drivePedals,#steering,#brakeBtn'))e.preventDefault();},{passive:false}); // pointer events handle holds; tap buttons handled below

window.addEventListener('pointerup',release,true);window.addEventListener('pointercancel',release,true);window.addEventListener('blur',reset);window.addEventListener('pagehide',reset);document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
let previous=false;function update(){const driving=!!V12.car.inside;if(driving!==previous){reset();previous=driving;body.classList.toggle('driving',driving);}if(!active||big||story.dead)reset();requestAnimationFrame(update);}requestAnimationFrame(update);
})();