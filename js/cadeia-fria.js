(function () {
	'use strict';
	var DESTINO = window.CIAMED.raiz + 'produtos/#cadeia-fria';
	var TXT = { pt: 'Conheça nossa cadeia fria →', en: 'Discover our cold chain →', es: 'Conozca nuestra cadena de frío →' };

	function idioma() {
		var m = document.cookie.match(/(?:^|;\s*)googtrans=\/[^\/;]*\/([a-zA-Z-]+)/);
		var l = m ? m[1] : (document.documentElement.getAttribute('lang') || 'pt');
		l = String(l).slice(0, 2).toLowerCase();
		return TXT[l] ? l : 'pt';
	}
	function card() { return document.querySelector('.dc-card[data-index="0"]'); }
	function preparar() {
		var c = card();
		if (!c) { return; }
		var cap = c.querySelector('.dc-cap');
		if (!cap) { return; }
		var s = cap.querySelector('.ciamed-dc-mais');
		if (!s) {
			s = document.createElement('span');
			s.className = 'ciamed-dc-mais notranslate';
			cap.appendChild(s);
		}
		s.textContent = TXT[idioma()];
		c.setAttribute('aria-label', (c.querySelector('.dc-title') || c).textContent.trim() + ' — ' + TXT[idioma()]);
	}
	function principal(el) { return el && el.closest && el.closest('.dc-card.main[data-index="0"]'); }

	/* Fase de captura: só age quando o card da cadeia fria JÁ está em destaque. */
	document.addEventListener('click', function (e) {
		if (principal(e.target)) {
			e.preventDefault();
			e.stopPropagation();
			window.location.href = DESTINO;
		}
		if (e.target && e.target.closest && e.target.closest('[data-gt-lang]')) { setTimeout(preparar, 400); setTimeout(preparar, 1500); }
	}, true);
	document.addEventListener('keydown', function (e) {
		if ((e.key === 'Enter' || e.key === ' ') && principal(e.target)) { e.preventDefault(); window.location.href = DESTINO; }
	});

	function iniciar() {
		preparar();
		var c = card();
		if (c && !c.hasAttribute('tabindex')) { c.setAttribute('tabindex', '0'); c.setAttribute('role', 'link'); }
	}
	if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', iniciar); } else { iniciar(); }
	window.addEventListener('load', iniciar);
	if ('MutationObserver' in window) {
		new MutationObserver(preparar).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
	}
})();
