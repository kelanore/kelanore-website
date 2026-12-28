const fallbackSongs = [];
async function loadContent() {
  try {
    const response = await fetch('/content.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('Content unavailable');
    const content = await response.json();
    document.querySelectorAll('[data-field]').forEach((el) => {
      const value = content[el.dataset.field];
      if (value) el.textContent = value;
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
        <div><h3>${song.title}</h3><p>${song.note}</p><span>Listen →</span></div>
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
