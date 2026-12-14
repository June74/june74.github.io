'use strict';

// Draw the luthier's details into a density map. It is never displayed as a flat
// image. Each sampled grain has a persistent position in the instrument and wave.
function instrumentFields() {
  const surface=document.createElement('canvas');
  surface.width=surface.height=600;
  const pen=surface.getContext('2d',{willReadFrequently:true});
  if(!pen)return null;
  const random=Landscape.random(1815);
  const gray=v=>typeof v==='number'?'rgb('+v+','+v+','+v+')':v;
  function shade(x,y,X,Y,...values){
    const g=pen.createLinearGradient(x,y,X,Y);
    values.forEach((value,i)=>g.addColorStop(i/(values.length-1),gray(value)));
    return g;
  }
  function paint(shape,fill,edge=245,width=1.65){
    const path=typeof shape==='string'?new Path2D(shape):shape;
    if(fill!==null){pen.fillStyle=gray(fill);pen.fill(path)}
    if(edge!==null){pen.lineWidth=width;pen.strokeStyle=gray(edge);pen.stroke(path)}
  }
  function line(path,width,ink=246){paint(path,null,ink,width)}
  function oval(x,y,rx,ry,fill,edge,width){
    const loop=new Path2D();loop.ellipse(x,y,rx,ry,0,0,2*Math.PI);
    paint(loop,fill,edge,width);
  }

  function piano(){
    // Two front legs, a rear leg, and a suspended lyre with three brass pedals.
    function leg(x,y,len,w){
      pen.save();pen.translate(x,y);
      pen.scale(w/12,len/78);
      paint('M-7 0H7L4 13L2 71H-2L-4 13Z',shade(-5,0,6,0,178,53,124,248));
      line('M-5 9H5M-3 67H3',2);
      oval(0,74,3.2,3.2,125,235,2);pen.restore();
    }
    leg(250,123,77,11);leg(30,159,80,13);leg(145,202,83,14);
    line('M119 226L151 179M102 218L131 169',2.5,151);
    paint('M101 174L100 216L106 218L107 176Z M118 180L117 222L123 224L125 180Z',115);
    paint('M96 214L125 224L126 231L96 221Z',77);
    for(let i=0;i<3;i++)line('M'+(103+i*7)+' '+(220+i*2.4)+'l-9 5',3);

    // The curved case, iron plate and strings seen through the raised lid.
    const rim='M41 116L138 61Q163 48 187 54L259 75C293 85 281 105 248 115C205 128 217 143 189 158L151 181Z';
    pen.save();pen.translate(0,26);paint(rim,90,225);pen.restore();
    paint('M151 181L189 158C217 143 205 128 248 115Q277 105 278 92V117Q279 131 249 141C206 154 219 168 190 184L151 207Z',
      shade(151,0,279,0,180,92,189,45,130,57));
    paint(rim,shade(100,131,230,71,55,157,49),255,2.8);
    pen.save();pen.clip(new Path2D(rim));
    for(let i=0;i<28;i++)line('M'+(52+4.2*i)+' '+(121+1.53*i)+'l141 -79',.85,185);
    line('M68 129L179 60M113 151L239 73M155 156L255 98',3.1);
    line('M34 124L136 69Q164 56 187 62L259 83Q282 91 271 106',2.7);
    pen.restore();
    // Hinged lid, beveled lip and support.
    line('M188 145L181 46',4,45);
    line('M188 145L181 46',2.2);
    const lid='M40 117Q62 96 78 85C97 72 109 53 143 31Q177 9 213 21L239 31C253 37 236 43 218 44Q178 45 158 61L46 121Z';
    paint(lid,shade(52,121,216,18,63,163,64,205),255,2.3);
    line('M44 124L161 64Q183 48 219 47Q241 46 245 37',2.4);
    line('M47 116L151 40Q172 25 183 24',1.2,179);
    // Keybed, black keys in repeating groups of two and three, music desk.
    paint('M17 145L152 191L185 171L184 187L152 210L17 164Z',shade(24,146,22,170,188,56,148),245,2);
    paint('M40 116L177 163V180L40 133Z',111);
    paint('M18 145L45 130L178 176L152 192Z',48,248,2.1);
    pen.save();pen.transform(1,.348,-1,.59,45,130);
    for(let i=1;i<23;i++){
      const x=i*5.8;
      line('M'+x+' 0V26',1.05,155);
      if(![3,0].includes(i%7))line('M'+x+' 0V15',3.1,255);
    }
    pen.restore();
    paint('M15 145L38 114L46 117L46 132L22 148Z',111);
    paint('M147 191L173 162L182 164L183 173L154 194Z',146);
    line('M17 150L152 197L184 177',2.1);
    paint('M76 119L88 91L155 114L143 142Z',63,234,2);
    line('M71 118L146 144',3.5);
  }

  function violin(){
    pen.translate(141,149);pen.rotate(.41);pen.scale(1.04,1.04);pen.translate(0,-151);
    // A pair of mirrored bouts and narrow ribs with the C-corners left sharp.
    const outline='M0 131C-17 128 -33 134 -37 153Q-39 163 -45 170C-25 162 -20 200 -48 202C-42 208 -51 219 -54 230C-62 269 -33 286 0 285C33 286 62 269 54 230C51 219 42 208 48 202C20 200 25 162 45 170Q39 163 37 153C33 134 17 128 0 131Z';
    for(const shift of [8,4,0]){
      pen.save();pen.translate(shift,shift*.2);
      paint(outline,shift?98:shade(-54,225,54,225,213,88,172,67,94,210),252,shift?1.5:2.7);
      pen.restore();
    }
    pen.save();pen.translate(0,208);pen.scale(.91,.942);pen.translate(0,-208);
    line(outline,1.3,210);pen.restore();
    // Scroll, pegbox, four tapered tuning pegs and ebony fingerboard.
    paint('M-6 50L-8 24H8L6 50L9 148H-9Z',140);
    paint('M0 8C-13 5 -13 27 -5 32L7 29Q16 5 0 8Z',122,235,2.4);
    line('M6 17C3 11 -7 14 -5 20S5 23 1 18',1.9);
    for(let i=0;i<4;i++){
      const side=i%2?1:-1,y=34+7.4*i;
      line('M0 '+y+'h'+17*side,2.6);
      oval(18*side,y,4.5,5.6,154,246,1.9);
    }
    paint('M-5 60L-12 183L12 183L5 60Z',42,248,2);
    paint('M-12 231Q-5 260 -5 281H5Q5 260 12 231Z',34,233);
    paint('M-16 213Q0 207 16 213L16 218H-16Z',163,238);
    for(let i=-1.5;i<2;i++)line('M'+(i*2.2)+' 57L'+(i*5)+' 236',.95,205);
    for(const side of [-1,1]){
      pen.save();pen.scale(side,1);
      const f='M18 188C31 182 19 228 32 218';
      line(f,7,3);line(f,3.4,255);
      oval(18,188,2.75,2.75,242,null);oval(32,218,2.8,2.8,236,null);
      line('M20 204L29 202',1.2,252);pen.restore();
    }
    paint('M-48 252C-31 241 -10 253 -10 265S-30 283 -45 267Z',37,227);
    // Bow with a curved stick, tip, hair, frog and adjuster.
    pen.translate(97,-1);pen.rotate(.105);
    line('M0 12Q-6 153 0 278L0 294',2.8);
    line('M-10 18L-10 269',1.5,201);
    paint('M1 9L-13 16L-10 20L0 18Z',243);
    paint('M0 257Q-6 265 -12 261V283H0Z',116);
    line('M-1 244V254M0 285V293',4.8,224);
  }

  function sample(draw){
    pen.setTransform(2,0,0,2,0,0);
    pen.fillStyle='black';pen.fillRect(0,0,300,300);
    pen.lineCap='round';pen.lineJoin='round';
    pen.save();draw();pen.restore();
    const map=pen.getImageData(0,0,600,600).data,grains=[];
    for(let x=1;x<599;x+=2){
      for(let y=1;y<599;y+=2){
        const i=(x+y*600)*4;
        const light=(map[i]+map[i-4]+map[i-2400]+map[i-2404])/1020;
        if(!light||random()>.09*light+.69*light*light)continue;
        const scatter=random()<.062?random()**2*15:1.45;
        grains.push({x:(x*.5+(random()-.5)*scatter)/300,y:(y*.5+(random()-.5)*scatter)/300,
          a:(.49+random()*.51)*(.42+.58*light),s:.92+random()*.97,
          seed:random(),v:random()*2-1});
      }
    }
    // Sorting the points by x keeps the grains together as they unfurl into sound.
    grains.forEach((g,i)=>{g.u=(i+random())/grains.length});
    return grains;
  }
  return [sample(piano),sample(violin)];
}
