(function () {
	const demo = document.getElementById('production-line-demo');
	if (!demo) return;

	const stations = Array.from(demo.querySelectorAll('[data-station]'));
	const pencil = demo.querySelector('.demo-pencil');
	const stateText = demo.querySelector('[data-demo-state]');
	const detailText = demo.querySelector('[data-demo-detail]');
	const producedText = demo.querySelector('[data-demo-produced]');
	const goodText = demo.querySelector('[data-demo-good]');
	const defectiveText = demo.querySelector('[data-demo-defective]');
	const startButton = demo.querySelector('[data-demo-start]');
	const resetButton = demo.querySelector('[data-demo-reset]');

	const stages = [
		{ name: 'Graphite Core Preparation', detail: 'Core diameter, length and straightness are checked.', position: '8%' },
		{ name: 'Pencil Body Assembly', detail: 'The body, glue gap and paint coverage are checked.', position: '36%' },
		{ name: 'Pencil Shaping', detail: 'Tip angle, tip length and eraser shape are checked.', position: '64%' },
		{ name: 'Eraser & Holder Installation', detail: 'Ferrule force and alignment are checked.', position: '91%' }
	];

	let stageIndex = 0;
	let produced = 0;
	let good = 0;
	let defective = 0;
	let running = true;
	let timer;

	function setRunning(nextRunning) {
		running = nextRunning;
		startButton.textContent = running ? 'Pause' : 'Start';
		stateText.textContent = running ? 'RUNNING' : 'STOPPED';
		demo.classList.toggle('is-running', running);

		if (running) {
			clearInterval(timer);
			timer = window.setInterval(advance, 2300);
		} else {
			clearInterval(timer);
		}
	}

	function updateCounters() {
		producedText.textContent = produced;
		goodText.textContent = good;
		defectiveText.textContent = defective;
	}

	function showStage(index) {
		stations.forEach((station, stationIndex) => {
			station.classList.toggle('is-active', stationIndex === index);
			station.classList.toggle('is-passed', stationIndex < index);
		});

		pencil.style.left = stages[index].position;
		pencil.className = 'demo-pencil stage-' + (index + 1);
		detailText.textContent = stages[index].detail;
	}

	function advance() {
		if (!running) return;

		const previousIndex = stageIndex;
		stageIndex = (stageIndex + 1) % stages.length;

		if (previousIndex === stages.length - 1) {
			produced += 1;
			const shouldDefect = produced % 5 === 0;
			if (shouldDefect) {
				defective += 1;
				detailText.textContent = 'Quality control: simulated defect detected and pencil rejected.';
				demo.classList.add('demo-defect');
				window.setTimeout(() => demo.classList.remove('demo-defect'), 700);
			} else {
				good += 1;
				detailText.textContent = 'All measurements passed. Pencil added to the good output.';
			}
			updateCounters();
			stageIndex = 0;
		}

		showStage(stageIndex);
	}

	function resetDemo() {
		clearInterval(timer);
		stageIndex = 0;
		produced = 0;
		good = 0;
		defective = 0;
		updateCounters();
		demo.classList.remove('demo-defect');
		showStage(stageIndex);
		setRunning(true);
	}

	startButton.addEventListener('click', () => setRunning(!running));
	resetButton.addEventListener('click', resetDemo);

	updateCounters();
	showStage(stageIndex);
	setRunning(true);
})();
