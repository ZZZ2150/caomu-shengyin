const gardenSound = (() => {
  const button = document.getElementById("sound-toggle");
  const key = "shiyewuyu-sound-v1";
  let enabled = false;
  try { enabled = localStorage.getItem(key) === "on"; } catch {}
  let ctx, output, noise, timer, bed;
  let scene = "home", beat = 0, lastSweep = -Infinity;
  let previousSweep;
  function label() {
    button.textContent = enabled ? "声音 · 开" : "声音 · 关";
    button.setAttribute("aria-pressed", String(enabled));
  }
  function active() {
    return enabled && !document.hidden && ctx?.state === "running";
  }
  function voice(source, destination, time, length, level, attack) {
    const volume = ctx.createGain();
    volume.gain.setValueAtTime(.0001,time);
    volume.gain.exponentialRampToValueAtTime(level,time + attack);
    volume.gain.exponentialRampToValueAtTime(.0001,time + length);
    source.connect(volume).connect(destination);
    source.onended = () => { source.disconnect(); volume.disconnect(); };
    source.start(time);
    source.stop(time + length + .02);
  }
  function tone(freq,time,length,level,dest=output,end=freq,type="sine") {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq,time);
    osc.frequency.exponentialRampToValueAtTime(end,time+length);
    voice(osc,dest,time,length,level,Math.min(.025,length/8));
  }
  function rustle(freq,length,level,dest=output) {
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    src.buffer = noise;
    src.loop = true;
    src.playbackRate.value = .85 + Math.random()*.35;
    filter.type = "bandpass";
    filter.frequency.value = freq;
    filter.Q.value = .65;
    filter.connect(dest);
    voice(src,filter,ctx.currentTime,length,level,Math.min(.09,length/4));
    const cleanup = src.onended;
    src.onended = () => { cleanup(); filter.disconnect(); };
  }
  const scores = {
    workshop:[60,67,72,69,64,67,62,65,69,67,64,62],
    guide:[74,69,67,62,65,69,72,67,64,62,67,69]
  };
  function playScene() {
    if (!active() || !bed) return;
    const now = ctx.currentTime;
    if (scene === "explore") {
      if(wetland){

        if(beat%4===2){
          for(let i=0;i<3;i++)tone(185,now+i*.14,.11,.085,bed,108,"triangle");
        }
        beat++;
        return;
      }

      if (Math.random() < (streamGarden ? .23 : .39)) {
        const bird=streamGarden ? 1780 : 2230;
        const pause=.2+Math.random()*.65;
        tone(bird,now+pause,.21,.024,bed,bird*1.18);
        tone(bird*1.12,now+pause+.24,.22,.018,bed,bird*.92);
      }
    } else {
      const workshop = scene === "workshop";
      const score = workshop ? scores.workshop : scores.guide;
      const freq = 440 * 2 ** ((score[beat % score.length]-69)/12);
      tone(freq,now,1.85,.16,bed,freq,workshop ? "triangle" : "sine");
      tone(freq*2,now,.8,.025,bed);
      if (beat % 4 === 0) tone(freq/2,now,2.7,.09,bed);
    }
    beat++;
  }
  let stream, streamGarden=true, wetland=false;
  function syncStream(){
    if(stream){stream.stop();stream=null}
    if(!active() || scene!=="explore" || !bed)return;
    const source=ctx.createBufferSource(), flow=ctx.createBiquadFilter(), gain=ctx.createGain();
    const buffer=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate);
    const data=buffer.getChannelData(0);
    let low=0;
    for(let i=0;i<data.length;i++){
      const white=Math.random()*2-1;
      low=.89*low+.11*white;
      data[i]=(low*2.2+white*.13)*.82;
    }
    source.buffer=buffer;source.loop=true;flow.type="lowpass";flow.frequency.value=streamGarden ? 2900 : wetland ? 1450 : 2000;
    gain.gain.value=streamGarden ? .25 : wetland ? .20 : .15;source.connect(flow).connect(gain).connect(bed);
    source.onended=()=>{source.disconnect();flow.disconnect();gain.disconnect()};
    source.start();stream=source;
  }
  function sync() {
    if(stream){stream.stop();stream=null}
    clearInterval(timer);
    if (bed) {
      const old = bed;
      old.gain.setTargetAtTime(0,ctx.currentTime,.028);
      setTimeout(()=>old.disconnect(),160);
      bed = null;
    }
    if (!active() || !["explore","workshop","guide","specimen"].includes(scene)) return;
    bed = ctx.createGain();
    bed.gain.value = scene==="workshop" ? .42 : .85;
    bed.connect(output);
    syncStream();
    beat = 0;
    playScene();
    timer = setInterval(playScene,scene === "explore" ? 2850 : scene === "workshop" ? 1050 : 1350);
  }
  async function unlock() {
    if (!enabled || document.hidden) return;
    try {
      if (!ctx) {
        ctx = new AudioContext();
        output = ctx.createGain();
        output.gain.value = .43;
        output.connect(ctx.destination);
        noise = ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
        ctx.onstatechange = sync;
      }
      if (ctx.state !== "running") await ctx.resume();
    } catch { enabled = false; label(); }
  }
  button.onclick = async () => {
    enabled = !enabled;
    try { localStorage.setItem(key,enabled ? "on" : "off"); } catch {}
    label();
    if (enabled) {
      await unlock();
      if (active()) { sync(); tone(523,ctx.currentTime,.28,.13); }
    } else {
      sync();
      if (ctx) await ctx.suspend();
    }
  };
  for (const event of ["pointerdown","keydown","click"]) {
    document.addEventListener(event,e => {
      if (!button.contains(e.target) && enabled && ctx?.state !== "running") unlock();
    },true);
  }
  document.addEventListener("visibilitychange",() => {
    if (document.hidden) { sync(); ctx?.suspend(); }
    else if (ctx) unlock();
  });
  label();
  return {
    garden(zone){streamGarden=zone===0;wetland=zone===2;if(scene==="explore")sync()},
    page(id) { if (id !== scene) { scene = id; sync(); } },
    sweep(contact,x,y,time) {
      const prev=previousSweep;
      previousSweep={x,y,time};
      if (!active()) return;
      const speed=prev ? Math.min(1,Math.hypot(x-prev.x,y-prev.y)/Math.max(1,time-prev.time)/1.8) : .2;
      if(ctx.currentTime-lastSweep < .30-speed*.08) return;
      lastSweep=ctx.currentTime;
      const weight=Math.min(1,contact/12);
      rustle(650+speed*530,.35+weight*.14,.043+speed*.055+weight*.042);
      rustle(1380+Math.random()*300,.29,.016+speed*.025);
    },
    discover() {
      if (!active() || scene !== "explore") return;
      rustle(1320,.29,.055);
      tone(810,ctx.currentTime+.065,.19,.024,output,735);
    },
    uncover() {
      if(!active())return;
      rustle(620,.78,.40);
      rustle(1780,.54,.23);
    },
    strike(material) {
      if (!active()) return;
      // 木槌的短促共鸣与载体接触面的摩擦分别衰减。
      const profiles={cotton:[154,.105,880,.11],linen:[174,.12,1630,.20],shirt:[139,.083,720,.085],bag:[186,.135,1260,.17],postcard:[246,.145,2700,.24]};
      const [base,decay,grain,level]=profiles[material]||profiles.cotton;
      const pitch=base*(.96+Math.random()*.08), now=ctx.currentTime;
      if(bed && scene==="workshop"){
        bed.gain.cancelScheduledValues(now);
        bed.gain.setTargetAtTime(.13,now,.012);
        bed.gain.setTargetAtTime(.42,now+.23,.18);
      }
      tone(pitch,now,decay,.64,output,pitch*.77);
      tone(pitch*2.63,now,decay*.51,.23,output,pitch*2.12);
      rustle(grain,.032+Math.random()*.017,level);
    }
  };
})();

