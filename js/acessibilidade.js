(function () {
	'use strict';
	var TEAL = 'rgb(0, 179, 178)';
	function lum(c) {
		var m = (c || '').match(/[\d.]+/g);
		if (!m) { return null; }
		var a = m.slice(0, 3).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
		return { L: 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2], a: m[3] === undefined ? 1 : +m[3] };
	}
	/* Fundo claro e sólido? Retorna false se houver foto, vídeo, sobreposição ou fundo escuro no caminho. */
	function fundoClaro(el) {
		while (el && el !== document.documentElement) {
			var s = getComputedStyle(el);
			if (s.backgroundImage !== 'none' && s.backgroundImage.indexOf('gradient') === -1) { return false; }
			if (el.querySelector(':scope > .video-fundo, :scope > .fundo-escuro, :scope > .c-background-slideshow')) { return false; }
			var pb = lum(getComputedStyle(el, '::before').backgroundColor);
			if (pb && pb.a > 0.3 && pb.L < 0.5) { return false; }
			var b = lum(s.backgroundColor);
			if (b && b.a > 0.9) { return b.L > 0.6; }
			el = el.parentElement;
		}
		return true;
	}
	function temTexto(el) {
		for (var i = 0; i < el.childNodes.length; i++) {
			if (el.childNodes[i].nodeType === 3 && el.childNodes[i].textContent.trim()) { return true; }
		}
		return false;
	}
	/* 1. Contraste. */
	function contraste() {
		var raiz = document.querySelectorAll('main, footer, [data-tipo="rodape"], [data-tipo="pagina"]');
		Array.prototype.forEach.call(raiz, function (r) {
			Array.prototype.forEach.call(r.querySelectorAll('*'), function (el) {
				if (el.classList.contains('ca11y-tx') || el.classList.contains('ca11y-bt')) { return; }
				var s = getComputedStyle(el);
				if (s.color === TEAL && temTexto(el) && fundoClaro(el)) { el.classList.add('ca11y-tx'); }
				if (s.backgroundColor === TEAL && el.matches('a, button, .btn') && el.parentElement && fundoClaro(el.parentElement)) { el.classList.add('ca11y-bt'); }
			});
		});
	}
	/* 4. Nomes acessíveis. */
	function nomes() {
		var idiomas = { pt: 'Português', en: 'English', es: 'Español' };
		Array.prototype.forEach.call(document.querySelectorAll('a.glink[data-gt-lang]'), function (a) {
			var n = idiomas[a.getAttribute('data-gt-lang')];
			if (n) { a.setAttribute('aria-label', n); a.setAttribute('title', n); a.setAttribute('lang', a.getAttribute('data-gt-lang')); }
		});
		Array.prototype.forEach.call(document.querySelectorAll('a, button'), function (a) {
			if (a.closest('#wpadminbar') || a.getAttribute('aria-label') || a.getAttribute('aria-labelledby') || a.textContent.trim()) { return; }
			if (a.querySelector('img[alt]:not([alt=""]), svg title')) { return; }
			var p = a.parentElement, h = null;
			while (p && !h && p !== document.body) { h = p.querySelector('h1, h2, h3, h4, h5, h6'); p = p.parentElement; }
			if (h && h.textContent.trim()) { a.setAttribute('aria-label', 'Saiba mais: ' + h.textContent.trim().replace(/\s+/g, ' ')); }
		});
	}
	/* 3. Vídeo da capa. */
	function video() {
		var v = document.querySelector('.capa .video-fundo video');
		if (!v) { return; }
		var capa = v.closest('.capa');
		var b = document.createElement('button');
		var P = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
		var R = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg>';
		b.type = 'button';
		b.className = 'ca11y-vid';
		function estado() {
			var parado = v.paused;
			b.innerHTML = parado ? R : P;
			b.setAttribute('aria-label', parado ? 'Reproduzir vídeo de fundo' : 'Pausar vídeo de fundo');
			b.title = b.getAttribute('aria-label');
		}
		b.addEventListener('click', function () {
			if (v.paused) { v.dataset.ca11yPausa = ''; var pr = v.play(); if (pr && pr.catch) { pr.catch(function () {}); } } else { v.pause(); v.dataset.ca11yPausa = '1'; }
		});
		v.addEventListener('play', function () { if (v.dataset.ca11yPausa === '1') { v.pause(); } estado(); });
		v.addEventListener('pause', estado);
		if (getComputedStyle(capa).position === 'static') { capa.style.position = 'relative'; }
		capa.appendChild(b);
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { v.dataset.ca11yPausa = '1'; v.pause(); }
		estado();
	}
	/* 5. Área de toque mínima (~44 px) em telas de toque/estreitas. */
	var mq = window.matchMedia('(pointer: coarse)'); /* só telas de toque: com mouse, a área extra só atrapalhava (cliques "fantasmas"). */
	function toque() {
		Array.prototype.forEach.call(document.querySelectorAll('.ca11y-hit'), function (e) { e.classList.remove('ca11y-hit', 'ca11y-rel'); e.style.removeProperty('--ca-x'); e.style.removeProperty('--ca-y'); });
		if (!mq.matches) { return; }
		Array.prototype.forEach.call(document.querySelectorAll('a[href], button, [role="button"], .menu-botao'), function (e) {
			if (e.closest('#wpadminbar') || e.classList.contains('skip-link') || e.classList.contains('screen-reader-text')) { return; }
			var r = e.getBoundingClientRect();
			if (!r.width || !r.height || (r.width >= 44 && r.height >= 44)) { return; }
			var s = getComputedStyle(e);
			if (s.visibility === 'hidden' || s.overflow !== 'visible' || getComputedStyle(e, '::before').content !== 'none') { return; }
			var x = Math.min(10, Math.max(0, (44 - r.width) / 2)), y = Math.min(12, Math.max(0, (44 - r.height) / 2));
			e.style.setProperty('--ca-x', x + 'px');
			e.style.setProperty('--ca-y', y + 'px');
			e.classList.add('ca11y-hit');
			if (s.position === 'static') { e.classList.add('ca11y-rel'); }
		});
	}
	/* Unidades: "cola" a última palavra do nome da cidade na sigla do estado (nunca quebra entre elas). */
	function siglas() {
		Array.prototype.forEach.call(document.querySelectorAll('.unit-list.cu-lista .nm'), function (n) {
			var u = n.querySelector('.uf'), t = u && u.previousSibling;
			if (!u || !t || t.nodeType !== 3 || n.querySelector('.ca11y-nw')) { return; }
			var m = t.textContent.match(/^([\s\S]*?)(\S+)\s*$/);
			if (!m) { return; }
			t.textContent = m[1];
			var w = document.createElement('span');
			w.className = 'ca11y-nw';
			w.appendChild(document.createTextNode(m[2]));
			n.insertBefore(w, u);
			w.appendChild(u);
		});
	}
	/* 6. Chat no celular só após rolar. */
	function rolou() {
		if (window.scrollY > window.innerHeight * 0.6) {
			document.documentElement.classList.add('ca11y-rolou');
			window.removeEventListener('scroll', rolou);
		}
	}
	function seguro(f) { try { f(); } catch (e) { /* nunca quebrar a página */ } }
	seguro(contraste);
	seguro(nomes);
	seguro(video);
	seguro(siglas);
	window.addEventListener('scroll', rolou, { passive: true });
	rolou();
	window.addEventListener('load', function () { seguro(contraste); seguro(nomes); seguro(toque); });
	/* Conteúdo trocado sem recarregar (ex.: paginação das Notícias, v0.28): reaplica os ajustes. */
	document.addEventListener('ciamed:conteudo', function () { seguro(contraste); seguro(nomes); seguro(toque); });
	var t;
	window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { seguro(toque); }, 250); });
})();
