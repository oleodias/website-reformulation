/* Linha do tempo: preenche a linha e destaca cada marco conforme a página rola. */
(function () {
	'use strict';
	var secao = document.querySelector('.linha-tempo');
	if (!secao || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
	var trilho = secao.querySelector('.linha-tempo-trilho');
	var marcos = [].slice.call(secao.querySelectorAll('.marco'));
	var agendado = false;
	function atualiza() {
		agendado = false;
		var limite = window.innerHeight * 0.65; /* altura da tela em que o marco "chega" */
		var t = trilho.getBoundingClientRect();
		trilho.style.setProperty('--avanco', Math.max(0, Math.min(1, (limite - t.top) / t.height)));
		marcos.forEach(function (m) { m.classList.toggle('alcancado', m.getBoundingClientRect().top < limite); });
	}
	function agenda() {
		if (!agendado) { agendado = true; window.requestAnimationFrame(atualiza); }
	}
	secao.classList.add('anima');
	atualiza();
	window.addEventListener('scroll', agenda, { passive: true });
	window.addEventListener('resize', agenda, { passive: true });
	window.addEventListener('beforeprint', function () { secao.classList.remove('anima'); trilho.style.removeProperty('--avanco'); });
	window.addEventListener('afterprint', function () { secao.classList.add('anima'); agenda(); });
})();
