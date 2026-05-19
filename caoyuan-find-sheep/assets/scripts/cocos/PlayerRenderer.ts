import { _decorator, Component, Node, Sprite, Color, UITransform } from 'cc';
import { PlayerController } from '../entity/PlayerController';

const { ccclass, property } = _decorator;

/**
 * PlayerRenderer - 渲染玩家位置，同步逻辑层坐标到节点位置
 */
@ccclass('PlayerRenderer')
export class PlayerRenderer extends Component {

    @property(Node)
    playerNode: Node = null!;

    @property
    playerSize: number = 24;

    private tileSize: number = 32;

    init(player: PlayerController, tileSize: number): void {
        this.tileSize = tileSize;

        if (!this.playerNode) {
            this.playerNode = this.createPlayerNode();
            this.node.addChild(this.playerNode);
        }

        const pos = player.getPosition();
        this.playerNode.setPosition(pos.x * this.tileSize, pos.y * this.tileSize, 0);
    }

    syncPosition(player: PlayerController): void {
        const pos = player.getPosition();
        this.playerNode.setPosition(pos.x * this.tileSize, pos.y * this.tileSize, 0);
    }

    private createPlayerNode(): Node {
        const playerNode = new Node('Player');

        const transform = playerNode.addComponent(UITransform);
        transform.setContentSize(this.playerSize, this.playerSize);

        const sprite = playerNode.addComponent(Sprite);
        sprite.color = new Color(50, 120, 220, 255);

        return playerNode;
    }
}
