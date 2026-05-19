import { _decorator, Component, Node, Sprite, Color, UITransform, tween, Vec3 } from 'cc';
import { SheepAI } from '../entity/SheepAI';
import { SheepState } from '../core/GameTypes';

const { ccclass, property } = _decorator;

/** 羊状态对应的颜色 */
const STATE_COLORS: Record<SheepState, Color> = {
    grazing: new Color(255, 255, 255, 255),
    lost: new Color(255, 100, 100, 200),
    found: new Color(100, 255, 100, 255),
    dead: new Color(80, 80, 80, 255),
};

/** 找到后播放动画的持续时间（秒） */
const FOUND_ANIMATION_DURATION = 0.6;

/**
 * SheepRenderer - 渲染所有羊的位置和状态
 */
@ccclass('SheepRenderer')
export class SheepRenderer extends Component {

    @property
    sheepSize: number = 20;

    private sheepNodes: Map<string, Node> = new Map();
    private tileSize: number = 32;
    private animatingSheepIds: Set<string> = new Set();

    init(sheepAIs: readonly SheepAI[], tileSize: number): void {
        this.tileSize = tileSize;
        this.clearSheepNodes();

        for (const ai of sheepAIs) {
            const entity = ai.getEntity();
            const sheepNode = this.createSheepNode(entity.id);
            sheepNode.setPosition(entity.position.x * tileSize, entity.position.y * tileSize, 0);
            this.node.addChild(sheepNode);
            this.sheepNodes.set(entity.id, sheepNode);
        }
    }

    syncPositions(sheepAIs: readonly SheepAI[]): void {
        for (const ai of sheepAIs) {
            const entity = ai.getEntity();
            const sheepNode = this.sheepNodes.get(entity.id);
            if (!sheepNode) continue;

            // 正在播放找到动画的羊跳过所有更新
            if (this.animatingSheepIds.has(entity.id)) continue;

            // 羊被找到时播放一次"找到"动画
            if (entity.state === 'found') {
                this.playFoundAnimation(entity.id, sheepNode);
                continue;
            }

            sheepNode.setPosition(
                entity.position.x * this.tileSize,
                entity.position.y * this.tileSize,
                0,
            );

            const sprite = sheepNode.getComponent(Sprite);
            if (sprite) {
                sprite.color = STATE_COLORS[entity.state] || STATE_COLORS.grazing;
            }
        }
    }

    private playFoundAnimation(sheepId: string, sheepNode: Node): void {
        this.animatingSheepIds.add(sheepId);

        const sprite = sheepNode.getComponent(Sprite);
        if (sprite) {
            sprite.color = STATE_COLORS.found;
        }

        // 放大弹跳 + 渐隐动画
        tween(sheepNode)
            .to(FOUND_ANIMATION_DURATION * 0.4, { scale: new Vec3(1.8, 1.8, 1) })
            .to(FOUND_ANIMATION_DURATION * 0.6, { scale: new Vec3(0, 0, 1) })
            .call(() => {
                sheepNode.active = false;
                this.animatingSheepIds.delete(sheepId);
            })
            .start();
    }

    private createSheepNode(sheepId: string): Node {
        const sheepNode = new Node(sheepId);

        const transform = sheepNode.addComponent(UITransform);
        transform.setContentSize(this.sheepSize, this.sheepSize);

        const sprite = sheepNode.addComponent(Sprite);
        sprite.color = STATE_COLORS.grazing;

        return sheepNode;
    }

    private clearSheepNodes(): void {
        this.node.removeAllChildren();
        this.sheepNodes.clear();
        this.animatingSheepIds.clear();
    }
}
