/* ===========================================================
   ITERATION — shared site behaviour
   Page order for the Back / Next rail, paper-crumple page
   transitions, and small helpers used across pages.
   =========================================================== */

(function(){
  // canonical order used for the floating Back/Next rail
  const PAGE_ORDER = [
    { href: 'index.html',     label: 'Home' },
    { href: 'skills.html',    label: 'Skills' },
    { href: 'project-1.html', label: 'Project 1 — waou' },
    { href: 'project-2.html', label: 'Project 2 — Re-Kami' },
    { href: 'project-3.html', label: 'Project 3 — Kitsy' },
    { href: 'project-4.html', label: 'Project 4 — Elderly Seating' },
    { href: 'project-5.html', label: 'Project 5 — Lego Zen' }
  ];

  function currentFile(){
    const path = window.location.pathname.split('/').pop();
    return path === '' ? 'index.html' : path;
  }

  function currentIndex(){
    const file = currentFile();
    const idx = PAGE_ORDER.findIndex(p => p.href === file);
    return idx;
  }

  function navigateWithTransition(href){
    if(!href) return;
    document.body.classList.add('leaving');
    const curtain = document.getElementById('page-curtain');
    if(curtain) curtain.classList.add('active');
    window.setTimeout(function(){
      window.location.href = href;
    }, 480);
  }
  window.ITER_navigate = navigateWithTransition;

  function buildNav(){
    const idx = currentIndex();
    const nav = document.createElement('nav');
    nav.className = 'page-nav';
    nav.setAttribute('aria-label', 'Page navigation');

    const homeBtn = document.createElement('button');
    homeBtn.className = 'home-btn';
    homeBtn.title = 'Home';
    homeBtn.innerHTML = '&#8962;';
    homeBtn.addEventListener('click', function(){ navigateWithTransition('index.html'); });

    const sep1 = document.createElement('div');
    sep1.className = 'sep';

    const backBtn = document.createElement('button');
    backBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M15 18l-6-6 6-6"/></svg> Back';

    const nextBtn = document.createElement('button');
    nextBtn.innerHTML = 'Next <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M9 6l6 6-6 6"/></svg>';

    if(idx <= 0){
      backBtn.disabled = true;
    } else {
      backBtn.addEventListener('click', function(){
        navigateWithTransition(PAGE_ORDER[idx - 1].href);
      });
    }

    if(idx === -1 || idx >= PAGE_ORDER.length - 1){
      nextBtn.disabled = true;
    } else {
      nextBtn.addEventListener('click', function(){
        navigateWithTransition(PAGE_ORDER[idx + 1].href);
      });
    }

    nav.appendChild(homeBtn);
    nav.appendChild(sep1);
    nav.appendChild(backBtn);
    nav.appendChild(nextBtn);
    document.body.appendChild(nav);
  }

  function buildCurtain(){
    if(document.getElementById('page-curtain')) return;
    const curtain = document.createElement('div');
    curtain.id = 'page-curtain';
    curtain.innerHTML = '<div class="crumple-paper"></div>';
    document.body.appendChild(curtain);
  }

  function playEntrance(){
    buildCurtain();
    document.body.classList.add('entering');
    window.setTimeout(function(){
      document.body.classList.remove('entering');
    }, 650);
  }

  // toast helper, e.g. window.ITER_toast('Welcome to my skills shelf')
  window.ITER_toast = function(msg, duration){
    let t = document.querySelector('.toast');
    if(!t){
      t = document.createElement('div');
      t.className = 'toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    requestAnimationFrame(function(){ t.classList.add('show'); });
    window.clearTimeout(t._hideTimer);
    t._hideTimer = window.setTimeout(function(){
      t.classList.remove('show');
    }, duration || 2200);
  };

  // wire up any element carrying data-goto="somepage.html"
  function wireHotspots(){
    document.querySelectorAll('[data-goto]').forEach(function(el){
      el.addEventListener('click', function(){
        navigateWithTransition(el.getAttribute('data-goto'));
      });
      el.addEventListener('keydown', function(e){
        if(e.key === 'Enter' || e.key === ' '){
          e.preventDefault();
          navigateWithTransition(el.getAttribute('data-goto'));
        }
      });
    });
  }

  // wire up any element carrying data-scrollto="#id" (in-page jump)
  function wireScrollLinks(){
    document.querySelectorAll('[data-scrollto]').forEach(function(el){
      el.addEventListener('click', function(){
        const target = document.querySelector(el.getAttribute('data-scrollto'));
        if(target){
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  // fade in the big collage image once it's actually decoded,
  // so the page doesn't pop in half-loaded
  function wireImageLoad(){
    document.querySelectorAll('.page-art').forEach(function(wrap){
      const img = wrap.querySelector('img');
      if(!img) return;
      wrap.classList.add('loading');
      if(img.complete && img.naturalWidth){
        wrap.classList.remove('loading');
        return;
      }
      img.addEventListener('load', function(){
        wrap.classList.remove('loading');
      });
      img.addEventListener('error', function(){
        wrap.classList.remove('loading');
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function(){
    buildCurtain();
    buildNav();
    wireHotspots();
    wireScrollLinks();
    wireImageLoad();
    playEntrance();
  });

  // also intercept browser back/forward to keep things smooth (optional, no-op safeguard)
  window.addEventListener('pageshow', function(){
    document.body.classList.remove('leaving');
  });
})();
