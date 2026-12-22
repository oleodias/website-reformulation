/* Google Tag Manager e chat Leadster. Só no site oficial (ver js/config.js). */
(function () {
	'use strict';
	var c = window.CIAMED;
	if (!c.siteOficial) { return; }
	window.dataLayer = window.dataLayer || [];
	window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
	var g = document.createElement('script');
	g.async = true;
	g.src = 'https://www.googletagmanager.com/gtm.js?id=' + c.googleTagManager;
	document.head.appendChild(g);
	var chat = document.createElement('script');
	chat.src = 'https://cdn.leadster.com.br/neurolead/neurolead.min.js';
	chat.charset = 'UTF-8';
	chat.defer = true;
	window.neuroleadId = c.chatLeadster;
	document.head.appendChild(chat);
})();
