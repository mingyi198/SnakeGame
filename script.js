class SnakeGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.gridSize = 20;
        this.tileCount = this.canvas.width / this.gridSize;

        this.snake = [
            {x: 10, y: 10}
        ];
        this.direction = {x: 0, y: 0};
        this.food = this.generateFood();

        this.score = 0;
        this.highScore = parseInt(localStorage.getItem('snakeHighScore') || '0');
        this.gameRunning = false;
        this.gamePaused = false;
        this.gameSpeed = 150;
        this.foodCount = 0;
        this.gameMode = 'normal';
        this.baseSpeed = 150;
        this.speedMultiplier = 1;

        this.initializeElements();
        this.bindEvents();
        this.updateScoreDisplay();
        this.draw();
    }

    initializeElements() {
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.restartBtn = document.getElementById('restartBtn');
        this.currentScoreElement = document.getElementById('current-score');
        this.highScoreElement = document.getElementById('high-score');
        this.gameOverModal = document.getElementById('gameOverModal');
        this.finalScoreElement = document.getElementById('finalScore');
        this.playAgainBtn = document.getElementById('playAgainBtn');
        this.modeInputs = document.querySelectorAll('input[name="gameMode"]');
        this.speedInputs = document.querySelectorAll('input[name="gameSpeed"]');

        this.initializeSpeedSettings();
    }

    bindEvents() {
        this.startBtn.addEventListener('click', () => this.startGame());
        this.pauseBtn.addEventListener('click', () => this.togglePause());
        this.restartBtn.addEventListener('click', () => this.restartGame());
        this.playAgainBtn.addEventListener('click', () => {
            this.hideGameOverModal();
            this.restartGame();
        });

        this.modeInputs.forEach(input => {
            input.addEventListener('change', (e) => {
                this.gameMode = e.target.value;
            });
        });

        this.speedInputs.forEach(input => {
            input.addEventListener('change', (e) => {
                this.updateGameSpeed(e.target.value);
            });
        });

        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
    }

    generateFood() {
        let newFood;
        do {
            newFood = {
                x: Math.floor(Math.random() * this.tileCount),
                y: Math.floor(Math.random() * this.tileCount)
            };
        } while (this.snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
        return newFood;
    }

    startGame() {
        if (this.gameRunning && !this.gamePaused) return;

        if (!this.gameRunning) {
            this.direction = {x: 1, y: 0};
        }

        this.gameRunning = true;
        this.gamePaused = false;
        this.startBtn.disabled = true;
        this.pauseBtn.disabled = false;
        this.pauseBtn.textContent = '暂停';

        this.gameLoop();
    }

    togglePause() {
        if (!this.gameRunning) return;

        this.gamePaused = !this.gamePaused;
        this.pauseBtn.textContent = this.gamePaused ? '继续' : '暂停';

        if (!this.gamePaused) {
            this.gameLoop();
        }
    }

    restartGame() {
        this.snake = [{x: 10, y: 10}];
        this.direction = {x: 0, y: 0};
        this.food = this.generateFood();
        this.score = 0;
        this.foodCount = 0;
        this.gameSpeed = 100;
        this.gameRunning = false;
        this.gamePaused = false;

        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        this.pauseBtn.textContent = '暂停';

        this.updateScoreDisplay();
        this.draw();
    }

    gameLoop() {
        if (!this.gameRunning || this.gamePaused) return;

        setTimeout(() => {
            this.update();
            this.draw();

            if (this.gameRunning && !this.gamePaused) {
                this.gameLoop();
            }
        }, this.getCurrentSpeed());
    }

    update() {
        const head = {...this.snake[0]};
        head.x += this.direction.x;
        head.y += this.direction.y;

        if (this.gameMode === 'wall-through') {
            this.handleWallThrough(head);
        }

        if (this.checkCollision(head)) {
            this.gameOver();
            return;
        }

        this.snake.unshift(head);

        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            this.foodCount++;
            this.food = this.generateFood();
            this.updateScoreDisplay();

            // Speed now handled by getCurrentSpeed() method
        } else {
            this.snake.pop();
        }
    }

    handleWallThrough(head) {
        if (head.x < 0) {
            head.x = this.tileCount - 1;
        } else if (head.x >= this.tileCount) {
            head.x = 0;
        }

        if (head.y < 0) {
            head.y = this.tileCount - 1;
        } else if (head.y >= this.tileCount) {
            head.y = 0;
        }
    }

    checkCollision(head) {
        if (this.gameMode === 'normal') {
            if (head.x < 0 || head.x >= this.tileCount ||
                head.y < 0 || head.y >= this.tileCount) {
                return true;
            }
        }

        return this.snake.some((segment, index) =>
            index > 0 && segment.x === head.x && segment.y === head.y
        );
    }

    draw() {
        this.ctx.fillStyle = '#f8f9fa';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.drawGrid();
        this.drawFood();
        this.drawSnake();
    }

    drawGrid() {
        this.ctx.strokeStyle = '#e9ecef';
        this.ctx.lineWidth = 1;

        for (let i = 0; i <= this.tileCount; i++) {
            const position = i * this.gridSize;

            this.ctx.beginPath();
            this.ctx.moveTo(position, 0);
            this.ctx.lineTo(position, this.canvas.height);
            this.ctx.stroke();

            this.ctx.beginPath();
            this.ctx.moveTo(0, position);
            this.ctx.lineTo(this.canvas.width, position);
            this.ctx.stroke();
        }
    }

    drawSnake() {
        this.snake.forEach((segment, index) => {
            const gradient = this.ctx.createLinearGradient(
                segment.x * this.gridSize,
                segment.y * this.gridSize,
                (segment.x + 1) * this.gridSize,
                (segment.y + 1) * this.gridSize
            );

            if (index === 0) {
                gradient.addColorStop(0, '#764ba2');
                gradient.addColorStop(1, '#667eea');
            } else {
                const opacity = 1 - (index / this.snake.length) * 0.3;
                gradient.addColorStop(0, `rgba(118, 75, 162, ${opacity})`);
                gradient.addColorStop(1, `rgba(102, 126, 234, ${opacity})`);
            }

            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(
                segment.x * this.gridSize + 2,
                segment.y * this.gridSize + 2,
                this.gridSize - 4,
                this.gridSize - 4
            );

            this.ctx.strokeStyle = '#fff';
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(
                segment.x * this.gridSize + 2,
                segment.y * this.gridSize + 2,
                this.gridSize - 4,
                this.gridSize - 4
            );
        });

        if (this.snake.length > 0 && this.gameRunning) {
            const head = this.snake[0];
            this.ctx.fillStyle = '#fff';
            this.ctx.beginPath();
            this.ctx.arc(
                head.x * this.gridSize + this.gridSize / 2,
                head.y * this.gridSize + this.gridSize / 2,
                3,
                0,
                Math.PI * 2
            );
            this.ctx.fill();
        }
    }

    drawFood() {
        const centerX = this.food.x * this.gridSize + this.gridSize / 2;
        const centerY = this.food.y * this.gridSize + this.gridSize / 2;

        const gradient = this.ctx.createRadialGradient(
            centerX, centerY, 0,
            centerX, centerY, this.gridSize / 2 - 2
        );
        gradient.addColorStop(0, '#f5576c');
        gradient.addColorStop(1, '#f093fb');

        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(
            centerX,
            centerY,
            this.gridSize / 2 - 2,
            0,
            Math.PI * 2
        );
        this.ctx.fill();

        this.ctx.strokeStyle = '#fff';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
    }

    handleKeyPress(e) {
        if (!this.gameRunning || this.gamePaused) return;

        const key = e.key.toLowerCase();

        switch(key) {
            case 'arrowup':
            case 'w':
                if (this.direction.y === 0) {
                    this.direction = {x: 0, y: -1};
                }
                e.preventDefault();
                break;
            case 'arrowdown':
            case 's':
                if (this.direction.y === 0) {
                    this.direction = {x: 0, y: 1};
                }
                e.preventDefault();
                break;
            case 'arrowleft':
            case 'a':
                if (this.direction.x === 0) {
                    this.direction = {x: -1, y: 0};
                }
                e.preventDefault();
                break;
            case 'arrowright':
            case 'd':
                if (this.direction.x === 0) {
                    this.direction = {x: 1, y: 0};
                }
                e.preventDefault();
                break;
            case ' ':
                this.togglePause();
                e.preventDefault();
                break;
        }
    }

    updateScoreDisplay() {
        this.currentScoreElement.textContent = this.score;
        this.highScoreElement.textContent = this.highScore;
    }

    gameOver() {
        this.gameRunning = false;

        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('snakeHighScore', this.highScore.toString());
            this.updateScoreDisplay();
        }

        this.showGameOverModal();
    }

    showGameOverModal() {
        this.finalScoreElement.textContent = this.score;
        this.gameOverModal.classList.remove('hidden');
    }

    hideGameOverModal() {
        this.gameOverModal.classList.add('hidden');
    }

    initializeSpeedSettings() {
        this.updateGameSpeed('slow');
    }

    updateGameSpeed(speedSetting) {
        const speedMap = {
            'slow': { multiplier: 1.5, base: 200 },
            'normal': { multiplier: 1.0, base: 150 },
            'fast': { multiplier: 0.7, base: 100 },
            'extreme': { multiplier: 0.4, base: 60 }
        };

        const settings = speedMap[speedSetting];
        this.speedMultiplier = settings.multiplier;
        this.baseSpeed = settings.base;

        if (!this.gameRunning) {
            this.gameSpeed = this.baseSpeed;
        }
    }

    getCurrentSpeed() {
        return Math.max(20, this.baseSpeed * this.speedMultiplier - (Math.floor(this.foodCount / 5) * 15));
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new SnakeGame();
});