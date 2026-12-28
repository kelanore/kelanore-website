// Always open at the top of the page, never restored to the bottom.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);
window.addEventListener('load', () => window.scrollTo(0, 0));
window.addEventListener('pageshow', () => window.scrollTo(0, 0));

const fallbackSongs = [];
async function loadContent() {
  try {
    const response = await fetch('/content.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('Content unavailable');
    const content = await response.json();
    document.querySelectorAll('[data-field]').forEach((el) => {
      const value = content[el.dataset.field];
      if (value) { el.textContent = value; if (el.tagName === 'H1') el.dataset.text = value; }
    });
    document.querySelectorAll('[data-link]').forEach((el) => {
      const value = content[el.dataset.link];
      if (value) el.href = value;
    });
    document.querySelectorAll('[data-image]').forEach((el) => {
      const value = content[el.dataset.image];
      if (value) el.src = value;
    });
    document.querySelectorAll('[data-mailto]').forEach((el) => {
      if (content.email) el.href = `mailto:${content.email}?subject=${encodeURIComponent("Kelanore' booking / press / sync inquiry")}`;
    });
    const songs = document.querySelector('#songs');
    songs.innerHTML = (content.songs || fallbackSongs).map((song) => `
      <a class="song-card" href="${song.url}" target="_blank" rel="noopener">
        <img src="${song.image}" alt="Kelanore' — ${song.title}" loading="lazy">
        <div><h3>${song.title}</h3><p>${song.note}</p><span>Watch on YouTube →</span></div>
      </a>`).join('');
    const gallery = document.querySelector('#galleryGrid');
    gallery.innerHTML = (content.gallery || []).map((image, index) => `
      <figure><img src="${image}" alt="Kelanore' photo ${index + 1}" loading="lazy"></figure>`).join('');
  } catch (error) {
    console.warn(error);
  }
}
document.querySelector('#year').textContent = new Date().getFullYear();
loadContent();

// Desktop mouse movement without breaking normal tab clicks.
const tabBar = document.querySelector('nav');
if (tabBar) {
  let down=false,startX=0,startScroll=0,moved=false;
  tabBar.addEventListener('pointerdown',e=>{
    if (e.target.closest('a')) return; // let tabs click normally
    down=true;moved=false;startX=e.clientX;startScroll=tabBar.scrollLeft;
  });
  window.addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-startX;if(Math.abs(dx)>6)moved=true;if(moved)tabBar.scrollLeft=startScroll-dx});
  window.addEventListener('pointerup',()=>{down=false;moved=false});
}
const brand = document.querySelector('.draggable-brand');
if (brand) {
  let dragging=false,startX=0,startY=0,baseX=0,baseY=0,movedBrand=false;
  brand.addEventListener('pointerdown',e=>{dragging=true;movedBrand=false;startX=e.clientX;startY=e.clientY;const m=new DOMMatrixReadOnly(getComputedStyle(brand).transform);baseX=m.m41;baseY=m.m42});
  window.addEventListener('pointermove',e=>{if(!dragging)return;const dx=e.clientX-startX,dy=e.clientY-startY;if(Math.hypot(dx,dy)>6)movedBrand=true;if(movedBrand)brand.style.transform=`translate(${baseX+dx}px, ${baseY+dy}px) rotate(-2deg)`});
  window.addEventListener('pointerup',()=>{dragging=false});
  brand.addEventListener('click',e=>{if(movedBrand){e.preventDefault();movedBrand=false}});
  brand.addEventListener('dblclick',e=>{e.preventDefault();brand.style.transform=''});
}

// Orange Marmalade announcement: drag with the mouse on desktop,
// float up and down as the page scrolls. Buttons still click normally.
const orangeCard = document.querySelector('#orangeMarmaladeCard');
if (orangeCard) {
  const desktop = window.matchMedia('(min-width: 901px) and (pointer: fine)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let dragX = 0, dragY = 0, floatY = 0, floatR = -0.6;
  let dragging = false, startX = 0, startY = 0, baseX = 0, baseY = 0, movedCard = false;
  function renderOrange() {
    orangeCard.style.transform = `translate(${dragX}px, ${dragY + floatY}px) rotate(${floatR}deg)`;
  }
  function floatOnScroll() {
    if (reduced.matches) { floatY = 0; floatR = -0.6; renderOrange(); return; }
    const y = window.scrollY || 0;
    const targetY = Math.sin(y / 140) * 13;
    const targetR = -0.6 + Math.sin(y / 230) * 1.4;
    floatY += (targetY - floatY) * 0.12;
    floatR += (targetR - floatR) * 0.12;
    renderOrange();
    if (Math.abs(targetY - floatY) > 0.05) requestAnimationFrame(floatOnScroll);
  }
  window.addEventListener('scroll', () => requestAnimationFrame(floatOnScroll), { passive: true });
  orangeCard.addEventListener('pointerdown', e => {
    if (!desktop.matches || e.target.closest('a,button')) return;
    dragging = true; movedCard = false;
    startX = e.clientX; startY = e.clientY; baseX = dragX; baseY = dragY;
    orangeCard.setPointerCapture(e.pointerId);
  });
  window.addEventListener('pointermove', e => {
    // The orange itself drifts a little with the mouse on desktop.
    if (desktop.matches && !dragging) {
      const r = orangeCard.getBoundingClientRect();
      const nx = (e.clientX - (r.left + r.width / 2)) / Math.max(r.width, 1);
      const ny = (e.clientY - (r.top + r.height / 2)) / Math.max(r.height, 1);
      if (Math.abs(nx) < 1.6 && Math.abs(ny) < 1.6) {
        orangeCard.style.setProperty('--ox', `${nx * 10}px`);
        orangeCard.style.setProperty('--oy', `${ny * 8}px`);
      }
    }
    if (!dragging) return;
    const dx = e.clientX - startX, dy = e.clientY - startY;
    if (Math.hypot(dx, dy) > 5) movedCard = true;
    if (movedCard) { dragX = baseX + dx; dragY = baseY + dy; renderOrange(); }
  });
  window.addEventListener('pointerup', () => { dragging = false; });
  orangeCard.addEventListener('click', e => { if (movedCard) { e.preventDefault(); movedCard = false; } });
  orangeCard.addEventListener('dblclick', e => {
    if (e.target.closest('a,button')) return;
    dragX = 0; dragY = 0; renderOrange();
  });
  renderOrange();
}

// Purple music-note loading bar: shows while the page/sections load on slow WiFi.
const siteLoader = document.querySelector('#siteLoader');
let loaderTimer = null;
function showLoader() {
  if (!siteLoader) return;
  clearTimeout(loaderTimer);
  siteLoader.classList.remove('done');
  siteLoader.style.display = '';
}
function hideLoader(delay = 350) {
  if (!siteLoader) return;
  clearTimeout(loaderTimer);
  loaderTimer = setTimeout(() => {
    siteLoader.classList.add('done');
    setTimeout(() => { siteLoader.style.display = 'none'; }, 550);
  }, delay);
}
if (siteLoader) {
  // Hide once everything (images included) has loaded; never trap the visitor.
  if (document.readyState === 'complete') hideLoader();
  else window.addEventListener('load', () => hideLoader());
  setTimeout(() => hideLoader(0), 8000);
  // Brief notes while a tab section scrolls into view.
  document.querySelectorAll('nav a[href^="#"], .brand[href^="#"]').forEach(link => {
    link.addEventListener('click', () => { showLoader(); hideLoader(750); });
  });
}
