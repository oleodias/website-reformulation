(function () {
	'use strict';
	var ARTES = {"pt":{"src":window.CIAMED.raiz+"imagens/capa/capa-vida-pt.webp","alt":"O que importa é a vida — Cuidar das pessoas muda o mundo. Ciamed Distribuidora de Medicamentos"},"en":{"src":window.CIAMED.raiz+"imagens/capa/capa-vida-en.webp","alt":"What matters is life — Caring for people changes the world. Ciamed, pharmaceutical distributor"},"es":{"src":window.CIAMED.raiz+"imagens/capa/capa-vida-es.webp","alt":"Lo que importa es la vida — Cuidar a las personas cambia el mundo. Ciamed, distribuidora de medicamentos"}};
	var img = document.querySelector('.ciamed-capa-arte img');
	if (!img) { return; }

	/* Valores originais (português), usados para restaurar. */
	var orig = { src: img.getAttribute('src'), srcset: img.getAttribute('srcset'), sizes: img.getAttribute('sizes'), alt: img.getAttribute('alt') };
	var atual = 'pt';

	function idioma() {
		var m = document.cookie.match(/(?:^|;\s*)googtrans=\/[^\/;]*\/([a-zA-Z-]+)/);
		var l = m ? m[1] : (document.documentElement.getAttribute('lang') || 'pt');
		l = String(l).slice(0, 2).toLowerCase();
		return ARTES[l] ? l : 'pt';
	}

	function aplicar() {
		var l = idioma();
		if (l === atual) { return; }
		atual = l;
		if (l === 'pt') {
			img.setAttribute('src', orig.src);
			if (orig.srcset) { img.setAttribute('srcset', orig.srcset); }
			if (orig.sizes) { img.setAttribute('sizes', orig.sizes); }
			img.setAttribute('alt', orig.alt || ARTES.pt.alt);
			return;
		}
		/* srcset é removido para o navegador não escolher a versão em português. */
		img.removeAttribute('srcset');
		img.removeAttribute('sizes');
		img.setAttribute('src', ARTES[l].src);
		img.setAttribute('alt', ARTES[l].alt);
	}

	/* Pré-carrega as outras artes depois que a página terminar de carregar. */
	window.addEventListener('load', function () {
		Object.keys(ARTES).forEach(function (k) { if (k !== 'pt') { (new Image()).src = ARTES[k].src; } });
	});

	aplicar();
	/* O GTranslate traduz sem recarregar: observa a troca de idioma na tag <html>. */
	if ('MutationObserver' in window) {
		new MutationObserver(aplicar).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'class'] });
	}
	document.addEventListener('click', function (e) {
		if (e.target && e.target.closest && e.target.closest('[data-gt-lang]')) { setTimeout(aplicar, 400); setTimeout(aplicar, 1500); }
	}, true);
})();
