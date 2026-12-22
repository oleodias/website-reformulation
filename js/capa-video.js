(function () {
	'use strict';
	var sec = document.querySelector('.capa');
	if (!sec) { return; }
	function mostrar() { sec.classList.add('ciamed-video-ok'); }
	function preparar(v) {
		if (v.__ciamed) { return; }
		v.__ciamed = true;
		v.muted = true;
		v.setAttribute('playsinline', '');
		v.setAttribute('webkit-playsinline', '');
		v.addEventListener('timeupdate', function h() {
			if (v.currentTime >= 1) { mostrar(); v.removeEventListener('timeupdate', h); }
		});
	}
	function video() { return sec.querySelector('video'); }
	var v = video();
	if (v) { preparar(v); }
	if ('MutationObserver' in window) {
		var mo = new MutationObserver(function () { var x = video(); if (x) { preparar(x); } });
		mo.observe(sec, { childList: true, subtree: true });
		setTimeout(function () { mo.disconnect(); }, 15000);
	}
	/* Autoplay bloqueado (ex.: economia de bateria): tenta no primeiro gesto do visitante. */
	function tentar() {
		var x = video();
		if (x && x.paused) { var p = x.play(); if (p && p.catch) { p.catch(function () {}); } }
	}
	['touchstart', 'click', 'scroll'].forEach(function (ev) {
		window.addEventListener(ev, tentar, { once: true, passive: true });
	});
})();
