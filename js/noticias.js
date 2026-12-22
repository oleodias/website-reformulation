(function () {
	'use strict';
	if (!window.fetch || !window.history || !history.pushState || !window.DOMParser) { return; }
	var widgets = document.querySelectorAll('.peca-noticias');
	if (!widgets.length) { return; }
	var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var cache = {};
	var aviso = document.createElement('div');
	aviso.setAttribute('aria-live', 'polite');
	aviso.className = 'so-leitor';
	document.body.appendChild(aviso);

	function baixar(url) {
		if (!cache[url]) {
			cache[url] = fetch(url, { credentials: 'same-origin' }).then(function (r) {
				if (!r.ok) { throw new Error(r.status); }
				return r.text();
			});
			cache[url].catch(function () { delete cache[url]; });
		}
		return cache[url];
	}
	function esperar(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
	function linkDaPaginacao(e) {
		var a = e.target.closest && e.target.closest('.peca-noticias .paginacao a[href]');
		if (!a || a.origin !== location.origin) { return null; }
		return a;
	}

	function trocar(w, url, empurrar) {
		var id = 'lista';
		var lista = w.querySelector('.noticias-area');
		var pag = w.querySelector('.paginacao');
		if (!id || !lista) { location.href = url; return; }
		w.classList.add('ca-carregando');
		w.setAttribute('aria-busy', 'true');
		var cartoes = Array.prototype.slice.call(lista.children);
		if (!calmo) { cartoes.forEach(function (c) { c.classList.add('ca-sai'); }); }
		Promise.all([baixar(url), esperar(calmo ? 0 : 220)]).then(function (res) {
			var doc = new DOMParser().parseFromString(res[0], 'text/html');
			var novo = doc.querySelector('.noticias-area');
			var novaPag = doc.querySelector('.paginacao');
			if (!novo) { throw new Error('sem lista'); }
			/* A página baixada pode estar em outra pasta: transforma os links em endereços completos. */
			[novo, novaPag].forEach(function (bloco) {
				if (!bloco) { return; }
				bloco.querySelectorAll('[href], [src]').forEach(function (el) {
					var k = el.hasAttribute('src') ? 'src' : 'href';
					el.setAttribute(k, new URL(el.getAttribute(k), url).href);
				});
			});
			lista.style.minHeight = lista.offsetHeight + 'px'; /* evita "pulo" da página durante a troca */
			lista.innerHTML = novo.innerHTML;
			if (pag && novaPag) { pag.innerHTML = novaPag.innerHTML; }
			if (empurrar) { history.pushState({ caNoticias: id }, '', url); }
			if (doc.title) { document.title = doc.title; }
			var novos = Array.prototype.slice.call(lista.children);
			if (!calmo) {
				novos.forEach(function (c, i) { c.classList.add('ca-entra'); c.style.transitionDelay = (i * 0.07) + 's'; });
				requestAnimationFrame(function () { requestAnimationFrame(function () {
					novos.forEach(function (c) { c.classList.add('ca-ok'); });
				}); });
				setTimeout(function () { novos.forEach(function (c) { c.classList.remove('ca-entra', 'ca-ok'); c.style.transitionDelay = ''; }); }, 900);
			}
			setTimeout(function () { lista.style.minHeight = ''; }, calmo ? 0 : 500);
			/* Rola até o início da lista se ele estiver fora da tela (comum no celular). */
			var cab = document.getElementById('header');
			var folga = (cab ? cab.offsetHeight : 0) + 20;
			var topo = w.getBoundingClientRect().top;
			if (topo < folga || topo > window.innerHeight * 0.5) {
				window.scrollTo({ top: window.scrollY + topo - folga, behavior: calmo ? 'auto' : 'smooth' });
			}
			var atual = w.querySelector('.paginacao .current');
			var total = w.querySelectorAll('.paginacao .page-numbers:not(.prev):not(.next)').length;
			aviso.textContent = 'Página ' + (atual ? atual.textContent.replace(/\D+/g, '') : '') + (total ? ' de ' + total : '') + ' carregada.';
			document.dispatchEvent(new CustomEvent('ciamed:conteudo', { detail: { alvo: w } }));
		}).catch(function () {
			location.href = url; /* plano B: abre do jeito normal */
		}).then(function () {
			w.classList.remove('ca-carregando');
			w.removeAttribute('aria-busy');
		});
	}

	document.addEventListener('click', function (e) {
		if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) { return; }
		var a = linkDaPaginacao(e);
		if (!a) { return; }
		e.preventDefault();
		trocar(a.closest('.peca-noticias'), a.href, true);
	});
	function antecipar(e) { var a = linkDaPaginacao(e); if (a) { baixar(a.href); } }
	document.addEventListener('mouseover', antecipar, { passive: true });
	document.addEventListener('touchstart', antecipar, { passive: true });
	document.addEventListener('focusin', antecipar);

	history.replaceState(Object.assign({}, history.state, { caNoticias: true }), '');
	window.addEventListener('popstate', function (e) {
		if (!e.state || !e.state.caNoticias) { return; }
		var w = widgets[0];
		if (w) { trocar(w, location.href, false); }
	});
})();
