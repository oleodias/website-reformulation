(function () {
	const stage = document.getElementById("dcStage");
	const inner = document.getElementById("dcInner");
	const arrow = document.getElementById("dcArrow");
	const countEl = document.getElementById("dcCount");
	const progEl = document.getElementById("dcProg");
	const btnPrev = document.getElementById("dcPrev");
	const btnNext = document.getElementById("dcNext");
	const btnPlay = document.getElementById("dcPlay");
	const playIco = document.getElementById("dcPlayIco");

	if (!stage || !inner) return;

	const cards = Array.from(inner.querySelectorAll(".dc-card"));
	const NC = cards.length;

	if (!NC) return;

	const SLOT = {
		0: { x: 0, y: 20, w: 1056, h: 512, z: 3, r: 28, o: 1 },
		1: { x: 748, y: -22, w: 300, h: 190, z: 6, r: 18, o: 1 },
		2: { x: 798, y: 392, w: 258, h: 176, z: 6, r: 18, o: 1 },
		3: { x: -40, y: 150, w: 180, h: 234, z: 6, r: 18, o: 1 },
	};

	const PARKED = {
		x: -40,
		y: 150,
		w: 180,
		h: 234,
		z: 1,
		r: 18,
		o: 0,
	};

	const dots = cards.map((card, i) => {
		const button = document.createElement("button");

		button.type = "button";
		button.setAttribute("aria-label", "Ir ao card " + (i + 1));

		button.addEventListener("click", () => {
			go(i);
		});
		
		card.addEventListener("click", () => {
			if (!card.classList.contains("main")) {
				go(i);
			}
		});

		return button;
	});

	let idx = 0;
	let playing = true;
	let timer = null;
	let tiltRaf = null;

	function render() {
		for (let k = 0; k < NC; k++) {
			const off = (k - idx + NC) % NC;
			const p = SLOT[off] || PARKED;
			const card = cards[k];
			const cardInner = card.querySelector(".dc-in");

			card.style.transform =
				"translate3d(" + p.x + "px," + p.y + "px,0)";

			card.style.width = p.w + "px";
			card.style.height = p.h + "px";
			card.style.zIndex = p.z;
			card.style.opacity = p.o;

			if (cardInner) {
				cardInner.style.borderRadius = p.r + "px";
			}

			card.classList.toggle("main", off === 0);
		}

		dots.forEach((dot, i) => {
			dot.classList.toggle("on", i === idx);
		});

		if (countEl) {
			countEl.textContent =
				String(idx + 1).padStart(2, "0") +
				" / " +
				String(NC).padStart(2, "0");
		}

		resetTilt();
	}

	function restartProg() {
		if (!progEl) return;

		progEl.style.animation = "none";

		void progEl.offsetWidth;

		if (playing) {
			progEl.style.animation = "prog 6s linear forwards";
		} else {
			progEl.style.animation = "none";
			progEl.style.width = "100%";
		}
	}

	function schedule() {
		clearTimeout(timer);

		restartProg();

		if (playing) {
			timer = setTimeout(() => {
				go(idx + 1);
			}, 6000);
		}
	}

	function go(n) {
		idx = ((n % NC) + NC) % NC;

		render();
		schedule();
	}

	function setPlay(value) {
		playing = value;

		if (playIco) {
			playIco.setAttribute(
				"d",
				playing
					? "M7 5h4v14H7zM13 5h4v14h-4z"
					: "M8 5v14l11-7z"
			);
		}

		schedule();
	}

	if (btnNext) {
		btnNext.addEventListener("click", () => {
			go(idx + 1);
		});
	}

	if (btnPrev) {
		btnPrev.addEventListener("click", () => {
			go(idx - 1);
		});
	}

	if (arrow) {
		arrow.addEventListener("click", () => {
			go(idx + 1);
		});
	}

	if (btnPlay) {
		btnPlay.addEventListener("click", () => {
			setPlay(!playing);
		});
	}

	function resetTilt() {
		const mainInner = inner.querySelector(".dc-card.main .dc-in");

		if (mainInner) {
			mainInner.style.transform = "";
		}
	}

	stage.addEventListener("mousemove", (e) => {
		const mainInner = inner.querySelector(".dc-card.main .dc-in");

		if (!mainInner) return;

		const rect = stage.getBoundingClientRect();

		const x =
			(e.clientX - rect.left) / rect.width - 0.5;

		const y =
			(e.clientY - rect.top) / rect.height - 0.5;

		if (tiltRaf) {
			cancelAnimationFrame(tiltRaf);
		}

		tiltRaf = requestAnimationFrame(() => {
			mainInner.style.transform =
				"perspective(1200px) " +
				"rotateY(" +
				(x * 8).toFixed(2) +
				"deg) " +
				"rotateX(" +
				(-y * 8).toFixed(2) +
				"deg) " +
				"scale(1.012)";
		});
	});

	stage.addEventListener("mouseenter", () => {
		clearTimeout(timer);
	});

	stage.addEventListener("mouseleave", () => {
		resetTilt();

		if (playing) {
			schedule();
		}
	});

	function fit() {
		const scale = Math.min(1, stage.clientWidth / 1056);

		inner.style.transform =
			"scale(" + scale + ")";

		stage.style.height =
			560 * scale + "px";
	}

	window.addEventListener("resize", fit);

	fit();
	render();
	schedule();
})();