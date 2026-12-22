(function () {
	'use strict';
	var tipo = document.querySelector('form.f-form [name="tipo"]');
	if (!tipo) { return; }
	var form = tipo.form;
	var calmo = window.matchMedia('(prefers-reduced-motion: reduce)');
	/* Texto do aviso: redação da empresa (não alterar sem o Jurídico). */
	var TEXTO = [
		'O preenchimento dos dados pessoais é facultativo, sendo permitido o envio de manifestações anônimas.',
		'Caso deseje receber um retorno sobre sua manifestação, disponibilize voluntariamente um endereço de e-mail para contato.',
		'A ausência de dados de contato não impedirá o recebimento e a análise da manifestação pela CIAMED. Contudo, impossibilitará o encaminhamento de resposta individualizada ao manifestante.'
	];
	var ICONE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg>';
	var dlg = null, aoFechar = null;
	function fechar(depois) {
		aoFechar = depois || null;
		if (calmo.matches) { dlg.close(); return; }
		dlg.classList.add('fecha');
		setTimeout(function () { dlg.classList.remove('fecha'); dlg.close(); }, 230);
	}
	function aviso(itemEmail) {
		if (!dlg) {
			dlg = document.createElement('dialog');
			dlg.className = 'ca-ouv-dlg';
			dlg.setAttribute('aria-labelledby', 'ca-ouv-tit');
			dlg.setAttribute('aria-describedby', 'ca-ouv-desc');
			var html = '<div class="ca-ouv-box"><div class="ca-ouv-ico">' + ICONE + '</div>'
				+ '<h2 id="ca-ouv-tit" class="ca-ouv-anima" style="--d:.08s">Você pode enviar sem se identificar</h2><div id="ca-ouv-desc">';
			TEXTO.forEach(function (t, i) { html += '<p class="ca-ouv-anima" style="--d:' + (0.14 + i * 0.06).toFixed(2) + 's">' + t + '</p>'; });
			html += '</div><div class="ca-ouv-acoes ca-ouv-anima" style="--d:.34s">'
				+ '<button type="button" class="ca-ouv-bt ca-ouv-sec" data-acao="email"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>Informar e-mail</button>'
				+ '<button type="button" class="ca-ouv-bt ca-ouv-ok" data-acao="ok">Continuar sem e-mail<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div></div>';
			dlg.innerHTML = html;
			document.body.appendChild(dlg);
			dlg.addEventListener('click', function (e) {
				var b = e.target.closest('[data-acao]');
				if (b && b.dataset.acao === 'ok') { fechar(); }
				else if (b) { fechar(function () { itemEmail.desfaz(); }); }
				else if (e.target === dlg) { fechar(); }
			});
			dlg.addEventListener('cancel', function (e) { e.preventDefault(); fechar(); });
			dlg.addEventListener('close', function () {
				if (aoFechar) { var f = aoFechar; aoFechar = null; f(); } else { itemEmail.cb.focus(); }
			});
		}
		if (typeof dlg.showModal === 'function') {
			dlg.showModal();
			dlg.querySelector('.ca-ouv-ok').focus();
		} else { window.alert(TEXTO.join('\n\n')); }
	}
	function caixa(nome, comAviso) {
		var campo = form.querySelector('[name="' + nome + '"]');
		if (!campo) { return null; }
		campo.classList.add('ca-ouv-campo');
		var id = 'ca-ouv-' + nome;
		var rot = document.createElement('label');
		rot.className = 'ca-ouv-op';
		rot.setAttribute('for', id);
		rot.innerHTML = '<input type="checkbox" id="' + id + '"> Prefiro não informar';
		campo.insertAdjacentElement('afterend', rot);
		var nota = null;
		if (comAviso) {
			nota = document.createElement('div');
			nota.className = 'ca-ouv-nota';
			nota.setAttribute('aria-hidden', 'true');
			nota.innerHTML = '<span><b>Sem e-mail, não conseguiremos responder.</b> Sua mensagem será recebida e analisada normalmente.</span>';
			rot.insertAdjacentElement('afterend', nota);
		}
		var cb = rot.querySelector('input');
		var item = { cb: cb };
		item.aplica = function () {
			var off = cb.checked;
			if (off) { campo.value = ''; }
			campo.disabled = off; /* campo desativado não vai no envio */
			campo.classList.toggle('ca-ouv-off', off);
			if (nota) {
				nota.classList.toggle('on', off);
				nota.setAttribute('aria-hidden', String(!off));
			}
		};
		item.desfaz = function () { cb.checked = false; item.aplica(); campo.focus(); };
		cb.addEventListener('change', function () {
			item.aplica();
			if (cb.checked && comAviso) { aviso(item); }
		});
		return item;
	}
	var itens = [caixa('name', false), caixa('email', true)].filter(Boolean);
	form.addEventListener('reset', function () {
		setTimeout(function () { itens.forEach(function (x) { x.cb.checked = false; x.aplica(); }); }, 0);
	});
})();
