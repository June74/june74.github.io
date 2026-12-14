'use strict';
// Journey is mounted on first use, then shares the site's theme, canvas renderer and hash routing.
function createJourney() {
  const root=$('timeline'), scroller=$('journey-scroll'), list=root.querySelector('.reader');
  const toggle=$('view-toggle'), digits=n=>String(n).padStart(2,'0');
  const chapters=journeyStops.map(({date,title,body,art,short,note,source,label},i)=>{
    const el=make('article');
    el.id='milestone-'+(i+1);
    el.dataset.art=art;
    el.dataset.short=short;
    el.append(make('p','date',date),make('h2','',title),make('p','story',body));
    if(note)el.append(make('p','detail',note));
    if(source){
      const a=make('a','journey-source',label);
      a.href=source;a.target='_blank';a.rel='noopener noreferrer';
      el.append(a);
    }
    list.append(el);
    return el;
  });
  const last=chapters.length-1;
  let current=0,all=false,progress=[],x=0,y=0;
  let lastWheel=0,amount=0,lastMove=-Infinity;
  if(studio)Object.assign(studio.shapes,journeyShapes(studio.frame.length));

  // Sample the same ridge for any number of stops, including later additions.
  const profile=[75,65,47,52,41,28,46,57,45,27,34,30,10];
  const heights=chapters.map((_,i)=>{
    const t=i*(profile.length-1)/last, lo=Math.floor(t);
    return profile[lo]+(t-lo)*((profile[lo+1]??profile[lo])-profile[lo]);
  });
  $('ridge').ownerSVGElement.setAttribute('viewBox','0 0 '+last*100+' 100');
  const path=heights.reduce((s,y,i)=>{
    if(!i)return 'M 0 '+y;
    const start=heights[i-1],end=y;
    const d1=(y-heights[Math.max(0,i-2)])/6,d2=(heights[Math.min(last,i+1)]-start)/6;
    return s+' C '+((i-1)*100+33)+' '+(start+d1)+' '+(i*100-33)+' '+(end-d2)+' '+i*100+' '+y;
  },'');
  $('ridge').setAttribute('d',path);
  $('trail').setAttribute('d',path);
  $('path').dataset.start=chapters[0].querySelector('.date').textContent.slice(-4);
  $('path').dataset.end=chapters[last].querySelector('.date').textContent.slice(-4);
  $('total').textContent=digits(chapters.length);
  const dots=chapters.map((story,i)=>{
    const item=document.createElement('li'),dot=document.createElement('button'),label=document.createElement('span');
    label.textContent=story.dataset.short;
    dot.append(label);dot.className='point';
    dot.style.setProperty('--x',(100*i/last)+'%');dot.style.setProperty('--at',heights[i]+'%');
    dot.title=story.querySelector('.date').textContent+' · '+story.querySelector('h2').textContent;
    dot.setAttribute('aria-label',dot.title);dot.setAttribute('aria-controls',story.id);
    dot.addEventListener('click',()=>go(i));
    item.append(dot);$('nodes').append(item);return dot;
  });
  function change(i,now=false){
    if(current===i&&!now)return;
    current=i;
    dots.forEach((dot,j)=>{
      if(i===j)dot.setAttribute('aria-current','step');
      else dot.removeAttribute('aria-current');
      dot.classList.toggle('passed',j<i);
      chapters[j].classList.toggle('selected',i===j);
    });
    $('counter').textContent=digits(i+1);
    $('next').textContent=i===last?'Start over':'Next';
    $('trail').style.strokeDashoffset=1-(progress[i]??i/last);
    if(!now)$('announce').textContent=[dots[i].title,...Array.from(chapters[i].querySelectorAll('.story,.detail'),el=>el.textContent)].join(' ');
    if(studio){
      studio.change(chapters[i].dataset.art,performance.now(),now||reduce.matches);
      request();
    }
  }
  function resizeJourney(){
    if(root.hidden||all)return;
    const ridge=$('ridge'),len=ridge.getTotalLength();
    progress=dots.map((_,i)=>{
      if(i===0||i===last)return i/last;
      let low=0,high=len;
      for(let n=0;n<15;n++){
        const mid=(low+high)/2;
        if(ridge.getPointAtLength(mid).x<i*100)low=mid;else high=mid;
      }
      return (low+high)/2/len;
    });
    scroller.scrollTop=chapters[current].offsetTop;
    change(current,true);
  }
  function go(i){
    i=Math.min(Math.max(0,i),last);
    const el=chapters[i];
    const animate=!reduce.matches&&current!==i;
    scroller.scrollTo({top:el.offsetTop,behavior:'instant'});
    if(animate)el.animate([{opacity:.08},{opacity:1}],{duration:400,easing:'cubic-bezier(.24,.77,.23,1)'});
    change(i);
    if(document.activeElement?.classList.contains('point'))dots[i].focus({preventScroll:true});
  }
  function setView(reading,i=current) {
    current=i;
    all=reading;
    document.body.classList.toggle('journey-list',all);
    toggle.querySelector('span').textContent=all?'Timeline':'Read all';
    scroller.tabIndex=all?0:-1;
    for(const [n,el] of chapters.entries()){
      const heading=el.querySelector('h2');
      if(all){
        const btn=make('button','',journeyStops[n].title);
        btn.title='Show on timeline';
        btn.onclick=()=>{setView(false,n);dots[n].focus({preventScroll:true})};
        heading.replaceChildren(btn);
      } else heading.textContent=journeyStops[n].title;
    }
    if(all){
      // Scroll only the reading pane and retain the space below the header.
      scroller.scrollTop=chapters[i].offsetTop-chapters[0].offsetTop;
      scroller.focus({preventScroll:true});
    }else resizeJourney();
  }
  toggle.onclick=()=>setView(!all);
  $('next').onclick=()=>go(current===last?0:current+1);
  function advance(direction){
    const top=scroller.scrollTop,el=chapters[current];
    const bottom=el.offsetTop+el.offsetHeight-scroller.clientHeight;
    if(direction>0&&top<bottom-2 || direction<0&&top>el.offsetTop+2){
      scroller.scrollTop=direction>0?bottom:el.offsetTop;
    }else go(current+direction);
  }
  function key(e){
    if(all)return;
    if(e.key===' '&&e.target.closest('button,a'))return;
    if(e.key==='Home'||e.key==='End'){e.preventDefault();go(e.key==='Home'?0:last);return}
    const direction={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1,PageDown:1,PageUp:-1,' ':e.shiftKey?-1:1}[e.key];
    if(direction){e.preventDefault();if(!e.repeat)advance(direction)}
  }
  // Keep one stop per deliberate wheel gesture. Touch scrolling uses native snap.
  root.addEventListener('wheel',e=>{
    if(all||e.ctrlKey||e.metaKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
    e.preventDefault();
    const now=performance.now(),d=e.deltaY*(e.deltaMode?32:1);
    if(!d)return;
    const gap=now-lastWheel;lastWheel=now;
    if(gap>160||Math.sign(d)!==Math.sign(amount))amount=0;
    if(now-lastMove<340 || (gap<85&&now-lastMove<760&&Math.abs(d)<37))return;
    amount+=d;
    if(Math.abs(amount)<24)return;
    lastMove=now;amount=0;advance(Math.sign(d));
  },{passive:false});
  scroller.addEventListener('scroll',()=>{
    if(all||root.hidden)return;
    const y=scroller.scrollTop+scroller.clientHeight/2;
    let index=0;
    while(index<last&&chapters[index+1].offsetTop<=y)index++;
    change(index);
  },{passive:true});
  scroller.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
  scroller.addEventListener('touchend',e=>{
    if(all||e.touches.length)return;
    const dx=x-e.changedTouches[0].clientX,dy=y-e.changedTouches[0].clientY;
    if(Math.abs(dx)>56&&Math.abs(dy)<Math.abs(dx)*.45)go(current+Math.sign(dx));
  },{passive:true});
  function show(state){
    root.hidden=false;
    lastMove=-Infinity;lastWheel=amount=0;
    const i=state?.step??0;
    current=Math.min(last,Math.max(0,i));
    resizeJourney();
    if(state?.reading){
      setView(true);
      scroller.scrollTop=state.top;
    }
    $('trail').style.transition='stroke-dashoffset .58s cubic-bezier(.24,.77,.23,1)';
    scroller.focus({preventScroll:true});
  }
  function hide(){
    root.hidden=true;
    if(all)setView(false);
    $('announce').textContent='';
  }
  return {
    show,hide,key,resize:resizeJourney,
    state:()=>({step:current,reading:all,top:scroller.scrollTop}),
    reset:()=>all?setView(false,0):go(0),
    escape:()=>{if(!all)return false;setView(false);toggle.focus({preventScroll:true});return true},
    draw(time){
      if(!studio||all||root.hidden)return;
      const moving=studio.blend(time,860);
      studio.image($('art'),studio.mode,true,0,0,true);
      if(moving)request();
    }
  };
}
