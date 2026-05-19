import { _decorator, Component, Node, Sprite, Color, UITransform } from 'cc';
import { ClueManager } from '../tracking/ClueManager';

const { ccclass, property } = _decorator;

/** 线索类型对应的颜色 */
const CLUE_COLORS: Record<string, Color> = {
    footprint: new Color(139, 90, 43, 200),
    wool: new Color(240, 240, 240, 200),
    dung: new Color(80, 60, 20, 200),
};

/**
 * ClueRenderer - 渲染线索（蹄印、羊毛、粪便）
 */
@ccclass('ClueRenderer')
export class ClueRenderer extends Component {

    @property
    clueSize: number = 10;

    private clueNodes: Map<string, Node> = new Map();
    private tileSize: number = 32;

    init(clueManager: ClueManager, tileSize: number): void {
        this.tileSize = tileSize;
        this.clearClueNodes();
        this.refresh(clueManager);
    }

    refresh(clueManager: ClueManager): void {
        const clues = clueManager.getActiveClues();

        // 添加新线索
        for (const clue of clues) {
            const clueId = String(clue.id);
            if (this.clueNodes.has(clueId)) continue;

            const clueNode = this.createClueNode(clue.type);
            clueNode.setPosition(
                clue.position.x * this.tileSize,
                clue.position.y * this.tileSize,
                0,
            );
            this.node.addChild(clueNode);
            this.clueNodes.set(clueId, clueNode);
        }
    }

    syncFreshness(clueManager: ClueManager): void {
        const clues = clueManager.getActiveClues();
        const clueById = new Map<string, typeof clues[number]>();
        for (const clue of clues) {
            clueById.set(String(clue.id), clue);
        }

        // 遍历现有节点，移除过期的、更新存活的透明度
        for (const [clueId, clueNode] of this.clueNodes) {
            const clue = clueById.get(clueId);
            if (!clue) {
                clueNode.removeFromParent();
                this.clueNodes.delete(clueId);
                continue;
            }

            const sprite = clueNode.getComponent(Sprite);
            if (sprite) {
                const alpha = Math.floor((clue.freshness / 100) * 255);
                const baseColor = CLUE_COLORS[clue.type] || CLUE_COLORS.footprint;
                sprite.color = new Color(baseColor.r, baseColor.g, baseColor.b, alpha);
            }
        }
    }

    private createClueNode(clueType: string): Node {
        const clueNode = new Node(`clue_${clueType}`);

        const transform = clueNode.addComponent(UITransform);
        transform.setContentSize(this.clueSize, this.clueSize);

        const sprite = clueNode.addComponent(Sprite);
        sprite.color = CLUE_COLORS[clueType] || CLUE_COLORS.footprint;

        return clueNode;
    }

    private clearClueNodes(): void {
        this.node.removeAllChildren();
        this.clueNodes.clear();
    }
}
