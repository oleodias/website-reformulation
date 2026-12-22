const header = document.getElementById('header');

if (header) {
	const home = document.body.classList.contains('home');

	const headerScroll = () => {
		header.classList.toggle('header-scrolled', !home || window.scrollY > 50);
	};

	headerScroll();
	window.addEventListener('scroll', headerScroll);
}