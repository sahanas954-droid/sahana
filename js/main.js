(function(){
  document.documentElement.classList.add('js');
  document.getElementById('year').textContent = new Date().getFullYear();

  // Scroll reveal
  var els = document.querySelectorAll('.section .col-lg-9, .contact .lets-talk');
  els.forEach(function(e){ e.classList.add('reveal'); });
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } });
  },{threshold:.08});
  els.forEach(function(e){ io.observe(e); });

  // Count-up numbers
  var counters = document.querySelectorAll('.count');
  var co = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(!en.isIntersecting) return;
      var el = en.target, to = +el.dataset.to, n = 0;
      var t = setInterval(function(){ n++; el.textContent = n; if(n>=to) clearInterval(t); }, 220);
      co.unobserve(el);
    });
  },{threshold:.6});
  counters.forEach(function(c){ co.observe(c); });

  // Certificate preview
  var modalEl = document.getElementById('certModal');
  var modal = new bootstrap.Modal(modalEl);
  document.querySelectorAll('.cert, .zoomable').forEach(function(b){
    b.addEventListener('keydown', function(e){ if(b.classList.contains('zoomable') && (e.key==='Enter'||e.key===' ')){ e.preventDefault(); b.click(); } });
    b.addEventListener('click', function(){
      var img = document.getElementById('certImg');
      img.src = b.dataset.img; img.alt = b.dataset.title;
      document.getElementById('certTitle').textContent = b.dataset.title;
      modal.show();
    });
  });

  // Close mobile menu after a link is tapped
  var menu = document.getElementById('navMenu');
  document.querySelectorAll('#navMenu .nav-link').forEach(function(l){
    l.addEventListener('click', function(){
      if(menu.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(menu).hide();
    });
  });
})();

/* ===== Scroll-driven + interactive effects ===== */
(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var hero = document.querySelector('.hero');
  var heroImg = document.querySelector('.hero-img');
  var nameEl = document.querySelector('.hero-name');
  var desktop = function(){ return window.innerWidth >= 768; };

  // Split the About lead sentence into words that light up as you scroll
  var lead = document.querySelector('.lead-big');
  var words = [];
  if(lead && !reduce){
    var txt = lead.textContent.trim().split(/\s+/);
    lead.innerHTML = txt.map(function(w){ return '<span class="w">'+w+'</span>'; }).join(' ');
    words = lead.querySelectorAll('.w');
  }

  var ticking = false;
  function onScroll(){
    if(ticking) return; ticking = true;
    requestAnimationFrame(function(){
      var y = window.scrollY, max = root.scrollHeight - window.innerHeight;
      root.style.setProperty('--p', max>0 ? (y/max).toFixed(4) : 0);
      if(!reduce && hero){
        var hp = Math.min(Math.max(y / (hero.offsetHeight||1), 0), 1);
        if(nameEl && desktop()){
          nameEl.querySelector('.n1').style.translate = (-hp*160)+'px 0';
          nameEl.querySelector('.n2').style.translate = (hp*160)+'px 0';
        } else if(nameEl){
          nameEl.querySelector('.n1').style.translate = '';
          nameEl.querySelector('.n2').style.translate = '';
        }
        if(heroImg && desktop()){
          heroImg.style.setProperty('--py', (hp*-60)+'px');
          heroImg.style.setProperty('--ps', (1 - hp*0.12).toFixed(3));
        }
      }
      if(words.length){
        var r = lead.getBoundingClientRect(), vh = window.innerHeight;
        var prog = Math.min(Math.max((vh*0.85 - r.top) / (vh*0.5), 0), 1);
        var n = Math.round(prog * words.length);
        words.forEach(function(w,i){ w.style.opacity = i < n ? 1 : .22; });
      }
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  window.addEventListener('resize', onScroll);
  onScroll();

  if(reduce) return;

  // Hero: tilt portrait and move the burgundy glow with the pointer
  if(hero){
    hero.addEventListener('mousemove', function(e){
      var b = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', (e.clientX-b.left)+'px');
      hero.style.setProperty('--my', (e.clientY-b.top)+'px');
      if(heroImg && desktop()){
        var nx = (e.clientX/window.innerWidth - .5), ny = (e.clientY/window.innerHeight - .5);
        heroImg.style.setProperty('--ry', (nx*10)+'deg');
        heroImg.style.setProperty('--rx', (-ny*10)+'deg');
      }
    });
    hero.addEventListener('mouseleave', function(){
      if(heroImg){ heroImg.style.setProperty('--rx','0deg'); heroImg.style.setProperty('--ry','0deg'); }
    });
  }

  // Magnetic buttons
  document.querySelectorAll('.btn-accent, .btn-outline-cream').forEach(function(btn){
    btn.addEventListener('mousemove', function(e){
      var b = btn.getBoundingClientRect();
      btn.style.transform = 'translate('+((e.clientX-b.left-b.width/2)*.2)+'px,'+((e.clientY-b.top-b.height/2)*.3)+'px)';
    });
    btn.addEventListener('mouseleave', function(){ btn.style.transform = ''; });
  });

  // Marquee speeds up while scrolling
  var track = document.querySelector('.marquee .track'), t;
  if(track){
    window.addEventListener('scroll', function(){
      track.style.animationDuration = '10s'; clearTimeout(t);
      t = setTimeout(function(){ track.style.animationDuration = '30s'; }, 200);
    }, {passive:true});
  }
})();

/* ===== Contact form -> WhatsApp ===== */
(function(){
  var form = document.getElementById('contactForm');
  if(!form) return;
  var NUMBER = '916282560535'; // WhatsApp number, country code first, no + or spaces
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var ok = true;
    form.querySelectorAll('[required]').forEach(function(f){
      var bad = !f.value.trim() || (f.type==='email' && !/^\S+@\S+\.\S+$/.test(f.value.trim()));
      f.classList.toggle('is-invalid', bad); if(bad) ok = false;
    });
    if(!ok){ form.querySelector('.is-invalid').focus(); return; }
    var v = function(n){ return form.elements[n].value.trim(); };
    var lines = ['*New message from your portfolio*','','*Name:* '+v('name'),'*Email:* '+v('email')];
    if(v('phone')) lines.push('*Phone:* '+v('phone'));
    if(v('subject')) lines.push('*Subject:* '+v('subject'));
    lines.push('','*Message:*',v('message'));
    var url = 'https://wa.me/'+NUMBER+'?text='+encodeURIComponent(lines.join('\n'));
    var w = window.open(url,'_blank','noopener');
    if(!w) window.location.href = url;
    form.reset();
  });
  form.addEventListener('input', function(e){ e.target.classList.remove('is-invalid'); });
})();
