(function () {
	'use strict';
	var TXT = { pt: 'Ver no mapa', en: 'View on map', es: 'Ver en el mapa' };
	function idioma() {
		var m = document.cookie.match(/(?:^|;\s*)googtrans=\/[^\/;]*\/([a-zA-Z-]+)/);
		var l = m ? m[1] : (document.documentElement.getAttribute('lang') || 'pt');
		l = String(l).slice(0, 2).toLowerCase();
		return TXT[l] ? l : 'pt';
	}
	function aplicar() {
		var t = TXT[idioma()];
		document.querySelectorAll('.cu-mapa-t').forEach(function (s) { s.textContent = t; });
	}
	if (!document.querySelector('.cu-mapa-t')) { return; }
	aplicar();
	document.addEventListener('click', function (e) {
		if (e.target && e.target.closest && e.target.closest('[data-gt-lang]')) { setTimeout(aplicar, 400); setTimeout(aplicar, 1500); }
	}, true);
	if ('MutationObserver' in window) {
		new MutationObserver(aplicar).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
	}
})();
