(function () {
	'use strict';
	if (!window.requestAnimationFrame) { return; }
	if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
	var pagina = document.querySelector('[data-tipo="pagina"]');
	if (!pagina) { return; }
	/* O que anima: widgets de conteúdo e cartões. Fora: capa da home (aeee4c4) e widgets já animados pelo Elementor. */
	var SEL = '.peca-titulo, .peca-texto, .peca-etiqueta, .peca-imagem, .peca-botao, .peca-lista, .peca-icone, .f-widget-form, .peca-dinamica, .peca-noticias, .peca-redes, .acard';
	var alvos = [].filter.call(pagina.querySelectorAll(SEL), function (el) {
		if (el.closest('.capa')) { return false; }
		if (el.classList.contains('invisivel') || el.closest('.invisivel')) { return false; }
		if (el.closest('.acard') && !el.classList.contains('acard')) { return false; } /* cartão anima inteiro */
		return true;
	});
	var altura = window.innerHeight || document.documentElement.clientHeight;
	var marcados = [];
	alvos.forEach(function (el) {
		var r = el.getBoundingClientRect();
		if (r.top < altura * 0.92) { return; } /* já visível ao carregar: não esconde */
		el.classList.add('ciamed-rev');
		marcados.push(el);
	});
	if (!marcados.length) { return; }
	/* Cascata: itens marcados do mesmo grupo (mesma coluna/grade; cartões contam pela grade) entram com 90 ms de diferença (máx. 5). */
	var grupos = [];
	marcados.forEach(function (el) {
		var g = el.classList.contains('acard') && el.parentElement ? el.parentElement.parentElement : el.parentElement;
		var item = null;
		for (var k = 0; k < grupos.length; k++) { if (grupos[k].g === g) { item = grupos[k]; break; } }
		if (!item) { item = { g: g, n: 0 }; grupos.push(item); }
		if (item.n > 0) { el.style.setProperty('--ciamed-atraso', (Math.min(item.n, 5) * 0.09) + 's'); }
		item.n++;
	});
	document.documentElement.classList.add('ciamed-anim-on');
	/* Revela quando o item entra na tela OU quando a rolagem já passou dele (rolagem rápida, tecla End, link âncora):
	   nada fica escondido acima da tela. Verificação leve, uma vez por quadro (requestAnimationFrame). */
	var pendentes = marcados.slice();
	var agendado = false;
	function verificar() {
		agendado = false;
		var limite = (window.innerHeight || document.documentElement.clientHeight) * 0.9;
		pendentes = pendentes.filter(function (el) {
			if (el.getBoundingClientRect().top < limite) { el.classList.add('ciamed-rev-ok'); return false; }
			return true;
		});
		if (!pendentes.length) {
			window.removeEventListener('scroll', agendar);
			window.removeEventListener('resize', agendar);
		}
	}
	function agendar() {
		if (!agendado) { agendado = true; window.requestAnimationFrame(verificar); }
	}
	window.addEventListener('scroll', agendar, { passive: true });
	window.addEventListener('resize', agendar, { passive: true });
	window.addEventListener('load', agendar);
	agendar();
	/* Impressão: mostra tudo. */
	window.addEventListener('beforeprint', function () { marcados.forEach(function (el) { el.classList.add('ciamed-rev-ok'); }); });
})();
