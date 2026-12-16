let audio,master,motor,level,hiss,wind,lowpass;
export let sound=false;
export function initAudio(){
 if(audio){if(audio.state==='suspended')audio.resume();return}
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC)return;
 audio=new AC();master=audio.createGain();master.gain.value=0;master.connect(audio.destination);
 const filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=320;filter.Q.value=.6;filter.connect(master);
 level=audio.createGain();level.gain.value=.04;level.connect(filter);
 motor=[1,.493,2.008].map((n,i)=>{
  let o=audio.createOscillator();o.type=i===1?'triangle':'sawtooth';o.frequency.value=42*n;o.connect(level);o.start();return {o,n}
 });
 const buff=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);
 let d=buff.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 hiss=audio.createBufferSource();hiss.buffer=buff;hiss.loop=true;
 wind=audio.createGain();wind.gain.value=.005;
 lowpass=audio.createBiquadFilter();lowpass.type='lowpass';lowpass.frequency.value=730;
 hiss.connect(lowpass);lowpass.connect(wind);wind.connect(master);hiss.start()
}
export function toggle(){
 initAudio();if(!audio)return;
 sound=!sound;master.gain.setTargetAtTime(sound? .64:0,audio.currentTime,.055)
}
export function quiet(pause){
 if(!audio)return;
 master.gain.setTargetAtTime(sound&&!pause?.64:0,audio.currentTime,.07)
}
export function updateAudio(v,throttle,skid,drive,weather){
 if(!sound||!audio)return;
 let t=audio.currentTime,rate=32+Math.abs(v)*1.17+(Math.abs(v)%5.2)*6.32+(throttle?8:0);
 for(let {o,n}of motor)o.frequency.setTargetAtTime(n*rate,t,.084);
 level.gain.setTargetAtTime(!drive?0:throttle?.083:.033,t,.08);
 wind.gain.setTargetAtTime(.017+Math.abs(v)*.00176+(weather===2?.167:0)+(skid?.21:0),t,.09);
 lowpass.frequency.setTargetAtTime(skid?3120:weather===2?1580:660,t,.11)
}
function note(freq,duration,delay=0,type='sine',vol=.105){
 if(!sound||!audio)return;
 let t=audio.currentTime+delay,osc=audio.createOscillator(),level=audio.createGain();
 osc.type=type;osc.frequency.value=freq;osc.connect(level);level.connect(master);
 level.gain.setValueAtTime(0,t);level.gain.linearRampToValueAtTime(vol,t+.018);level.gain.exponentialRampToValueAtTime(.001,t+duration);
 osc.start(t);osc.stop(t+duration+.01)
}
export function horn(){note(276,.72,0,'sawtooth',.125);note(348,.78,0,'square',.092);note(142,.75,.022,'triangle',.138)}
export function bell(){note(710,.46);note(954,.65,.108)}
export function bump(){note(71,.35,0,'triangle',.47);note(120,.21,0,'sawtooth',.124)}
export function step(run){note(95,.11,0,'triangle',run?.184:.121)}

export function air(){if(!sound||!audio)return;
  let t=audio.currentTime,g=audio.createGain(),f=audio.createBiquadFilter();
  f.type='bandpass';f.frequency.value=2500;f.Q.value=.66;hiss.connect(f);f.connect(g);g.connect(master);
  g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.47);
  setTimeout(()=>{hiss.disconnect(f);f.disconnect();g.disconnect()},650)
}
