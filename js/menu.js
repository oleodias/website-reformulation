/* Menu principal: submenus no computador (mouse e teclado) e menu do celular. */
(function () {
	'use strict';
	var area = document.getElementById('menu');
	if (!area) { return; }
	var computador = area.querySelector('.menu-computador');
	var botao = area.querySelector('.menu-botao');
	var gaveta = botao && botao.nextElementSibling;

	/* Marca a página atual (e o item pai dela). */
	var aqui = location.pathname.replace(/index\.html$/, '');
	area.querySelectorAll('a[href]').forEach(function (a) {
		var u = new URL(a.href, location.href);
		if (a.getAttribute('href').indexOf('#') > -1 || u.origin !== location.origin || u.pathname !== aqui) { return; }
		a.classList.add('menu-link-atual');
		a.setAttribute('aria-current', 'page');
		a.parentElement.classList.add('current-menu-item');
		for (var p = a.parentElement.parentElement.closest('li'); p; p = p.parentElement.closest('li')) { p.classList.add('current-menu-ancestor', 'current-menu-parent'); }
	});

	function sub(li) { return li.querySelector(':scope > .menu-suspenso'); }
	function link(li) { return li.querySelector(':scope > a'); }
	function abrir(li, sim) {
		var s = sub(li), a = link(li);
		if (!s) { return; }
		s.style.display = sim ? 'block' : 'none';
		a.classList.toggle('highlighted', sim);
		a.setAttribute('aria-expanded', String(sim));
		if (!sim) { s.querySelectorAll('li').forEach(function (f) { abrir(f, false); }); }
	}

	/* ---------- Computador ---------- */
	if (computador) {
		computador.querySelectorAll('li').forEach(function (li) {
			if (!sub(li)) { return; }
			var t;
			li.addEventListener('mouseenter', function () { clearTimeout(t); abrir(li, true); });
			li.addEventListener('mouseleave', function () { t = setTimeout(function () { abrir(li, false); }, 200); });
			li.addEventListener('focusin', function () { clearTimeout(t); abrir(li, true); });
			li.addEventListener('focusout', function (e) { if (!li.contains(e.relatedTarget)) { abrir(li, false); } });
			link(li).addEventListener('click', function (e) {
				if (link(li).getAttribute('href') === '#') { e.preventDefault(); abrir(li, true); }
			});
		});
		computador.addEventListener('keydown', function (e) {
			if (e.key !== 'Escape') { return; }
			var li = e.target.closest('li.menu-item-has-children');
			if (li) { link(li).focus(); abrir(li, false); }
		});
	}

	/* ---------- Celular ---------- */
	if (!botao || !gaveta) { return; }
	function largura() {
		/* a gaveta ocupa a tela toda, mesmo estando dentro do cabeçalho */
		gaveta.style.width = document.documentElement.clientWidth + 'px';
		gaveta.style.left = '0px';
		gaveta.style.left = -gaveta.getBoundingClientRect().left + 'px';
		var h = botao.getBoundingClientRect();
		gaveta.style.top = (botao.offsetTop + h.height) + 'px';
		area.style.setProperty('--menu-height', 'calc(100vh - ' + Math.round(h.bottom + 10) + 'px)');
	}
	function gavetaAberta(sim) {
		if (sim) { largura(); }
		botao.classList.toggle('aberto', sim);
		botao.setAttribute('aria-expanded', String(sim));
		botao.setAttribute('aria-label', sim ? 'Fechar menu' : 'Abrir menu');
		gaveta.setAttribute('aria-hidden', String(!sim));
		gaveta.querySelectorAll('a').forEach(function (a) { if (sim) { a.removeAttribute('tabindex'); } else { a.setAttribute('tabindex', '-1'); } });
		if (!sim) { gaveta.querySelectorAll('li').forEach(function (li) { abrir(li, false); }); }
	}
	botao.addEventListener('click', function () { gavetaAberta(!botao.classList.contains('aberto')); });
	botao.addEventListener('keydown', function (e) {
		if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); botao.click(); }
	});
	gaveta.addEventListener('click', function (e) {
		var a = e.target.closest('a');
		if (!a) { return; }
		var li = a.parentElement;
		if (sub(li) && (e.target.closest('.sub-arrow') || a.getAttribute('aria-expanded') !== 'true' || a.getAttribute('href') === '#')) {
			e.preventDefault(); /* primeiro toque abre o submenu; o segundo segue o link */
			abrir(li, a.getAttribute('aria-expanded') !== 'true');
			return;
		}
		gavetaAberta(false);
	});
	document.addEventListener('keydown', function (e) {
		if (e.key === 'Escape' && botao.classList.contains('aberto')) { gavetaAberta(false); botao.focus(); }
	});
	window.addEventListener('resize', function () { if (botao.classList.contains('aberto')) { largura(); } });
})();
