import {places,mapOrder} from './streets.js';

const $=id=>document.getElementById(id);
const read=(key,otherwise)=>{try{return localStorage.getItem('dd1'+key)??otherwise}catch{return otherwise}};
const write=(key,value)=>{try{localStorage.setItem('dd1'+key,value)}catch{}};
const player=$('radio'),tracks=['Chaina_Meye','Ekaki_Mon'],titles=['Chaina Meye','Ekaki Mon'];
let selected=0,loading=false;
const game=window.gameMenu={
 tier:Math.max(0,Math.min(3,Number(read('graphics',0))||0)),
 sound:read('sound','1')!=='0',spawn:0,context:null,playing:false,
 progress(pct,msg){$('boot').querySelector('progress').value=pct;$('status').textContent=msg},
 failed(){game.progress(0,'Could not load the city. Check your connection.');$('retry').hidden=false},
 show(){
  loading=false;$('lobby').hidden=false;document.body.classList.add('home');
  $('launch').hidden=false;$('boot').hidden=true;$('spawn').disabled=false;$('spawn').focus()
 },
 ready(){loading=false;$('lobby').hidden=true;document.body.classList.remove('home');$('game').focus({preventScroll:true})},
 chooseTier(n){
  game.tier=n;write('graphics',n);
  [...$('tiers').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===n))
 },
 setSound(on){
  game.sound=on;write('sound',on?'1':'0');
  $('homeToggle').setAttribute('aria-checked',on);$('homeToggle').textContent=on?'On':'Off';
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
 $('musicTitle').textContent=on?titles[selected]:'Start nostalgic music';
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
const config=open=>{
 $('preferences').hidden=!open;$('settingsOpen').setAttribute('aria-expanded',open);
 if(open)$('settingsClose').focus({preventScroll:true})
};
$('settingsOpen').onclick=()=>config($('preferences').hidden);
$('settingsClose').onclick=()=>config(false);
$('lobby').addEventListener('pointerdown',e=>{if(!e.target.closest('#preferences,#settingsOpen'))config(false)});
$('homeToggle').onclick=$('homeSound').onclick=()=>game.setSound(!game.sound);
[...$('tiers').children].forEach((b,i)=>b.onclick=()=>game.chooseTier(i));
game.chooseTier(game.tier);game.setSound(game.sound);
const locations=[0,5,3,15,16,...mapOrder.filter(i=>![0,5,3,15,16].includes(i))];
for(const i of locations){
 $('spawn').add(new Option(places[i].name,i));
 if(i===5)$('spawn').add(new Option('Science Lab • Clash','clash'))
}
$('retry').onclick=()=>location.reload();
function start(){
 if(loading)return;
 config(false);loading=true;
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
 if(e.code==='Escape')config(false);
 if(e.code==='Enter'&&e.target===document.body&&!loading&&$('preferences').hidden){e.preventDefault();start()}
});
window.addEventListener('error',e=>{if(loading&&e.message)game.failed()});
// Fetch the engine opportunistically, without starting WebGL or streaming audio.
if(!$('embeddedGame')&&!navigator.connection?.saveData){
 const hint=document.createElement('link');hint.rel='prefetch';hint.as='script';
 hint.href='play.js?v=__VERSION__';document.head.appendChild(hint)
}
