/*
 * Envio dos formulários (Ouvidoria, Denúncias e Carreiras).
 * Sem endereço em CIAMED.envioFormularios (js/config.js), confere os campos e avisa que é uma prévia.
 */
(function () {
	'use strict';
	function aviso(form, tipo, texto) {
		var d = form.querySelector('.f-message');
		if (!d) { d = document.createElement('div'); d.setAttribute('role', 'status'); form.appendChild(d); }
		d.className = 'f-message f-message-' + tipo;
		d.textContent = texto;
	}
	[].forEach.call(document.querySelectorAll('.f-form'), function (form) {
		[].forEach.call(form.querySelectorAll('input[type="file"][data-maxsize]'), function (i) {
			i.addEventListener('change', function () {
				var mb = +i.getAttribute('data-maxsize');
				var grande = [].some.call(i.files, function (f) { return f.size > mb * 1048576; });
				i.setCustomValidity(grande ? i.getAttribute('data-maxsize-message') : '');
				if (grande) { i.reportValidity(); }
			});
		});
		form.addEventListener('submit', function (e) {
			e.preventDefault();
			var url = window.CIAMED.envioFormularios;
			if (!url) {
				aviso(form, 'success', 'Prévia: os campos estão certos, mas nada foi enviado. O envio funciona só no site oficial.');
				return;
			}
			var botao = form.querySelector('[type="submit"]');
			var dados = new FormData(form);
			dados.append('formulario', form.id);
			botao.disabled = true;
			fetch(url, { method: 'POST', body: dados }).then(function (r) {
				if (!r.ok) { throw new Error(r.status); }
				form.reset();
				aviso(form, 'success', 'Sua mensagem foi enviada com sucesso!');
			}).catch(function () {
				aviso(form, 'danger', 'Não foi possível enviar agora. Tente de novo em alguns minutos.');
			}).then(function () { botao.disabled = false; });
		});
	});
})();
