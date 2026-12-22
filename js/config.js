/* Configuração geral. Carrega antes dos outros scripts. */
window.CIAMED = {
	/* Caminho até a pasta principal ("" na home, "../" nas outras). Vem de <html data-raiz="...">. */
	raiz: document.documentElement.getAttribute('data-raiz') || '',

	/* Endereço que recebe os formulários. Vazio = só confere os campos e avisa que é uma prévia. */
	envioFormularios: '',

	/* Serviços externos: só ligam no site oficial, para não sujar as estatísticas nem abrir o chat nos testes. */
	siteOficial: /(^|\.)ciamed\.com\.br$/.test(location.hostname),
	googleTagManager: 'GTM-5SQ6P84L',
	chatLeadster: 'cjyb2nHkCpAIyfUUb1ZtNcmgU'
};
