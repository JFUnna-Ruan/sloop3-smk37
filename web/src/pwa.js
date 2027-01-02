/* The editor as an app: a service worker (opens without a connection) and an "App" button where the browser offers to install it. */
(function () {
  if (!/^https?:$/.test(location.protocol)) return;          /* not from a saved file */
  if ('serviceWorker' in navigator) addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  var ev = null, btn = null;
  addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); ev = e; if (btn) return;
    var ref = document.getElementById('b_inst'); if (!ref || !ref.parentNode) return;
    btn = document.createElement('a'); btn.className = 'btn sm'; btn.id = 'b_app'; btn.href = '#'; btn.style.textDecoration = 'none'; btn.textContent = '\u2B07 App'; btn.title = 'Install the editor as an app';
    btn.onclick = function (x) { x.preventDefault(); if (!ev) return; ev.prompt(); ev.userChoice.then(function () { ev = null; if (btn) { btn.remove(); btn = null; } }); };
    ref.parentNode.insertBefore(btn, ref);
  });
  addEventListener('appinstalled', function () { ev = null; if (btn) { btn.remove(); btn = null; } });
})();
