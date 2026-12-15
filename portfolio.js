'use strict';
const $=id=>document.getElementById(id);
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const small=matchMedia('(max-width:800px)');
const svgNS='http://www.w3.org/2000/svg';
const byId=new Map(projects.map((p,i)=>[p.id,i]));
const groups=new Map();
for(const project of projects){
  if(!groups.has(project.group))groups.set(project.group,[]);
  groups.get(project.group).push(project);
}
const featured=groups.get('Featured')||projects;
const total=featured.length;
const wrap=(v,n=total)=>((v%n)+n)%n;
const clamp=v=>Math.min(1,Math.max(0,v));
const ease='cubic-bezier(.23,.8,.21,1)';
const fade=(node,frames,duration=480,delay=0)=> {
  if(!reduce.matches && node.animate) return node.animate(frames,{duration,easing:ease,fill:'backwards',delay});
};
function make(tag,cls,label) {
  let element=document.createElement(tag);
  if(cls)element.className=cls;
  if(label)element.textContent=label;
  return element;
}
function icon(id,cls='') {
  let svg=document.createElementNS(svgNS,'svg'),symbol=document.createElementNS(svgNS,'use');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
  if(cls)svg.setAttribute('class',cls);
  symbol.setAttribute('href','#'+id);svg.append(symbol);return svg;
}
function link(href,label,cls='button') {
  let a=make('a',cls,label);
  a.href='#'+href;return a;
}
function theme(light) {
  document.documentElement.dataset.theme=light?'light':'dark';
  $('theme').setAttribute('aria-label',light?'Switch to Dark':'Switch to Light');
  document.querySelector('meta[name=theme-color]').content=light?'#ffffff':'#181818';
  try{localStorage.setItem('jun:relief',light?'light':'dark')}catch{}
}
try{theme(localStorage.getItem('jun:relief')!=='dark')}catch{theme(true)}

let studio=null, journey=null, music=null;
try {
  if(document.createElement('canvas').getContext('2d'))studio=new Studio(document.documentElement.dataset.theme==='light');
}catch{ /* All navigation remains available without canvas. */ }
const slots=[],dots=[];
let at=0,destination=0,startPos=0,startTime=0,duration=0,selected=-1;
let current='',fromPage='',inPanel=false,hideTimer=0;
let dragging=null,suppressUntil=0,raf=0,tx=0,ty=0,px=0,py=0;
let wheelLock=0,previousWheel=0,previousSign=0,wheelAmount=0,lastTick=0;
const panel=$('sheet'),paper=panel.querySelector('.paper'),reader=$('reader');
const title=document.title;
const launchTitle=$('headline').textContent,launchRole=$('role').textContent;
const roles = [launchRole, 'AI learner', 'System designer', 'Creative thinker'];
let roleArt=null;
try{
  if(studio)roleArt=new RoleArt($('role-art'),$('role'),$('role-motion'),roles,reduce);
}catch{ /* The regular text remains available when canvas sampling isn't supported. */ }
function cover(project,caption,animate=false) {
  let face=make('span','cover '+project.shape);
  let canvas=make('canvas');canvas.width=768;canvas.height=768;canvas.setAttribute('aria-hidden','true');face.append(canvas);
  if(caption){
    const c=make('span','caption');
    c.append(make('strong','',project.name));face.append(c);
  }
  studio?.image(canvas,project.shape,animate);
  return face;
}
// The same anchor becomes the nearest card again after a full revolution.
let count=Math.ceil(6/total)*total;
for(let n=0;n<count;n++){
  const project=featured[n%total];
  const a=link('project/'+project.id,'','slot');
  a.setAttribute('aria-label','Open '+project.name);
  a.append(cover(project,true));
  a.draggable=false;a.tabIndex=-1;a.setAttribute('aria-hidden','true');
  $('wheel').append(a);
  slots.push({a,canvas:a.querySelector('canvas'),project});
}
featured.forEach((project,n)=>{
  let dot=make('button');
  dot.setAttribute('aria-label','Show '+project.name);
  dot.onclick=()=>goTo(n);dots.push(dot);$('positions').append(dot);
});
const active=()=>slots[wrap(selected,count)];
function select(n,instant=false){
  const old=selected===-1?null:active();
  selected=wrap(n,count);
  const slot=active();
  for(const s of slots){
    const is=s===slot;
    s.a.setAttribute('aria-hidden',String(!is));s.a.tabIndex=is?0:-1;
    s.a.classList.toggle('current',is);
  }
  if(old&&old!==slot) {
    studio?.image(old.canvas,old.project.shape);
    if(document.activeElement===old.a)slot.a.focus({preventScroll:true});
  }
  dots.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===selected%total)));
  $('announcement').textContent=slot.project.name+', '+(selected%total+1)+' of '+total;
  studio?.change(slot.project.shape,performance.now(),instant||reduce.matches);
  if(!instant && studio)studio.image(slot.canvas,slot.project.shape,true);
}
function layout(t) {
  // Adjacent cards recede in perspective. Extra copies disappear before wrapping.
  const height=$('stage').clientHeight;
  const mobile=small.matches,short=height<=585;
  const spread=mobile&&!short
    ? Math.min(.225*height, .5*$('wheel').getBoundingClientRect().height+.051*height)
    : (mobile?.38:.406)*height;
  const mid=mobile?(short?0:.12):.19;
  slots.forEach(({a},i)=>{
    const d=wrap(i-t+count/2,count)-count/2,k=Math.abs(d),sign=Math.sign(d);
    const fold=clamp(k),far=clamp(k-1);
    const y=sign*(spread*fold + (k>1?height*(mobile?.03:.049)*(k-1):0));
    const tilt=sign*(fold*(mobile?85:83)-(mobile?0:far*4));
    const size=1-.14*fold-.085*far;
    const opacity=(1-(1-mid)*fold)*(1-(mobile&&height<735?1:.6)*far)*clamp((2.72-k)*1.5);
    a.style.visibility=opacity<.002?'hidden':'visible';
    a.style.opacity=opacity;
    a.style.zIndex=String(300-Math.round(k*100));
    a.style.transform='translateY('+y+'px) perspective(880px) rotateX('+tilt+'deg) scale('+size+')';
  });
}
function request(){ if(!raf&&!document.hidden)raf=requestAnimationFrame(tick) }
function tick(time) {
  raf=0;
  const dt=Math.min(80,time-(lastTick||time-16));lastTick=time;
  if(duration) {
    const t=clamp((time-startTime)/duration);
    at=startPos+(destination-startPos)*(1-(1-t)**3.55);
    if(t===1) {duration=0;at=destination}
    layout(at);
  }
  const dx=tx-px,dy=ty-py;
  const delta=Math.abs(dx)+Math.abs(dy);
  const k=1-Math.exp(-dt/150);
  px+=dx*k;py+=dy*k;
  if(delta>.001)studio?.drawHills(px,py);
  if (!inPanel && studio) {
    const morphing=studio.blend(time),s=active();
    studio.image(s.canvas,s.project.shape,true,px,py);
    if(morphing)request();
  } else if(current==='journey'){
    journey?.draw(time);
  } else if(current==='projects' && studio && !small.matches){
    const changing=studio.blend(time,640);
    studio.image($('preview-art'),studio.mode,true,0,0,true);
    if(changing)request();
  }
  if(duration||delta>.001)request();
}
function spin(target,snap=false){
  destination=target;
  const d=Math.abs(destination-at);
  if(wrap(destination,count)!==selected)select(destination,snap);
  startTime=performance.now();startPos=at;
  duration=snap||reduce.matches||d<.005?0:Math.min(860,480+220*d);
  if(!duration){at=destination;layout(at)}
  request();
}
function goTo(i,instant=false){
  const offset=wrap(i-destination);
  spin(destination+(offset>total/2?offset-total:offset),instant);
}
function change(step) { if(!inPanel && total>1) spin(destination+step) }
$('theme').onclick=()=>{
  const light=document.documentElement.dataset.theme!=='light';
  theme(light);
  roleArt?.refresh();
  if(!studio)return;
  studio.setTheme(light);
  for(const {canvas,project} of slots)studio.image(canvas,project.shape);
  resize();
};
function resize(){
  layout(at);
  const el=$('dunes').parentNode;
  studio?.setBackground($('haze'),$('dunes'),el.clientWidth,el.clientHeight);
  if(current==='journey')journey?.resize();
  request();
}
select(0);
resize();
if('ResizeObserver' in window) new ResizeObserver(resize).observe($('stage'));
else window.addEventListener('resize',resize);
reduce.addEventListener('change',()=>{
  if(current==='journey'){journey.resize();return}
  tx=ty=0; select(destination,true);spin(destination,true);
  if(current==='projects')preview(previewed,true);
});
small.addEventListener('change',()=>{
  if(current==='projects')preview(previewed,true);
});
document.addEventListener('visibilitychange',request);
document.addEventListener('pointermove',e=>{
  if(reduce.matches||e.pointerType==='touch'||inPanel)return;
  tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;
  const box=$('wheel').getBoundingClientRect(),x=(e.clientX-box.left)/box.width-.5,y=(e.clientY-box.top)/box.height-.5;
  $('wheel').style.setProperty('--rx',Math.max(-4,Math.min(4,-y*8))+'deg');
  $('wheel').style.setProperty('--ry',Math.max(-4,Math.min(4,x*8))+'deg');
  request();
},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>{tx=ty=0;request()});
window.addEventListener('wheel',e=>{
  if(inPanel||e.ctrlKey||e.metaKey||dragging)return;
  const d=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX;
  if(!d)return;
  const stamp=performance.now(),sign=Math.sign(d);
  const newGesture=stamp-previousWheel>135 || previousSign!==sign;
  previousWheel=stamp;previousSign=sign;
  if(newGesture)wheelAmount=0;
  if(stamp<wheelLock)return;
  wheelAmount+=Math.abs(d)*(e.deltaMode?35:1);
  if(wheelAmount>=26){wheelAmount=0;wheelLock=stamp+530;change(sign)}
},{passive:true});
$('gallery').addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||e.target.closest('button')||inPanel)return;
  dragging={id:e.pointerId,y:e.clientY,position:at,when:performance.now(),travel:0};duration=0;
});
window.addEventListener('pointermove',e=>{
  if(!dragging||dragging.id!==e.pointerId)return;
  const d=dragging.y-e.clientY;
  if(Math.abs(d)<7 && !dragging.travel)return;
  dragging.travel=d;
  if(!reduce.matches){
    at=dragging.position+Math.max(-1,Math.min(1,d/(innerHeight*.34)));
    layout(at);
  }
},{passive:true});
function endDrag(e) {
  if(!dragging||dragging.id!==e.pointerId)return;
  const {travel,position,when}=dragging;dragging=null;
  if(!travel){spin(destination);return}
  suppressUntil=performance.now()+300;
  const advance=e.type!=='pointercancel'&&(Math.abs(travel)>45 || (Math.abs(travel)>13 && performance.now()-when<230));
  spin(advance?Math.round(position)+Math.sign(travel):Math.round(position));
}
window.addEventListener('pointerup',endDrag);
window.addEventListener('pointercancel',endDrag);

const email='2006ijlee@gmail.com';
function contact(open){
  if($('links').hidden===!open)return;
  $('links').hidden=!open;
  $('commands').classList.toggle('expanded',open);
  const trigger=$('contact');
  trigger.setAttribute('aria-expanded',String(open));
  trigger.setAttribute('aria-label',open?'Close contact options':'Contact');
  trigger.querySelector('use').setAttribute('href',open?'#close':'#message');
  $('email-text').textContent=email;
  fade(trigger,[{transform:'scale(.93) rotate(-12deg)'},{transform:'scale(1) rotate(0deg)'}],390);
}
$('contact').onclick=()=>contact($('links').hidden);
let messageTimer=0;
$('copy-mail').onclick=async()=>{
  clearTimeout(messageTimer);
  const message=$('email-text');
  try {
    await navigator.clipboard.writeText(email);
    message.textContent='Email copied';
  } catch {
    const range=document.createRange();range.selectNodeContents(message);
    const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
    $('copy-mail').title='Use Ctrl+C or ⌘C to copy the selected email';
  }
  messageTimer=setTimeout(()=>{message.textContent=email},2300);
};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#commands'))contact(false)});
const profile={
  about:{title:'About me',intro:'I’m Injun Lee, a software engineer.',text:[
    'I enjoy daydreaming and brainstorming ideas. Software engineering is attractive as it lets me bring these ideas into reality.',
    'I also enjoy reading books, taking walks, and listening to classical music.',
    'Here are two of my favorite classical music pieces.'
  ]},
  skills:{title:'Skills',items:[
    ['AI agents','MCP servers and gateways, multi-agent orchestration, agent skill design','doze'],
    ['Applied AI','Speech-to-text pipelines, model routing, LLM evaluation and benchmarking','dictation'],
    ['Machine learning','Federated learning, Byzantine-robust aggregation, PyTorch','sbsd'],
    ['Languages','Python, TypeScript, JavaScript, Java, SQL, PowerShell'],
    ['Software engineering','API integration, Git, Docker, pytest, test-driven development']
  ]},
  journey:{title:'My journey'}
};
function buildProfile(id) {
  const p=profile[id],content=document.createDocumentFragment();
  content.append(make('h2','',p.title));
  if(p.intro)content.append(make('p','question',p.intro));
  if(p.text)for(const paragraph of p.text)content.append(make('p','',paragraph));
  if(p.items){
    const list=make('dl',id==='skills'?'skill-list':'');
    for(const [title,text,projectId] of p.items){
      const pair=make('div');
      pair.append(make('dt','',title),make('dd','',text));
      const example=projects[byId.get(projectId)];
      if(example){
        const reference=make('dd','skill-example');
        const a=link('project/'+example.id,'','example-link');
        a.setAttribute('aria-label','View the '+example.name+' project');
        a.append(icon('nav-projects'),make('span','',example.name));
        reference.append(a);
        pair.append(reference);
      }
      list.append(pair);
    }
    content.append(list);
  }
  const links=make('div','section-links');
  for(const [key,val] of Object.entries(profile))if(key!==id)links.append(link(key,val.title));
  if(id==='about'){
    const resume=make('a','button','Resume (PDF)');
    resume.href='Injun-Lee-Resume.pdf';resume.target='_blank';resume.rel='noopener';
    links.prepend(resume);
  }
  content.append(links);
  return content;
}
let previewed, indexScroll=0, skillsScroll=0;
function preview(p,instant=false){
  if(!p || (previewed===p&&!instant))return;
  previewed=p;
  $('showcase').href='#project/'+p.id;
  $('preview-title').textContent=p.name;
  $('preview-type').textContent=p.kind+' · '+p.focus;
  if(!small.matches&&studio){
    studio.change(p.shape,performance.now(),instant||reduce.matches);
    request();
  }
}
function buildIndex(){
  const nodes=document.createDocumentFragment();
  nodes.append(make('h2','','Selected projects'));
  for(const [name,entries] of groups){
    const section=make('section','project-group');
    const heading=make('h3','',name);
    section.append(heading);
    for(const p of entries){
      const a=link('project/'+p.id,'','row'),desc=make('span','description');
      desc.append(make('strong','',p.name),make('small','',p.summary));
      a.append(cover(p,false),desc,icon('forward-icon','enter'));
      a.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')preview(p)});
      a.addEventListener('focus',()=>preview(p));
      section.append(a);
    }
    nodes.append(section);
  }
  return nodes;
}
function buildProject(p,i){
  const nodes=document.createDocumentFragment();
  const fromSkills=fromPage==='skills';
  const all=link(fromSkills?'skills':'projects','','index-return');
  all.append(icon('back-icon'),make('span','',fromSkills?'Back to skills':'All projects'));
  nodes.append(all);
  nodes.append(make('h2','',p.name));
  const hero=make('div','hero-art');hero.append(cover(p,false));nodes.append(hero);
  nodes.append(make('p','question',p.question));
  const meta=make('div','project-meta');
  meta.append(make('p','meta',p.kind+' · '+p.topics));
  if(p.repo){
    const source=make('a','source');
    source.href=p.repo;source.target='_blank';source.rel='noopener noreferrer';
    source.setAttribute('aria-label','View '+p.name+' on GitHub (opens in a new tab)');
    source.append(icon('github'),make('span','','View on GitHub'));
    meta.append(source);
  }
  nodes.append(meta);
  for(const [title,paragraphs,stats] of p.sections){
    const chapter=make('section');chapter.append(make('h3','',title));
    for(const text of paragraphs)chapter.append(make('p','',text));
    if(stats) {
      const table=make('table'); table.append(make('caption','',stats.caption));
      const body=make('tbody');
      for(const [model,score] of stats.rows) {
        const row=make('tr',model===p.name?'highlight':'');
        row.append(make('td','',model),make('td','',score));body.append(row);
      }
      table.append(body);chapter.append(table);
    }
    nodes.append(chapter);
  }
  const next=projects[(i+1)%projects.length];
  const foot=make('div','section-links');
  const indexLink=link('projects','','button square hint');
  indexLink.setAttribute('aria-label','All projects');
  indexLink.append(icon('nav-projects'));
  const nextLink=link('project/'+next.id,'','next-project');
  nextLink.append(make('span','','Next · '+next.name),icon('forward-icon'));
  foot.append(indexLink,nextLink);
  nodes.append(foot);
  return nodes;
}
function remember() {
  const snapshot=current==='journey'?journey?.state():undefined;
  try{history.replaceState({index:wrap(destination),scroll:reader.scrollTop,previous:fromPage,journey:snapshot},'',location.href)}catch{}
}
function route(target,options={}) {
  const old=current, wasPanel=inPanel, restoring=options.restore;
  const index=target.startsWith('project/')?byId.get(target.slice(8)):undefined;
  const study=projects[index],cardIndex=featured.indexOf(study);
  if(target.startsWith('project/')&&!study){
    target='projects';
    if(restoring)history.replaceState(history.state,'','#projects');
  }
  if(!(target==='projects' || Object.hasOwn(profile,target) || study))target='';
  if(target===current&&!options.initial) {
    if(current==='journey')journey.reset();
    else if(current)reader.scrollTo({top:0,behavior:reduce.matches?'instant':'smooth'});
    else if(options.state?.index!=null)goTo(options.state.index,true);
    return;
  }
  if(old==='projects')indexScroll=reader.scrollTop;
  if(old==='skills')skillsScroll=reader.scrollTop;
  const returning=target==='projects'&&old.startsWith('project/');
  if(!restoring){
    remember();fromPage=old;
    try{history.pushState({index:cardIndex<0?wrap(destination):cardIndex,previous:old},'','#'+(target||'home'))}catch{}
  } else fromPage=options.state?.previous ?? null;
  current=target;inPanel=!!target;clearTimeout(hideTimer);
  const travelling=target==='journey',wasJourney=old==='journey';
  if(old==='about')music?.hide();
  document.body.classList.toggle('about',target==='about');
  if(wasJourney)journey.hide();
  document.body.classList.toggle('travelling',travelling);
  contact(false);
  dragging=null;
  $('gallery').inert=inPanel;
  if(cardIndex>=0)goTo(cardIndex,true);
  else if(restoring&&options.state?.index!=null)goTo(options.state.index,true);
  // The list borrows the particle canvas animator while the wheel is hidden.
  if(old==='projects'||wasJourney)studio?.change(active().project.shape,performance.now(),true);
  if(target==='projects'){
    preview(returning?projects[byId.get(old.slice(8))]:active().project,true);
  }
  $('showcase').hidden=target!=='projects';
  document.body.classList.toggle('browsing',target==='projects');
  document.body.classList.toggle('reading',!!study);
  const heading=study?.name || profile[target]?.title || 'Selected projects';
  document.title=inPanel?heading+' — Injun Lee':title;
  document.querySelectorAll('header nav a').forEach(a=>{
    if(inPanel&&a.hash==='#'+(study?'projects':target))a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  $('detail-actions').hidden=!study;
  if(study||old.startsWith('project/')){
    $('headline').textContent=study?.name||launchTitle;
    $('role').textContent=study?study.kind+' · '+study.focus:launchRole;
    fade($('byline'),[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],520);
  }
  paper.getAnimations?.().forEach(a=>a.cancel());
  const card=$('wheel').getBoundingClientRect();
  const box=()=>{const rect=paper.getBoundingClientRect();
    const x=card.x+card.width/2-rect.x-rect.width/2,y=card.y+card.height/2-rect.y-rect.height/2;
    return 'translate('+x+'px,'+y+'px) scale('+(card.width/rect.width)+','+(card.height/rect.height)+')'};
  document.body.classList.toggle('showing',inPanel&&!travelling);
  roleArt?.setActive(!inPanel);
  if(travelling){
    panel.hidden=true;panel.inert=true;
    $('gallery').style.visibility='hidden';
    if(!journey)journey=createJourney();
    journey.show(options.state?.journey);
    resize();
    if(!options.initial)fade($('timeline'),[{opacity:0},{opacity:1}],420);
    return;
  }
  if(wasJourney)resize();
  if(inPanel) {
    panel.hidden=false;panel.inert=false;
    paper.classList.toggle('pinned-heading',!!study||target==='projects'||target==='skills');
    paper.classList.toggle('case-study',!!study);
    reader.replaceChildren(study?buildProject(study,index):target==='projects'?buildIndex():buildProfile(target));
    if(target==='about'){
      music??=createMusicRoom();
      music.show();
    }
    reader.setAttribute('aria-label',heading);
    const backToSkills=target==='skills'&&old.startsWith('project/');
    reader.scrollTop=options.state?.scroll ?? (returning?indexScroll:backToSkills?skillsScroll:0);
    if(!wasPanel && !options.initial){
      fade(paper,[{opacity:.22,transform:box()},{opacity:1,transform:'none'}],640);
    }
    fade(reader,[{opacity:0,transform:'translateY(15px)'},{opacity:1,transform:'translateY(0)'}],460,wasPanel?0:140);
    $('gallery').style.visibility='hidden';
    $('dismiss').focus({preventScroll:true});
  } else {
    $('gallery').style.visibility='';
    if(wasPanel){
      panel.inert=true;
      if(!wasJourney)fade(paper,[{transform:'none',opacity:1},{transform:box(),opacity:0}],415);
      fade($('gallery'),[{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],515,75);
      if(reduce.matches||wasJourney)panel.hidden=true;
      else hideTimer=setTimeout(()=>{if(!inPanel)panel.hidden=true},400);
      if(old==='about')$('profile-link').focus({preventScroll:true});
      else if(old==='skills'||old==='journey')document.querySelector('nav a[href="#'+old+'"]').focus({preventScroll:true});
      else active().a.focus({preventScroll:true});
    }
    request();
  }
}
function closePanel(){
  if(inPanel)route('home');
}
$('dismiss').onclick=closePanel;
$('back').onclick=()=>{
  if(history.state && typeof history.state.previous==='string')history.back();
  else closePanel();
};
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a||e.button!==0||e.shiftKey||e.ctrlKey||e.altKey||e.metaKey)return;
  e.preventDefault();
  if(a.classList.contains('slot') && (performance.now()<suppressUntil||a!==active().a))return;
  route(a.hash.slice(1));
});
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='Escape'){
    if(!$('links').hidden){contact(false);$('contact').focus()}
    else if(current==='about'&&music?.escape())return;
    else if(current==='journey'&&journey.escape())return;
    else closePanel();
    return;
  }
  if(current==='journey'){
    if($('links').hidden)journey.key(e);
    return;
  }
  if(inPanel) {
    if(e.key==='Tab' && small.matches) {
      const els=Array.from(panel.querySelectorAll('a,button,input,[tabindex="0"]')).filter(el=>el.getClientRects().length);
      const last=els[els.length-1];
      if(e.shiftKey && document.activeElement===els[0]){e.preventDefault();last.focus()}
      else if(!e.shiftKey && document.activeElement===last){e.preventDefault();els[0].focus()}
    }
    if(document.activeElement===$('dismiss') && ['ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(e.key)){
      reader.focus({preventScroll:true});
      e.preventDefault();
      const value={Home:0,End:reader.scrollHeight,PageDown:reader.scrollTop+reader.clientHeight*.85,PageUp:reader.scrollTop-reader.clientHeight*.85,ArrowDown:reader.scrollTop+64,ArrowUp:reader.scrollTop-64};
      reader.scrollTo({top:value[e.key],behavior:reduce.matches?'instant':'smooth'});
    }
    return;
  }
  if(['ArrowDown','ArrowRight','ArrowUp','ArrowLeft','PageUp','PageDown','End','Home'].includes(e.key)){
    e.preventDefault();
    if(e.key==='Home')goTo(0);
    else if(e.key==='End')goTo(total-1);
    else change(['ArrowUp','ArrowLeft','PageUp'].includes(e.key)?-1:1);
  }
});
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('popstate',e=>route(location.hash.slice(1),{restore:true,state:e.state}));
route(location.hash.slice(1),{restore:true,state:history.state,initial:true});
