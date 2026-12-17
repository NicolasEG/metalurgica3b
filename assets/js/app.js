'use strict';
const $=s=>document.querySelector(s);
const all=s=>Array.from(document.querySelectorAll(s));
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const root=document.documentElement;
function start(){
 if(document.body.classList.contains('loaded'))return;
 document.body.classList.add('loaded');
 $('.preloader')?.classList.add('hide');
}
if($('.preloader')&&!reduced){
 const ready=img=>img?.decode?img.decode().catch(()=>{}):Promise.resolve();
 Promise.all([ready($('.loader-logo img')),ready($('.hero-image img')),new Promise(r=>setTimeout(r,420))]).then(start);
 setTimeout(start,1600);
}else start();
addEventListener('pageshow',e=>{if(e.persisted)start()});
const nav=$('#nav'),menu=$('#menuBtn');
function toggleMenu(open){
 nav.classList.toggle('active',open);
 menu.classList.toggle('active',open);
 menu.setAttribute('aria-expanded',String(open));
 menu.innerHTML='<i class="fa-solid '+(open?'fa-xmark':'fa-bars')+'"></i>';
}
menu?.addEventListener('click',()=>toggleMenu(!nav.classList.contains('active')));
nav?.addEventListener('click',e=>{if(e.target.closest('a'))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav?.classList.contains('active')){toggleMenu(false);menu.focus()}});
let lenis;
function smooth(){
 if(reduced||lenis||typeof Lenis==='undefined')return;
 lenis=new Lenis({duration:1.06,smoothWheel:true,smoothTouch:false});
 const frame=t=>{lenis.raf(t);requestAnimationFrame(frame)};
 requestAnimationFrame(frame)
}
document.querySelector('script[src*="lenis"]')?.addEventListener('load',smooth);
smooth();
all('a[href^="#"]').forEach(link=>link.addEventListener('click',e=>{
 const id=link.hash.slice(1);
 if(!id){e.preventDefault();return}
 const target=document.getElementById(id);
 if(!target)return;
 e.preventDefault();
 if(lenis)lenis.scrollTo(target,{offset:-84});else target.scrollIntoView({behavior:reduced?'instant':'smooth'});
 history.replaceState(null,'','#'+id)
}));
all('img').forEach(img=>{
 if(!img.closest('.hero,header,.preloader')){img.loading='lazy';img.decoding='async'}
});
function once(items,show,margin='0px 0px -5%'){
 if(reduced||!('IntersectionObserver'in window)){items.forEach(show);return}
 const io=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
   if(isIntersecting){io.unobserve(target);show(target)}
 }),{rootMargin:margin});
 items.forEach(el=>io.observe(el))
}
const reveal=all('[data-aos],.section-title,.cta-content,.parallax-content,.work-tools,.work-controls,.contact-card,.input-group,.map-section,.footer-grid>div,.footer-bottom,.machine,.export-image,.about-image,.service-card,.stat,.isel,.fade-up,.fade-left,.fade-right,.zoom-in');
const targets=reveal.filter(el=>!el.closest('dialog')&&!reveal.some(p=>p!==el&&p.contains(el)&&!el.matches('.input-group,.contact-card')));
targets.forEach(el=>{
 const i=Array.from(el.parentElement.children).indexOf(el);
 const delay=Math.min(280,Number(el.dataset.aosDelay)||((i%3)*65));
 el.style.setProperty('--wait',delay+'ms');
 el.classList.add('scroll-in');
});
once(targets,el=>{
 el.classList.add('show','entered');
 if(el.matches('.isel'))el.dataset.shown='true';
});
once(all('.stat h3'),el=>{
 const original=el.textContent.trim(),value=parseInt(original,10);
 if(!value||reduced)return;
 const t=performance.now();
 function update(now){
   const a=Math.min(1,Math.max(0,(now-t)/1300));
   el.textContent=original.replace(/^\d+/,String(Math.round(value*(1-(1-a)**3))));
   if(a<1)requestAnimationFrame(update)
 }
 requestAnimationFrame(update)
});
const header=$('#header'),wa=$('.whatsapp'),hero=$('.hero-image'),progress=document.createElement('div');
progress.className='scroll-progress';progress.setAttribute('aria-hidden','true');document.body.append(progress);
const sections=all('section[id]'),links=all('#nav a[href^="#"]'),layers=all('.depth');
let queued=false,resize=true,range=1,active,scrolled,visible,last=-1;
function paint(){
 queued=false;
 const y=Math.max(0,scrollY),h=innerHeight;
 if(last===y&&!resize)return;
 if(resize)range=Math.max(1,root.scrollHeight-h);
 const bounds=sections.map(s=>s.getBoundingClientRect());
 const current=bounds.findIndex(b=>b.top<=150&&b.bottom>150);
 const frames=reduced?[]:layers.map(el=>el.parentElement.getBoundingClientRect());
 const cover=hero?.getBoundingClientRect();
 if(scrolled!==(y>60)){scrolled=y>60;header?.classList.toggle('scrolled',scrolled)}
 if(visible!==(y>500)){visible=y>500;wa?.classList.toggle('is-up',visible)}
 if(current!==active&&links.length){
   active=current;
   all('#nav a').forEach(a=>a.classList.toggle('active',current<0?a.getAttribute('href')==='index.html':a.hash==='#'+sections[current].id))
 }
 progress.style.transform='scaleX('+Math.min(1,y/range)+')';
 if(!reduced&&hero&&(resize||y<cover.height||last<cover.height))hero.style.translate='0 '+Math.min(cover.height,y)*.17+'px';
 frames.forEach((b,i)=>{
   if(b.bottom<0||b.top>h)return;
   const progress=(h-b.top)/(h+b.height)-.5;
   layers[i].style.transform='translate3d(0,'+(progress*b.height*.34).toFixed(2)+'px,0)'
 });
 last=y;resize=false
}
function queue(){if(!queued){queued=true;requestAnimationFrame(paint)}}
function measure(){resize=true;queue()}
addEventListener('scroll',queue,{passive:true});addEventListener('resize',measure);addEventListener('load',measure);
if('ResizeObserver'in window)new ResizeObserver(measure).observe(document.body);
paint();
if(!reduced&&matchMedia('(hover:hover) and (pointer:fine)').matches){
 all('.service-card').forEach(card=>{
   let frame=0,x,y;
   card.addEventListener('pointermove',e=>{
     x=e.clientX;y=e.clientY;
     if(!frame)frame=requestAnimationFrame(()=>{
       frame=0;
       const b=card.getBoundingClientRect();
       card.style.transform='perspective(950px) rotateX('+((.5-(y-b.top)/b.height)*9)+'deg) rotateY('+(((x-b.left)/b.width-.5)*9)+'deg) translateY(-10px)'
     })
   });
   card.addEventListener('pointerleave',()=>{cancelAnimationFrame(frame);frame=0;card.style.transform=''})
 })
}

const buttons = document.querySelectorAll(
    ".btn-primary,.btn-secondary,.btn-header"
);

buttons.forEach(button => {

    button.addEventListener("click", function (e) {

        const oldRipple = this.querySelector(".ripple");

        if (oldRipple) {

            oldRipple.remove();

        }

        const circle = document.createElement("span");

        const diameter = Math.max(
            this.clientWidth,
            this.clientHeight
        );

        const radius = diameter / 2;

        circle.style.width = diameter + "px";
        circle.style.height = diameter + "px";

        circle.style.left =
            e.clientX -
            this.getBoundingClientRect().left -
            radius + "px";

        circle.style.top =
            e.clientY -
            this.getBoundingClientRect().top -
            radius + "px";

        circle.classList.add("ripple");

        this.appendChild(circle);

    });

});


const gallery=$('#galeria');
if(gallery){
 const panels=$('.isel'),list=$('.isel__list'),items=all('.isel__option'),grid=$('.gallery-grid'),photos=all('.gallery-grid a');
 const dialog=$('#work-view'),full=dialog.querySelector('img'),caption=dialog.querySelector('span');
 let index=0;
 function select(i){
   index=(i+items.length)%items.length;
   items.forEach((el,j)=>{el.setAttribute('aria-checked',String(index===j));el.tabIndex=j===index?0:-1});
   if(dialog.open){
     full.classList.remove('magnified');
     full.src=photos[index].href;full.alt=items[index].querySelector('img').alt;
     caption.textContent=(index+1)+' / '+items.length+' · '+items[index].getAttribute('aria-label')
   }
 }
 function open(i){
   if(!dialog.showModal){location.href=photos[i].href;return}
   if(!dialog.open){dialog.showModal();lenis?.stop()}
   select(i)
 }
 function mode(gridMode){
   panels.hidden=gridMode;grid.hidden=!gridMode;
   all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.mode==='grid')===gridMode)));
   measure()
 }
 all('[data-mode]').forEach(b=>b.onclick=()=>mode(b.dataset.mode==='grid'));
 mode(false);
 items.forEach((el,i)=>{
   el.onclick=()=>select(i);
   el.ondblclick=()=>open(i);
   el.onkeydown=e=>{
     const k={ArrowLeft:index-1,ArrowUp:index-1,ArrowRight:index+1,ArrowDown:index+1,Home:0,End:items.length-1};
     if(Object.hasOwn(k,e.key)){e.preventDefault();select(k[e.key]);items[index].focus({preventScroll:true})}
     if(e.key==='Enter'){e.preventDefault();open(i)}
   }
 });
 photos.forEach((a,i)=>a.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();open(i)});
 all('[data-prev]').forEach(b=>b.onclick=()=>select(index-1));
 all('[data-next]').forEach(b=>b.onclick=()=>select(index+1));
 $('[data-open]').onclick=()=>open(index);
 $('[data-close]').onclick=()=>dialog.close();
 dialog.onclose=()=>{lenis?.start();measure()};
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 dialog.onkeydown=e=>{if(e.key==='ArrowLeft')select(index-1);if(e.key==='ArrowRight')select(index+1)};
 full.onclick=()=>full.classList.toggle('magnified');
 for(const surface of [list,full]){
   let start;
   surface.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
   surface.addEventListener('touchend',e=>{
     if(!start)return;
     const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
     start=null;
     if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.25)select(index+(dx<0?1:-1))
   },{passive:true})
 }
}
