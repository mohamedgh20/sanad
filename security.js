/* SANAD security bootstrap: force HTTPS and refuse to run inside a frame (anti-clickjacking). */
(function () {
  try {
    var h = location.hostname;
    if (location.protocol === 'http:' && !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(h)) {
      location.replace('https:' + location.href.substring(location.protocol.length));
      return;
    }
    if (window.top !== window.self) {
      document.documentElement.style.display = 'none';
      try { window.top.location.replace(window.self.location.href); } catch (e) {}
    }
  } catch (e) {}
})();
