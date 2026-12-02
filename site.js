(function(){
  var steps=[].slice.call(document.querySelectorAll('[data-step]'));
  var stack=document.getElementById('stack');
  var phone=document.getElementById('phone');
  var wrap=phone&&phone.parentNode;
  var timeEl=document.getElementById('ph-time');
  var dateEl=document.getElementById('ph-date');
  if(!stack||!phone) return;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clocks=[['7:42','4. August'],['18:05','18. August'],['6:58','1. September'],['17:20','1. Oktober'],['8:10','9. Januar'],['12:30','12. Februar'],['19:15','20. März']];
  var current=-1;

  function render(i){
    if(i===current) return;
    var forward=i>current; current=i;
    var c=clocks[i]||clocks[0]; timeEl.textContent=c[0]; dateEl.textContent=c[1];
    var items=[{kind:'b',text:'Willkommen! Ab jetzt melden wir uns, wenn in deiner Ausbildung etwas ansteht.'}];
    for(var k=1;k<=i;k++){
      var s=steps[k]; var n=s.querySelector('.inline-note');
      items.push({kind:s.getAttribute('data-kind'),text:n.childNodes[1].textContent.trim()});
    }
    items=items.slice(-3).reverse();
    stack.innerHTML='';
    items.forEach(function(it,idx){
      var el=document.createElement('div');
      el.className='note '+it.kind+(idx>0?' old':'');
      if(idx>0||!forward) el.style.animation='none';
      el.innerHTML='<div class="ic">LA</div><div><div class="t">Life Admin<i>'+(idx===0?'jetzt':'früher')+'</i></div></div>';
      el.lastChild.appendChild(document.createTextNode(it.text));
      stack.appendChild(el);
    });
    steps.forEach(function(s,k){s.classList.toggle('on',k===i)});
  }

  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting) render(+e.target.getAttribute('data-step')); });
    },{rootMargin:'-45% 0px -45% 0px'});
    steps.forEach(function(s){io.observe(s)});
  }
  render(0);

  if(!reduce){
    wrap.classList.add('enter');
    var journey=document.querySelector('.journey');
    var ticking=false;
    function tilt(){
      ticking=false;
      var r=journey.getBoundingClientRect();
      var total=r.height-window.innerHeight;
      var p=Math.min(1,Math.max(0,-r.top/(total>0?total:1)));
      var ry=-16+30*p, rx=8-10*p;
      phone.style.setProperty('--ry',ry.toFixed(2)+'deg');
      phone.style.setProperty('--rx',rx.toFixed(2)+'deg');
    }
    window.addEventListener('scroll',function(){ if(!ticking){ticking=true;requestAnimationFrame(tilt);} },{passive:true});
    tilt();
  }
})();
