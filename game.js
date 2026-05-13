// 游戏核心逻辑 - Phase 1 优化版

/**
 * 游戏配置常量
 */
const CONFIG = {
    MECHA: {
        WIDTH: 48,
        HEIGHT: 64,
        SPEED: 4,
        MAX_HEALTH: 100,
        ATTACK_DAMAGE: 10,
        ATTACK_COOLDOWN: 40,
        ATTACK_DURATION: 15,
        ATTACK_HIT_FRAME: 14,
        ATTACK_RANGE: 40,
        DEFENSE_DAMAGE_REDUCTION: 2,
    },
    COLORS: {
        RED: '#e94560',
        CYAN: '#00adb5',
        GROUND: '#0f3460',
        GRID: '#0f3460',
        SHIELD: 'rgba(255, 255, 0, 0.3)',
        ATTACK_EFFECT: '#ff0',
    },
    CANVAS: {
        GRID_SIZE: 32,
        GROUND_HEIGHT: 40,
    },
    DEBUG: {
        SHOW_HITBOXES: false,
    },
    POSITIONS: {
        MECHA1_START: { x: 100, y: 200 },
        MECHA2_START: { x: 650, y: 200 },
    }
};

/**
 * 机甲类
 */
class Mecha {
    constructor(x, y, color, facing) {
        this.x = x;
        this.y = y;
        this.width = CONFIG.MECHA.WIDTH;
        this.height = CONFIG.MECHA.HEIGHT;
        this.speed = CONFIG.MECHA.SPEED;
        this.health = CONFIG.MECHA.MAX_HEALTH;
        this.maxHealth = CONFIG.MECHA.MAX_HEALTH;
        this.color = color;
        this.facing = facing;
        
        this.isAttacking = false;
        this.isDefending = false;
        this.attackCooldown = 0;
        this.attackDuration = 0;
        this.hasHit = false;
        this.animFrame = 0;
        
        this.hurtFlash = 0;
        this.knockbackX = 0;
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
            this.attackDuration = CONFIG.MECHA.ATTACK_DURATION;
            this.attackCooldown = CONFIG.MECHA.ATTACK_COOLDOWN;
            this.hasHit = false;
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

        if (this.hurtFlash > 0) this.hurtFlash--;

        if (this.knockbackX !== 0) {
            this.x += this.knockbackX;
            this.knockbackX *= 0.8;
            if (Math.abs(this.knockbackX) < 0.5) this.knockbackX = 0;
        }

        this.animFrame++;
    }

    getAttackHitbox() {
        if (!this.isAttacking) return null;
        
        if (this.facing === 'right') {
            return {
                x: this.x + this.width,
                y: this.y + 10,
                width: CONFIG.MECHA.ATTACK_RANGE,
                height: this.height - 20
            };
        } else {
            return {
                x: this.x - CONFIG.MECHA.ATTACK_RANGE,
                y: this.y + 10,
                width: CONFIG.MECHA.ATTACK_RANGE,
                height: this.height - 20
            };
        }
    }

    takeDamage(amount, fromDirection) {
        const damage = this.isDefending 
            ? Math.floor(amount / CONFIG.MECHA.DEFENSE_DAMAGE_REDUCTION) 
            : amount;
        this.health = Math.max(0, this.health - damage);
        
        this.hurtFlash = 10;
        
        if (!this.isDefending) {
            this.knockbackX = fromDirection === 'left' ? -8 : 8;
        }
        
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
        
        if (this.hurtFlash > 0 && this.hurtFlash % 2 === 0) {
            ctx.globalAlpha = 0.5;
        }
        
        if (this.isDefending) {
            ctx.fillStyle = CONFIG.COLORS.SHIELD;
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
            ctx.fillStyle = CONFIG.COLORS.ATTACK_EFFECT;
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

/**
 * 游戏主类
 */
class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.screen = 'menu';
        this.keys = {};
        this.winner = null;
        
        this.domCache = {};
        this.backgroundCanvas = document.createElement('canvas');
        this.backgroundCtx = this.backgroundCanvas.getContext('2d');
        this.backgroundCanvas.width = this.canvas.width;
        this.backgroundCanvas.height = this.canvas.height;
        this.backgroundDrawn = false;
        
        this.setupDOMCache();
        this.drawCachedBackground();
        this.setupEventListeners();
        this.initGame();
        this.gameLoop();
    }

    setupDOMCache() {
        this.domCache = {
            health1: document.getElementById('health1'),
            health2: document.getElementById('health2'),
            winnerText: document.getElementById('winnerText'),
            help: document.getElementById('help'),
            screens: {
                menu: document.getElementById('menu'),
                game: document.getElementById('game'),
                gameover: document.getElementById('gameover')
            }
        };
    }

    drawCachedBackground() {
        this.backgroundCtx.strokeStyle = CONFIG.COLORS.GRID;
        this.backgroundCtx.lineWidth = 1;
        
        for (let x = 0; x < this.canvas.width; x += CONFIG.CANVAS.GRID_SIZE) {
            this.backgroundCtx.beginPath();
            this.backgroundCtx.moveTo(x, 0);
            this.backgroundCtx.lineTo(x, this.canvas.height);
            this.backgroundCtx.stroke();
        }
        
        for (let y = 0; y < this.canvas.height; y += CONFIG.CANVAS.GRID_SIZE) {
            this.backgroundCtx.beginPath();
            this.backgroundCtx.moveTo(0, y);
            this.backgroundCtx.lineTo(this.canvas.width, y);
            this.backgroundCtx.stroke();
        }

        this.backgroundCtx.fillStyle = CONFIG.COLORS.GROUND;
        this.backgroundCtx.fillRect(0, this.canvas.height - CONFIG.CANVAS.GROUND_HEIGHT, this.canvas.width, CONFIG.CANVAS.GROUND_HEIGHT);
        
        this.backgroundDrawn = true;
    }

    initGame() {
        this.mecha1 = new Mecha(
            CONFIG.POSITIONS.MECHA1_START.x, 
            CONFIG.POSITIONS.MECHA1_START.y, 
            CONFIG.COLORS.RED, 
            'right'
        );
        this.mecha2 = new Mecha(
            CONFIG.POSITIONS.MECHA2_START.x, 
            CONFIG.POSITIONS.MECHA2_START.y, 
            CONFIG.COLORS.CYAN, 
            'left'
        );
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
            this.domCache.help.classList.toggle('hidden');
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
        Object.values(this.domCache.screens).forEach(el => el.classList.add('hidden'));
        this.domCache.screens[screenName].classList.remove('hidden');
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

        if (hitbox1 && !this.mecha1.hasHit && this.checkCollision(hitbox1, this.mecha2)) {
            if (this.mecha1.attackDuration === CONFIG.MECHA.ATTACK_HIT_FRAME) {
                this.mecha2.takeDamage(CONFIG.MECHA.ATTACK_DAMAGE, 'right');
                this.mecha1.hasHit = true;
            }
        }

        if (hitbox2 && !this.mecha2.hasHit && this.checkCollision(hitbox2, this.mecha1)) {
            if (this.mecha2.attackDuration === CONFIG.MECHA.ATTACK_HIT_FRAME) {
                this.mecha1.takeDamage(CONFIG.MECHA.ATTACK_DAMAGE, 'left');
                this.mecha2.hasHit = true;
            }
        }

        this.updateHealthBars();

        if (this.mecha1.health <= 0) {
            this.winner = '青方';
            this.switchScreen('gameover');
            this.domCache.winnerText.textContent = '青方 获胜!';
        } else if (this.mecha2.health <= 0) {
            this.winner = '红方';
            this.switchScreen('gameover');
            this.domCache.winnerText.textContent = '红方 获胜!';
        }
    }

    checkCollision(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }

    updateHealthBars() {
        this.domCache.health1.style.width = (this.mecha1.health / this.mecha1.maxHealth * 100) + '%';
        this.domCache.health2.style.width = (this.mecha2.health / this.mecha2.maxHealth * 100) + '%';
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.drawImage(this.backgroundCanvas, 0, 0);

        if (this.screen === 'game' || this.screen === 'gameover') {
            this.mecha1.draw(this.ctx);
            this.mecha2.draw(this.ctx);
            
            if (CONFIG.DEBUG.SHOW_HITBOXES) {
                this.drawAttackHitboxes();
            }
        }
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