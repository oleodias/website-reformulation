(function () {
	'use strict';
	function ajustar() {
		document.querySelectorAll('.f-form input').forEach(function (i) {
			var n = (i.name || '') + ' ' + (i.id || '');
			if (/fone|telefone|celular|whats/i.test(n)) { i.setAttribute('inputmode', 'tel'); i.setAttribute('autocomplete', 'tel'); }
			else if (i.type === 'email') { i.setAttribute('autocomplete', 'email'); i.setAttribute('autocapitalize', 'none'); }
			else if (/\[name\]/.test(n)) { i.setAttribute('autocomplete', 'name'); }
		});
	}
	if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', ajustar); } else { ajustar(); }
})();
