import {places,mapOrder} from './streets.js';

const $=id=>document.getElementById(id);
const read=(key,otherwise)=>{try{return localStorage.getItem('dd1'+key)??otherwise}catch{return otherwise}};
const write=(key,value)=>{try{localStorage.setItem('dd1'+key,value)}catch{}};
const player=$('radio'),tracks=['Chaina_Meye','Ekaki_Mon'],titles=['Chaina Meye','Ekaki Mon'];
let selected=0,loading=false;
const panel=$('homePanel');
const scenes=[...$('scenes').children],tiers=[...$('tiers').children];
const storedIndex=(key,lower,upper)=>{
 const n=Number(read(key,0));return Number.isInteger(n)&&n>=lower&&n<=upper?n:0
};
function indicate(buttons,index,value){
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
 $(value).textContent=buttons[index].textContent.trim()
}
function toggleLabel(id,on){
 $(id).setAttribute('aria-checked',on);$(id).textContent=on?'On':'Off'
}
const game=window.gameMenu={
 tier:storedIndex('graphics',0,tiers.length-1),environment:storedIndex('environment',-1,scenes.length-2),
 tips:read('tips','1')!=='0',
 sound:read('sound','1')!=='0',spawn:0,context:null,playing:false,
 progress(pct,msg){$('boot').querySelector('progress').value=pct;$('status').textContent=msg},
 failed(){game.progress(0,'Could not load the city. Check your connection.');$('retry').hidden=false},
 show(){
  loading=false;$('lobby').hidden=false;document.body.classList.add('home');
  $('launch').hidden=false;$('boot').hidden=true;$('spawn').disabled=false;$('spawn').focus()
 },
 ready(){loading=false;$('lobby').hidden=true;document.body.classList.remove('home');$('game').focus({preventScroll:true})},
 chooseTier(n){
  game.tier=n;write('graphics',n);indicate(tiers,n,'graphicsValue')
 },
 chooseScene(n){
  game.environment=n;write('environment',n);
  indicate(scenes,n+1,'envValue');
  $('lobby').dataset.scene=n;
  const icon=scenes[n+1].querySelector('use').getAttribute('href');
  $('envOpen').querySelector('use').setAttribute('href',icon)
 },
 setTips(on){
  game.tips=on;write('tips',on?'1':'0');toggleLabel('tipsToggle',on)
 },
 setSound(on){
  game.sound=on;write('sound',on?'1':'0');
  toggleLabel('homeToggle',on);
  for(const id of ['homeSound','audio']){
   $(id).querySelector('use').setAttribute('href',on?'#i-audio':'#i-muted');
   $(id).setAttribute('aria-pressed',on)
  }
  if(!on)player.pause();
  if(on&&game.playing)game.play();
  game.syncSound?.(on);musicUI()
 },
 async play(move=0){
  if(move)selected=(selected+move+tracks.length)%tracks.length;
  if(!game.sound){game.playing=false;game.setSound(true)}
  game.playing=true;
  if(player.dataset.id!==String(selected)){
   player.dataset.id=selected;const file=tracks[selected];
   player.src=window.songs?.[file]||'music/'+file+'.mp3'
  }
  player.volume=.58;musicUI();
  try{await player.play()}catch(e){
   if(e.name==='AbortError')return;
   game.playing=false;musicUI();$('musicTitle').textContent='Retry music';
   game.notice?.('Could not load music. Tap to retry.')
  }
 },
 toggleMusic(){
  if(!game.playing||!game.sound)game.play();
  else{game.playing=false;player.pause();musicUI()}
 }
};
function musicUI(){
 const on=game.playing&&game.sound;
 $('musicTitle').textContent=on?titles[selected]:'Nostalgic mix';
 $('homeMusic').setAttribute('aria-pressed',on);
 $('homeMusic').title=on?'Pause '+titles[selected]:'Start nostalgic music';
 $('homeMusic').querySelector('path').setAttribute('d',on?'M6 4h4v16H6zm8 0h4v16h-4z':'M8 4v16l12-8z');
 $('songChoice').value=selected;$('skip').hidden=!on;
 for(const b of document.querySelectorAll('.musicButton'))b.textContent=on?'Pause • '+titles[selected]:'Start nostalgic music';
 $('nextTrack').hidden=!on
}
$('homeMusic').onclick=game.toggleMusic;$('skip').onclick=()=>game.play(1);
$('musicSettings').onclick=game.toggleMusic;
$('songChoice').onchange=e=>{selected=Number(e.target.value);if(game.playing&&game.sound)game.play();musicUI()};
player.onended=()=>{if(game.playing&&game.sound)game.play(1)};
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)player.pause();
 else if(game.playing&&game.sound)game.play()
});
function configure(id,title){
 if(loading)return;
 for(const key of ['scenes','tiers','preferences'])$(key).hidden=id!==key;
 $('homePanelTitle').textContent=title;
 panel.dataset.page=id;
 panel.showModal();
 const selected=$(id).querySelector('[aria-pressed="true"]');
 (selected||$('settingsClose')).focus({preventScroll:true})
}
$('settingsOpen').onclick=()=>configure('preferences','Settings');
$('graphicsOpen').onclick=()=>configure('tiers','Graphics');
$('envOpen').onclick=()=>configure('scenes','Environment');
$('settingsClose').onclick=()=>panel.close();
panel.onclick=e=>{
 if(e.target!==panel)return;
 const r=panel.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()
};
$('homeToggle').onclick=$('homeSound').onclick=()=>game.setSound(!game.sound);
$('tipsToggle').onclick=()=>game.setTips(!game.tips);
tiers.forEach((b,i)=>b.onclick=()=>{game.chooseTier(i);panel.close()});
scenes.forEach((b,i)=>b.onclick=()=>{game.chooseScene(i-1);panel.close()});
game.chooseTier(game.tier);game.chooseScene(game.environment);game.setSound(game.sound);game.setTips(game.tips);
const locations=[0,5,1,3,15,16,...mapOrder.filter(i=>![0,5,1,3,15,16].includes(i))];
for(const i of locations){
 $('spawn').add(new Option(places[i].name+(i===1?' • Swan boat':''),i));
 if(i===5)$('spawn').add(new Option('Science Lab • Clash','clash'))
}
$('retry').onclick=()=>location.reload();
function start(){
 if(loading)return;
 if(panel.open)return;
 loading=true;
 // Random is rolled once per start, including restarts from the pause menu.
 game.weather=game.environment===-1?Math.floor(Math.random()*(scenes.length-1)):game.environment;
 game.spawn=$('spawn').value;
 $('spawn').disabled=true;$('launch').hidden=true;$('boot').hidden=false;
 game.progress(6,'Opening '+$('spawn').selectedOptions[0].text+'…');
 const AC=window.AudioContext||window.webkitAudioContext;
 if(AC&&game.sound)try{game.context??=new AC();game.context.resume().catch(()=>{})}catch{}
 if(game.enter){game.enter(game.spawn);return}
 if(!$('embeddedGame')){
   const lite=game.tier!==3&&(game.tier===1||matchMedia('(pointer:coarse), (any-pointer:coarse)').matches);
   for(const file of ['walls','asphalt','store','leaves']){
    const el=document.createElement('link');el.rel='preload';el.as='image';
    el.href='a/'+file+(lite?'Lite':'')+'.webp';el.crossOrigin='anonymous';document.head.appendChild(el)
   }
 }
 const script=document.createElement('script');
 if($('embeddedGame'))script.textContent=$('embeddedGame').textContent;
 else script.src='play.js?v=__VERSION__';
 script.onerror=game.failed;
 document.body.appendChild(script)
}
$('launch').onclick=start;
document.addEventListener('keydown',e=>{
 if($('lobby').hidden)return;
 if(e.code==='Enter'&&e.target===document.body&&!loading&&!panel.open){e.preventDefault();start()}
});
window.addEventListener('error',e=>{if(loading&&e.message)game.failed()});
// Fetch the engine opportunistically, without starting WebGL or streaming audio.
if(!$('embeddedGame')&&!navigator.connection?.saveData){
 const hint=document.createElement('link');hint.rel='prefetch';hint.as='script';
 hint.href='play.js?v=__VERSION__';document.head.appendChild(hint)
}
