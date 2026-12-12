document.documentElement.classList.add('js');

(function(){
  "use strict";
  var header = document.getElementById('siteHeader');
  var hamburger = document.getElementById('hamburger');
  var mobileMenu = document.getElementById('mobileMenu');
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- sticky header ---------- */
  var progressBar = document.querySelector('.scroll-progress');
  function paintProgress(){
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
    if(progressBar){ progressBar.style.transform = 'scaleX(' + p.toFixed(4) + ')'; }
  }
  function onScroll(){
    if(window.scrollY > 40){ header.classList.add('scrolled'); }
    else{ header.classList.remove('scrolled'); }
    paintProgress();
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  /* ---------- mobile menu ---------- */
  var links = mobileMenu.querySelectorAll('.m-link');
  links.forEach(function(l,i){ l.style.transitionDelay = (0.05 + i*0.045) + 's'; });
  function setMenu(open){
    hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
    hamburger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileMenu.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }
  hamburger.addEventListener('click', function(){
    setMenu(hamburger.getAttribute('aria-expanded') !== 'true');
  });
  var menuClose = document.getElementById('mobileMenuClose');
  if(menuClose){
    menuClose.addEventListener('click', function(){ setMenu(false); });
  }
  mobileMenu.querySelectorAll('a').forEach(function(a){
    a.addEventListener('click', function(){ setMenu(false); });
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && mobileMenu.classList.contains('open')){ setMenu(false); hamburger.focus(); }
  });

  /* ---------- active nav link on scroll ---------- */
  var navAnchors = document.querySelectorAll('.nav-links a:not(.nav-cta)');
  var sections = ['home','about','leadership','values','activities','gallery','membership','contact']
    .map(function(id){ return document.getElementById(id); }).filter(Boolean);
  var sectionObserver = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){
        navAnchors.forEach(function(a){
          a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id);
        });
      }
    });
  }, {rootMargin:'-45% 0px -50% 0px'});
  sections.forEach(function(s){ sectionObserver.observe(s); });

  /* ---------- reveal on scroll ---------- */
  var revealObs = null;
  function observeReveals(){
    var revealEls = document.querySelectorAll('.reveal:not(.in)');
    if(prefersReduced || !('IntersectionObserver' in window)){
      revealEls.forEach(function(el){ el.classList.add('in'); });
      return;
    }
    if(!revealObs){
      revealObs = new IntersectionObserver(function(entries, obs){
        entries.forEach(function(en){
          if(en.isIntersecting){ en.target.classList.add('in'); obs.unobserve(en.target); }
        });
      }, {threshold:0.12, rootMargin:'0px 0px -36px 0px'});
    }
    revealEls.forEach(function(el){ revealObs.observe(el); });
  }
  observeReveals();

  /* ---------- hero parallax ---------- */
  var heroSection = document.getElementById('home');
  var heroMedia = document.querySelector('.hero-media');
  if(heroSection && heroMedia && !prefersReduced && window.matchMedia('(min-width:1041px)').matches){
    var paintParallax = function(){
      var r = heroSection.getBoundingClientRect();
      if(r.bottom < 0){ return; }
      var p = Math.min(Math.max(-r.top / (r.height || 1), 0), 1);
      heroMedia.style.transform = 'translate3d(0,' + (p * 46).toFixed(1) + 'px,0)';
    };
    window.addEventListener('scroll', paintParallax, {passive:true});
    paintParallax();
  }

  /* ---------- gallery filter ---------- */
  var filterBtns = document.querySelectorAll('.filter-btn');
  var activeFilter = 'all';
  function getGalleryItems(){
    return Array.prototype.slice.call(document.querySelectorAll('.g-item'));
  }
  function applyGalleryFilter(f){
    activeFilter = f || 'all';
    getGalleryItems().forEach(function(it){
      var show = (activeFilter === 'all' || it.dataset.cat === activeFilter);
      it.style.display = show ? '' : 'none';
      if(show && !prefersReduced){
        it.classList.remove('in');
        requestAnimationFrame(function(){ requestAnimationFrame(function(){ it.classList.add('in'); }); });
      }
    });
  }
  filterBtns.forEach(function(btn){
    btn.addEventListener('click', function(){
      filterBtns.forEach(function(b){ b.classList.remove('active'); b.setAttribute('aria-selected','false'); });
      btn.classList.add('active'); btn.setAttribute('aria-selected','true');
      applyGalleryFilter(btn.dataset.filter);
    });
  });

  /* ---------- lightbox ---------- */
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbCap = document.getElementById('lbCap');
  var lbCount = document.getElementById('lbCount');
  var lbClose = document.getElementById('lbClose');
  var lbPrev = document.getElementById('lbPrev');
  var lbNext = document.getElementById('lbNext');
  var masonry = document.getElementById('masonry') || document.querySelector('.masonry');
  var current = 0, visible = [], lastFocus = null;

  function visibleItems(){
    return getGalleryItems().filter(function(it){ return it.style.display !== 'none'; });
  }
  function render(){
    var item = visible[current];
    var src = item.querySelector('img').src;
    var alt = item.querySelector('img').alt;
    lbImg.classList.remove('ready');
    lbImg.onload = function(){ lbImg.classList.add('ready'); };
    lbImg.src = src; lbImg.alt = alt;
    lbCap.textContent = item.dataset.cap || alt;
    lbCount.textContent = (current + 1) + ' / ' + visible.length;
  }
  function openLb(item){
    visible = visibleItems();
    current = visible.indexOf(item);
    if(current < 0) return;
    lastFocus = document.activeElement;
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
    render();
    lbClose.focus();
  }
  function closeLb(){
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
    if(lastFocus) lastFocus.focus();
  }
  function step(d){
    current = (current + d + visible.length) % visible.length;
    render();
  }
  if(masonry){
    masonry.addEventListener('click', function(e){
      var item = e.target.closest('.g-item');
      if(item && masonry.contains(item)){ openLb(item); }
    });
  }
  document.addEventListener('hbc:content-updated', function(e){
    observeReveals();
    if(e && e.detail && e.detail.galleryChanged){
      applyGalleryFilter(activeFilter);
    }
  });
  lbClose.addEventListener('click', closeLb);
  lbPrev.addEventListener('click', function(){ step(-1); });
  lbNext.addEventListener('click', function(){ step(1); });
  lightbox.addEventListener('click', function(e){ if(e.target === lightbox) closeLb(); });
  document.addEventListener('keydown', function(e){
    if(!lightbox.classList.contains('open')) return;
    if(e.key === 'Escape') closeLb();
    if(e.key === 'ArrowLeft') step(-1);
    if(e.key === 'ArrowRight') step(1);
  });
  var touchX = null;
  lightbox.addEventListener('touchstart', function(e){ touchX = e.touches[0].clientX; }, {passive:true});
  lightbox.addEventListener('touchend', function(e){
    if(touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    if(Math.abs(dx) > 48) step(dx > 0 ? -1 : 1);
    touchX = null;
  }, {passive:true});

  /* ---------- forms ---------- */
  function initForm(formId, wrapId, successId, waBtnId, againId, compose){
    var form = document.getElementById(formId);
    var wrap = document.getElementById(wrapId);
    var success = document.getElementById(successId);
    var waBtn = document.getElementById(waBtnId);
    var again = document.getElementById(againId);
    if(!form) return;

    function fieldOf(input){ return input.closest('.field'); }
    function validate(){
      var ok = true, first = null;
      form.querySelectorAll('input, textarea').forEach(function(inp){
        var f = fieldOf(inp); if(!f) return;
        var v = inp.value.trim(), bad = false;
        if(inp.hasAttribute('required') && v === '') bad = true;
        if(!bad && inp.type === 'email' && v !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) bad = true;
        if(!bad && inp.type === 'tel' && v !== ''){
          var digits = v.replace(/\D/g,'');
          if(digits.length < 7 || digits.length > 15) bad = true;
        }
        f.classList.toggle('err', bad);
        if(bad){ ok = false; if(!first) first = inp; }
      });
      if(first) first.focus();
      return ok;
    }
    form.addEventListener('submit', function(e){
      e.preventDefault();
      if(!validate()) return;
      var data = {};
      form.querySelectorAll('input, textarea').forEach(function(inp){ data[inp.name] = inp.value.trim(); });
      var msg = compose(data);
      waBtn.href = 'https://wa.me/2348032174702?text=' + encodeURIComponent(msg);
      wrap.style.display = 'none';
      success.classList.add('show');
    });
    form.querySelectorAll('input, textarea').forEach(function(inp){
      inp.addEventListener('input', function(){
        var f = fieldOf(inp);
        if(f) f.classList.remove('err');
      });
    });
    again.addEventListener('click', function(){
      success.classList.remove('show');
      wrap.style.display = '';
      form.reset();
      form.querySelector('input, textarea').focus();
    });
  }

  initForm('membershipForm','memFormWrap','memSuccess','memWaSend','memAgain', function(d){
    return "MEMBERSHIP ENQUIRY — Humble Brothers' Club, Ikirun\n" +
      "Name: " + d.fullname + "\n" +
      "Phone: " + d.phone + "\n" +
      "Email: " + (d.email || '—') + "\n" +
      "Location: " + d.location + "\n" +
      "Interest: " + d.why;
  });
  initForm('contactForm','contactFormWrap','contactSuccess','contactWaSend','contactAgain', function(d){
    return "ENQUIRY — Humble Brothers' Club, Ikirun\n" +
      "Name: " + d.fullname + "\n" +
      "Phone: " + d.phone + "\n" +
      (d.email ? "Email: " + d.email + "\n" : "") +
      "Subject: " + d.subject + "\n" +
      "Message: " + d.message;
  });

  /* ---------- map facade: load the embed only when asked ---------- */
  var mapBtn = document.getElementById('mapLoadBtn');
  var mapFacade = document.getElementById('mapFacade');
  var mapFrame = document.getElementById('mapFrame');
  if(mapBtn && mapFacade && mapFrame){
    mapBtn.addEventListener('click', function(){
      if(!mapFrame.getAttribute('src')){
        mapFrame.setAttribute('src', mapFrame.getAttribute('data-src'));
      }
      mapFacade.classList.add('is-loaded');
      mapBtn.blur();
    });
  }

  /* ---------- footer year ---------- */
  document.getElementById('year').textContent = new Date().getFullYear();
})();
