(function () {
	const canvas = document.getElementById('colourswitch-canvas');
	if (!canvas) return;

	const context = canvas.getContext('2d');
	const width = canvas.width;
	const height = canvas.height;
	const colours = ['#ff0000', '#0000ff', '#00ff00', '#ffff00'];
	const playerSize = 40;
	const wallWidth = 30;
	const keys = {};

	let playerY = height / 2;
	let playerColour = randomColour();
	let playerSpeed = 12;
	let wallSpeed = 4;
	let walls = [];
	let score = 0;
	let gameOver = false;
	let wallSpawnInterval = 2200;
	let lastWallSpawn = performance.now();
	let colourSwitchInterval = 3000;
	let lastColourSwitch = performance.now();
	let previousTime = performance.now();

	function randomColour() {
		return colours[Math.floor(Math.random() * colours.length)];
	}

	function randomWalls() {
		const strips = colours.slice();
		for (let index = strips.length - 1; index > 0; index -= 1) {
			const swapIndex = Math.floor(Math.random() * (index + 1));
			[strips[index], strips[swapIndex]] = [strips[swapIndex], strips[index]];
		}
		return {
			x: width,
			strips: strips,
			stripHeight: height / strips.length,
			scored: false
		};
	}

	function resetGame() {
		playerY = height / 2;
		playerColour = randomColour();
		wallSpeed = 4;
		walls = [];
		score = 0;
		gameOver = false;
		wallSpawnInterval = 2200;
		colourSwitchInterval = 3000;
		lastWallSpawn = performance.now();
		lastColourSwitch = performance.now();
		canvas.focus();
	}

	function drawStickman(y, colour) {
		const x = 150;
		const headRadius = playerSize / 4;

		context.fillStyle = colour;
		context.beginPath();
		context.arc(x, y - playerSize / 2, headRadius, 0, Math.PI * 2);
		context.fill();

		context.strokeStyle = colour;
		context.lineWidth = 4;
		context.beginPath();
		context.moveTo(x, y - playerSize / 2 + headRadius);
		context.lineTo(x, y + playerSize / 4);
		context.moveTo(x - playerSize / 3, y);
		context.lineTo(x + playerSize / 3, y);
		context.moveTo(x, y + playerSize / 4);
		context.lineTo(x - playerSize / 4, y + playerSize / 2);
		context.moveTo(x, y + playerSize / 4);
		context.lineTo(x + playerSize / 4, y + playerSize / 2);
		context.stroke();
	}

	function drawWall(wall) {
		wall.strips.forEach((colour, index) => {
			context.fillStyle = colour;
			context.fillRect(wall.x, index * wall.stripHeight, wallWidth, wall.stripHeight);
		});

		context.strokeStyle = '#000000';
		context.lineWidth = 2;
		for (let index = 0; index <= wall.strips.length; index += 1) {
			const y = index * wall.stripHeight;
			context.beginPath();
			context.moveTo(wall.x, y);
			context.lineTo(wall.x + wallWidth, y);
			context.stroke();
		}
	}

	function getStripColour(wall, y) {
		const index = Math.max(0, Math.min(wall.strips.length - 1, Math.floor(y / wall.stripHeight)));
		return wall.strips[index];
	}

	function update(currentTime) {
		const elapsed = Math.min(32, currentTime - previousTime);
		previousTime = currentTime;
		const scale = elapsed / (1000 / 60);

		if (!gameOver) {
			if (keys.ArrowUp || keys.KeyW) playerY -= playerSpeed * scale;
			if (keys.ArrowDown || keys.KeyS) playerY += playerSpeed * scale;
			playerY = Math.max(playerSize / 2, Math.min(height - playerSize / 2, playerY));

			if (currentTime - lastColourSwitch >= colourSwitchInterval) {
				const alternatives = colours.filter(colour => colour !== playerColour);
				playerColour = alternatives[Math.floor(Math.random() * alternatives.length)];
				lastColourSwitch = currentTime;
			}

			if (currentTime - lastWallSpawn >= wallSpawnInterval) {
				walls.push(randomWalls());
				lastWallSpawn = currentTime;
			}

			walls.forEach(wall => {
				wall.x -= wallSpeed * scale;

				if (wall.x <= 150 + playerSize / 2 && wall.x + wallWidth >= 150 - playerSize / 2) {
					if (getStripColour(wall, playerY) !== playerColour) gameOver = true;
				}

				if (!wall.scored && wall.x + wallWidth < 150 - playerSize / 2) {
					wall.scored = true;
					score += 1;
					wallSpeed += 0.3;
					colourSwitchInterval = Math.max(800, colourSwitchInterval - 100);
					wallSpawnInterval = Math.max(1000, wallSpawnInterval - 50);
				}
			});

			walls = walls.filter(wall => wall.x >= -wallWidth);
		}

		context.fillStyle = '#282828';
		context.fillRect(0, 0, width, height);
		walls.forEach(drawWall);
		drawStickman(playerY, playerColour);

		context.fillStyle = '#ffffff';
		context.font = '28px Arial';
		context.fillText('Score: ' + score, 10, 38);

		if (gameOver) {
			context.font = '60px Arial';
			context.textAlign = 'center';
			context.fillText('GAME OVER', width / 2, height / 2 - 50);
			context.font = '28px Arial';
			context.fillText('Press R or Restart', width / 2, height / 2 + 20);
			context.textAlign = 'left';
		}

		requestAnimationFrame(update);
	}

	document.addEventListener('keydown', event => {
		keys[event.code] = true;
		if (event.key.toLowerCase() === 'r' && gameOver) resetGame();
		if (['ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(event.code)) event.preventDefault();
	});

	document.addEventListener('keyup', event => {
		keys[event.code] = false;
	});

	function bindHold(buttonId, keyCode) {
		const button = document.getElementById(buttonId);
		if (!button) return;
		button.addEventListener('pointerdown', event => {
			event.preventDefault();
			keys[keyCode] = true;
			button.setPointerCapture(event.pointerId);
		});
		button.addEventListener('pointerup', () => { keys[keyCode] = false; });
		button.addEventListener('pointercancel', () => { keys[keyCode] = false; });
	}

	bindHold('colourswitch-up', 'ArrowUp');
	bindHold('colourswitch-down', 'ArrowDown');

	const restartButton = document.getElementById('colourswitch-restart');
	if (restartButton) restartButton.addEventListener('click', resetGame);

	canvas.addEventListener('pointerdown', event => {
		canvas.focus();
		const bounds = canvas.getBoundingClientRect();
		keys[event.clientY < bounds.top + bounds.height / 2 ? 'ArrowUp' : 'ArrowDown'] = true;
	});
	canvas.addEventListener('pointerup', () => {
		keys.ArrowUp = false;
		keys.ArrowDown = false;
	});
	canvas.addEventListener('pointerleave', () => {
		keys.ArrowUp = false;
		keys.ArrowDown = false;
	});

	resetGame();
	requestAnimationFrame(update);
})();
