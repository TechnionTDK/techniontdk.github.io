// Photo viewer for news items. Clicking a photo opens it full-screen with
// close (button, Esc, click outside), previous/next (buttons, arrow keys,
// swipe) and a counter. Without this script each photo is a plain link to
// the image file, so the page stays usable.
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox] a'));
  if (!links.length || typeof HTMLDialogElement !== 'function') return;

  var srcs = links.map(function (a) { return a.getAttribute('href'); });
  var index = 0;

  var dialog = document.createElement('dialog');
  dialog.className = 'lightbox';
  dialog.setAttribute('aria-label', 'Photo viewer');
  dialog.innerHTML =
    '<img class="lightbox__img" alt="">' +
    '<button type="button" class="lightbox__btn lightbox__close" aria-label="Close">&times;</button>' +
    '<button type="button" class="lightbox__btn lightbox__prev" aria-label="Previous photo">&#8249;</button>' +
    '<button type="button" class="lightbox__btn lightbox__next" aria-label="Next photo">&#8250;</button>' +
    '<p class="lightbox__count" aria-live="polite"></p>';
  document.body.appendChild(dialog);

  var img = dialog.querySelector('.lightbox__img');
  var count = dialog.querySelector('.lightbox__count');
  var prev = dialog.querySelector('.lightbox__prev');
  var next = dialog.querySelector('.lightbox__next');
  var single = srcs.length < 2;
  prev.hidden = next.hidden = count.hidden = single;

  function show(i) {
    index = (i + srcs.length) % srcs.length;
    img.src = srcs[index];
    img.alt = 'Photo ' + (index + 1) + ' of ' + srcs.length;
    count.textContent = (index + 1) + ' / ' + srcs.length;
  }

  links.forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      show(i);
      dialog.showModal();
      document.documentElement.classList.add('lightbox-open');
    });
  });

  dialog.addEventListener('close', function () {
    document.documentElement.classList.remove('lightbox-open');
    img.removeAttribute('src');
  });

  dialog.querySelector('.lightbox__close').addEventListener('click', function () { dialog.close(); });
  prev.addEventListener('click', function () { show(index - 1); });
  next.addEventListener('click', function () { show(index + 1); });

  // A click on the dark area around the photo closes the viewer.
  dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });

  dialog.addEventListener('keydown', function (e) {
    if (single) return;
    if (e.key === 'ArrowLeft') { show(index - 1); e.preventDefault(); }
    if (e.key === 'ArrowRight') { show(index + 1); e.preventDefault(); }
  });

  var startX = null;
  dialog.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
  dialog.addEventListener('touchend', function (e) {
    if (startX === null || single) return;
    var dx = e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) show(dx < 0 ? index + 1 : index - 1);
  });
})();
