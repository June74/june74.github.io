'use strict';

// The card illustrations and the byline use the same seeded dots and easing.
// Cache the letter shapes at the current layout size. No animation runs in the hold.
class RoleArt {
  constructor(canvas, text, control, words, reduced) {
    this.canvas=canvas;
    this.ctx=canvas.getContext('2d');
    this.box=canvas.parentElement;
    this.text=text;
    this.control=control;
    this.words=words;
    this.reduced=reduced;
    this.index=0;
    this.paused=false;
    this.period=3000;
    this.duration=820;
    this.redraw=()=>this.refresh();
    this.step=time=>this.animate(time);
    control.addEventListener('click',()=>this.toggle());
    document.addEventListener('visibilitychange',this.redraw);
    reduced.addEventListener('change',this.redraw);
    if('ResizeObserver' in window) {
      this.observer=new ResizeObserver(this.redraw);
      this.observer.observe(this.box);
    } else window.addEventListener('resize',this.redraw);
  }

  setActive(active) {
    this.active=active;
    this.refresh();
  }

  stop(){
    clearTimeout(this.timer);
    cancelAnimationFrame(this.frame);
  }

  toggle(){
    this.paused=!this.paused;
    this.refresh();
  }

  refresh(){
    this.stop();
    const {box,canvas,control,text}=this;
    if(!this.active || !this.ctx) {
      box.classList.remove('rendered');
      canvas.hidden=control.hidden=true;
      return;
    }
    if(document.hidden)return;
    if(this.reduced.matches)this.index=0;
    try {
      const style=getComputedStyle(box);
      const width=box.clientWidth,height=Math.ceil(parseFloat(style.lineHeight));
      const size=parseFloat(style.fontSize),center=style.textAlign==='center';
      const ratio=Math.min(3,Math.max(2,window.devicePixelRatio||1));
      const key=[width,height,size,center,ratio,style.fontFamily].join('|');
      if(!width || !height)return;
      if(this.key!==key){
        this.build(width,height,size,style.fontFamily,center,ratio);
        this.key=key;
      }
      this.color=getComputedStyle(document.documentElement).getPropertyValue('--ink').trim();
      box.classList.add('rendered');
      canvas.hidden=false;
      control.hidden=this.reduced.matches || this.words.length<2;
      const action=this.paused?'Resume rotating roles':'Pause rotating roles';
      control.setAttribute('aria-label',action);
      control.title=action;
      this.settle();
      if(!control.hidden&&!this.paused)this.schedule(performance.now()+this.period);
    }catch{
      // Keep the actual text available if the browser prevents canvas sampling.
      box.classList.remove('rendered');
      canvas.hidden=control.hidden=true;
      text.textContent=this.words[0];
    }
  }

  build(w,h,size,family,center,ratio){
    const scratch=document.createElement('canvas'),scale=3;
    scratch.width=w*scale;scratch.height=h*scale;
    const mask=scratch.getContext('2d',{willReadFrequently:true});
    mask.scale(scale,scale);
    mask.font='600 '+size+'px '+family;
    const widest=Math.max(...this.words.map(word=>mask.measureText(word).width));
    const fontSize=size*Math.min(1,(w-6)/widest);
    mask.font='600 '+fontSize+'px '+family;
    const gap=Math.max(1.16,Math.min(2.2,fontSize*.054));
    const base=h*.5+fontSize*.31;
    const random=Landscape.random(615);
    this.shapes=this.words.map(word=>{
      mask.clearRect(0,0,w,h);
      const length=mask.measureText(word).width;
      const left=center?(w-length)*.5:1;
      mask.fillText(word,left,base);
      const pixels=mask.getImageData(0,0,w*scale,h*scale).data;
      const points=[];
      for(let row=0,y=gap*.5;y<h;y+=gap*.91,row++){
        for(let x=left+gap*(.25+.5*(row%2));x<left+length+1;x+=gap){
          const u=x+(random()-.5)*gap*.24,v=y+(random()-.5)*gap*.24;
          if(u>=w||v>=h)continue;
          const a=pixels[4*(Math.floor(v*scale)*scratch.width+Math.floor(u*scale))+3]/255;
          if(a<.12)continue;
          const s=gap*(.72+random()*.21);
          points.push({x:u,y:v,s,alpha:(.82+random()*.18)*Math.sqrt(a),
            band:Math.floor(u/(gap*3))});
        }
      }
      if(!points.length)throw Error('Empty letter mask');
      // Pair nearby columns so the letters flow along the line as a soft ripple.
      points.sort((a,b)=>a.band-b.band||a.y-b.y);
      return {points,left,length};
    });
    this.canvas.width=Math.round(w*ratio);
    this.canvas.height=Math.round(h*ratio);
    this.ctx.setTransform(ratio,0,0,ratio,0,0);
    this.width=w;
    this.height=h;
    this.plans=this.shapes.map((shape,i)=>{
      const a=shape.points,b=this.shapes[(i+1)%this.shapes.length].points;
      const count=Math.max(a.length,b.length);
      return Array.from({length:count},(_,n)=>{
        const j=Math.floor(n*a.length/count),k=Math.floor(n*b.length/count);
        const from=a[j],to=b[k];
        // A shorter phrase has fewer particles. Fade extras at the endpoints.
        const start=j===Math.floor((n-1)*a.length/count)?0:from.alpha;
        const end=k===Math.floor((n-1)*b.length/count)?0:to.alpha;
        return {from,to,start,end,delay:n/count*.22+random()*.12,
          driftX:(random()-.5)*fontSize*.45,driftY:(random()-.5)*fontSize*.62};
      });
    });
  }

  settle(){
    const {ctx,control}=this,{points,left,length}=this.shapes[this.index];
    this.text.textContent=this.words[this.index];
    control.style.width=Math.ceil(length+3)+'px';
    control.style.left=Math.max(left-1,0)+'px';
    ctx.clearRect(0,0,this.width,this.height);
    ctx.fillStyle=this.color;
    for(const {x,y,s,alpha} of points){
      ctx.globalAlpha=alpha;
      ctx.fillRect(x-s/2,y-s/2,s,s);
    }
    ctx.globalAlpha=1;
  }

  schedule(at){
    this.start=at;
    this.timer=setTimeout(()=>{this.frame=requestAnimationFrame(this.step)},Math.max(0,at-performance.now()));
  }

  animate(time){
    const progress=(time-this.start)/this.duration;
    if(progress>=1){
      this.index=(this.index+1)%this.words.length;
      this.settle();
      this.schedule(this.start+this.period>time?this.start+this.period:time+this.period);
      return;
    }
    const {ctx}=this;
    ctx.clearRect(0,0,this.width,this.height);
    ctx.fillStyle=this.color;
    for(const {from,to,start,end,delay,driftX,driftY} of this.plans[this.index]){
      const t=Landscape.ease(Landscape.clamp((progress-delay)/.66));
      const lift=4*t*(1-t);
      const s=from.s+(to.s-from.s)*t;
      const x=from.x+(to.x-from.x)*t+driftX*lift;
      const y=from.y+(to.y-from.y)*t+driftY*lift;
      ctx.globalAlpha=(start+(end-start)*t)*(1-.32*lift);
      ctx.fillRect(x-s/2,y-s/2,s,s);
    }
    ctx.globalAlpha=1;
    this.frame=requestAnimationFrame(this.step);
  }
}
