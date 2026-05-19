import { _decorator, Component, Node, Sprite, Color, UITransform, SpriteFrame, resources } from 'cc';
import { MapGenerator } from '../map/MapGenerator';
import { TerrainType } from '../../configs/terrain.config';

const { ccclass, property } = _decorator;

/** 地形类型对应的颜色（临时色块替代美术资源） */
const TERRAIN_COLORS: Record<TerrainType, Color> = {
    grass: new Color(100, 180, 80, 255),
    sand: new Color(220, 200, 120, 255),
    rock: new Color(120, 120, 120, 255),
    mud: new Color(140, 100, 60, 255),
    snow: new Color(240, 245, 255, 255),
};

/**
 * MapRenderer - 将 MapGenerator 的网格数据渲染为瓦片节点
 */
@ccclass('MapRenderer')
export class MapRenderer extends Component {

    /** 白色纯色 SpriteFrame，用于着色渲染。如不指定，将使用 Sprite 组件的内置默认 */
    @property(SpriteFrame)
    whiteTile: SpriteFrame | null = null;

    private tileNodes: Node[][] = [];

    renderMap(map: MapGenerator, tileSize: number): void {
        this.clearTiles();

        const width = map.getWidth();
        const height = map.getHeight();

        for (let y = 0; y < height; y++) {
            const row: Node[] = [];
            for (let x = 0; x < width; x++) {
                const terrain = map.getTerrainAt(x, y);
                const tileNode = this.createTileNode(x, y, terrain, tileSize);
                this.node.addChild(tileNode);
                row.push(tileNode);
            }
            this.tileNodes.push(row);
        }
    }

    private createTileNode(x: number, y: number, terrain: TerrainType, tileSize: number): Node {
        const tileNode = new Node(`tile_${x}_${y}`);

        const transform = tileNode.addComponent(UITransform);
        transform.setContentSize(tileSize, tileSize);

        const sprite = tileNode.addComponent(Sprite);
        sprite.sizeMode = Sprite.SizeMode.CUSTOM;
        if (this.whiteTile) {
            sprite.spriteFrame = this.whiteTile;
        }
        sprite.color = TERRAIN_COLORS[terrain] || TERRAIN_COLORS.grass;

        tileNode.setPosition(x * tileSize, y * tileSize, 0);
        return tileNode;
    }

    private clearTiles(): void {
        this.node.removeAllChildren();
        this.tileNodes = [];
    }
}
