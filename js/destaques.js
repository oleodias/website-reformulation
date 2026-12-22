/* Destaque das notícias na home (troca automática). */
(function() {
	const section = document.getElementById('destaques');

	if (!section) return;

	const items = Array.from(section.querySelectorAll('.dest-item'));
	const layers = Array.from(section.querySelectorAll('.dest-frame .layer'));
	const queue = Array.from(section.querySelectorAll('.dest-q'));

	const prev = section.querySelector('#destPrev');
	const next = section.querySelector('#destNext');
	const count = section.querySelector('#destCount');
	const ring = section.querySelector('#destRing');
	const frame = section.querySelector('#destFrame');
	const visual = section.querySelector('#destVisual');

	const total = items.length;
	const SECS = 7;

	if (!total) return;

	let index = 0;
	let timer = null;

	document.documentElement.style.setProperty('--dest-secs', SECS + 's');

	function fitFrame() {
		if (!frame || !visual || !layers[index]) return;

		let ratio = parseFloat(layers[index].dataset.ratio);

		if (!ratio || isNaN(ratio)) ratio = 0.8;

		ratio = Math.min(1.6, Math.max(0.65, ratio));

		const colW = visual.offsetWidth || 480;

		const h = Math.min(560, Math.round(colW / ratio));
		const w = Math.min(colW, Math.round(h * ratio));

		frame.style.width = w + 'px';
		frame.style.height = h + 'px';

		frame.style.borderRadius = ratio < 1.05 ? '200px 200px 22px 22px' : '90px 90px 22px 22px';
	}

	function restartAnimation(element) {
		if (!element) return;

		element.style.animation = 'none';
		void element.offsetWidth;
		element.style.animation = '';
	}

	function render() {
		items.forEach((item, i) => {
			const ativo = i === index;

			item.classList.toggle('on', ativo);

			if (ativo) {
				const kicker = item.querySelector('.dest-kicker');
				const meta = item.querySelector('.dest-meta2');

				restartAnimation(kicker);
				restartAnimation(meta);

				item.querySelectorAll('.dest-title .w > span').forEach((word) => {
					restartAnimation(word);
				});
			}
		});

		layers.forEach((layer, i) => {
			layer.classList.toggle('on', i === index);
		});

		queue.forEach((button, i) => {
			button.classList.toggle('on', i === index);
		});

		if (count) {
			count.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
		}

		if (ring) {
			ring.style.animation = 'none';
			void ring.getBoundingClientRect();
			ring.style.animation = '';
		}

		fitFrame();
	}

	function schedule() {
		clearTimeout(timer);

		timer = setTimeout(function() {
			go(index + 1);
		}, SECS * 1000);
	}

	function go(i) {
		index = (i + total) % total;

		render();
		schedule();
	}

	if (prev) {
		prev.addEventListener('click', function() {
			go(index - 1);
		});
	}

	if (next) {
		next.addEventListener('click', function() {
			go(index + 1);
		});
	}

	queue.forEach((button, i) => {
		button.addEventListener('click', function() {
			go(i);
		});
	});

	section.addEventListener('mouseenter', function() {
		clearTimeout(timer);
	});

	section.addEventListener('mouseleave', function() {
		schedule();
	});

	if (visual && frame) {
		visual.addEventListener('mousemove', function(e) {
			const rect = visual.getBoundingClientRect();

			const px = (e.clientX - rect.left) / rect.width - 0.5;
			const py = (e.clientY - rect.top) / rect.height - 0.5;

			frame.style.transform = 'perspective(1100px) ' + 'rotateX(' + (-py * 4) + 'deg) ' + 'rotateY(' + (px * 5) + 'deg)';
		});

		visual.addEventListener('mouseleave', function() {
			frame.style.transform = '';
		});
	}

	window.addEventListener('resize', fitFrame);

	render();
	schedule();
})();
