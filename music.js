'use strict';

function createMusicRoom(){
  const tracks=[
    {title:'Erlkönig',composer:'Schubert, arr. Liszt',file:'erlkonig-quendel',
      source:'https://www.classicals.de/schubert-erlkoenig',
      credit:'Recording by Gregor Quendel, Classicals.de',
      license:'CC BY-NC 4.0',terms:'https://creativecommons.org/licenses/by-nc/4.0/'},
    {title:'Winter',composer:'Antonio Vivaldi',file:'winter-harrison',
      source:'https://commons.wikimedia.org/wiki/File:Vivaldi_-_Four_Seasons_4_Winter_mvt_1_Allegro_non_molto_-_John_Harrison_violin.oga',
      credit:'John Harrison with the Wichita State University Chamber Players',
      license:'CC BY-SA 4.0',terms:'https://creativecommons.org/licenses/by-sa/4.0/'}
  ];
  const room=$('music-room'),canvas=$('music-sand'),ctx=canvas.getContext('2d');
  const choices=$('instruments'),buttons=Array.from(choices.children),player=$('music-player');
  const audio=$('performance'),toggle=$('music-toggle'),back=$('music-return'),seek=$('seek-piece');
  const info=$('track-info'),error=$('music-error'),credit=$('music-credit'),license=$('music-license');
  const fields=instrumentFields();
  let active=-1,progress=0,goal=0,hover=-1,frame=0,lastTime=0,level=null;
  let localURL=null,seeking=null;
  const highlight=[0,0];
  let w=0,h=0,ink='';
  const clock=seconds=>Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0');
  function queue(){
    if(!frame&&!room.hidden&&!document.hidden&&ctx&&fields)frame=requestAnimationFrame(render);
  }
  function resize(){
    if(!ctx||room.hidden)return;
    w=canvas.clientWidth;h=canvas.clientHeight;
    const ratio=Math.min(2.5,Math.max(1.6,window.devicePixelRatio||1));
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ink=studio?.field.colors.hill||getComputedStyle(room).color;
    queue();
  }
  function place(){
    if(room.hidden)return;
    const focused=room.contains(document.activeElement)?document.activeElement:null;
    if(small.matches)reader.insertBefore(room,reader.querySelector('.section-links'));
    else $('stage').insertBefore(room,panel);
    focused?.focus({preventScroll:true});
    resize();
  }
  small.addEventListener('change',place);
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize',resize);
  reduce.addEventListener('change',queue);
  document.addEventListener('visibilitychange',queue);

  // Interpolate the amplitude sampled from the track every 20 ms. The native
  // audio clock stays in sync when playback is paused, scrubbed or resumed.
  function amplitude(t){
    if(!level||t<0)return 0;
    const k=t*50,i=Math.floor(k);
    return ((level.charCodeAt(i)||0)*(1-k+i)+(level.charCodeAt(i+1)||0)*(k-i))/255;
  }
  const strands=256,crest=new Float32Array(strands),spread=new Float32Array(strands);
  function ribbon(time){
    const beat=amplitude(time);
    for(let i=0;i<strands;i++){
      const u=i/(strands-1),falloff=Math.sin(Math.PI*u);
      const energy=amplitude(time+(u-.5)*.7);
      const phase=time*3.7-u*17+Math.sin(time*1.5+u*7)*.65;
      crest[i]=falloff*(.08+.16*beat+.05*energy)*Math.sin(phase);
      spread[i]=falloff*(.03+.095*energy)*Math.cos(phase+.4);
    }
  }
  function render(time){
    frame=0;
    if(room.hidden||!w)return;
    const dt=Math.min(50,time-lastTime||16);lastTime=time;
    progress=reduce.matches?goal:clamp(progress+Math.sign(goal-progress)*dt/930);
    const morph=Landscape.ease(progress);
    const playing=goal&&!audio.paused&&!audio.ended;
    if(progress)ribbon(reduce.matches?0:seeking?.time??audio.currentTime);
    ctx.clearRect(0,0,w,h);ctx.fillStyle=ink;
    let moving=progress!==goal;
    for(let index=0;index<fields.length;index++){
      const selected=index===active;
      const target=hover===index&&!goal&&!reduce.matches?1:0;
      highlight[index]+=(target-highlight[index])*(1-Math.exp(-dt/90));
      const lift=highlight[index];
      if(Math.abs(target-lift)>.003)moving=true;
      const size=h*(.955+.035*lift),center=w*(.25+.5*index);
      const gain=Math.min(1.5,Math.max(.7,Math.sqrt(w/550)));
      for(const g of fields[index]){
        let x=center+(g.x-.5)*size,y=h*.516+(g.y-.5)*size-h*.018*lift;
        let alpha=g.a*(1+.3*lift),radius=g.s*gain;
        if(progress){
          if(selected){
            // Keep the chosen instrument intact as it glides across the stage.
            x+=morph*(w*.175-center-(g.x-.5)*size*.28);
            y+=morph*(h*.058-(g.y-.5)*size*.28);
            radius*=1-.18*morph;
          }else{
            const mix=Landscape.ease(clamp(progress*1.22-.22*g.seed));
            const flow=4*mix*(1-mix);
            const j=Math.floor(g.u*strands);
            const endX=w*(.392+.584*g.u),endY=h*(.605+crest[j]+g.v*spread[j]);
            x+=(endX-x)*mix+flow*w*.09*(g.seed-.5);
            y+=(endY-y)*mix+flow*h*.29*g.v+(g.seed-.5)*mix*2;
            alpha*=1-mix*(.32+Math.abs(.5-g.u)*.72);
            radius*=1-.22*mix;
          }
        }
        ctx.globalAlpha=Math.min(1,alpha);
        ctx.fillRect(x-radius/2,y-radius/2,radius,radius);
      }
    }
    ctx.globalAlpha=1;
    if(moving||(playing&&!reduce.matches))queue();
  }
  function updateTime(){
    if(active<0)return;
    const duration=seeking?.duration||(Number.isFinite(audio.duration)?audio.duration:0);
    const t=seeking?.time??(audio.currentTime||0);
    const total=clock(Math.round(duration));
    const elapsed=audio.ended&&!seeking?total:clock(t);
    seek.disabled=!duration;
    seek.max=duration||1;seek.value=t;
    seek.style.setProperty('--played',(duration?t/duration*100:0)+'%');
    $('elapsed').textContent=elapsed;
    $('track-duration').textContent=duration?total:'–:––';
    seek.setAttribute('aria-valuetext',elapsed+' of '+total);
  }
  function updateButton(){
    const stopped=audio.paused||audio.ended;
    toggle.querySelector('use').setAttribute('href',stopped?'#play-piece':'#pause-piece');
    toggle.querySelector('span').textContent=audio.ended?'Replay':stopped?'Play':'Pause';
    queue();
  }
  function failed(){
    if(goal)error.textContent='Couldn’t play this piece. Try again.';
    updateButton();
  }
  function play(){
    error.textContent='';
    audio.play().catch(e=>{if(e.name!=='AbortError')failed()});
  }
  // Start streaming immediately. Hosts without byte ranges need a local copy
  // only when the listener first seeks. Keep the last position during a drag.
  async function seekTo(time){
    if(seeking){
      seeking.time=time;
      updateTime();queue();return;
    }
    const ranges=audio.seekable;
    if(localURL||!time||(ranges.length&&ranges.end(ranges.length-1)>=time)){
      audio.currentTime=time;updateTime();queue();return;
    }
    const controller=new AbortController();
    const {signal}=controller;
    seeking={time,duration:audio.duration,controller};
    updateTime();queue();
    try{
      const response=await fetch(audio.src,{signal});
      if(!response.ok)throw new Error('Audio unavailable');
      const data=await response.blob();
      if(signal.aborted)return;
      const resume=!audio.paused;
      localURL=URL.createObjectURL(data.slice(0,data.size,'audio/mp4'));
      audio.addEventListener('loadedmetadata',()=>{
        const target=seeking.time;
        seeking=null;
        audio.currentTime=target;updateTime();queue();
        if(resume)play();
      },{once:true,signal});
      audio.src=localURL;audio.load();
    }catch{
      if(signal.aborted)return;
      seeking=null;
      error.textContent='Couldn’t jump to that spot. Please try again.';
      updateTime();queue();
    }
  }
  function choose(i){
    active=i;goal=1;hover=-1;
    const track=tracks[i];
    level=atob(musicLevels[track.file]);
    choices.hidden=true;player.hidden=back.hidden=false;
    info.firstElementChild.textContent=track.title;
    info.lastElementChild.textContent=track.composer;
    credit.textContent=track.credit;
    credit.title='View the original recording';
    credit.href=track.source;
    license.hidden=!track.license;
    if(track.license){license.textContent=track.license;license.href=track.terms}
    $('music-sources').hidden=false;
    audio.src='assets/'+track.file+'.m4a';
    play();updateButton();updateTime();
    toggle.focus({preventScroll:true});
    if(small.matches){
      const bottom=room.getBoundingClientRect().bottom-reader.getBoundingClientRect().bottom;
      if(bottom>0)reader.scrollBy({top:bottom+16,behavior:reduce.matches?'instant':'smooth'});
    }
  }
  function reset(focus=true){
    goal=0;hover=-1;
    audio.pause();
    seeking?.controller.abort();seeking=null;
    if(audio.hasAttribute('src')){audio.removeAttribute('src');audio.load()}
    if(localURL){URL.revokeObjectURL(localURL);localURL=null}
    $('music-sources').hidden=true;
    error.textContent='';
    if(focus){
      choices.hidden=false;player.hidden=back.hidden=true;
      buttons[active]?.focus({preventScroll:true});
      queue();
    }
  }
  buttons.forEach((button,i)=>{
    button.onclick=()=>choose(i);
    button.onpointerenter=()=>{hover=i;queue()};
    button.onpointerleave=()=>{hover=-1;queue()};
  });
  toggle.onclick=()=>audio.paused?play():audio.pause();
  back.onclick=()=>reset();
  seek.oninput=()=>seekTo(Number(seek.value));
  for(const event of ['loadedmetadata','timeupdate','durationchange'])audio.addEventListener(event,updateTime);
  for(const event of ['play','pause','ended','playing','seeked'])audio.addEventListener(event,updateButton);
  audio.onerror=failed;
  window.addEventListener('pagehide',()=>audio.pause());
  return {
    show(){
      room.hidden=false;choices.hidden=false;player.hidden=back.hidden=true;
      place();
      fade(room,[{opacity:0},{opacity:1}],520);
    },
    hide(){
      room.hidden=true;
      reset(false);
      cancelAnimationFrame(frame);
      frame=progress=0;active=-1;highlight.fill(0);
      if(room.parentNode===reader)$('stage').insertBefore(room,panel);
    },
    escape(){if(!goal)return false;reset();return true}
  };
}
