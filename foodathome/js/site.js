/* food@home shared behaviour: button hover, header, reveal on scroll, mobile menu */
// refresh always starts at the top: no remembered scroll, no #section left in the address. Links and Back work as before.
(function(){
  const n=performance.getEntriesByType('navigation')[0];if(!n||n.type!=='reload')return;
  history.scrollRestoration='manual';
  if(location.hash)history.replaceState(null,'',location.pathname+location.search);
  let touched=false;const mark=()=>{touched=true;};
  ['wheel','touchstart','keydown','pointerdown'].forEach(t=>addEventListener(t,mark,{once:true,passive:true}));
  const top=()=>{if(!touched)scrollTo({top:0,behavior:'instant'});};
  top();addEventListener('load',()=>{top();requestAnimationFrame(top);setTimeout(()=>{history.scrollRestoration='auto';},300);});
})();
// hover fill: start the circle where the pointer comes in
(function(){
  const fxo=e=>{const b=e.target.closest&&e.target.closest('.fx');if(!b||(e.relatedTarget&&b.contains(e.relatedTarget)))return;
    const r=b.getBoundingClientRect(),w=r.width,h=r.height,x=e.clientX-r.left,y=e.clientY-r.top;
    const d=2*Math.max(Math.hypot(x,y),Math.hypot(w-x,y),Math.hypot(x,h-y),Math.hypot(w-x,h-y));
    b.style.setProperty('--ox',x+'px');b.style.setProperty('--oy',y+'px');b.style.setProperty('--od',Math.ceil(d)+'px');};
  document.addEventListener('pointerover',fxo,true);document.addEventListener('pointerout',fxo,true);
})();

// header: returns at the top, with hover disabled on the meals page
(function(){
  const h=document.querySelector('.header');if(!h)return;let last=scrollY,near=false;
  const phone=matchMedia('(max-width:900px)'),keep=()=>phone.matches&&!h.hasAttribute('data-no-edge-reveal')&&!h.hasAttribute('data-scroll-away'); // phones: the red menu stays (no mouse to call it back)
  const upd=()=>{const y=scrollY;if(near||y<10||keep())h.classList.remove('hide');else if(Math.abs(y-last)>4)h.classList.add('hide');last=y;};
  addEventListener('scroll',upd,{passive:true});
  if(!h.hasAttribute('data-no-edge-reveal')&&!document.querySelector('.barmenu'))addEventListener('mousemove',e=>{const n=e.clientY<90;if(n!==near){near=n;upd();}});
})();

const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}}),{threshold:.15});
document.querySelectorAll('.rv').forEach((el,i)=>{el.style.transitionDelay=(el.classList.contains('ecard')?(i%3)*120:0)+'ms';io.observe(el);});

// mobile menu
(function(){
  const b=document.querySelector('.burger'),m=document.getElementById('mnav');if(!b||!m)return;
  b.addEventListener('click',()=>{const o=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',o);m.hidden=!o;document.body.style.overflow=o?'hidden':'';});
  m.addEventListener('click',e=>{if(e.target.closest('a')){b.setAttribute('aria-expanded','false');m.hidden=true;document.body.style.overflow='';}});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!m.hidden){b.click();b.focus();}});
})();

// burger in the sticky section bar (Meals, Events): drops the main red menu while the header is scrolled away.
// Desktop: the header slides in and the bar moves under it. Phones: the header comes with the full menu open.
(function(){
  const bs=[...document.querySelectorAll('.barmenu')],h=document.querySelector('.header'),mb=h&&h.querySelector('.burger'),bar=document.querySelector('.ptabs');
  if(!bs.length||!mb||!bar)return;
  const R=document.documentElement,phone=matchMedia('(max-width:900px)');let open=false,from=0,last=null;
  const set=(o,focus)=>{if(o===open)return;open=o;R.classList.toggle('menu-down',o);bs.forEach(b=>{b.setAttribute('aria-expanded',String(o));});
    if(o){from=scrollY;}else if(focus&&last)last.focus({preventScroll:true});};
  const stuck=()=>{const on=!phone.matches&&(open||bar.getBoundingClientRect().top<=1);bar.classList.toggle('is-stuck',on);};
  bs.forEach(b=>b.addEventListener('click',()=>{last=b;
    if(phone.matches){set(true);if(mb.getAttribute('aria-expanded')!=='true')mb.click();mb.focus({preventScroll:true});}
    else set(!open);}));
  // phones: closing the full menu sends the header away again
  new MutationObserver(()=>{if(open&&phone.matches&&mb.getAttribute('aria-expanded')!=='true')set(false,true);}).observe(mb,{attributes:true,attributeFilter:['aria-expanded']});
  addEventListener('keydown',e=>{if(e.key!=='Escape'||!open)return;if(phone.matches)mb.click();else set(false,true);});
  document.addEventListener('pointerdown',e=>{if(open&&!phone.matches&&!e.target.closest('.header,.barmenu'))set(false);});
  addEventListener('scroll',()=>{if(open&&!phone.matches&&Math.abs(scrollY-from)>80)set(false);stuck();},{passive:true});
  addEventListener('resize',stuck);
  phone.addEventListener('change',()=>{if(mb.getAttribute('aria-expanded')==='true')mb.click();set(false);stuck();});
  stuck();
})();

// smooth wheel scrolling on desktop: the page glides to the wheel target, so scroll-driven animations move smoothly too
(function(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  const H=document.documentElement;let target=scrollY,cur=scrollY,raf=0;
  const max=()=>H.scrollHeight-innerHeight;
  const locked=()=>H.classList.contains('intro')||getComputedStyle(document.body).overflowY==='hidden'||getComputedStyle(H).overflowY==='hidden';
  const inner=el=>{for(;el&&el!==document.body&&el!==H;el=el.parentElement){const o=getComputedStyle(el).overflowY;if((o==='auto'||o==='scroll')&&el.scrollHeight>el.clientHeight)return true;}return false;};
  const stop=()=>{cancelAnimationFrame(raf);raf=0;target=cur=scrollY;};
  function step(){cur+=(target-cur)*.1;const done=Math.abs(target-cur)<.5;if(done)cur=target;
    scrollTo({top:cur,behavior:'instant'});raf=done?0:requestAnimationFrame(step);}
  addEventListener('wheel',e=>{
    if(e.ctrlKey||locked()||inner(e.target)||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
    e.preventDefault();
    if(!raf){cur=target=scrollY;}
    const d=e.deltaMode===1?e.deltaY*40:e.deltaMode===2?e.deltaY*innerHeight:e.deltaY;
    target=Math.max(0,Math.min(max(),target+d));
    if(!raf)raf=requestAnimationFrame(step);
  },{passive:false});
  addEventListener('keydown',stop);addEventListener('pointerdown',stop);
  addEventListener('click',e=>{if(e.target.closest('a[href^="#"]'))stop();});
})();

// Floating WhatsApp button: switches to Back to top at the footer on Meals, Events and Schools.
(function(){
  const a=document.createElement('a');
  
  const waIcon='<img src="img/wa.svg" alt="">';
  const upIcon='<svg viewBox="0 0 26 26" width="26" height="26" fill="none" aria-hidden="true" focusable="false"><g transform="rotate(-90 13 13)" stroke="currentColor" stroke-width="1.69"><path d="M1.95 13H22.75"/><path d="M15.6 5.525C16.4667 9.20833 19.0667 11.7 23.4 13C19.0667 14.3 16.4667 16.7917 15.6 20.475"/></g></svg>';
  a.className='wafab';
  a.rel='noopener';
  document.body.appendChild(a);
  const footer=document.querySelector('footer.f7'),order=document.getElementById('yourorder'),divider=footer?.querySelector('.fdiv'),menuPage=!!order||document.body.matches('.event-page,.schools');
  let isTop;
  const upd=()=>{
    const bounds=footer?.getBoundingClientRect();
    const inFooter=bounds && bounds.top<innerHeight && bounds.bottom>0;
    const ob=order?.getBoundingClientRect(),inOrder=ob && ob.height>0 && ob.top<innerHeight && ob.bottom>0;
    const top=Boolean(menuPage&&inFooter&&divider);
    const line=top?divider.getBoundingClientRect():null;
    const center=line?line.top+line.height/2:0;
    if(top)a.style.setProperty('--footer-line-y',center+'px');
    const radius=a.offsetHeight/2;
    const show=top?(center>=radius&&center<=innerHeight-radius):(scrollY>innerHeight*.8&&!inFooter&&!inOrder);
    if(isTop!==top){
      isTop=top;
      a.classList.toggle('to-top',top);
      if(top)a.href='#top';else a.removeAttribute('href');
      a.setAttribute('aria-label',top?'Back to top':'Order on WhatsApp');
      a.innerHTML=top?upIcon:waIcon;
    }
    a.classList.toggle('on',show);
    a.tabIndex=show?0:-1;
    a.setAttribute('aria-hidden',String(!show));
  };
  a.addEventListener('click',e=>{
    if(!isTop)return;
    e.preventDefault();
    window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  });
  upd();addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd,{passive:true});
})();

// staggered reveal (21.12): items of a group rise in one after another once the group is on screen; each group plays once.
// Phones also get it for the home cards and the menu grid (on desktop those already move with scroll).
(function(){
  if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const phone=matchMedia('(max-width:900px)').matches;
  const G=[['.phead .facts','li'],['.cats','.cat'],['.ptabs.c','.cat,.event-tab-price'],['.ptabs.y','.cat'],['#ptabs .pcats',':scope>*'],
    ['.lists ul','li'],['.week dl','.day'],['.exgs','.exgn'],['.pkgs',':scope>*']];
  // phones: cards are tall, so each card rises when it reaches the screen itself (cards arriving together still go one by one)
  const C=phone?['#meals .cards .card','#events .ecards .ecard','#reviews .cards .card','.mgrid .mcard','.exgrid .excard']:['.mgrid .mcard','.exgrid .excard'];   // desktop home cards move with scroll instead
  const ci=new IntersectionObserver(es=>{let n=0;es.forEach(e=>{if(e.isIntersecting){e.target.style.setProperty('--i',n++);e.target.classList.add('in');ci.unobserve(e.target);}});},{threshold:.2});
  document.querySelectorAll(C.join(',')||'#none').forEach(c=>{c.classList.add('si','sc');ci.observe(c);});
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{rootMargin:'0px 0px -12% 0px'});
  G.forEach(([g,it])=>document.querySelectorAll(g).forEach(box=>{
    const items=[...box.querySelectorAll(it)];if(!items.length)return;
    if(box.getBoundingClientRect().top<innerHeight)box.style.setProperty('--b','.25s');   // first screen: after the heading
    items.forEach((el,i)=>{el.classList.add('si');el.style.setProperty('--i',Math.min(i,7));});
    if(box.classList.contains('rv')){box.classList.remove('rv');box.style.transition='none';}   // the items move one by one, not the whole block
    box.classList.add('stg');io.observe(box);
  }));
})();

// Event catering: the sticky section tabs mark the section on screen (21.12)
(function(){
  const tabs=[...document.querySelectorAll('.ptabs.c a[href^="#"]')];if(!tabs.length)return;
  const secs=tabs.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const upd=()=>{const y=innerHeight*.35;let cur=secs[0];secs.forEach(s=>{if(s.getBoundingClientRect().top<=y)cur=s;});
    tabs.forEach(a=>{const on=a.getAttribute('href')==='#'+cur.id;if(on)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');
      if(on&&a.parentNode.scrollWidth>a.parentNode.clientWidth){const p=a.parentNode,l=a.offsetLeft-(p.clientWidth-a.offsetWidth)/2;if(Math.abs(p.scrollLeft-l)>8)p.scrollTo({left:l,behavior:'smooth'});}});};
  addEventListener('scroll',()=>requestAnimationFrame(upd),{passive:true});upd();
})();

// phones: jump from the section menu. The page does not fly through every section: it appears just before (or after) the chosen one
// and glides the last bit. The cards on the way and in the section are already shown and their photos are requested at once.
window.sectionJump=function(el){
  const H=document.documentElement,calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  H.classList.add('jumping');
  const end=el.getBoundingClientRect().bottom;
  document.querySelectorAll('.rv,.si.sc,.stg').forEach(x=>{if(x.classList.contains('in')||x.getBoundingClientRect().top>=end)return;
    x.classList.add('in');if(x.matches('.si'))x.classList.add('still');x.querySelectorAll('.si').forEach(c=>{if(!c.matches('.sc'))c.classList.add('still');});});
  [...el.querySelectorAll('img[loading="lazy"]')].slice(0,6).forEach(i=>{i.loading='eager';});
  const y=Math.max(0,Math.min(el.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(el).scrollMarginTop||0),H.scrollHeight-innerHeight));
  const step=innerHeight*.45,d=y-scrollY;
  if(!calm&&Math.abs(d)>step)scrollTo({top:y-Math.sign(d)*step,behavior:'instant'});
  requestAnimationFrame(()=>requestAnimationFrame(()=>{scrollTo({top:y,behavior:calm?'instant':'smooth'});}));
  clearTimeout(window.sectionJump.t);window.sectionJump.t=setTimeout(()=>H.classList.remove('jumping'),1200);
};

// iPhone: Safari colours its bottom bar from what is pinned to the bottom edge and may keep the colour of an earlier screen.
// While the footer is at the edge, a thin strip of the footer colour is pinned there (invisible on the footer itself).
(function(){
  const footer=document.querySelector('footer.f7');if(!footer)return;
  const s=document.createElement('div');s.className='foot-tint';s.hidden=true;s.setAttribute('aria-hidden','true');document.body.appendChild(s);
  // home: the red first screen is pinned too and would colour the bar red, so the strip is there as well until scrolling starts;
  // once it goes away, Safari drops the colour and the bar is clear until the footer.
  const hero=document.querySelector('.stage');
  const menu=document.getElementById('mnav'),open=()=>!!menu&&!menu.hidden;
  const upd=()=>{const h=open()||!(footer.getBoundingClientRect().top<innerHeight-12||hero&&scrollY<=4);if(s.hidden!==h)s.hidden=h;};
  upd();addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd,{passive:true});
  // open menu: Safari keeps the old bar colour if the strip only disappears, so a moment later a new strip in the menu colour is put on top;
  // it also reaches below the edge, under the bar. Closing goes the same way back.
  if(menu){let t=0,m=null;new MutationObserver(()=>{
    clearTimeout(t);if(m){m.remove();m=null;}s.hidden=true;
    t=setTimeout(()=>{if(!open()){upd();return;}m=document.createElement('div');m.className='menu-tint';m.setAttribute('aria-hidden','true');m.style.background=getComputedStyle(menu).backgroundColor;document.body.appendChild(m);},80);
  }).observe(menu,{attributes:true,attributeFilter:['hidden']});}
})();
// iPhone: while a dish card is open, Safari's top and bottom bars are dimmed like the page behind the card.
// Safari paints its bars from elements pinned to the screen edges, but ignores the card's backdrop, so two thin strips
// inside the card carry the already dimmed page colour of each edge.
(function(){
  if(!window.HTMLDialogElement)return;
  const DIM=[20,6,8],A=.6; // same as .dlg::backdrop
  const edge=y=>{
    for(const e of document.elementsFromPoint(3,y)){
      const c=(getComputedStyle(e).backgroundColor.match(/[\d.]+/g)||[]).map(Number);
      if(c.length>=3&&(c[3]===undefined||c[3]===1))return 'rgb('+DIM.map((d,i)=>Math.round(c[i]*(1-A)+d*A)).join(',')+')';
    }
    return 'rgb('+DIM.join(',')+')';
  };
  const init=()=>document.querySelectorAll('dialog.dlg').forEach(d=>{
    const strip=side=>{const s=document.createElement('i');s.className='bar-dim '+side;s.setAttribute('aria-hidden','true');d.prepend(s);return s;};
    const t=strip('t'),b=strip('b'),open=d.showModal;
    d.showModal=function(){t.style.background=edge(1);b.style.background=edge(innerHeight-2);open.call(d);};
  });
  // on the home page the card comes after this script
  document.readyState==='loading'?document.addEventListener('DOMContentLoaded',init):init();
})();

/* home, Schools & camps: the food belt can be moved by swipe, mouse or trackpad.
   It shifts the time of the drift animation, so the loop has no end and the belt drifts on from where it was let go. */
(function(){
  const belt=document.querySelector('.hs-belt'),run=belt&&belt.querySelector('.hs-run');if(!run||!run.animate)return;
  const anim=()=>{
    let a=run.getAnimations()[0];
    if(!a){a=run.animate([{transform:'none'},{transform:'translateX(-33.3333%)'}],{duration:60000,iterations:Infinity});a.pause();} // reduced motion: no drift, only by hand
    return a;
  };
  let a=null,time=0,vel=0,id=null,x=0,last=0,raf=0,wheelEnd=0;
  const dur=()=>a.effect.getComputedTiming().duration;
  const shift=dx=>{const d=dur();time=((time-dx/(run.offsetWidth/3)*d)%d+d)%d;};
  const begin=()=>{a=anim();time=(a.currentTime||0)%dur();};
  const frame=now=>{
    const dt=Math.min(now-last,40);last=now;
    if(id===null&&!wheelEnd){shift(vel*dt);vel*=Math.pow(.996,dt);}
    a.currentTime=time;                                   // held still under the finger
    if(wheelEnd&&now>wheelEnd)wheelEnd=0;
    raf=id!==null||wheelEnd||Math.abs(vel)>.03?requestAnimationFrame(frame):0;
  };
  const go=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(frame);}};
  let moved=0;
  belt.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    begin();id=e.pointerId;x=e.clientX;vel=0;wheelEnd=0;moved=e.timeStamp;
    if(e.pointerType==='mouse')belt.setPointerCapture(id);
    belt.classList.add('drag');go();
  });
  belt.addEventListener('pointermove',e=>{
    if(e.pointerId!==id)return;
    const dx=e.clientX-x,dt=Math.max(e.timeStamp-moved,1);x=e.clientX;moved=e.timeStamp;
    shift(dx);vel=vel*.6+dx/dt*.4;
  });
  const end=e=>{
    if(e.pointerId!==id)return;
    id=null;belt.classList.remove('drag');
    if(e.type==='pointercancel'||e.timeStamp-moved>80)vel=0; // page scroll, or a stop before letting go
    vel=Math.max(-3,Math.min(3,vel));
  };
  addEventListener('pointerup',end);addEventListener('pointercancel',end);
  belt.addEventListener('wheel',e=>{
    if(e.ctrlKey||Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;
    e.preventDefault();if(!wheelEnd)begin();
    vel=0;shift(-e.deltaX*(e.deltaMode===1?16:1));wheelEnd=performance.now()+120;go();
  },{passive:false});
})();

/* dish windows: opening puts the focus on the window itself, not on the cross, so no ring shows until Tab */
document.addEventListener('DOMContentLoaded',()=>document.querySelectorAll('dialog.dlg').forEach(d=>{const open=d.showModal;d.showModal=function(){open.call(d);d.focus({preventScroll:true});};}));
