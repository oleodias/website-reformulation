/*
 * Bandeiras de idioma. Usa o tradutor do GTranslate, o mesmo do site atual (precisa de internet).
 * Os textos revisados à mão ficam em js/traducoes.js e têm prioridade sobre a tradução automática.
 */
(function () {
	'use strict';
	var PADRAO = 'pt', script = null;
	var links = [].slice.call(document.querySelectorAll('.idiomas a[data-gt-lang]'));
	if (!links.length) { return; }
	function atual() {
		var m = document.cookie.match(/(?:^|;\s*)googtrans=\/[^\/;]*\/([a-zA-Z-]+)/);
		return m ? m[1] : PADRAO;
	}
	function carrega(depois) {
		if (script) { if (depois) { if (window.__GT) { depois(); } else { script.addEventListener('load', depois, { once: true }); } } return; }
		script = document.createElement('script');
		script.src = 'https://cdn.gtranslate.net/widgets/latest/lib.min.js';
		if (depois) { script.addEventListener('load', depois, { once: true }); }
		document.body.appendChild(script);
	}
	function marca(l) { links.forEach(function (a) { var s = a.getAttribute('data-gt-lang') === l; a.classList.toggle('gt-current-lang', s); if (s) { a.setAttribute('aria-current', 'true'); } else { a.removeAttribute('aria-current'); } }); }
	links.forEach(function (a) {
		a.addEventListener('pointerenter', function () { carrega(); }, { once: true });
		a.addEventListener('click', function (e) {
			e.preventDefault();
			var l = a.getAttribute('data-gt-lang');
			marca(l);
			carrega(function () { window.__GT.translator.translate(PADRAO, l); });
		});
	});
	marca(atual());
	if (atual() !== PADRAO) { carrega(); }
})();
