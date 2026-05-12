// 游戏核心逻辑

class Mecha {
    constructor(x, y, color, facing) {
        this.x = x;
        this.y = y;
        this.width = 48;
        this.height = 64;
        this.speed = 4;
        this.health = 100;
        this.maxHealth = 100;
        this.color = color;
        this.facing = facing;
        this.isAttacking = false;
        this.isDefending = false;
        this.attackCooldown = 0;
        this.attackDuration = 0;
        this.animFrame = 0;
    }

    update(keys, leftKey, rightKey, upKey, downKey, attackKey, defendKey, bounds) {
        this.isDefending = false;
        
        if (keys[defendKey]) {
            this.isDefending = true;
        } else {
            if (keys[leftKey]) {
                this.x -= this.speed;
                this.facing = 'left';
            }
            if (keys[rightKey]) {
                this.x += this.speed;
                this.facing = 'right';
            }
            if (keys[upKey]) {
                this.y -= this.speed;
            }
            if (keys[downKey]) {
                this.y += this.speed;
            }
        }

        if (keys[attackKey] && this.attackCooldown <= 0 && !this.isDefending) {
            this.isAttacking = true;
            this.attackDuration = 15;
            this.attackCooldown = 40;
        }

        if (this.attackCooldown > 0) this.attackCooldown--;
        if (this.attackDuration > 0) {
            this.attackDuration--;
            if (this.attackDuration <= 0) {
                this.isAttacking = false;
            }
        }

        this.x = Math.max(bounds.left, Math.min(bounds.right - this.width, this.x));
        this.y = Math.max(bounds.top, Math.min(bounds.bottom - this.height, this.y));

        this.animFrame++;
    }

    getAttackHitbox() {
        if (!this.isAttacking) return null;
        
        const attackRange = 40;
        if (this.facing === 'right') {
            return {
                x: this.x + this.width,
                y: this.y + 10,
                width: attackRange,
                height: this.height - 20
            };
        } else {
            return {
                x: this.x - attackRange,
                y: this.y + 10,
                width: attackRange,
                height: this.height - 20
            };
        }
    }

    takeDamage(amount) {
        const damage = this.isDefending ? Math.floor(amount / 2) : amount;
        this.health = Math.max(0, this.health - damage);
        return damage;
    }

    draw(ctx) {
        ctx.save();
        
        if (this.facing === 'left') {
            ctx.translate(this.x + this.width, this.y);
            ctx.scale(-1, 1);
        } else {
            ctx.translate(this.x, this.y);
        }

        const bobY = Math.sin(this.animFrame * 0.1) * 2;
        
        if (this.isDefending) {
            ctx.fillStyle = 'rgba(255, 255, 0, 0.3)';
            ctx.fillRect(-8, -8, this.width + 16, this.height + 16);
        }

        ctx.fillStyle = this.color;
        ctx.fillRect(8, 16 + bobY, 32, 32);
        
        ctx.fillRect(12, 0 + bobY, 24, 20);
        
        ctx.fillStyle = '#fff';
        ctx.fillRect(16, 6 + bobY, 8, 6);
        ctx.fillRect(26, 6 + bobY, 8, 6);
        ctx.fillStyle = '#000';
        ctx.fillRect(18, 8 + bobY, 4, 3);
        ctx.fillRect(28, 8 + bobY, 4, 3);

        ctx.fillStyle = this.color;
        if (this.isAttacking) {
            ctx.fillRect(40, 20 + bobY, 24, 8);
            ctx.fillStyle = '#ff0';
            ctx.fillRect(56, 18 + bobY, 12, 12);
        } else {
            ctx.fillRect(36, 20 + bobY, 12, 8);
        }
        
        ctx.fillRect(0, 20 + bobY, 8, 8);

        ctx.fillRect(12, 48 + bobY, 10, 16);
        ctx.fillRect(26, 48 + bobY, 10, 16);

        ctx.restore();
    }
}

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.screen = 'menu';
        this.keys = {};
        this.winner = null;
        
        this.setupEventListeners();
        this.initGame();
        this.gameLoop();
    }

    initGame() {
        this.mecha1 = new Mecha(100, 200, '#e94560', 'right');
        this.mecha2 = new Mecha(650, 200, '#00adb5', 'left');
        this.winner = null;
        this.updateHealthBars();
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
                e.preventDefault();
            }
        });

        document.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });

        document.getElementById('startBtn').addEventListener('click', () => {
            this.switchScreen('game');
            this.initGame();
        });

        document.getElementById('helpBtn').addEventListener('click', () => {
            const help = document.getElementById('help');
            help.classList.toggle('hidden');
        });

        document.getElementById('restartBtn').addEventListener('click', () => {
            this.switchScreen('game');
            this.initGame();
        });

        document.getElementById('menuBtn').addEventListener('click', () => {
            this.switchScreen('menu');
        });
    }

    switchScreen(screenName) {
        document.querySelectorAll('.screen').forEach(el => el.classList.add('hidden'));
        document.getElementById(screenName).classList.remove('hidden');
        this.screen = screenName;
    }

    update() {
        if (this.screen !== 'game') return;

        const bounds = {
            left: 0,
            right: this.canvas.width,
            top: 0,
            bottom: this.canvas.height
        };

        this.mecha1.update(this.keys, 'a', 'd', 'w', 's', 'j', 'k', bounds);
        this.mecha2.update(this.keys, 'arrowleft', 'arrowright', 'arrowup', 'arrowdown', '1', '2', bounds);

        const hitbox1 = this.mecha1.getAttackHitbox();
        const hitbox2 = this.mecha2.getAttackHitbox();

        if (hitbox1 && this.checkCollision(hitbox1, this.mecha2)) {
            if (this.mecha1.attackDuration === 14) {
                this.mecha2.takeDamage(10);
            }
        }

        if (hitbox2 && this.checkCollision(hitbox2, this.mecha1)) {
            if (this.mecha2.attackDuration === 14) {
                this.mecha1.takeDamage(10);
            }
        }

        this.updateHealthBars();

        if (this.mecha1.health <= 0) {
            this.winner = '青方';
            this.switchScreen('gameover');
            document.getElementById('winnerText').textContent = '青方 获胜!';
        } else if (this.mecha2.health <= 0) {
            this.winner = '红方';
            this.switchScreen('gameover');
            document.getElementById('winnerText').textContent = '红方 获胜!';
        }
    }

    checkCollision(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }

    updateHealthBars() {
        const health1Bar = document.getElementById('health1');
        const health2Bar = document.getElementById('health2');
        health1Bar.style.width = (this.mecha1.health / this.mecha1.maxHealth * 100) + '%';
        health2Bar.style.width = (this.mecha2.health / this.mecha2.maxHealth * 100) + '%';
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.drawBackground();

        if (this.screen === 'game' || this.screen === 'gameover') {
            this.mecha1.draw(this.ctx);
            this.mecha2.draw(this.ctx);
            
            this.drawAttackHitboxes();
        }
    }

    drawBackground() {
        this.ctx.strokeStyle = '#0f3460';
        this.ctx.lineWidth = 1;
        
        for (let x = 0; x < this.canvas.width; x += 32) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        
        for (let y = 0; y < this.canvas.height; y += 32) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }

        this.ctx.fillStyle = '#0f3460';
        this.ctx.fillRect(0, this.canvas.height - 40, this.canvas.width, 40);
    }

    drawAttackHitboxes() {
        const hitbox1 = this.mecha1.getAttackHitbox();
        const hitbox2 = this.mecha2.getAttackHitbox();

        if (hitbox1) {
            this.ctx.fillStyle = 'rgba(233, 69, 96, 0.4)';
            this.ctx.fillRect(hitbox1.x, hitbox1.y, hitbox1.width, hitbox1.height);
        }

        if (hitbox2) {
            this.ctx.fillStyle = 'rgba(0, 173, 181, 0.4)';
            this.ctx.fillRect(hitbox2.x, hitbox2.y, hitbox2.width, hitbox2.height);
        }
    }

    gameLoop() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }
}

window.addEventListener('DOMContentLoaded', () => {
    new Game();
});