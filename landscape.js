// Original Stillness terrain and project point fields.
class Landscape {
  static random(seed) {
    return () => {
      seed = Math.imul(1664525, seed) + 1013904223 | 0;
      return (seed >>> 0) / 4294967296;
    };
  }
  static clamp(v) { return Math.min(1, Math.max(0,v)); }
  static ease(t) { return t*t*(3-2*t); }
  static peak(v, w) { return Math.exp(-v*v/(w*w)); }
  static noiseSource() {
    const random = Landscape.random(804), map = Float32Array.from({length:65536}, () => random() - .5);
    return (x,y) => {
      const ix = Math.floor(x), iy = Math.floor(y), f = Landscape.ease(x-ix), g = Landscape.ease(y-iy);
      const a = ((iy&255)<<8)+(ix&255), b = ((iy&255)<<8)+((ix+1)&255);
      return (map[a]*(1-f)+map[b]*f)*(1-g) + (map[(a+256)&65535]*(1-f)+map[(b+256)&65535]*f)*g;
    };
  }
  setup(canvas, width, height, ratio) {
    canvas.width = Math.round(width*ratio);
    canvas.height = Math.round(height*ratio);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(ratio,0,0,ratio,0,0);
    return ctx;
  }
  paintSky(ctx,w,h,mobile) {
    const {clamp,peak}=Landscape, rnd=Landscape.random(29), noise=Landscape.noiseSource();
    const {hill,rgb,moon,sky}=this.colors;
    const x0=mobile ? -.04 : -.44, width=1-x0;
    // Paint a small field of layered ridges. Continuous noise ties mist and shadow
    // to the angular silhouettes instead of producing a repeated wave pattern.
    const buf=document.createElement('canvas');
    buf.width=Math.ceil(w*1.08); buf.height=Math.ceil(h*1.08);
    const bc=buf.getContext('2d'), pixels=bc.createImageData(buf.width,buf.height);
    const crest=(x,k) => {
      let rough=0;
      for(let f=12; f<=850; f*=2) rough+=noise(x*f, 2+k*5.3)*(.85/f);
      if(k===0) return .31+.05*Math.sin(x*9)+rough-.068*peak(x-.82,.11);
      if(k===1) return .4+.035*Math.cos(11*x)+rough*.9-.069*peak(x-.67,.12);
      if(k===2) return .425-.228*Math.exp(-Math.abs(x-.445)*7.35)-.033*peak(x-.53,.17)+rough;
      return .615+.04*Math.sin(16*x+1)-.12*peak(x-.73,.32)+rough*.76;
    };
    for(let i=0;i<buf.width;i++) {
      const x=(i/buf.width-x0)/width;
      let heights=[0,1,2,3].map(k=>crest(x,k));
      const fade=mobile ? 1 : Landscape.ease(clamp((x-.17)/.27));
      if(!fade) continue;
      for(let j=0;j<buf.height;j++) {
        const y=j/buf.height, idx=4*(j*buf.width+i);
        let mist=0;
        for(let k=0;k<4;k++) {
          const d=y-heights[k];
          if(d>0) mist=(.18 + .75*clamp(d*5))*(1-k*.075);
        }
        if(mist<=0) continue;
        const haze=noise(4*x,11*y)*.9+noise(10*x,32*y+x*3)*.53+noise(25*x,68*y)*.27+noise(x*94,128*y)*.14;
        let light=(mist*(1+haze)*.155+.026*(rnd()-.5))*(1-clamp((y-.46)*3.4))*fade;
        pixels.data[idx]=rgb[0]; pixels.data[idx+1]=rgb[1]; pixels.data[idx+2]=rgb[2]; pixels.data[idx+3]=255*light;
      }
    }
    bc.putImageData(pixels,0,0);
    ctx.drawImage(buf,0,0,w,h);
    // The distant ridge uses a finer and more irregular sampling than the foreground.
    ctx.fillStyle=hill;
    const cols=Math.round(w*width/3.3);
    for(let j=0;j<56;j++) {
      let v=j/56;
      for(let i=0;i<cols;i++) {
        const u=i/cols, x=u+(u-.55)*v*.2+.009*Math.sin(v*4.7+u*19);
        const edge=peak(x-.47,.247)*(mobile?1:clamp((x-.175)*3.65));
        if(edge<.015) continue;
        const y=crest(u,2)+v*(.27-.032*Math.sin(u*16))+.01*Math.sin(u*23+v*4)*v;
        ctx.globalAlpha=edge*(1-v)*(.06+rnd()*.5);
        const s=.41+rnd()*.91;
        ctx.fillRect((x*width+x0)*w+rnd()*2,y*h+rnd()*2.1,s,s);
      }
    }
    // A small, softly textured moon.
    const mx=w*(mobile?.876:.083), my=h*(mobile?.305:.211), radius=Math.max(7,Math.min(17,h*.0255));
    ctx.save();
    ctx.beginPath(); ctx.arc(mx,my,radius,0,Math.PI*2); ctx.clip();
    ctx.globalAlpha=.74; ctx.fillStyle=moon; ctx.fill();
    ctx.fillStyle=sky;
    for(let i=-radius;i<radius;i+=.58) {
      for(let j=-radius;j<radius;j+=.58) {
        ctx.globalAlpha=clamp(.28+noise(i*.19,j*.19)*.6+.34*noise(i*.6,j*.6)+rnd()*.26);
        ctx.fillRect(mx+i,my+j,.6,.6);
      }
    }
    ctx.restore(); ctx.globalAlpha=.62; ctx.strokeStyle=hill; ctx.lineWidth=.75; ctx.stroke();
    ctx.globalAlpha=1;
    // Hide edges during the slight parallax shift.
    const fade=ctx.createLinearGradient(0,0,0,h);
    fade.addColorStop(0,'transparent'); fade.addColorStop(.08,'black'); fade.addColorStop(.83,'black'); fade.addColorStop(1,'transparent');
    ctx.globalCompositeOperation='destination-in'; ctx.fillStyle=fade; ctx.fillRect(0,0,w,h);
    ctx.globalCompositeOperation='source-over';
  }

  createPoints(w,h,mobile) {
    const rnd=Landscape.random(373), {peak,clamp,ease}=Landscape;
    const countX=Math.round(Math.min(282,Math.max(108,w/5.9))), countZ=mobile?61:84;
    const n=countX*countZ, pack=()=>new Float32Array(4*n);
    const terrain=pack(), network=pack(), routes=pack();
    const cx=w*.5, cy=h*.406, scale=w*.96;
    const size=clamp(w/1520)*.38+.78, tau=2*Math.PI;
    const site=(array,i,x,y,light,radius) => {
      array[i]=cx+x*scale; array[i+1]=cy+y*scale;
      array[i+2]=clamp(light); array[i+3]=radius*size;
    };
    let i=0;
    for(let j=0;j<countZ;j++) {
      const t=j/countZ;
      for(let k=0;k<countX;k++,i+=4) {
        const u=k/countX, p=u*(mobile?1.28:.99)+(mobile?-.14:.158);
        // Each row recedes along the depth axis. The nearer folds widen and bend
        // the lattice in the direction of the main summit.
        const x=p+(p-.765)*t*.48+.041*Math.sin(6*p+4*t)*t-.03*t;
        const y=.674+.024*Math.sin(21*p)-.235*peak(p-.881,.19)-.05*peak(p-1.08,.15)
            + .321*t + .10*t*t + .081*t*Math.sin(p*13+2.5*t)
            - .06*Math.sin(11*p+3*t)*t-.019*Math.cos(35*p-3*t)
            + .009*Math.sin(p*52+10*t)+.004*Math.sin(p*103+t*12);
        const sx=mobile ? (x-.27)*1.355:(x-.21)*1.19;
        const vis=(mobile ? 1:ease(clamp((x-.17)/.22)))*ease(clamp((1-y)*5.8));
        const crest=.59*peak(t,.194) + .32*peak(t-.67,.11);
        const strength=(.175+crest+.21*peak(p-.78,.14))*vis;
        terrain[i]=sx*w+(rnd()-.5)*1.8;
        terrain[i+1]=y*h+(rnd()-.5)*2.15;
        terrain[i+2]=clamp((.31+rnd()*.88)*strength);
        terrain[i+3]=(.64+.88*rnd()+.39*t)*size;
        // Fibonacci sphere samples for a global model and smaller local models.
        const q=i/4, factor=q/n, light=rnd(), angle=q*2.399963;
        if(factor<.395) {
          const z=2*factor/.395-1, r=Math.sqrt(1-z*z)*.128;
          site(network,i,r*Math.cos(angle),z*.128,(.18+light*.65)*(.75+.25*Math.sin(angle)),1.25+rnd()*.55);
        } else {
          const a=(factor-.395)/.605*7, b=Math.floor(a), phase=a-b;
          const phi=b*tau/7-.58, px=.377*Math.cos(phi), py=.243*Math.sin(phi);
          const outlier=b===1;
          if(phase<.68) {
            const z=2*phase/.68-1,radius=outlier?.032:.043, r=Math.sqrt(1-z*z)*radius;
            site(network,i,px+r*Math.cos(angle),py+z*radius,(.19+.68*light)*(outlier?.7:1),outlier?1.66:1.18);
          } else {
            const along=(phase-.68)/.32, wav=(rnd()-.5)*(.012+Math.sin(along*3.14)*.016);
            site(network,i,px*along+wav,py*along+wav*.48,(.14+light*.65)*(outlier?.23:.78),.9+rnd()*.73);
          }
        }
        // Bundled flow lines diverging toward three possible destinations.
        const group=q%3, end=group-1, f=(q%211)/210, z=rnd()-.5;
        const split=ease(clamp((f-.26+.15*z)/.54));
        const wiggle=Math.sin(f*6.28+z*1.6)*(1-f)*.06;
        const y2=split*end*.196+wiggle+z*(.05+.074*Math.sin(f*3.14))+.014*Math.cos(12*f+z*7);
        if(rnd()<.101) {
          const r=.026*Math.sqrt(rnd()), a2=rnd()*tau;
          site(routes,i,.416+r*Math.cos(a2),end*.196+r*Math.sin(a2),.38+.48*light,1.2);
        } else {
          site(routes,i,-.43+f*.823, y2,.16+light*.65, .8+rnd()*.93);
        }
      }
    }
    return {terrain,network,routes};
  }

  // Every silhouette has the same number of points, so any two can morph.
  // Only build these once, independently of the terrain and viewport.
  projectArt(length) {
    const rnd=Landscape.random(347),tau=Math.PI*2,{peak}=Landscape;
    function field(sample) {
      const data=new Float32Array(length);
      for(let j=0;j<length;j+=4) {
        const [x,y,alpha,radius]=sample(j/length,j/4);
        data[j]=384+737*x;data[j+1]=312+737*y;
        data[j+2]=alpha*(.46+.54*rnd());data[j+3]=radius*(.81+.38*rnd());
      }
      return data;
    }
    const tilt=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
    // A sleeping world. Streams on the far side disappear behind its surface.
    const orbit=field((f,i)=>{
      if(f<.68) {
        const z=2*f/.68-1,r=Math.sqrt(1-z*z),a=i*2.399963,depth=r*Math.sin(a);
        const x=r*Math.cos(a), light=.54+.3*depth-.24*z-.1*x;
        const ripples=Math.cos(31*z+3.7*Math.sin(3*x+z*4)+depth*3);
        return [...tilt(.224*x,.224*z,-.31),light*(.83+.25*ripples)+.18,1.56+.26*depth];
      }
      if(f<.967){
        const band=rnd(),a=(f-.68)/.287*tau;
        const r=band<.36?.325+(.5-rnd())*.004:band<.59?.398+(.5-rnd())*.006:.349+.028*rnd();
        const x=r*Math.cos(a),y=r*.23*Math.sin(a);
        const hidden=y<0&&Math.hypot(x,y)<.224;
        return [...tilt(x,y,-.33),hidden?0:(band<.59?.94:.52),1.26];
      }
      const z=2*(f-.967)/.033-1;
      return [.245+.036*Math.sqrt(1-z*z)*Math.cos(2.4*i),-.225+.036*z,.96,1.44];
    });

    // The three exposed faces of an isometric block. Dots follow each edge.
    function block(x,y,w,h,index) {
      const side=index%3, edge=rnd()<.4;
      let u=rnd(),v=rnd();
      if(edge) {if(index%2)u=Math.round(u);else v=Math.round(v)}
      const X=side===0?u-v:side===1?u-1:u;
      const Y=side===0?(u+v-1)*.5:(1-Math.abs(X))*.5+v*h/w;
      return [x+X*w,y+Y*w,edge?.97:[.82,.48,.25][side],edge?1.52:1.33];
    }
    const blocks=[[0,-.12,.152],[-.265,.055,.098],[.265,.055,.098],[0,.187,.1]];
    const village=field((f,i)=>{
      if(f<.87) {
        const [x,y,size]=blocks[f<.39?0:f<.55?1:f<.71?2:3];
        return block(x,y,size,size,i);
      }
      const p=i%4,sign=p<2?-1:1,t=rnd();
      const x=(p%2?.09+.16*t:.08+.106*t)*sign;
      const y=p%2?-.076+.091*t:.175-.054*t;
      return [x,y+.004*(rnd()-.5),Math.cos(23*t)>.15?.96:.09,1.55];
    });
    // A continuous waveform, with thinner strands before and after each peak.
    const wave=field((f,i)=>{
      const u=(i%239)/238,x=u-.5,d=f-.5;
      const amp=.022+.245*peak(x+.064,.157)+.118*peak(x-.22,.1)+.087*peak(x+.31,.072);
      const phase=24*x+3*d+.52*Math.sin(13*x+6*d);
      const y=amp*(Math.sin(phase)*(.87-.55*d)+.48*d+.18*Math.sin(4*d-11*x));
      return [x*.861+.008*Math.sin(phase),.9*y*(1-2.25*x*x)+.012,
        (.62+.38*Math.abs(Math.cos(12*d)))*(1-2.45*x*x),1.55];
    });
    const bridge=field((f,i)=>{
      if(f<.61) {
        const side=i%2?1:-1,a=rnd()*tau,b=rnd()*tau;
        const thickness=.032*Math.cos(b);
        return [side*(.267+(.093+thickness)*Math.cos(a))+.03*Math.sin(b),
          (.22+thickness)*Math.sin(a),.69+.28*Math.sin(b),1.6];
      }
      const t=rnd(),v=f*tau*9;
      return [.535*(t-.5),.07*Math.sin(v+4*t)*(.55+.8*Math.cos(t*tau))+.007*(rnd()-.5),.69,1.26];
    });
    const kit=field((f,i)=>block(0,(i%3-1)*.127-.015,.297,.024,Math.floor(i/3)));
    return {orbit,village,wave,bridge,kit};
  }
}
// One cached position field per project. A canvas is only repainted during motion.
class Studio {
  constructor(light=true) {
    this.field=new Landscape();
    const shapes=this.field.createPoints(768,768,true);
    this.shapes={...shapes,...this.field.projectArt(shapes.terrain.length)};
    this.ease=Landscape.ease;
    this.mode='terrain';
    this.old=shapes.terrain.slice();
    this.frame=shapes.terrain.slice();
    this.start=-Infinity;
    this.saved=new Map();
    this.setTheme(light);
  }
  setTheme(light) {
    this.field.colors=light
      ? {sky:'#ffffff',hill:'#425f80',rgb:[66,95,128],moon:'#8094aa',dots:'#ebfaff'}
      : {sky:'#181818',hill:'#cccccc',rgb:[204,204,204],moon:'#919191',dots:'#ffffff'};
    this.saved.clear();
    this.backdrop=null;
  }
  setBackground(sky,dunes,width,height) {
    if(this.backdrop?.w===width && this.backdrop.h===height) return;
    const pixelRatio=Math.min(2,Math.max(1.4,devicePixelRatio || 1));
    const haze=this.field.setup(sky,width,height,pixelRatio);
    this.field.paintSky(haze,width,height,width<=660);
    const ctx=this.field.setup(dunes,width,height,pixelRatio);
    const {terrain}=this.field.createPoints(width,height,width<=660);
    this.backdrop={w:width,h:height,terrain,ctx,sky};
    this.drawHills(0,0);
  }
  drawHills(px,py) {
    if(!this.backdrop) return;
    const {w,h,terrain:data,ctx,sky}=this.backdrop;
    ctx.clearRect(0,0,w,h);
    sky.style.transform='translate('+(-px*3)+'px,'+(-py*2)+'px) scale(1.02)';
    ctx.fillStyle=this.field.colors.hill;
    for(let i=0;i<data.length;i+=4) {
      if(data[i+2]<.019) continue;
      const z=i/data.length;
      ctx.globalAlpha=data[i+2];
      ctx.fillRect(data[i]-px*(6+z*18),data[i+1]-py*(4+z*8)+px*(data[i]/w-.5)*z*20,data[i+3],data[i+3]);
    }
  }
  change(mode,time,instant=false) {
    if(!this.shapes[mode])mode='terrain';
    if(mode===this.mode&&!instant) return;
    this.old.set(this.frame);this.mode=mode;
    this.start=instant?-Infinity:time;
    if(instant)this.frame.set(this.shapes[mode]);
  }
  blend(time,duration=1060){
    const delta=Math.max(0,(time-this.start)/duration);
    const source=this.old,target=this.shapes[this.mode],buffer=this.frame;
    if(delta>=1){buffer.set(target);return false}
    for(let i=0;i<target.length;i+=4){
      const t=this.ease(Landscape.clamp(delta*1.185-(i%173)*.00107));
      for(let k=i;k<i+4;k++) buffer[k]=source[k]+(target[k]-source[k])*t;
    }
    return true;
  }
  image(canvas,shape,dynamic=false,px=0,py=0,preview=false) {
    if(!canvas)return;
    const ctx=canvas.getContext('2d');
    const cache=this.saved.get(shape);
    if(cache && !dynamic){ctx.clearRect(0,0,768,768);ctx.drawImage(cache,0,0);return}
    let data=dynamic?this.frame:(this.shapes[shape]||this.shapes.terrain);
    ctx.clearRect(0,0,768,768);
    const glow=ctx.createRadialGradient(375,309,1,375,309,363);
    const dots=preview?this.field.colors.hill:this.field.colors.dots;
    glow.addColorStop(0,dots+'1c');glow.addColorStop(.7,dots+'06');glow.addColorStop(1,dots+'00');
    if(!preview){ctx.fillStyle=glow;ctx.fillRect(0,0,768,768)}
    ctx.save();
    // A few faint, fixed motes make each illustration feel suspended.
    const rnd=Landscape.random(704);
    ctx.fillStyle=dots;
    for(let j=0;j<420;j++){
      const s=rnd()*1.7+.45;ctx.globalAlpha=rnd()*.48;ctx.fillRect(16+rnd()*736,15+rnd()*558,s,s);
    }
    for(let i=0;i<data.length;i+=4){
      const depth=i/data.length;
      const x=data[i],y=data[i+1];
      const r=data[i+3]*1.24;
      ctx.globalAlpha=Math.min(1,data[i+2]*1.11);
      ctx.fillRect(x+px*(9+18*depth),y+py*(6+16*depth)+px*(x-384)*.029,r,r);
    }
    ctx.restore();
    if(!dynamic) {
      const still=document.createElement('canvas');still.width=still.height=768;
      still.getContext('2d').drawImage(canvas,0,0);
      this.saved.set(shape,still);
    }
  }
}
