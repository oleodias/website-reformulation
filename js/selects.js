(function () {
	'use strict';
	var DICA = { pt: 'Selecione uma opção', en: 'Select an option', es: 'Seleccione una opción' };
	var ERRO = { pt: 'Escolha uma opção.', en: 'Please choose an option.', es: 'Elija una opción.' };
	function idioma() {
		var l = (document.documentElement.lang || 'pt').slice(0, 2);
		var m = document.cookie.match(/googtrans=\/[a-z]+\/([a-z]{2})/);
		if (m) { l = m[1]; }
		return DICA[l] ? l : 'pt';
	}
	var toque = window.matchMedia('(hover: none), (pointer: coarse)').matches;
	var n = 0;

	function prepara(sel) {
		if (sel.dataset.caSel || sel.multiple) { return; }
		sel.dataset.caSel = '1';
		var vazio = sel.options[0] && sel.options[0].value === '' ? sel.options[0] : null;
		if (vazio && !vazio.text.trim()) { vazio.text = DICA[idioma()]; }
		var wrap = sel.closest('.f-select-wrapper') || sel.parentElement;
		function marcaVazio() { sel.classList.toggle('ca-vazio', sel.value === ''); }
		marcaVazio();
		sel.addEventListener('change', marcaVazio);
		if (toque) {
			sel.addEventListener('focus', function () { wrap.classList.add('ca-aberto'); });
			sel.addEventListener('blur', function () { wrap.classList.remove('ca-aberto'); });
			sel.addEventListener('change', function () { wrap.classList.remove('ca-aberto'); });
			return;
		}
		/* ---------- Computador: lista personalizada ---------- */
		n++;
		var lbl = sel.id ? document.querySelector('label[for="' + sel.id + '"]') : null;
		if (lbl && !lbl.id) { lbl.id = 'ca-sel-l' + n; }
		wrap.classList.add('ca-sel');
		sel.tabIndex = -1;
		sel.setAttribute('aria-hidden', 'true');
		var bt = document.createElement('button');
		bt.type = 'button';
		bt.className = 'ca-sel-bt';
		bt.id = 'ca-sel-b' + n;
		bt.setAttribute('role', 'combobox');
		bt.setAttribute('aria-haspopup', 'listbox');
		bt.setAttribute('aria-expanded', 'false');
		bt.setAttribute('aria-controls', 'ca-sel-x' + n);
		if (sel.required) { bt.setAttribute('aria-required', 'true'); }
		if (lbl) { bt.setAttribute('aria-labelledby', lbl.id + ' ' + bt.id); lbl.setAttribute('for', bt.id); }
		var txt = document.createElement('span');
		bt.appendChild(txt);
		var ul = document.createElement('ul');
		ul.className = 'ca-sel-lista';
		ul.id = 'ca-sel-x' + n;
		ul.setAttribute('role', 'listbox');
		ul.tabIndex = -1;
		ul.hidden = true;
		if (lbl) { ul.setAttribute('aria-labelledby', lbl.id); }
		var ops = [];
		Array.prototype.forEach.call(sel.options, function (o, i) {
			if (o.disabled && o.value !== '') { return; }
			var li = document.createElement('li');
			li.className = 'ca-sel-op' + (o.value === '' ? ' ca-dica' : '');
			li.id = ul.id + '-' + i;
			li.setAttribute('role', 'option');
			li.textContent = o.text;
			li.dataset.i = i;
			ul.appendChild(li);
			ops.push(li);
		});
		wrap.appendChild(bt);
		wrap.appendChild(ul);
		var ativo = -1, busca = '', tBusca;
		function pinta() {
			var o = sel.options[sel.selectedIndex];
			txt.textContent = o ? o.text : '';
			bt.classList.toggle('ca-vazio', sel.value === '');
			ops.forEach(function (li) { li.setAttribute('aria-selected', String(+li.dataset.i === sel.selectedIndex)); });
		}
		function destaca(k) {
			if (ativo > -1 && ops[ativo]) { ops[ativo].classList.remove('ca-ativo'); }
			ativo = Math.max(0, Math.min(ops.length - 1, k));
			var li = ops[ativo];
			li.classList.add('ca-ativo');
			bt.setAttribute('aria-activedescendant', li.id);
			var t = li.offsetTop, b = t + li.offsetHeight;
			if (t < ul.scrollTop) { ul.scrollTop = t - 6; } else if (b > ul.scrollTop + ul.clientHeight) { ul.scrollTop = b - ul.clientHeight + 6; }
		}
		function abre() {
			if (!ul.hidden) { return; }
			ul.hidden = false;
			wrap.classList.add('ca-aberto');
			/* Abre sempre para baixo (para cima ficava atrás do cabeçalho fixo); se faltar espaço, rola a página o necessário. */
			var cab = document.getElementById('header');
			var topoLivre = (cab ? cab.getBoundingClientRect().bottom : 0) + 12;
			var falta = ul.getBoundingClientRect().bottom + 12 - window.innerHeight;
			var pode = bt.getBoundingClientRect().top - topoLivre;
			if (falta > 0 && pode > 0) {
				var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
				window.scrollBy({ top: Math.min(falta, pode), behavior: calmo ? 'auto' : 'smooth' });
			}
			bt.setAttribute('aria-expanded', 'true');
			var k = 0;
			ops.forEach(function (li, j) { if (+li.dataset.i === sel.selectedIndex) { k = j; } });
			destaca(k);
		}
		function fecha(foco) {
			if (ul.hidden) { return; }
			ul.hidden = true;
			wrap.classList.remove('ca-aberto');
			bt.setAttribute('aria-expanded', 'false');
			bt.removeAttribute('aria-activedescendant');
			if (foco) { bt.focus(); }
		}
		function escolhe(j) {
			var li = ops[j];
			if (!li) { return; }
			if (sel.selectedIndex !== +li.dataset.i) {
				sel.selectedIndex = +li.dataset.i;
				sel.dispatchEvent(new Event('input', { bubbles: true }));
				sel.dispatchEvent(new Event('change', { bubbles: true }));
			}
			pinta();
			fecha(true);
		}
		bt.addEventListener('click', function () { if (ul.hidden) { abre(); } else { fecha(true); } });
		ul.addEventListener('mousedown', function (e) { e.preventDefault(); });
		ul.addEventListener('click', function (e) {
			var li = e.target.closest('.ca-sel-op');
			if (li) { escolhe(ops.indexOf(li)); }
		});
		ul.addEventListener('mousemove', function (e) {
			var li = e.target.closest('.ca-sel-op');
			if (li && ops.indexOf(li) !== ativo) { destaca(ops.indexOf(li)); }
		});
		bt.addEventListener('keydown', function (e) {
			var k = e.key, aberto = !ul.hidden;
			if (k === 'ArrowDown' || k === 'ArrowUp') {
				e.preventDefault();
				if (!aberto) { abre(); return; }
				destaca(ativo + (k === 'ArrowDown' ? 1 : -1));
			} else if (k === 'Home' || k === 'End') {
				if (aberto) { e.preventDefault(); destaca(k === 'Home' ? 0 : ops.length - 1); }
			} else if (k === 'Enter' || k === ' ') {
				e.preventDefault();
				if (aberto) { escolhe(ativo); } else { abre(); }
			} else if (k === 'Escape') {
				if (aberto) { e.preventDefault(); fecha(true); }
			} else if (k === 'Tab') {
				if (aberto) { escolhe(ativo); }
			} else if (k.length === 1 && /\S/.test(k)) {
				clearTimeout(tBusca);
				busca += k.toLowerCase();
				tBusca = setTimeout(function () { busca = ''; }, 600);
				for (var j = 0; j < ops.length; j++) {
					if (ops[j].textContent.toLowerCase().indexOf(busca) === 0) {
						if (aberto) { destaca(j); } else { escolhe(j); }
						break;
					}
				}
			}
		});
		bt.addEventListener('blur', function () { setTimeout(function () { if (document.activeElement !== bt) { fecha(false); } }, 0); });
		document.addEventListener('mousedown', function (e) { if (!wrap.contains(e.target)) { fecha(false); } });
		/* Validação: o select escondido continua obrigatório; o aviso aparece no novo campo. */
		var erro = null;
		sel.addEventListener('invalid', function () {
			bt.setAttribute('aria-invalid', 'true');
			if (!erro) {
				erro = document.createElement('span');
				erro.className = 'ca-sel-erro';
				erro.id = 'ca-sel-e' + n;
				erro.setAttribute('role', 'alert');
				erro.textContent = ERRO[idioma()];
				wrap.parentNode.insertBefore(erro, wrap.nextSibling);
				bt.setAttribute('aria-describedby', erro.id);
			}
		});
		sel.addEventListener('change', function () {
			pinta();
			if (sel.value !== '' && erro) { erro.remove(); erro = null; bt.removeAttribute('aria-invalid'); bt.removeAttribute('aria-describedby'); }
		});
		if (sel.form) { sel.form.addEventListener('reset', function () { setTimeout(function () { pinta(); marcaVazio(); }, 0); }); }
		pinta();
	}
	function tudo() { Array.prototype.forEach.call(document.querySelectorAll('.f-form .f-select-wrapper select'), prepara); }
	tudo();
	/* Formulários abertos depois (popups do Elementor). */
	if (window.jQuery) { window.jQuery(document).on('conteudo/popup/show', tudo); }
})();
