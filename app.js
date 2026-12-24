(function(){
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nav = document.querySelector('.nav');
  var hero = document.querySelector('.hero');
  function onScroll(){
    if(!nav) return;
    var sc = window.scrollY > 40; nav.classList.toggle('scrolled', sc); if(hero){ nav.classList.toggle('onhero', !sc); }
  }
  onScroll();
  window.addEventListener('scroll', onScroll, {passive:true});

  var burger = document.querySelector('.burger');
  if(burger && nav){
    burger.addEventListener('click', function(){
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // hero crossfade every 5 s (no arrows, no counters)
  var slides = document.querySelectorAll('.slide');
  if(hero && slides.length > 1){
    var bar = hero.querySelector('.hero-meta i b');
    var idx = 0, timer = null;
    function show(i){
      slides.forEach(function(s,k){ s.classList.toggle('on', k===i); });
      if(bar){ bar.classList.remove('run'); void bar.offsetWidth; bar.classList.add('run'); }
    }
    function next(){ idx = (idx+1) % slides.length; show(idx); }
    show(0);
    if(!reduce){ timer = setInterval(next, 5000); }
    document.addEventListener('visibilitychange', function(){
      if(!timer) return;
      if(document.hidden){ clearInterval(timer); timer = null; }
      else { timer = setInterval(next, 5000); }
    });
  }

  // scroll reveal
  var rv = document.querySelectorAll('.rv');
  if('IntersectionObserver' in window && !reduce){
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    }, {rootMargin:'0px 0px -8% 0px', threshold:0.08});
    rv.forEach(function(el){ io.observe(el); });
  } else { rv.forEach(function(el){ el.classList.add('in'); }); }

  // category filter (produk)
  var fbtn = document.querySelectorAll('[data-filter]');
  if(fbtn.length){
    fbtn.forEach(function(b){
      b.addEventListener('click', function(){
        fbtn.forEach(function(x){ x.classList.remove('on'); });
        b.classList.add('on');
        var f = b.getAttribute('data-filter');
        document.querySelectorAll('[data-cat]').forEach(function(c){
          c.classList.toggle('hide', f !== 'all' && c.getAttribute('data-cat') !== f);
        });
      });
    });
  }

  // lightbox
  var lbItems = Array.prototype.slice.call(document.querySelectorAll('[data-lb]'));
  if(lbItems.length){
    var lb = document.createElement('div');
    lb.className = 'lb'; lb.setAttribute('role','dialog'); lb.setAttribute('aria-modal','true');
    lb.innerHTML = '<button class="x" aria-label="Tutup">&times;</button><button class="pv" aria-label="Sebelumnya">&#8592;</button><img alt=""><button class="nx" aria-label="Berikutnya">&#8594;</button><span class="cnt"></span>';
    document.body.appendChild(lb);
    var im = lb.querySelector('img'), cnt = lb.querySelector('.cnt'), cur = 0;
    function render(){ im.src = lbItems[cur].getAttribute('data-lb'); im.alt = lbItems[cur].getAttribute('data-alt') || ''; cnt.textContent = (cur+1)+' / '+lbItems.length; }
    function openAt(i){ cur = i; render(); lb.classList.add('open'); document.body.style.overflow='hidden'; lb.querySelector('.x').focus(); }
    function close(){ lb.classList.remove('open'); document.body.style.overflow=''; }
    function step(d){ cur = (cur + d + lbItems.length) % lbItems.length; render(); }
    lbItems.forEach(function(a,i){ a.addEventListener('click', function(e){ e.preventDefault(); openAt(i); }); });
    lb.querySelector('.x').addEventListener('click', close);
    lb.querySelector('.pv').addEventListener('click', function(){ step(-1); });
    lb.querySelector('.nx').addEventListener('click', function(){ step(1); });
    lb.addEventListener('click', function(e){ if(e.target === lb) close(); });
    document.addEventListener('keydown', function(e){
      if(!lb.classList.contains('open')) return;
      if(e.key === 'Escape') close();
      if(e.key === 'ArrowLeft') step(-1);
      if(e.key === 'ArrowRight') step(1);
    });
  }

  // YouTube facade: loads the player only on click
  document.querySelectorAll('[data-yt]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var id = btn.getAttribute('data-yt');
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0';
      f.title = btn.getAttribute('data-title') || 'Video YouTube';
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      f.allowFullscreen = true;
      f.loading = 'lazy';
      btn.innerHTML = ''; btn.appendChild(f); btn.disabled = true;
    });
  });
  // archived Blogger videos: facade (poster) -> iframe on click
  document.querySelectorAll('[data-vid]').forEach(function(el){
    el.addEventListener('click', function(){
      var host = el.hasAttribute('data-load') ? document.querySelector(el.getAttribute('data-load')) : el.closest('.stage');
      if(!host) return;
      var f = document.createElement('iframe');
      f.src = el.getAttribute('data-vid');
      f.title = el.getAttribute('data-title') || 'Video';
      f.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture';
      f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      host.innerHTML = ''; host.appendChild(f);
      if(el.hasAttribute('data-load')){
        document.querySelectorAll('.vitem').forEach(function(x){ x.classList.remove('on'); });
        el.classList.add('on');
      }
    });
  });
  // layanan: swap the sticky photo as each service row reaches the middle of the screen
  var svcRows = document.querySelectorAll('.svc2-row');
  if(svcRows.length && 'IntersectionObserver' in window){
    var svcImgs = document.querySelectorAll('.svc2-img .ph');
    var so = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(e.isIntersecting){
          var i = parseInt(e.target.getAttribute('data-i'), 10);
          svcImgs.forEach(function(p, k){ p.classList.toggle('on', k === i); });
        }
      });
    }, {rootMargin: '-40% 0px -40% 0px'});
    svcRows.forEach(function(r){ so.observe(r); });
  }
})();
