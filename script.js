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
    { title: "Ain't No More", url: 'https://www.youtube.com/watch?v=nU21PQDVCF8' }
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
  // Jam all over the page: big glossy splats, drips, and peel bits everywhere.
  const layer = document.createElement('div');
  layer.className = 'jam-layer';
  const vw = window.innerWidth, vh = window.innerHeight;
  let html = '<svg width="0" height="0" style="position:absolute"><defs><filter id="jamOrganic" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.035 0.055" numOctaves="3" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="34"/></filter></defs></svg>';
  for (let i = 0; i < 16; i++) {
    const nearClick = i < 5;
    const x = nearClick ? e.clientX + (Math.random() - .5) * vw * .55 : Math.random() * vw;
    const y = nearClick ? e.clientY + (Math.random() - .5) * vh * .55 : Math.random() * vh;
    const size = nearClick ? 150 + Math.random() * 210 : 80 + Math.random() * 190;
    const r1 = 38 + Math.random() * 30, r2 = 100 - r1, r3 = 40 + Math.random() * 28, r4 = 100 - r3;
    html += `<span class="jam-splat" style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;width:${size.toFixed(0)}px;height:${(size * (.72 + Math.random() * .4)).toFixed(0)}px;--rot:${(Math.random() * 360).toFixed(0)}deg;border-radius:${r1}% ${r2}% ${r3}% ${r4}%/${r4}% ${r3}% ${r2}% ${r1}%;animation-delay:${(Math.random() * .22).toFixed(2)}s;--slide:${(70 + Math.random() * 130).toFixed(0)}px"></span>`;
    if (i % 2 === 0) html += `<span class="jam-drip" style="left:${(x + size * .35).toFixed(0)}px;top:${(y + size * .55).toFixed(0)}px;height:${(70 + Math.random() * 150).toFixed(0)}px;animation-delay:${(.15 + Math.random() * .3).toFixed(2)}s"></span>`;
    if (i % 3 === 0) html += `<span class="jam-peel" style="left:${(Math.random() * vw).toFixed(0)}px;top:${(Math.random() * vh).toFixed(0)}px;--rot:${(Math.random() * 360).toFixed(0)}deg;animation-delay:${(Math.random() * .3).toFixed(2)}s"></span>`;
  }
  layer.innerHTML = html;
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 3500);
}, true);

// Press kit record player: covers float in as records, needle drops, song plays.
(function () {
  const root = document.querySelector('#pressPlayer');
  if (!root) return;
  const record = document.querySelector('#pressRecord');
  const recordCover = document.querySelector('#pressRecordCover');
  const tonearm = document.querySelector('#pressTonearm');
  const floating = document.querySelector('#pressFloatingCover');
  const floatingImg = document.querySelector('#pressFloatingImg');
  const titleEl = document.querySelector('#pressTitle');
  const noteEl = document.querySelector('#pressNote');
  const toggle = document.querySelector('#pressToggle');
  const timeEl = document.querySelector('#pressTime');
  const selector = document.querySelector('#pressSelector');
  const fallback = [
    { title: 'Orange Marmalade', note: 'New single · sensual, straight-sung R&B', image: '/assets/cover-orange-marmalade.jpg', url: 'https://www.youtube.com/watch?v=nyR1oQHgu3g' },
    { title: 'With you', note: 'Smooth R&B single · 2026', image: '/assets/cover-with-you-v2.jpg', url: 'https://www.youtube.com/watch?v=DoOQ22rIE_8' },
    { title: 'Know', note: 'The record that introduced the voice', image: '/assets/cover-know.jpg', url: 'https://www.youtube.com/watch?v=RMqDqJA6NXI' },
    { title: 'Ou La La', note: "Playful, flirty, and unmistakably Kelanore'", image: '/assets/cover-ou-la-la.jpg', url: 'https://www.youtube.com/watch?v=ea0HVuyp8Ac' },
    { title: "Ain't No More", note: 'Done means done', image: '/assets/cover-aint-no-more.jpg', url: 'https://www.youtube.com/watch?v=nU21PQDVCF8' }
  ];
  let player = null, current = 0, switching = false, tick = null;
  const songs = () => {
    const list = (window.__kelanoreSongs || []).filter(s => /youtube\.com|youtu\.be/.test(s.url || ''));
    return list.length ? list : fallback;
  };
  const vid = url => { try { return new URL(url, location.href).searchParams.get('v'); } catch { return null; } };
  const fmt = sec => { sec = Math.max(0, Math.floor(sec || 0)); return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; };
  const wait = ms => new Promise(r => setTimeout(r, ms));

  function renderSelector() {
    selector.innerHTML = songs().map((s, i) =>
      `<button type="button" data-index="${i}" class="${i === current ? 'active' : ''}" aria-label="Play ${s.title} in the press kit record player"><img src="${s.image}" alt="${s.title} cover art"><span>${s.title}</span></button>`).join('');
    selector.querySelectorAll('button').forEach(b => b.addEventListener('click', () => switchSong(Number(b.dataset.index), true)));
  }
  function ensureApi() {
    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const tag = document.createElement('script'); tag.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(tag);
    }
    const poll = setInterval(() => {
      if (window.YT && YT.Player && !player) {
        clearInterval(poll);
        player = new YT.Player('pressFrame', {
          width: '100%', height: '100%',
          videoId: vid(songs()[current].url),
          playerVars: { controls: 0, rel: 0, playsinline: 1, modestbranding: 1 },
          events: {
            onStateChange: e => {
              if (e.data === YT.PlayerState.PLAYING) { toggle.innerHTML = '&#10073;&#10073;'; record.classList.add('spinning'); tonearm.classList.add('dropped'); startTick(); }
              if (e.data === YT.PlayerState.PAUSED) { toggle.innerHTML = '&#9654;'; record.classList.remove('spinning'); }
              if (e.data === YT.PlayerState.ENDED) switchSong(current + 1, true);
            }
          }
        });
      }
    }, 250);
    setTimeout(() => clearInterval(poll), 15000);
  }
  function startTick() {
    clearInterval(tick);
    tick = setInterval(() => {
      if (player && player.getDuration) timeEl.textContent = `${fmt(player.getCurrentTime())} / ${fmt(player.getDuration())}`;
    }, 400);
  }
  async function switchSong(index, autoplay) {
    if (switching) return;
    const list = songs();
    const next = ((index % list.length) + list.length) % list.length;
    const song = list[next];
    switching = true;
    // 1) Needle lifts, current record stops.
    tonearm.classList.remove('dropped');
    record.classList.remove('spinning');
    if (player && player.pauseVideo) player.pauseVideo();
    await wait(520);
    // 2) New cover floats in from the side, morphing into a round record.
    floatingImg.src = song.image;
    floating.hidden = false;
    floating.classList.remove('as-record');
    const stage = root.querySelector('.turntable').getBoundingClientRect();
    const platter = root.querySelector('.platter').getBoundingClientRect();
    const size = platter.width * 0.91;
    floating.style.width = `${size}px`;
    const startX = stage.width * 0.72, startY = -size * 0.25;
    const endX = (platter.left - stage.left) + (platter.width - size) / 2;
    const endY = (platter.top - stage.top) + (platter.height - size) / 2;
    floating.style.left = '0'; floating.style.top = '0';
    const anim = floating.animate([
      { transform: `translate(${startX}px, ${startY}px) rotate(14deg) scale(.55)`, opacity: 0, borderRadius: '18px' },
      { transform: `translate(${(startX + endX) / 2}px, ${Math.min(startY, endY) - 46}px) rotate(-7deg) scale(.82)`, opacity: 1, borderRadius: '34px', offset: .48 },
      { transform: `translate(${endX}px, ${endY}px) rotate(0deg) scale(1)`, opacity: 1, borderRadius: '50%' }
    ], { duration: 1450, easing: 'cubic-bezier(.22,.9,.28,1)', fill: 'forwards' });
    setTimeout(() => floating.classList.add('as-record'), 620);
    await anim.finished.catch(() => {});
    // 3) It lands on the platter and becomes the spinning record.
    current = next;
    recordCover.src = song.image;
    recordCover.alt = `${song.title} cover art as a record`;
    titleEl.textContent = song.title;
    noteEl.textContent = song.note || '';
    renderSelector();
    floating.hidden = true;
    anim.cancel();
    record.classList.add('spinning');
    // 4) Needle drops, then the song plays.
    await wait(240);
    tonearm.classList.add('dropped');
    await wait(720);
    ensureApi();
    if (player && player.loadVideoById) {
      if (autoplay) player.loadVideoById(vid(song.url));
      else player.cueVideoById(vid(song.url));
    }
    switching = false;
  }
  toggle.addEventListener('click', async () => {
    ensureApi();
    if (!player || !player.getPlayerState) { await switchSong(current, true); return; }
    if (player.getPlayerState() === YT.PlayerState.PLAYING) {
      player.pauseVideo(); tonearm.classList.remove('dropped');
    } else {
      tonearm.classList.add('dropped');
      await wait(650);
      player.playVideo();
    }
  });
  document.querySelector('#pressNext').addEventListener('click', () => switchSong(current + 1, true));
  document.querySelector('#pressPrev').addEventListener('click', () => switchSong(current - 1, true));
  // Re-render once content.json arrives so With you cover/title are exact.
  const rerender = setInterval(() => { if (window.__kelanoreSongs) { renderSelector(); clearInterval(rerender); } }, 400);
  setTimeout(() => clearInterval(rerender), 8000);
  renderSelector();
  ensureApi();
})();
