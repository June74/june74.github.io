'use strict';

// An open textbook. Each half curves away from the binding toward the fore edge.
function studyBook(length) {
  const points = new Float32Array(length), rand = Landscape.random(82124);
  const rows = [.58, .98, .91, 1, .71, .95, .83, .57];
  for (let i = 0; i < length; i += 4) {
    const side = i % 8 ? 1 : -1, part = rand();
    let u = rand(), v = rand(), depth = 0, alpha = .95, size = 1.65;
    if (part < .29) {
      // Bright outline on the two open pages, including the crease.
      if (rand() < .58) v = Math.round(v);
      else u = rand() < .32 ? 0 : 1;
    } else if (part < .54) {
      // Three thin layers and a slightly wider cover below the paper.
      depth = Math.ceil(rand() * 4) / 4;
      if (rand() < .61) v = 1;
      else u = 1;
      alpha = depth === 1 ? .97 : .54;
      size = depth === 1 ? 1.8 : 1.42;
    } else if (part < .76) {
      const row = Math.floor(rand() * rows.length);
      v = .137 + row * .098 + (row ? .045 : 0) + (rand() - .5) * .009;
      const run = u * rows[row] * .71;
      u = side === 1 ? .155 + run : .865 - run;
      alpha = row ? .55 : .88;
      size = row ? 1.44 : 1.88;
    } else {
      alpha = .18 + .32 * Math.sin(Math.PI * u);
    }
    const arc = Math.sin(Math.PI * u);
    const x = side * u * (.344 + .052 * v + depth * .021) + .038 * (.5 - v);
    const y = -.102 + v * .317 - .068 * u - .078 * arc - .064 * x
      + depth * (.042 + .027 * u + .038 * arc);
    const jitter = rand() < .042 ? 20 * rand() ** 2 : 1.25;
    points.set([384 + x * 732 + (rand() - .5) * jitter,
      312 + y * 732 + (rand() - .5) * jitter,
      alpha * (.62 + .38 * rand()), size * (.82 + .36 * rand())], i);
  }
  return points;
}

// Additional point fields for the milestones before the portfolio projects.
function journeyShapes(length){
  const rand=Landscape.random(892),tau=2*Math.PI,{sin,cos,abs,sqrt}=Math;
  const total=length/4;
  function sample(place){
    const out=new Float32Array(length);
    for(let i=0;i<total;i++){
      const [x,y,a,s=1.6]=place(i,i/total);
      const stray=rand()>.936?rand()**3*31:0;
      out.set([384+x*732+(rand()-.5)*stray,312+y*732+(rand()-.5)*stray,
        a*(.55+rand()*.45),s*(.8+rand()*.4)],i*4);
    }
    return out;
  }
  // A pair of beveled brackets and an inclined solidus.
  const code=sample((i,f)=>{
    const stripe=i%3,side=stripe===0?-1:1,t=rand()-.5;
    const edge=rand()<.16;
    let offset=edge?(rand()<.5?-1:1):2*rand()-1,depth=0;
    if(!edge&&rand()<.28){offset=-1;depth=rand()}
    let x,y;
    if(stripe===1){
      x=-.177*t+.034*offset;
      y=.542*t+.011*offset;
    }else{
      const half=Math.sign(t);
      x=side*(.399-.342*abs(t)+.036*offset);
      y=.319*t+.022*offset*half*(abs(t)*2);
    }
    const light=(edge?.99:depth?.43:.82-.23*offset);
    return [x-.024*depth,y+.03*depth,light,edge?1.48:1.96];
  });
  const knot=sample((i,f)=>{
    const a=tau*f,b=i*2.399963;
    const x=sin(a)+2*sin(2*a),y=cos(a)-2*cos(2*a);
    const dx=cos(a)+4*cos(2*a),dy=-sin(a)+4*sin(2*a);
    const r=.066*cos(b)/Math.hypot(dx,dy);
    return [x*.106+r*dy,y*.106+.05-r*dx,.6+.23*sin(3*a)+.2*sin(b),1.9];
  });
  const surface=sample(i=>{
    const u=(i%108)/107-.5,v=Math.floor(i/108)/73-.5;
    const z=.165*sin(u*6.5)*cos(v*6.5)+.09*sin(4*v+3*u);
    return [.5*u-.405*v,.192*v+.133*u-z,.8+.2*cos(u*6+v*6),i%6===0?2.1:1.63];
  });
  const cap=sample((i,f)=>{
    let u=rand(),v=rand(),edge=rand()<.53;
    if(f<.55){
      if(edge){if(i%2)u=Math.round(u);else v=Math.round(v)}
      return [.415*(u-v),.17*(u+v-1)-.105,edge?.96:.65,1.7];
    }
    if(f<.88){
      const x=.47*(u-.5),base=.065-.17*abs(x)/.415;
      if(edge)v=Math.round(v);
      return [x,base+(.206-.051*(x/.235)**2-base)*v,edge?.88:.46+.27*cos(4*u),1.65];
    }
    if(f<.925)return [.294*u,-.105+.071*u+.004*v,.97,1.7];
    const t=(f-.925)/.075;
    return [.294+.007*(u-.5)+(t>.63?.062*(u-.5)*t:0),-.034+.265*t,.94,1.7];
  });
  const system=sample((i,f)=>{
    const branch=i%3,mid=(branch-1)*.22;
    let u=rand(),v=rand();
    if(f<.76){
      const x=f<.25?-.329:f<.5?0:.329, y=x===0?mid:0;
      const r=x===0?.068:.088,angle=tau*u;
      if(v>.48){
        const d=r*(1+.06*(rand()-.5));
        return [x+d*cos(angle),y+d*sin(angle),.97,1.47];
      }
      return [x+r*sqrt(v*2)*cos(angle),y+r*sqrt(v*2)*sin(angle),.58,1.63];
    }
    const sign=i%2?1:-1;
    return [sign*(.068+.173*u),mid*(.5+.5*Math.cos(Math.PI*u))+.004*(v-.5),.94,1.4];
  });
  return {code,knot,surface,textbook:studyBook(length),cap,system};
}
