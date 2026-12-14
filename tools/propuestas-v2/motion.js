// Encabezado: se vuelve sólido al salir del hero
(function(){var t=document.querySelector('.top'),h=document.querySelector('.hero');
 if(!t)return; if(!h||!window.IntersectionObserver){t.classList.add('solid');return;}
 new IntersectionObserver(function(e){t.classList.toggle('solid',!e[0].isIntersecting);},{rootMargin:'-68px 0px 0px 0px'}).observe(h);})();
// Movimiento (solo puntero fino, sin reduced motion)
var fine=matchMedia('(pointer:fine)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
window.addEventListener('load',function(){
  if(calm||!window.gsap)return;
  var g=window.gsap,ST=window.ScrollTrigger;if(ST)g.registerPlugin(ST);
  if(fine&&window.Lenis&&ST){var l=new window.Lenis({lerp:.1});window.lenis=l;l.on('scroll',ST.update);g.ticker.add(function(t){l.raf(t*1000)});g.ticker.lagSmoothing(0);}
  // Titular: palabra por palabra
  var h1=document.querySelector('.hero h1');
  if(h1&&!h1.querySelector('.w')){h1.innerHTML=h1.textContent.trim().split(/\s+/).map(function(w){return '<span class="w"><span>'+w+'</span></span>'}).join(' ');}
  var tl=g.timeline({defaults:{ease:'power3.out'}});
  if(h1)tl.from('.hero h1 .w>span',{yPercent:112,duration:1,stagger:.055},.1);
  tl.from('.hero .loc',{opacity:0,x:-14,duration:.6},.05)
    .from('.hero .lead',{opacity:0,y:18,duration:.7},'-=.5')
    .from('.hero .acts,.hero .proof',{opacity:0,y:18,duration:.7,stagger:.1},'-=.55')
    .from('.hero-motif',{opacity:0,scale:.9,duration:1.1},'-=.9');
  if(!ST)return;
  // Paralaje de la foto del hero
  var hp=document.querySelector('.hero-ph img');
  if(hp)g.to(hp,{yPercent:-9,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
  // Entrada de encabezados de sección
  $('.sec>.wrap>h2,.sec>.wrap>.intro,.sec>.wrap>div>h2,.datos>.wrap>h2').forEach(function(el){
    g.from(el,{y:26,opacity:0,duration:.75,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 88%'}});});
  // Entrada escalonada de grillas
  $('.sel-grid,.lin-grid,.obra-grid,.acc-grid,.cat-grid,.ap-grid,.cli-row,.dat-row,.per-grid,.sala-row,.ag-list,.sedes,.steps').forEach(function(gr){
    if(!gr.children.length)return;
    g.from(gr.children,{y:30,opacity:0,stagger:.07,duration:.65,ease:'power2.out',scrollTrigger:{trigger:gr,start:'top 86%'}});});
  // Tarjetas del formulario y bloques sueltos
  $('.cot-form,.close,.hist-in>*,.cmp-figs>*,.tbl-wrap').forEach(function(el){
    g.from(el,{y:28,opacity:0,duration:.8,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 88%'}});});
  // Línea de proceso
  $('.scrubline path').forEach(function(p){g.fromTo(p,{strokeDashoffset:1},{strokeDashoffset:0,ease:'none',scrollTrigger:{trigger:p,start:'top 90%',end:'top 40%',scrub:true}});});
  // Motivo de marca del cotizador
  $('.cot-hd .motif').forEach(function(m){g.to(m,{rotate:28,ease:'none',scrollTrigger:{trigger:'.cot',start:'top bottom',end:'bottom top',scrub:true}});});
});
