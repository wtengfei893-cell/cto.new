// 游戏配置
const GRID_SIZE = 20;
const CANVAS_SIZE = 400;
const CELL_SIZE = CANVAS_SIZE / GRID_SIZE;

// 游戏状态
class SnakeGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // 初始化游戏变量
        this.snake = [{x: 10, y: 10}];
        this.direction = {x: 1, y: 0};
        this.nextDirection = {x: 1, y: 0};
        this.food = this.generateFood();
        this.score = 0;
        this.highScore = localStorage.getItem('snakeHighScore') || 0;
        this.level = 1;
        this.gameRunning = false;
        this.gamePaused = false;
        this.gameOver = false;
        this.gameSpeed = 80;
        this.lastUpdateTime = 0;
        
        // 更新UI
        this.updateUI();
        
        // 绑定事件
        this.bindEvents();
    }
    
    bindEvents() {
        // 键盘事件
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        
        // 按钮事件
        document.getElementById('startBtn').addEventListener('click', () => this.start());
        document.getElementById('pauseBtn').addEventListener('click', () => this.togglePause());
        document.getElementById('resetBtn').addEventListener('click', () => this.reset());
        
        // 触摸控制
        this.setupTouchControls();
    }
    
    setupTouchControls() {
        let touchStartX = 0;
        let touchStartY = 0;
        
        this.canvas.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        });
        
        this.canvas.addEventListener('touchmove', (e) => {
            if (!this.gameRunning || this.gamePaused) return;
            
            const touchEndX = e.touches[0].clientX;
            const touchEndY = e.touches[0].clientY;
            
            const diffX = touchEndX - touchStartX;
            const diffY = touchEndY - touchStartY;
            
            if (Math.abs(diffX) > Math.abs(diffY)) {
                if (diffX > 0 && this.direction.x === 0) {
                    this.nextDirection = {x: 1, y: 0};
                } else if (diffX < 0 && this.direction.x === 0) {
                    this.nextDirection = {x: -1, y: 0};
                }
            } else {
                if (diffY > 0 && this.direction.y === 0) {
                    this.nextDirection = {x: 0, y: 1};
                } else if (diffY < 0 && this.direction.y === 0) {
                    this.nextDirection = {x: 0, y: -1};
                }
            }
            
            touchStartX = touchEndX;
            touchStartY = touchEndY;
        });
    }
    
    handleKeyPress(e) {
        if (!this.gameRunning) {
            if (e.key === ' ') {
                e.preventDefault();
                this.start();
            }
            return;
        }
        
        e.preventDefault();
        
        const key = e.key.toLowerCase();
        
        // 空格暂停
        if (key === ' ') {
            this.togglePause();
            return;
        }
        
        // 方向控制
        switch (key) {
            case 'arrowup':
            case 'w':
                if (this.direction.y === 0) {
                    this.nextDirection = {x: 0, y: -1};
                }
                break;
            case 'arrowdown':
            case 's':
                if (this.direction.y === 0) {
                    this.nextDirection = {x: 0, y: 1};
                }
                break;
            case 'arrowleft':
            case 'a':
                if (this.direction.x === 0) {
                    this.nextDirection = {x: -1, y: 0};
                }
                break;
            case 'arrowright':
            case 'd':
                if (this.direction.x === 0) {
                    this.nextDirection = {x: 1, y: 0};
                }
                break;
        }
    }
    
    start() {
        if (this.gameRunning) return;
        
        this.gameRunning = true;
        this.gamePaused = false;
        this.gameOver = false;
        
        document.getElementById('startBtn').disabled = true;
        document.getElementById('pauseBtn').disabled = false;
        document.getElementById('statusText').textContent = '';
        
        this.gameLoop();
    }
    
    togglePause() {
        if (!this.gameRunning) return;
        
        this.gamePaused = !this.gamePaused;
        const pauseBtn = document.getElementById('pauseBtn');
        pauseBtn.textContent = this.gamePaused ? '继续' : '暂停';
        document.getElementById('statusText').textContent = this.gamePaused ? '游戏已暂停' : '';
    }
    
    reset() {
        this.snake = [{x: 10, y: 10}];
        this.direction = {x: 1, y: 0};
        this.nextDirection = {x: 1, y: 0};
        this.food = this.generateFood();
        this.score = 0;
        this.level = 1;
        this.gameRunning = false;
        this.gamePaused = false;
        this.gameOver = false;
        this.gameSpeed = 80;
        
        document.getElementById('startBtn').disabled = false;
        document.getElementById('pauseBtn').disabled = true;
        document.getElementById('pauseBtn').textContent = '暂停';
        document.getElementById('statusText').textContent = '';
        
        this.updateUI();
        this.draw();
    }
    
    generateFood() {
        let food;
        let isOnSnake = true;
        
        while (isOnSnake) {
            food = {
                x: Math.floor(Math.random() * GRID_SIZE),
                y: Math.floor(Math.random() * GRID_SIZE)
            };
            
            isOnSnake = this.snake.some(segment => 
                segment.x === food.x && segment.y === food.y
            );
        }
        
        return food;
    }
    
    gameLoop = (currentTime = 0) => {
        if (!this.gameRunning) return;
        
        if (!this.gamePaused) {
            if (currentTime - this.lastUpdateTime > this.gameSpeed) {
                this.update();
                this.lastUpdateTime = currentTime;
            }
        }
        
        this.draw();
        requestAnimationFrame(this.gameLoop);
    }
    
    update() {
        // 更新方向
        this.direction = this.nextDirection;
        
        // 计算新头部位置
        const head = this.snake[0];
        const newHead = {
            x: (head.x + this.direction.x + GRID_SIZE) % GRID_SIZE,
            y: (head.y + this.direction.y + GRID_SIZE) % GRID_SIZE
        };
        
        // 检查碰撞（蛇与自己碰撞）
        if (this.snake.some(segment => 
            segment.x === newHead.x && segment.y === newHead.y
        )) {
            this.endGame();
            return;
        }
        
        // 添加新头部
        this.snake.unshift(newHead);
        
        // 检查是否吃到食物
        if (newHead.x === this.food.x && newHead.y === this.food.y) {
            this.score += 10 * this.level;
            
            // 升级逻辑
            const currentLevel = Math.floor(this.score / 100) + 1;
            if (currentLevel > this.level) {
                this.level = currentLevel;
                this.gameSpeed = Math.max(30, 80 - (this.level - 1) * 10);
            }
            
            this.food = this.generateFood();
            this.updateUI();
        } else {
            // 没吃到食物，移除尾部
            this.snake.pop();
        }
    }
    
    draw() {
        // 清空画布
        this.ctx.fillStyle = '#1a1a1a';
        this.ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
        
        // 绘制网格（可选）
        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 0.5;
        for (let i = 0; i <= GRID_SIZE; i++) {
            const pos = i * CELL_SIZE;
            this.ctx.beginPath();
            this.ctx.moveTo(pos, 0);
            this.ctx.lineTo(pos, CANVAS_SIZE);
            this.ctx.stroke();
            
            this.ctx.beginPath();
            this.ctx.moveTo(0, pos);
            this.ctx.lineTo(CANVAS_SIZE, pos);
            this.ctx.stroke();
        }
        
        // 绘制蛇
        this.snake.forEach((segment, index) => {
            const x = segment.x * CELL_SIZE;
            const y = segment.y * CELL_SIZE;
            
            if (index === 0) {
                // 头部 - 绿色
                this.ctx.fillStyle = '#00ff00';
                this.ctx.shadowColor = '#00ff00';
                this.ctx.shadowBlur = 8;
            } else {
                // 身体 - 浅绿色，越往后越深
                const opacity = Math.max(0.3, 1 - index * 0.05);
                this.ctx.fillStyle = `rgba(0, 255, 0, ${opacity})`;
                this.ctx.shadowColor = 'rgba(0, 255, 0, 0.5)';
                this.ctx.shadowBlur = 4;
            }
            
            this.ctx.fillRect(x + 1, y + 1, CELL_SIZE - 2, CELL_SIZE - 2);
        });
        
        this.ctx.shadowColor = 'transparent';
        
        // 绘制食物
        this.ctx.fillStyle = '#ff4444';
        this.ctx.shadowColor = '#ff4444';
        this.ctx.shadowBlur = 8;
        const foodX = this.food.x * CELL_SIZE + CELL_SIZE / 2;
        const foodY = this.food.y * CELL_SIZE + CELL_SIZE / 2;
        this.ctx.beginPath();
        this.ctx.arc(foodX, foodY, CELL_SIZE / 2 - 1, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.shadowColor = 'transparent';
    }
    
    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('highScore').textContent = this.highScore;
        document.getElementById('level').textContent = this.level;
    }
    
    endGame() {
        this.gameRunning = false;
        this.gameOver = true;
        
        // 更新最高分
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('snakeHighScore', this.highScore);
            this.updateUI();
            document.getElementById('statusText').textContent = 
                `游戏结束！新纪录: ${this.score} 分 🎉`;
        } else {
            document.getElementById('statusText').textContent = 
                `游戏结束！得分: ${this.score} 分`;
        }
        
        document.getElementById('startBtn').disabled = false;
        document.getElementById('pauseBtn').disabled = true;
        document.getElementById('pauseBtn').textContent = '暂停';
    }
}

// 初始化游戏
window.addEventListener('load', () => {
    new SnakeGame();
});
