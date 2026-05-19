import { _decorator, Component, Node, Graphics, Color, UITransform, Vec3 } from 'cc';
import { GameManager } from '../core/GameManager';
import { Vec2 } from '../../utils/Vec2';

const { ccclass, property } = _decorator;

/**
 * Minimap - 右上角小地图组件
 * 显示：玩家位置（蓝点）、已发现线索方向（棕色小点）、丢失的羊位置（红点，仅视野内可见）
 */
@ccclass('Minimap')
export class Minimap extends Component {

    @property
    minimapSize: number = 120;

    @property
    playerDotRadius: number = 4;

    @property
    clueDotRadius: number = 2;

    @property
    sheepDotRadius: number = 3;

    /** 玩家视野范围内的线索才在小地图上显示 */
    @property
    showCluesInViewOnly: boolean = true;

    private graphics: Graphics | null = null;
    private mapWidth: number = 20;
    private mapHeight: number = 20;

    onLoad(): void {
        this.graphics = this.node.getComponent(Graphics) || this.node.addComponent(Graphics);
        const transform = this.node.getComponent(UITransform) || this.node.addComponent(UITransform);
        transform.setContentSize(this.minimapSize, this.minimapSize);
    }

    configure(mapWidth: number, mapHeight: number): void {
        this.mapWidth = mapWidth;
        this.mapHeight = mapHeight;
    }

    render(gameManager: GameManager): void {
        if (!this.graphics) return;
        this.graphics.clear();

        const scale = this.minimapSize / Math.max(this.mapWidth, this.mapHeight);
        const playerPos = gameManager.getPlayer().getPosition();
        const viewRadius = gameManager.getPlayer().getState().viewRadius;

        // 绘制背景
        this.graphics.fillColor = new Color(30, 60, 30, 180);
        this.graphics.rect(0, 0, this.minimapSize, this.minimapSize);
        this.graphics.fill();

        // 绘制线索点
        const clueManager = gameManager.getClueManager();
        const clues = this.showCluesInViewOnly
            ? clueManager.getCluesNear(playerPos, viewRadius)
            : clueManager.getActiveClues();

        this.graphics.fillColor = new Color(180, 120, 60, 200);
        for (const clue of clues) {
            if (clue.isFake) continue;
            const screenX = clue.position.x * scale;
            const screenY = clue.position.y * scale;
            this.graphics.circle(screenX, screenY, this.clueDotRadius);
            this.graphics.fill();
        }

        // 绘制丢失的羊（仅在玩家视野范围内的）
        this.graphics.fillColor = new Color(255, 80, 80, 220);
        for (const ai of gameManager.getSheepAIs()) {
            const entity = ai.getEntity();
            if (entity.state !== 'lost') continue;
            const dist = playerPos.distanceTo(entity.position);
            if (dist > viewRadius) continue;

            const screenX = entity.position.x * scale;
            const screenY = entity.position.y * scale;
            this.graphics.circle(screenX, screenY, this.sheepDotRadius);
            this.graphics.fill();
        }

        // 绘制正在放牧的羊（绿色，始终可见）
        this.graphics.fillColor = new Color(100, 220, 100, 180);
        for (const ai of gameManager.getSheepAIs()) {
            const entity = ai.getEntity();
            if (entity.state !== 'grazing') continue;
            const screenX = entity.position.x * scale;
            const screenY = entity.position.y * scale;
            this.graphics.circle(screenX, screenY, this.sheepDotRadius);
            this.graphics.fill();
        }

        // 绘制玩家位置（蓝色大点）
        this.graphics.fillColor = new Color(50, 150, 255, 255);
        const playerScreenX = playerPos.x * scale;
        const playerScreenY = playerPos.y * scale;
        this.graphics.circle(playerScreenX, playerScreenY, this.playerDotRadius);
        this.graphics.fill();

        // 绘制玩家视野圈
        this.graphics.strokeColor = new Color(50, 150, 255, 80);
        this.graphics.lineWidth = 1;
        this.graphics.circle(playerScreenX, playerScreenY, viewRadius * scale);
        this.graphics.stroke();
    }
}
