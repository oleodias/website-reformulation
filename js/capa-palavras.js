(function () {
	'use strict';
	var tpl = document.getElementById('ciamed-capa2-tpl');
	var img = document.querySelector('.ciamed-capa-arte img');
	if (!tpl || !img || !tpl.content) { return; }
	var box = img.offsetParent;
	if (!box) { return; }
	var frag = tpl.content.cloneNode(true);
	var anim = frag.querySelector('.ciamed-anim');
	if (!anim) { return; }
	/* Idioma: segue as bandeiras do GTranslate (cookie googtrans), como a v0.11. */
	function idioma() {
		var m = document.cookie.match(/(?:^|;\s*)googtrans=\/[^\/;]*\/([a-zA-Z-]+)/);
		var l = m ? m[1] : (document.documentElement.getAttribute('lang') || 'pt');
		l = String(l).slice(0, 2).toLowerCase();
		return (l === 'en' || l === 'es') ? l : 'pt';
	}
	anim.setAttribute('data-lang', idioma());
	box.appendChild(frag);
	/* Ocupa exatamente o retângulo da arte estática (que fica invisível, mas no lugar, como plano B). */
	/* O enquadramento (680 x 284) é mais largo que a arte estática, para caber CONFIANÇA + a flecha.
	 * No computador a animação cresce para os lados (mesmo tamanho de letra da arte estática);
	 * em telas estreitas ela encolhe para caber, com 16 px de margem de cada lado. */
	function posicionar() {
		var r = img.getBoundingClientRect(), q = box.getBoundingClientRect();
		var w = Math.min(r.width * 680 / 520, (document.documentElement.clientWidth || window.innerWidth) - 32);
		var h = w * 284 / 680;
		var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
		anim.style.left = (cx - w / 2 - q.left) + 'px';
		anim.style.top = (cy - h / 2 - q.top) + 'px';
		anim.style.width = w + 'px';
		anim.style.height = h + 'px';
	}
	posicionar();
	if ('ResizeObserver' in window) { new ResizeObserver(posicionar).observe(img); }
	window.addEventListener('resize', posicionar);
	window.addEventListener('load', posicionar);
	document.querySelector('.ciamed-capa-arte').classList.add('ciamed-anim-on');
	/* Animação (arquivo enviado pelo Leo, sem alterações além do enquadramento). */
	(function () {
  'use strict';
  var root = document.querySelector('.ciamed-anim:not([data-ca-init])'); if (!root) return;
  root.setAttribute('data-ca-init', '1');
  var LABEL = { pt: 'O que importa é a VIDA. Cuidar das pessoas muda o mundo.', en: 'What matters is LIFE. Caring for people changes the world.', es: 'Lo que importa es la VIDA. Cuidar a las personas cambia el mundo.' };
  var svg = root.querySelector('.ca-svg'), shg = svg.querySelector('#ca-sh'), scrim = root.querySelector('.ca-scrim');
  var G, words, AX, arrow, shine, ph, sig, rules, N, TL, T_END;
  var T0 = 0.9, STEP = 2.7, ENTER = 1.0, EXIT = .6, STAG = .06, HOLD = STEP - .7, PAUSE = 1.9; /* PAUSE: intervalo antes de VIDA */
  var TP;
  function tw(i) { return T0 + i * STEP + (N > 1 && i === N - 1 ? PAUSE : 0); }
  function setLang() {
    var l = (root.getAttribute('data-lang') || 'auto').toLowerCase();
    if (l === 'auto') l = (document.documentElement.lang || 'pt').toLowerCase().slice(0, 2);
    if (!LABEL[l]) l = 'pt';
    root.setAttribute('data-active', l); root.setAttribute('aria-label', LABEL[l]);
    G = svg.querySelector('.ca-lang[data-l="' + l + '"]');
    words = [].map.call(G.querySelectorAll('.ca-w'), function (w) { return [].slice.call(w.querySelectorAll('.ca-l')); });
    AX = G.getAttribute('data-ax').split(',').map(Number);
    arrow = G.querySelector('.ca-arrow:not(.ca-shine)'); shine = G.querySelector('.ca-shine');
    ph = G.querySelector('.ca-phrase'); sig = G.querySelector('.ca-sig'); rules = G.querySelectorAll('.ca-rule');
    N = words.length; TL = tw(N - 1);
    TP = N > 1 ? T0 + (N - 2) * STEP + HOLD + EXIT + .3 : TL + .7;   /* início da assinatura: no intervalo (ou depois da palavra, no inglês) */
    T_END = Math.max(TL + ENTER + 1.4, TP + 1.6);
  }
  setLang();
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function p(t, a, d) { return cl((t - a) / d, 0, 1); }
  function eo(x) { return 1 - Math.pow(1 - x, 4); }          // easeOutQuart
  function ei(x) { return x * x * x; }                        // easeInCubic
  function eio(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  var DROP = 120;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function render(t) {
    t = cl(t, 0, T_END);
    scrim.style.opacity = p(t, 0, 1).toFixed(3);
    // frase: revela da esquerda para a direita
    var pp = eio(p(t, .1, 1.0));
    ph.style.clipPath = 'inset(-20% ' + ((1 - pp) * 100).toFixed(2) + '% -40% 0)'; ph.style.opacity = Math.min(1, pp * 3).toFixed(3);
    var rp = eio(p(t, TP - .2, .8)); for (var r = 0; r < rules.length; r++) rules[r].style.transform = 'scaleX(' + rp.toFixed(3) + ')';
    // palavras
    for (var i = 0; i < N; i++) {
      var ti = tw(i), last = i === N - 1, ls = words[i];
      for (var k = 0; k < ls.length; k++) {
        var e = eo(p(t, ti + k * STAG, ENTER)), y = (1 - e) * DROP, o = e;
        if (!last) { var x = ei(p(t, ti + HOLD + k * STAG * .8, EXIT)); y -= x * DROP; o *= 1 - Math.min(1, x * 1.8); }
        ls[k].style.transform = 'translateY(' + y.toFixed(2) + 'px)'; ls[k].style.opacity = o.toFixed(3);
      }
    }
    // flecha: entra com a 1ª palavra e desliza até o fim de cada palavra
    var axv = AX[0];
    for (var j = 1; j < N; j++) { var m = j === N - 1 && N > 1 ? eio(p(t, TP - .3, 1.3)) : eio(p(t, tw(j) - .55, 1.0)); axv += (AX[j] - AX[j - 1]) * m; }
    var ae = eo(p(t, T0 + .15, .9));
    var tr = 'translate(' + axv.toFixed(2) + 'px,' + ((1 - ae) * 40).toFixed(2) + 'px)';
    if (arrow && N > 1) { arrow.style.transform = tr; shine.style.transform = tr; }
    if (arrow) arrow.style.opacity = ae.toFixed(3);
    if (shine) {  // brilho que atravessa a flecha a cada palavra nova
      var sp = -1;
      for (j = 0; j < N; j++) { var q = p(t, tw(j) + .35, j === N - 1 ? 1.1 : .8); if (q > 0 && q < 1) sp = q; }
      shine.style.opacity = sp < 0 ? 0 : 1;
      if (sp >= 0) { var X = -300 + sp * 1300; shg.setAttribute('x1', X); shg.setAttribute('x2', X + 320); shg.setAttribute('y2', 320); }
    }
    var sg = eio(p(t, TP, 1.5));
    sig.style.clipPath = 'inset(-40% ' + ((1 - sg) * 100).toFixed(2) + '% -60% 0)'; sig.style.opacity = Math.min(1, sg * 4).toFixed(3);
  }

  function fit() { /* Ciamed: enquadramento fixo, igual ao da arte estática (o tamanho vem da imagem da capa) */ }

  var T = 0, playing = false, userPaused = false, hidden = false, done = false, raf = 0, last = 0;
  function frame(now) {
    raf = 0; if (!playing) return;
    T += Math.min((now - last) / 1000, .05); last = now; render(T);
    if (T >= T_END) { playing = false; done = true; return; }
    raf = requestAnimationFrame(frame);
  }
  function kick() { if (done || userPaused || hidden || reduce || playing) return; playing = true; last = performance.now(); raf = requestAnimationFrame(frame); }
  function stop() { playing = false; if (raf) cancelAnimationFrame(raf), raf = 0; }
  function play() { userPaused = false; kick(); }
  function pause() { userPaused = true; stop(); }
  window.CiamedAnim = {
    play: play, pause: pause, toggle: function () { (userPaused || !playing) ? play() : pause(); },
    replay: function () { stop(); done = false; userPaused = false; T = 0; render(0); kick(); },
    seek: function (t) { pause(); T = t; render(T); }
  };
  fit(); render(reduce ? T_END : 0); if (reduce) done = true;
  window.addEventListener('resize', fit);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { hidden = !es[0].isIntersecting; hidden ? stop() : kick(); }, { threshold: .2 }).observe(root); else kick();
  function hookVideo() {
    var st = root.closest('.c-top-section') || root.closest('.caixa.caixa-secao') || root.closest('section') || document;
    var v = st.querySelector('video'); if (!v || v.__ca) return; v.__ca = 1;
    v.addEventListener('pause', pause); v.addEventListener('play', play);
  }
  hookVideo(); window.addEventListener('load', hookVideo);
  /* troca de idioma ao vivo: mudar data-lang (ou o <html lang> com data-lang="auto") reinicia no novo idioma */
  if (window.MutationObserver) {
    var relang = function () { setLang(); window.CiamedAnim.replay(); };
    new MutationObserver(relang).observe(root, { attributes: true, attributeFilter: ['data-lang'] });
    new MutationObserver(function () { if ((root.getAttribute('data-lang') || 'auto') === 'auto') relang(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
})();
	var A = window.CiamedAnim;
	if (!A) { return; }
	/* Espera o vídeo da capa começar (classe "ciamed-video-ok" da v0.8.0) ou 6 s, como a v0.11.1. */
	var sec = document.querySelector('.capa');
	var iniciada = false, mo2 = null;
	function iniciar() {
		if (iniciada) { return; }
		iniciada = true;
		if (mo2) { mo2.disconnect(); }
		var v = sec && sec.querySelector('video');
		if (!v || !v.paused || !v.dataset.ca11yPausa) { A.play(); }
	}
	if (!sec || sec.classList.contains('ciamed-video-ok') || !('MutationObserver' in window)) {
		iniciar();
	} else {
		A.pause();
		mo2 = new MutationObserver(function () { if (sec.classList.contains('ciamed-video-ok')) { iniciar(); } });
		mo2.observe(sec, { attributes: true, attributeFilter: ['class'] });
		setTimeout(iniciar, 6000);
	}
	/* Troca de idioma pelas bandeiras: atualiza data-lang (a animação recomeça no novo idioma). */
	function aplicar() { var l = idioma(); if (anim.getAttribute('data-lang') !== l) { anim.setAttribute('data-lang', l); } }
	if ('MutationObserver' in window) {
		new MutationObserver(aplicar).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'class'] });
	}
	document.addEventListener('click', function (e) {
		if (e.target && e.target.closest && e.target.closest('[data-gt-lang]')) { setTimeout(aplicar, 400); setTimeout(aplicar, 1500); }
	}, true);
})();
