(function () {
  'use strict';
  if (typeof GameLoadingScreen !== 'function') return;
  try {
    document.body.classList.add('site-booting');
    window.__siteBootDone = false;
    window.__siteLoader = new GameLoadingScreen({
      imageUrl: 'items/load/loading-background.png',
      root: document.body,
      rotationMs: 6000,
      fadeMs: 450
    });
  } catch (err) {
    document.body.classList.remove('site-booting');
    window.__siteLoader = null;
    if (window.console && console.error) console.error('加载界面初始化失败', err);
  }
})();
