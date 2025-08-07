// ==UserScript==
// @name         Bandcamp clickable progress bar
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  Makes entire progress bar clickable by dragging the thumb (with jQuery UI simulation)
// @match        https://*.bandcamp.com/*
// @grant        none
// ==/UserScript==
const style = document.createElement('style');
style.textContent = `
  .inline_player .progbar_empty {
    height: 10px !important;
    cursor: pointer;
  }

  .inline_player .progbar_fill {
    height: 100% !important;
  }

  .inline_player .thumb {
    width: 8px !important;
    height: 20px !important;
    top: -7px !important;
    border-radius: 6px !important;
    cursor: pointer;
  }
`;
document.head.appendChild(style);

(function () {
  'use strict';

  function simulateDraggableDrag(thumb, targetX) {
    const $thumb = window.jQuery(thumb);
    const offset = $thumb.offset();
    const startX = offset.left + ($thumb.width() / 2);
    const startY = offset.top + ($thumb.height() / 2);

    const eMouseDown = new MouseEvent('mousedown', {
      bubbles: true,
      cancelable: true,
      clientX: startX,
      clientY: startY
    });
    thumb.dispatchEvent(eMouseDown);

    const eMouseMove = new MouseEvent('mousemove', {
      bubbles: true,
      cancelable: true,
      clientX: targetX,
      clientY: startY
    });
    document.dispatchEvent(eMouseMove);

    const eMouseUp = new MouseEvent('mouseup', {
      bubbles: true,
      cancelable: true,
      clientX: targetX,
      clientY: startY
    });
    document.dispatchEvent(eMouseUp);
  }

  function setupClickableSeek() {
    const players = document.querySelectorAll('.inline_player');

    players.forEach(player => {
      const progbar = player.querySelector('.progbar_empty');
      const thumb = player.querySelector('.thumb');

      if (!progbar || !thumb || progbar.dataset.enhancedSeek) return;
      progbar.dataset.enhancedSeek = 'true';

      progbar.addEventListener('click', e => {
        simulateDraggableDrag(thumb, e.clientX);
      });
    });
  }

  const observer = new MutationObserver(() => setupClickableSeek());
  observer.observe(document.body, { childList: true, subtree: true });

  if (document.readyState !== 'loading') {
    setupClickableSeek();
  } else {
    document.addEventListener('DOMContentLoaded', setupClickableSeek);
  }
})();
