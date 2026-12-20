(function(){
  window.laReady=true;
  var root=document.documentElement;
  var motion=root.classList.contains('motion');
  var clamp=function(v,a,b){return v<a?a:v>b?b:v;};
  var ease=function(t){return 1-Math.pow(1-t,3);};
  var vh=window.innerHeight;
  window.addEventListener('resize',function(){vh=window.innerHeight;},{passive:true});

  var top=document.querySelector('.top');
  function head(){ if(top) top.classList.toggle('solid',window.scrollY>40); }
  window.addEventListener('scroll',head,{passive:true}); head();

  var counts=[].slice.call(document.querySelectorAll('.count'));
  function countUp(el){
    var to=+el.getAttribute('data-to'),t0=null,dur=1400;
    function step(t){ if(!t0)t0=t; var p=ease(Math.min(1,(t-t0)/dur)); el.textContent=Math.round(to*p); if(p<1)requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  if(motion && 'IntersectionObserver' in window){
    var ups=[].slice.call(document.querySelectorAll('.stat,.voices li,.chapters li,.join-box,.s-team>div,.source,.s-answer .reveal-text'));
    ups.forEach(function(el,i){ el.classList.add('up'); el.style.transitionDelay=((i%4)*0.08)+'s'; });
    var wordsEl=document.querySelector('.words');
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(!e.isIntersecting) return;
        if(e.target.classList.contains('count')) countUp(e.target); else e.target.classList.add('in');
        io.unobserve(e.target);
      });
    },{threshold:.3});
    ups.forEach(function(el){io.observe(el)});
    counts.forEach(function(el){io.observe(el)});
    if(wordsEl) io.observe(wordsEl);
  }

  if(!motion) return;

  function prog(sec){ var r=sec.getBoundingClientRect(); var total=r.height-vh; return total>0?clamp(-r.top/total,0,1):0; }
  function inView(sec){ var r=sec.getBoundingClientRect(); return r.bottom>-50 && r.top<vh+50; }

  var intro=document.getElementById('hero'), introIn=document.querySelector('.intro-in');
  var lead=document.querySelector('.chaos-lead');
  var chaos=document.getElementById('chaos'), cards=[].slice.call(document.querySelectorAll('.fly li')), ctext=document.querySelector('.chaos-text');
  var way=document.getElementById('weg'), fill=document.querySelector('.track .fill');
  var n=cards.length;
  var data=cards.map(function(w){ return {x:parseFloat(w.style.getPropertyValue('--x')),y:parseFloat(w.style.getPropertyValue('--y')),r:parseFloat(w.style.getPropertyValue('--r'))}; });

  function frame(){
    ticking=false;
    if(intro){
    var ir=intro.getBoundingClientRect(), ip=clamp(-ir.top/ir.height,0,1);
    introIn.style.transform='translateY('+(-ip*80).toFixed(1)+'px) scale('+(1-ip*0.1).toFixed(3)+')';
    introIn.style.opacity=(1-ip*1.4).toFixed(3);
    }


    if(chaos&&inView(chaos)){
      var p=prog(chaos);
      var lf=clamp((p-0.05)/0.1,0,1);
      lead.style.opacity=(1-lf).toFixed(3);
      lead.style.transform='translateY(-50%) translateY('+(-lf*60).toFixed(1)+'px) scale('+(1-lf*0.06).toFixed(3)+')';
      var cw=cards[0].offsetWidth||180, chh=cw*1.4, W=window.innerWidth;
      var cols=W<700?3:5, jx=W<700?0.25:(W<=1100?0.3:0.5), jy=W<700?0.2:(W<=1100?0.3:0.5), gapX=Math.min(cw*1.1,(W-24-cw)/(cols-1)), rows=Math.ceil(n/cols), hh=top?top.offsetHeight:0, sh=(chaos.querySelector('.stick')||{}).clientHeight||vh, gapY=Math.max(chh*0.72,Math.min(chh*1.08,(sh-hh-28-chh)/Math.max(1,rows-1)));
      for(var i=0;i<n;i++){
        var w=cards[i], d=data[i], s=0.1+i/n*0.48, lp=clamp((p-s)/0.18,0,1), e=ease(lp);
        var row=Math.floor(i/cols), col=i%cols, inRow=Math.min(cols,n-row*cols);
        var tx=(col-(inRow-1)/2)*gapX+d.x*jx, ty=(row-(rows-1)/2)*gapY+hh/2+d.y*jy;
        var dir=(i%2?1:-1), rz0=d.r*0.3;
        // verdeckt aus der Tiefe, im Flug umdrehen, in einer Auslage landen
        var z=(1-e)*-1600, sx=tx+(1-e)*dir*W*0.25, sy=ty+(1-e)*(i%3-1)*vh*0.3;
        var ry=180*(1-e)+(1-e)*dir*40, rx=(1-e)*30*dir, rz=rz0+(1-e)*dir*70;
        var out=p>0.76?(p-0.76)/0.24:0;
        w.style.transform='translate(-50%,-50%) translate3d('+sx.toFixed(1)+'px,'+sy.toFixed(1)+'px,'+(z-out*300).toFixed(0)+'px) rotateX('+rx.toFixed(1)+'deg) rotateY('+ry.toFixed(1)+'deg) rotateZ('+rz.toFixed(1)+'deg)';
        var edge=Math.min(1,Math.abs(Math.cos(ry*Math.PI/180))*3);
        var ov=clamp(lp*5,0,1)*clamp(1-out*1.8,0.06,1)*edge, cy=Math.cos(ry*Math.PI/180)*Math.cos(rx*Math.PI/180);
        w.style.setProperty('--of',(cy>0?ov:0).toFixed(3));
        w.style.setProperty('--ob',(cy>0?0:ov).toFixed(3));
        w.style.zIndex=i;
        w.style.filter=out>0?'blur('+(out*8).toFixed(1)+'px)':'none';
      }
      var tp=clamp((p-0.85)/0.12,0,1);
      ctext.style.opacity=tp.toFixed(3);
      ctext.style.transform='scale('+(0.92+tp*0.08).toFixed(3)+')';
    }

    if(way&&inView(way)){
      var wr=way.getBoundingClientRect(), wp=clamp((vh*0.85-wr.top)/(wr.height*0.8),0,1);
      fill.style.transform='scaleX('+wp.toFixed(3)+')';
    }
  }
  var ticking=false;
  function req(){ if(!ticking){ticking=true;requestAnimationFrame(frame);} }
  window.addEventListener('scroll',req,{passive:true});
  window.addEventListener('resize',req,{passive:true});
  frame();

  // Feine Lichtpunkte, alle gleich klein, drehen sich langsam um die Mitte
  (function(){
    var dc=document.getElementById('dots'); if(!dc) return;
    var cx=dc.getContext('2d'), dpr=Math.min(window.devicePixelRatio||1,2), W=0,H=0, pts=[], ang=0, pmx=0, pmy=0, tmx=0, tmy=0;
    function build(){
      W=dc.clientWidth; H=dc.clientHeight; dc.width=W*dpr; dc.height=H*dpr; cx.setTransform(dpr,0,0,dpr,0,0);
      var R=Math.hypot(W,H)*0.6, count=Math.round(Math.min(520,W*H/3200)); pts=[];
      for(var i=0;i<count;i++){ var r=Math.sqrt(Math.random())*R, a=Math.random()*Math.PI*2; pts.push({r:r,a:a,ph:Math.random()*6.28,sp:.6+Math.random()*.8,c:Math.random()<.5}); }
    }
    build(); window.addEventListener('resize',build,{passive:true});
    window.addEventListener('mousemove',function(e){ tmx=(e.clientX/W-.5)*14; tmy=(e.clientY/H-.5)*14; },{passive:true});
    var on=true;
    var lt=0;
    function loop(t){
      if(document.hidden){ on=false; return; }
      if(t-lt<33){ requestAnimationFrame(loop); return; } lt=t;
      ang+=0.00012; pmx+=(tmx-pmx)*.05; pmy+=(tmy-pmy)*.05;
      var k=1-0.5*clamp(window.scrollY/(vh*1.5),0,1);
      cx.clearRect(0,0,W,H);
      for(var i=0;i<pts.length;i++){
        var p=pts[i], a=p.a+ang, x=W/2+Math.cos(a)*p.r+pmx*(p.r/W), y=H/2+Math.sin(a)*p.r*0.7+pmy*(p.r/W);
        if(x<-2||y<-2||x>W+2||y>H+2) continue;
        var al=(.25+.35*(.5+.5*Math.sin(t*.0012*p.sp+p.ph)))*k;
        cx.fillStyle=p.c?'rgba(255,214,196,'+al.toFixed(3)+')':'rgba(206,220,255,'+al.toFixed(3)+')';
        cx.fillRect(x,y,1.3,1.3);
      }
      requestAnimationFrame(loop);
    }
    document.addEventListener('visibilitychange',function(){ if(!document.hidden&&!on){ on=true; requestAnimationFrame(loop);} });
    requestAnimationFrame(loop);
  })();

  // Licht im Hintergrund (WebGL, ohne Bibliothek)
  var cv=document.getElementById('aurora'); if(!cv) return;
  var gl=cv.getContext('webgl',{antialias:false,alpha:true,premultipliedAlpha:false,powerPreference:'low-power'});
  if(!gl){ cv.style.display='none'; return; }
  var vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var fs=[
    '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nuniform vec2 r;uniform float t;uniform vec2 m;uniform float k;',
    'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
    'float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.02;a*=.5;}return v;}',
    'float fly(vec2 uv,float sc,float sp){vec2 g=uv*sc;vec2 id=floor(g);vec2 f=fract(g)-.5;float rr=h(id);',
    ' vec2 o=vec2(sin(t*sp*(.6+rr)+rr*6.28),cos(t*sp*(.5+rr*.7)+rr*12.))*.32;float d=length(f-o);',
    ' float tw=.55+.45*sin(t*(1.5+rr*2.)+rr*20.);return step(.55,rr)*tw*smoothstep(.09,0.,d)*(.6+.4*rr);}',
    'void main(){vec2 uv=gl_FragCoord.xy/r;float asp=r.x/r.y;vec2 p=uv*vec2(asp,1.)*1.6;float s=t*.045;',
    'vec2 mm=(m-uv)*vec2(asp,1.);float md=length(mm);vec2 warp=normalize(mm+1e-4)*exp(-md*3.)*.12;',
    'float a=fbm(p+warp+vec2(s,-s*.6)+fbm(p*1.3-s));float b=fbm(p*1.1-warp-vec2(s*.8,s*.3)+fbm(p+s*.7)+3.1);',
    'vec3 deep=vec3(.09,.086,.235);vec3 coral=vec3(.831,.353,.22);vec3 blue=vec3(.208,.349,.82);',
    'vec3 col=deep;col=mix(col,blue*1.15,smoothstep(.45,.95,b)*(.55+.45*uv.y)*k);col=mix(col,coral*1.2,smoothstep(.5,1.,a)*(.6+.4*(1.-uv.y))*.85*k);',
    'col+=vec3(.95,.7,.55)*exp(-md*6.)*.10*k;',
    'col+=.035*vec3(n(gl_FragCoord.xy*.7+t));gl_FragColor=vec4(col,1.);}'
  ].join('\n');
  function sh(type,src){var x=gl.createShader(type);gl.shaderSource(x,src);gl.compileShader(x);return gl.getShaderParameter(x,gl.COMPILE_STATUS)?x:null;}
  var v=sh(gl.VERTEX_SHADER,vs), f=sh(gl.FRAGMENT_SHADER,fs); if(!v||!f) { cv.style.display='none'; return; }
  var pr=gl.createProgram(); gl.attachShader(pr,v); gl.attachShader(pr,f); gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) { cv.style.display='none'; return; }
  gl.useProgram(pr);
  var buf=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
  var loc=gl.getAttribLocation(pr,'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  var ur=gl.getUniformLocation(pr,'r'), ut=gl.getUniformLocation(pr,'t'), um=gl.getUniformLocation(pr,'m'), uk=gl.getUniformLocation(pr,'k');
  var scale=0.5, running=false, t0=performance.now();
  var mx=.7,my=.6,tx=.7,ty=.6;
  window.addEventListener('mousemove',function(e){ tx=e.clientX/window.innerWidth; ty=1-e.clientY/window.innerHeight; },{passive:true});
  function size(){ var w=Math.max(1,Math.floor(cv.clientWidth*scale)), h=Math.max(1,Math.floor(cv.clientHeight*scale)); if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h);} }
  function start(){ if(!running&&!document.hidden){ running=true; requestAnimationFrame(draw); } }
  var last=0, stopY=0, drawn=false;
  function far(){ if(!stopY){ var ch=document.getElementById('chaos'); stopY=ch?ch.offsetTop+ch.offsetHeight+window.innerHeight:1e9; } return window.scrollY>stopY; }
  window.addEventListener('scroll',function(){ if(!far()) start(); },{passive:true});
  window.addEventListener('resize',function(){ stopY=0; },{passive:true});
  function draw(now){
    if(document.hidden||(far()&&drawn)){ running=false; return; }
    if(now-last<33){ requestAnimationFrame(draw); return; } last=now;
    mx+=(tx-mx)*.04; my+=(ty-my)*.04;
    var k=1-0.55*clamp(window.scrollY/(vh*1.5),0,1);
    size(); gl.uniform2f(ur,cv.width,cv.height); gl.uniform1f(ut,(now-t0)/1000); gl.uniform2f(um,mx,my); gl.uniform1f(uk,k);
    gl.drawArrays(gl.TRIANGLES,0,6); drawn=true; requestAnimationFrame(draw);
  }
  document.addEventListener('visibilitychange',start);
  start();
})();
