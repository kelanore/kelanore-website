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
    window.__kelanoreSongs = content.songs || [];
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

// Kelanore' custom media player: every video link plays here on kelanore.com.
(function () {
  const overlay = document.querySelector('#kelanorePlayer');
  if (!overlay) return;
  const titleEl = document.querySelector('#playerTitle');
  const statusEl = document.querySelector('#playerStatus');
  const toggleBtn = document.querySelector('#playerToggle');
  const seek = document.querySelector('#playerSeek');
  const currentEl = document.querySelector('#playerCurrent');
  const durationEl = document.querySelector('#playerDuration');
  const volume = document.querySelector('#playerVolume');
  const playlistEl = document.querySelector('#playerPlaylist');
  let player = null, apiReady = false, pendingVideo = null, currentIndex = -1, tick = null, lastFocus = null;

  const fallbackPlaylist = [
    { title: 'Orange Marmalade', url: 'https://www.youtube.com/watch?v=nyR1oQHgu3g' },
    { title: 'With you', url: 'https://www.youtube.com/watch?v=DoOQ22rIE_8' },
    { title: 'Know', url: 'https://www.youtube.com/watch?v=RMqDqJA6NXI' },
    { title: 'Ou La La', url: 'https://www.youtube.com/watch?v=ea0HVuyp8Ac' },
    { title: "Ain't No More", url: 'https://www.youtube.com/watch?v=2e4uvHJyX7o' }
  ];
  function playlist() {
    const songs = (window.__kelanoreSongs || []).filter(s => /youtube\.com|youtu\.be/.test(s.url || ''));
    return songs.length ? songs : fallbackPlaylist;
  }
  function videoId(url) {
    try {
      const u = new URL(url, location.href);
      if (u.hostname.includes('youtu.be')) return u.pathname.slice(1);
      return u.searchParams.get('v');
    } catch { return null; }
  }
  function fmt(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }
  function setStatus(text, hide) {
    statusEl.textContent = text;
    statusEl.classList.toggle('hide', !!hide);
  }
  function renderPlaylist() {
    playlistEl.innerHTML = playlist().map((song, i) =>
      `<button type="button" data-index="${i}" class="${i === currentIndex ? 'active' : ''}">♪ ${song.title}</button>`).join('');
    playlistEl.querySelectorAll('button').forEach(btn =>
      btn.addEventListener('click', () => playIndex(Number(btn.dataset.index))));
  }
  function loadApi() {
    if (apiReady || document.querySelector('script[src*="youtube.com/iframe_api"]')) return;
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
  }
  window.onYouTubeIframeAPIReady = function () {
    apiReady = true;
    player = new YT.Player('playerFrame', {
      width: '100%', height: '100%',
      playerVars: { autoplay: 1, controls: 0, rel: 0, playsinline: 1, modestbranding: 1 },
      events: {
        onReady: e => {
          e.target.setVolume(Number(volume.value));
          if (pendingVideo) { e.target.loadVideoById(pendingVideo); pendingVideo = null; }
        },
        onStateChange: e => {
          if (e.data === YT.PlayerState.PLAYING) { toggleBtn.innerHTML = '&#10073;&#10073;'; setStatus('', true); startTick(); }
          if (e.data === YT.PlayerState.PAUSED) toggleBtn.innerHTML = '&#9654;';
          if (e.data === YT.PlayerState.BUFFERING) setStatus('♪ Loading your song…');
          if (e.data === YT.PlayerState.ENDED) playIndex(currentIndex + 1);
        },
        onError: () => setStatus('This video could not play here — try another song ♪')
      }
    });
  };
  function startTick() {
    clearInterval(tick);
    tick = setInterval(() => {
      if (!player || !player.getDuration) return;
      const d = player.getDuration() || 0, t = player.getCurrentTime() || 0;
      durationEl.textContent = fmt(d);
      currentEl.textContent = fmt(t);
      if (d > 0 && document.activeElement !== seek) seek.value = (t / d) * 100;
    }, 300);
  }
  function playVideo(id, title, index) {
    currentIndex = index;
    titleEl.textContent = title || 'Now playing';
    setStatus('♪ Loading your song…');
    renderPlaylist();
    loadApi();
    if (player && player.loadVideoById) player.loadVideoById(id);
    else pendingVideo = id;
  }
  function playIndex(i) {
    const list = playlist();
    const index = ((i % list.length) + list.length) % list.length;
    const song = list[index];
    playVideo(videoId(song.url), song.title, index);
  }
  function openPlayer(id, title) {
    lastFocus = document.activeElement;
    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
    const list = playlist();
    const index = list.findIndex(s => videoId(s.url) === id);
    playVideo(id, title || (index >= 0 ? list[index].title : 'Now playing'), index);
    document.querySelector('#playerClose').focus();
  }
  function closePlayer() {
    if (player && player.pauseVideo) player.pauseVideo();
    overlay.hidden = true;
    document.body.style.overflow = '';
    clearInterval(tick);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  // Intercept every link that points to a YouTube video, anywhere on the site.
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href*="youtube.com/watch"], a[href*="youtu.be/"]');
    if (!link) return;
    const id = videoId(link.href);
    if (!id) return;
    e.preventDefault();
    const card = link.closest('.song-card');
    const heading = card ? card.querySelector('h3') : null;
    openPlayer(id, heading ? heading.textContent : null);
  });
  toggleBtn.addEventListener('click', () => {
    if (!player || !player.getPlayerState) return;
    if (player.getPlayerState() === YT.PlayerState.PLAYING) player.pauseVideo();
    else player.playVideo();
  });
  document.querySelector('#playerNext').addEventListener('click', () => playIndex(currentIndex + 1));
  document.querySelector('#playerPrev').addEventListener('click', () => playIndex(currentIndex - 1));
  document.querySelector('#playerClose').addEventListener('click', closePlayer);
  overlay.addEventListener('click', e => { if (e.target === overlay) closePlayer(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !overlay.hidden) closePlayer(); });
  seek.addEventListener('input', () => {
    if (!player || !player.getDuration) return;
    const d = player.getDuration() || 0;
    if (d > 0) { player.seekTo((Number(seek.value) / 100) * d, true); currentEl.textContent = fmt((Number(seek.value) / 100) * d); }
  });
  volume.addEventListener('input', () => { if (player && player.setVolume) player.setVolume(Number(volume.value)); });
  document.querySelector('#playerFull').addEventListener('click', () => {
    const shell = overlay.querySelector('.player-shell');
    if (document.fullscreenElement) document.exitFullscreen();
    else if (shell.requestFullscreen) shell.requestFullscreen();
  });
  renderPlaylist();
})();

// Slow orange jelly/splatter on any button that mentions Orange Marmalade.
document.addEventListener('click', e => {
  const el = e.target.closest('a, button');
  if (!el) return;
  const cardTitle = el.closest('.song-card')?.querySelector('h3')?.textContent || '';
  const label = `${el.textContent || ''} ${cardTitle}`;
  if (!/orange marmalade/i.test(label)) return;
  el.classList.remove('jelly-clicked');
  void el.offsetWidth;
  el.classList.add('jelly-clicked');
  setTimeout(() => el.classList.remove('jelly-clicked'), 1200);
  const splat = document.createElement('div');
  splat.className = 'jelly-splatter';
  splat.style.left = `${e.clientX}px`;
  splat.style.top = `${e.clientY}px`;
  splat.innerHTML = '<span class="jelly-blob"></span>' + Array.from({ length: 12 }, (_, i) => {
    const angle = (i / 12) * Math.PI * 2 + Math.random() * 0.5;
    const dist = 70 + Math.random() * 95;
    const dx = Math.cos(angle) * dist, dy = Math.sin(angle) * dist + 26;
    return `<span class="jelly-drop" style="--dx:${dx.toFixed(0)}px;--dy:${dy.toFixed(0)}px;--rot:${(Math.random() * 260 - 130).toFixed(0)}deg"></span>`;
  }).join('');
  document.body.appendChild(splat);
  setTimeout(() => splat.remove(), 1450);
}, true);
