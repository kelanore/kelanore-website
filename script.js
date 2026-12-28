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
