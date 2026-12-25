let audio,master,motor,level,hiss,wind,lowpass;
export let sound=false;
export function initAudio(){
 if(audio){if(audio.state==='suspended')audio.resume();return}
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC)return;
 audio=window.gameMenu?.context||new AC();master=audio.createGain();master.gain.value=0;master.connect(audio.destination);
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
export function enable(on){
 if(on)try{initAudio()}catch{}
 sound=!!audio&&on;quiet(false)
}
// A short noise sweep for an air swing. Only contact adds a descending low impact.
export function punch(hit=false,volume=1){
 if(!sound||!audio)return;
 const t=audio.currentTime,f=audio.createBiquadFilter(),g=audio.createGain();
 f.type='bandpass';f.Q.value=hit?.6:1.35;
 f.frequency.setValueAtTime(hit?2900:520,t);
 f.frequency.exponentialRampToValueAtTime(hit?365:1510,t+.093);
 hiss.connect(f);f.connect(g);g.connect(master);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime((hit?.65:.31)*volume,t+(hit?.003:.048));
 g.gain.exponentialRampToValueAtTime(.001,t+(hit?.10:.17));
 setTimeout(()=>{hiss.disconnect(f);f.disconnect();g.disconnect()},300);
 if(!hit)return;
 const pop=audio.createOscillator(),amp=audio.createGain();
 pop.frequency.setValueAtTime(181+Math.random()*33,t);pop.frequency.exponentialRampToValueAtTime(48,t+.111);
 amp.gain.setValueAtTime(.001,t);amp.gain.linearRampToValueAtTime(.72*volume,t+.004);
 amp.gain.exponentialRampToValueAtTime(.001,t+.17);pop.connect(amp);amp.connect(master);
 pop.start(t);pop.stop(t+.18)
}
export function quiet(pause){
 if(!audio)return;
 master.gain.setTargetAtTime(sound&&!pause?.64:0,audio.currentTime,.07)
}
const clampPitch=x=>Math.max(28,Math.min(208,x));
export function updateAudio(v,throttle,skid,drive,weather,rpm=0,type=0,covered=false){
 if(!sound||!audio)return;
 let t=audio.currentTime,rate=clampPitch(rpm*(type===2?3:type===4?1.2:2)/60);
 for(let {o,n}of motor)o.frequency.setTargetAtTime(n*rate,t,.084);
 level.gain.setTargetAtTime(!drive?0:throttle?.083:.033,t,.08);
 wind.gain.setTargetAtTime(.017+Math.abs(v)*.00176+(weather===2?(covered?.046:.167):0)+(skid?.21:0),t,.09);
 lowpass.frequency.setTargetAtTime(skid?3120:weather===2?(covered?580:1580):660,t,.11)
}
function note(freq,duration,delay=0,type='sine',vol=.105){
 if(!sound||!audio)return;
 let t=audio.currentTime+delay,osc=audio.createOscillator(),level=audio.createGain();
 osc.type=type;osc.frequency.value=freq;osc.connect(level);level.connect(master);
 level.gain.setValueAtTime(0,t);level.gain.linearRampToValueAtTime(vol,t+.018);level.gain.exponentialRampToValueAtTime(.001,t+duration);
 osc.start(t);osc.stop(t+duration+.01)
}
export function horn(){note(276,.72,0,'sawtooth',.125);note(348,.78,0,'square',.092);note(142,.75,.022,'triangle',.138)}
export function bat(runs){
 note(runs?474:123,.08,0,'triangle',.21);
 if(runs){note(182,.135,.007,'square',.065);note(91,.12,.017,'triangle',.14)}
 if(runs>=4)note(928,.26,.1,'sine',.07)
}
export function bell(){note(710,.46);note(954,.65,.108)}
export function bump(){note(71,.35,0,'triangle',.47);note(120,.21,0,'sawtooth',.124)}
export function step(run){note(95,.11,0,'triangle',run?.184:.121)}

export function air(){if(!sound||!audio)return;
  let t=audio.currentTime,g=audio.createGain(),f=audio.createBiquadFilter();
  f.type='bandpass';f.frequency.value=2500;f.Q.value=.66;hiss.connect(f);f.connect(g);g.connect(master);
  g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.47);
  setTimeout(()=>{hiss.disconnect(f);f.disconnect();g.disconnect()},650)
}

const lines=['মিরপুর! ফার্মগেট! শাহবাগ!','মামা, সায়েন্সল্যাব টান দাও!','থামেন ভাই, কালকে পরীক্ষা!','ওই ধর! ওদের গেট পর্যন্ত খেদা!','মামা, আমার বাস কিন্তু মিরপুর যাবে, রাস্তা ছাড়!','ভাই, আমি তো কোচিংয়ে যাচ্ছিলাম!'];
export const caption=index=>lines[index];
export function ring(){
 for(let i of [0,.133,.248]){
  note(1320,.63,i,'sine',.071);note(2298,.34,i+.006,'sine',.042);note(2991,.187,i,'sine',.037)
 }
}
export function whistle(){
 note(1860,.257,0,'sine',.076);note(1918,.253,.025,'sine',.077);note(2110,.54,.29,'sine',.088);
}
export function crash(){
 bump();air();
 for(let j=0;j<12;j++)note(731+269*j,.21+.009*j,.004+j*.013,'triangle',.035)
}
let nextRing=0,nextHorn=6,nextCheer=0;
export function ambience(t,hasRickshaw,hasBus,clash,crowded){
 if(!sound)return;
 if(t>nextRing&&hasRickshaw){ring();nextRing=t+5+Math.random()*8}
 if(t>nextHorn&&(hasBus||crowded)){
  const f=151+Math.random()*56;
  note(f,.57,0,'sawtooth',.029);note(f*1.28,.54,0,'square',.025);
  nextHorn=t+(clash?2:6)+Math.random()*6
 }
 if((clash||crowded)&&nextCheer<t){
  nextCheer=t+1.1+Math.random()*.64;
  for(let j=0;j<10;j++)note(127+Math.random()*235,.48+Math.random()*.4,Math.random()*.97,'triangle',.018)
 }
}

