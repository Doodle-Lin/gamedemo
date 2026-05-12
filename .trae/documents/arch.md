## 1. Architecture Design
纯前端游戏应用，使用HTML5 Canvas进行渲染

```mermaid
flowchart LR
    A[HTML] --> B[CSS]
    A --> C[JavaScript]
    C --> D[Canvas渲染]
    C --> E[游戏逻辑]
    E --> F[输入处理]
    E --> G[碰撞检测]
    E --> H[状态管理]
```

## 2. Technology Description
- Frontend: HTML5 + CSS3 + JavaScript (ES2020)
- 渲染引擎: HTML5 Canvas 2D
- 无需后端服务
- 开发工具: 无特殊工具，直接在浏览器中运行

## 3. 文件结构
| 文件 | 用途 |
|------|------|
| index.html | 主页面，包含Canvas和UI元素 |
| style.css | 样式文件，像素风设计 |
| game.js | 游戏核心逻辑和渲染 |

## 4. 核心数据结构

### 4.1 机甲类 (Mecha)
```javascript
class Mecha {
  x: number;           // 水平位置
  y: number;           // 垂直位置
  width: number;       // 宽度
  height: number;      // 高度
  speed: number;       // 移动速度
  health: number;      // 血量
  maxHealth: number;   // 最大血量
  color: string;       // 机甲颜色
  facing: 'left'|'right'; // 朝向
  isAttacking: boolean;    // 是否攻击中
  isDefending: boolean;    // 是否防御中
  attackCooldown: number;  // 攻击冷却
}
```

### 4.2 游戏状态
```javascript
const gameState = {
  screen: 'menu', // 'menu' | 'game' | 'gameover'
  mecha1: Mecha,
  mecha2: Mecha,
  keys: {},
  winner: null,
}
```

## 5. 游戏核心逻辑

### 5.1 输入处理
- 监听键盘事件，记录按键状态
- 机甲1: WASD移动，J攻击，K防御
- 机甲2: 方向键移动，1攻击，2防御

### 5.2 碰撞检测
- 矩形碰撞检测
- 攻击范围判定
- 防御判定

### 5.3 游戏循环
- 使用requestAnimationFrame
- 更新游戏状态
- 渲染画面

### 5.4 攻击与防御机制
- 攻击有冷却时间
- 防御状态下受到伤害减半
- 攻击判定有距离限制
