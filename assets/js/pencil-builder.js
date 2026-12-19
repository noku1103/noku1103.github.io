(function () {
	const builder = document.getElementById('pencil-builder-game');
	if (!builder) return;

	const coreInput = builder.querySelector('[data-core]');
	const patternInput = builder.querySelector('[data-pattern]');
	const shapeInput = builder.querySelector('[data-shape]');
	const eraserInput = builder.querySelector('[data-eraser]');
	const buildButton = builder.querySelector('[data-build]');
	const pencil = builder.querySelector('[data-custom-pencil]');
	const state = builder.querySelector('[data-builder-state]');
	const message = builder.querySelector('[data-builder-message]');
	const summary = builder.querySelector('[data-builder-summary]');
	const steps = Array.from(builder.querySelectorAll('[data-builder-step]'));

	const patternClasses = {
		'yellow plain': 'pattern-yellow',
		'red polka dot': 'pattern-red-dot',
		'black zigzag': 'pattern-black-zigzag',
		'purple vertical lines': 'pattern-purple-lines',
		'blue stars': 'pattern-blue-stars'
	};

	const eraserClasses = {
		'rectangular': 'eraser-rectangular',
		'classic pink': 'eraser-pink',
		'white cylindrical': 'eraser-white',
		'yellow sun': 'eraser-yellow',
		'black wedge': 'eraser-black',
		'red flower': 'eraser-red'
	};

	function updatePreview(stage = 1) {
		const core = coreInput.value;
		const pattern = patternInput.value;
		const shape = shapeInput.value;
		const eraser = eraserInput.value;

		pencil.className = 'custom-pencil ' + patternClasses[pattern] + ' shape-' + shape + ' ' + eraserClasses[eraser] + ' stage-' + stage;
		pencil.dataset.core = core;
		pencil.style.left = ['8%', '36%', '64%', '88%'][stage - 1];
		summary.textContent = core + ' core · ' + shape + ' · ' + pattern + ' · ' + eraser + ' eraser';
	}

	function resetSteps() {
		steps.forEach(step => step.className = '');
	}

	function wait(milliseconds) {
		return new Promise(resolve => window.setTimeout(resolve, milliseconds));
	}

	async function startProduction() {
		if (buildButton.disabled) return;

		buildButton.disabled = true;
		coreInput.disabled = true;
		patternInput.disabled = true;
		shapeInput.disabled = true;
		eraserInput.disabled = true;
		resetSteps();

		const stageMessages = [
			'Preparing the ' + coreInput.value + ' graphite core.',
			'Matching the ' + patternInput.value + ' body and checking the glue gap.',
			'Shaping the ' + shapeInput.value + ' pencil and sharpening the tip.',
			'Installing the ' + eraserInput.value + ' eraser and checking alignment.'
		];

		state.textContent = 'RUNNING';
		state.className = 'builder-state is-running';
		pencil.classList.add('is-producing');

		for (let index = 0; index < steps.length; index += 1) {
			steps[index].className = 'is-active';
			message.textContent = stageMessages[index];
			updatePreview(index + 1);
			pencil.classList.add('is-producing');
			await wait(750);
			steps[index].className = 'is-complete';
		}

		pencil.classList.remove('is-producing');
		pencil.classList.add('is-complete');
		state.textContent = 'GOOD';
		state.className = 'builder-state is-good';
		message.textContent = 'Production complete: your custom pencil passed quality control.';

		await wait(900);
		buildButton.disabled = false;
		coreInput.disabled = false;
		patternInput.disabled = false;
		shapeInput.disabled = false;
		eraserInput.disabled = false;
		buildButton.textContent = 'Build Another Pencil';
		pencil.classList.remove('is-complete');
	}

	coreInput.addEventListener('change', updatePreview);
	patternInput.addEventListener('change', updatePreview);
	shapeInput.addEventListener('change', updatePreview);
	eraserInput.addEventListener('change', updatePreview);
	buildButton.addEventListener('click', startProduction);

	updatePreview();
})();
