import { _decorator, Component, Node, Label, Button, Prefab, instantiate, UITransform, Color, Sprite, director } from 'cc';
import { buildLevelCells, LevelCellData, formatStars } from '../ui/LevelSelectUI';
import { StarRating } from '../core/GameTypes';
import { SCENE_NAMES } from './SceneConstants';

const { ccclass, property } = _decorator;

/**
 * LevelSelectScene - 关卡选择界面
 * 显示所有关卡的解锁状态、星级评分，点击进入对应关卡
 */
@ccclass('LevelSelectScene')
export class LevelSelectScene extends Component {

    @property(Node)
    gridContainer: Node = null!;

    @property(Prefab)
    levelCellPrefab: Prefab = null!;

    /** 每行显示的关卡数 */
    @property
    columnsPerRow: number = 5;

    /** 关卡格子间距 */
    @property
    cellSpacing: number = 16;

    /** 关卡格子大小 */
    @property
    cellSize: number = 80;

    private cellNodes: Node[] = [];

    onLoad(): void {
        this.renderGrid();
    }

    renderGrid(): void {
        this.clearGrid();

        const cells = buildLevelCells();

        for (let i = 0; i < cells.length; i++) {
            const cellData = cells[i];
            const cellNode = this.createCellNode(cellData, i);
            this.gridContainer.addChild(cellNode);
            this.cellNodes.push(cellNode);
        }
    }

    private createCellNode(cellData: LevelCellData, index: number): Node {
        let cellNode: Node;

        if (this.levelCellPrefab) {
            cellNode = instantiate(this.levelCellPrefab);
        } else {
            cellNode = this.createDefaultCellNode();
        }

        // 计算网格位置
        const col = index % this.columnsPerRow;
        const row = Math.floor(index / this.columnsPerRow);
        const posX = col * (this.cellSize + this.cellSpacing);
        const posY = -row * (this.cellSize + this.cellSpacing);
        cellNode.setPosition(posX, posY, 0);

        // 设置关卡编号
        const levelLabel = cellNode.getChildByName('LevelLabel')?.getComponent(Label);
        if (levelLabel) {
            levelLabel.string = String(cellData.level);
        }

        // 设置星级
        const starsLabel = cellNode.getChildByName('StarsLabel')?.getComponent(Label);
        if (starsLabel) {
            starsLabel.string = cellData.stars > 0 ? formatStars(cellData.stars as StarRating) : '';
        }

        // 设置解锁/锁定外观
        const sprite = cellNode.getComponent(Sprite);
        if (sprite) {
            sprite.color = cellData.unlocked
                ? new Color(255, 255, 255, 255)
                : new Color(120, 120, 120, 180);
        }

        // 绑定点击事件
        const button = cellNode.getComponent(Button) || cellNode.addComponent(Button);
        if (cellData.unlocked) {
            cellNode.on(Node.EventType.TOUCH_END, () => {
                this.onLevelSelected(cellData.level);
            });
        } else {
            button.interactable = false;
        }

        return cellNode;
    }

    private createDefaultCellNode(): Node {
        const cellNode = new Node('LevelCell');

        const transform = cellNode.addComponent(UITransform);
        transform.setContentSize(this.cellSize, this.cellSize);

        const sprite = cellNode.addComponent(Sprite);
        sprite.color = new Color(255, 255, 255, 255);

        // 关卡编号 Label
        const labelNode = new Node('LevelLabel');
        const labelTransform = labelNode.addComponent(UITransform);
        labelTransform.setContentSize(this.cellSize, this.cellSize * 0.6);
        const label = labelNode.addComponent(Label);
        label.fontSize = 24;
        label.horizontalAlign = Label.HorizontalAlign.CENTER;
        label.verticalAlign = Label.VerticalAlign.CENTER;
        label.color = new Color(50, 50, 50, 255);
        labelNode.setPosition(0, 5, 0);
        cellNode.addChild(labelNode);

        // 星级 Label
        const starsNode = new Node('StarsLabel');
        const starsTransform = starsNode.addComponent(UITransform);
        starsTransform.setContentSize(this.cellSize, this.cellSize * 0.3);
        const starsLabel = starsNode.addComponent(Label);
        starsLabel.fontSize = 12;
        starsLabel.horizontalAlign = Label.HorizontalAlign.CENTER;
        starsLabel.verticalAlign = Label.VerticalAlign.CENTER;
        starsLabel.color = new Color(200, 160, 0, 255);
        starsNode.setPosition(0, -20, 0);
        cellNode.addChild(starsNode);

        return cellNode;
    }

    private onLevelSelected(level: number): void {
        (globalThis as any).__selectedLevel = level;
        director.loadScene(SCENE_NAMES.GAME);
    }

    private clearGrid(): void {
        this.gridContainer.removeAllChildren();
        this.cellNodes = [];
    }
}
