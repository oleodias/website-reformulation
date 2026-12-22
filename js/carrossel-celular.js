(function () {
	'use strict';
	var root = document.querySelector('.descubra');
	if (!root) { return; }
	var stage = root.querySelector('.dc-stage'), dots = root.querySelector('.dc-dots');
	var prev = document.getElementById('dcPrev'), next = document.getElementById('dcNext');
	var cards = root.querySelectorAll('.dc-card');
	if (!stage || !dots || !prev || !next || !cards.length) { return; }
	var mq = window.matchMedia('(max-width: 767px)');
	/* Bolinhas (uma por foto): mostram a atual e levam direto à foto tocada. */
	function atual() { for (var i = 0; i < cards.length; i++) { if (cards[i].classList.contains('main')) { return +cards[i].getAttribute('data-index'); } } return 0; }
	function irPara(alvo) {
		var n = cards.length, a = atual(), passos = (alvo - a + n) % n, volta = (a - alvo + n) % n;
		var btn = passos <= volta ? next : prev, k = Math.min(passos, volta);
		for (var j = 0; j < k; j++) { btn.click(); }
	}
	var lista = [];
	if (!dots.children.length) {
		for (var i = 0; i < cards.length; i++) {
			var b = document.createElement('button');
			b.type = 'button';
			b.className = 'ca-dc-dot';
			b.setAttribute('aria-label', 'Foto ' + (i + 1) + ' de ' + cards.length);
			(function (k) { b.addEventListener('click', function () { irPara(k); }); })(i);
			dots.appendChild(b);
			lista.push(b);
		}
	}
	function pinta() { var a = atual(); lista.forEach(function (b, k) { b.setAttribute('aria-current', String(k === a)); }); }
	pinta();
	if ('MutationObserver' in window) { new MutationObserver(pinta).observe(stage, { subtree: true, attributes: true, attributeFilter: ['class'] }); }
	/* Deslizar com o dedo (só no celular): esquerda = próxima, direita = anterior. */
	var x0 = null, y0 = null;
	stage.addEventListener('touchstart', function (e) { if (!mq.matches) { return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
	stage.addEventListener('touchend', function (e) {
		if (x0 === null) { return; }
		var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
		x0 = null;
		if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) { (dx < 0 ? next : prev).click(); }
	}, { passive: true });
})();
