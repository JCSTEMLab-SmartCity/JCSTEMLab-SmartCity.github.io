// Click-to-load YouTube players: a poster with a play button, swapped for the embed on click,
// so the page makes no YouTube requests until a visitor asks for the film.
function playFilm(frame) {
    if (!frame || frame.querySelector('iframe')) return;
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube.com/embed/${frame.dataset.yt}?autoplay=1&rel=0&playsinline=1`;
    iframe.title = frame.getAttribute('aria-label') || 'Video';
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    frame.replaceChildren(iframe);
}

function initFilmEmbeds(root = document) {
    root.querySelectorAll('.yt-facade:not([data-ready])').forEach(frame => {
        frame.dataset.ready = '1';
        frame.addEventListener('click', () => playFilm(frame));
        frame.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                playFilm(frame);
            }
        });
    });
}

function initLabFilm() {
    const film = document.getElementById('lab-film');
    const playButton = film?.querySelector('.lab-film-play');
    if (!playButton) return;

    const languageButtons = Array.from(film.querySelectorAll('[data-film-src]'));
    let selected = languageButtons.find(button => button.getAttribute('aria-pressed') === 'true');
    let video;
    let position = 0;

    function loadSelection(autoplay) {
        video.setAttribute('aria-label', 'Teaching the City to Think in ' + selected.dataset.filmLanguage);
        // Restore the same point in the cut once the new rendition is seekable.
        video.onloadedmetadata = () => {
            if (position > 0) video.currentTime = Math.min(position, video.duration);
            video.onloadedmetadata = null;
        };
        video.src = selected.dataset.filmSrc;
        if (autoplay) video.play().catch(() => {});
    }

    playButton.addEventListener('click', () => {
        video = document.createElement('video');
        video.controls = true;
        video.playsInline = true;
        video.preload = 'metadata';
        video.poster = playButton.querySelector('img').src;
        video.tabIndex = 0;
        playButton.replaceWith(video);
        loadSelection(true);
        video.focus({ preventScroll: true });
    });

    languageButtons.forEach(button => {
        button.addEventListener('click', () => {
            if (button === selected) return;
            selected.setAttribute('aria-pressed', 'false');
            selected = button;
            selected.setAttribute('aria-pressed', 'true');
            if (video) {
                if (video.readyState >= HTMLMediaElement.HAVE_METADATA) {
                    position = video.ended ? 0 : video.currentTime;
                }
                loadSelection(!video.paused && !video.ended);
            } else {
                playButton.setAttribute('aria-label', 'Play Teaching the City to Think in ' + selected.dataset.filmLanguage);
            }
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    initFilmEmbeds();
    initLabFilm();
});
