import { existsSync, mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';

/**
 * Cocos Creator 编辑器扩展 - 一键创建场景
 * 
 * 功能：
 * 1. 创建 LaunchScene.scene（启动场景）
 * 2. 创建 LevelSelectScene.scene（关卡选择场景）
 * 3. 创建 GameScene.scene（游戏主场景）
 * 
 * 使用方式：
 * 在 Cocos Creator 顶部菜单 → 扩展 → 草原牧歌场景搭建
 */

const SCENE_DIR = 'db://assets/scenes';

function generateSceneJson(sceneName: string, nodes: SceneNode[]): object {
    return {
        __type__: 'cc.SceneAsset',
        _name: sceneName,
        scene: {
            __type__: 'cc.Scene',
            _name: sceneName,
            _children: nodes.map(nodeToJson),
        },
    };
}

interface SceneNode {
    name: string;
    components?: string[];
    position?: [number, number, number];
    children?: SceneNode[];
}

function nodeToJson(node: SceneNode): object {
    return {
        __type__: 'cc.Node',
        _name: node.name,
        _position: { x: node.position?.[0] ?? 0, y: node.position?.[1] ?? 0, z: node.position?.[2] ?? 0 },
        _children: node.children?.map(nodeToJson) ?? [],
        _components: node.components?.map(comp => ({ __type__: comp })) ?? [],
    };
}

const LAUNCH_SCENE_NODES: SceneNode[] = [
    {
        name: 'PersistentRoot',
        components: ['AppLauncher'],
        children: [
            { name: 'AudioManager', components: ['AudioManager'] },
            { name: 'WxAdapter', components: ['WxAdapter'] },
        ],
    },
    { name: 'Main Camera', components: ['cc.Camera'] },
];

const LEVEL_SELECT_SCENE_NODES: SceneNode[] = [
    {
        name: 'Canvas',
        components: ['cc.Canvas', 'cc.UITransform'],
        children: [
            { name: 'TitleLabel', components: ['cc.Label', 'cc.UITransform'], position: [0, 500, 0] },
            { name: 'GridContainer', components: ['cc.UITransform'], position: [-200, 300, 0] },
        ],
    },
    { name: 'LevelSelectController', components: ['LevelSelectScene'] },
    { name: 'Main Camera', components: ['cc.Camera'] },
];

const GAME_SCENE_NODES: SceneNode[] = [
    {
        name: 'Canvas',
        components: ['cc.Canvas', 'cc.UITransform'],
        children: [
            { name: 'MapRoot', components: ['MapRenderer'] },
            { name: 'EntityRoot', components: ['SheepRenderer', 'PlayerRenderer'] },
            { name: 'ClueRoot', components: ['ClueRenderer'] },
            {
                name: 'UIRoot',
                components: ['GameUI', 'cc.UITransform'],
                children: [
                    { name: 'TimeLabel', components: ['cc.Label', 'cc.UITransform', 'cc.Widget'] },
                    { name: 'ProgressLabel', components: ['cc.Label', 'cc.UITransform', 'cc.Widget'] },
                    {
                        name: 'ToastNode',
                        components: ['cc.Sprite', 'cc.UITransform', 'cc.UIOpacity'],
                        children: [
                            { name: 'ToastLabel', components: ['cc.Label', 'cc.UITransform'] },
                        ],
                    },
                    {
                        name: 'ResultPanel',
                        components: ['cc.Sprite', 'cc.UITransform'],
                        children: [
                            { name: 'ResultTitleLabel', components: ['cc.Label', 'cc.UITransform'] },
                            { name: 'ResultStarsLabel', components: ['cc.Label', 'cc.UITransform'] },
                            { name: 'ResultTimeLabel', components: ['cc.Label', 'cc.UITransform'] },
                            { name: 'RetryButton', components: ['cc.Button', 'cc.Sprite', 'cc.UITransform'] },
                            { name: 'NextLevelButton', components: ['cc.Button', 'cc.Sprite', 'cc.UITransform'] },
                            { name: 'BackToMenuButton', components: ['cc.Button', 'cc.Sprite', 'cc.UITransform'] },
                        ],
                    },
                ],
            },
            { name: 'MinimapNode', components: ['Minimap', 'cc.Graphics', 'cc.UITransform', 'cc.Widget'] },
        ],
    },
    { name: 'Main Camera', components: ['cc.Camera', 'CameraFollow'] },
    { name: 'GameSceneController', components: ['GameScene'] },
];

export const methods = {
    async setupScenes() {
        const projectPath = Editor.Project.path;
        const scenesDir = join(projectPath, 'assets', 'scenes');

        if (!existsSync(scenesDir)) {
            mkdirSync(scenesDir, { recursive: true });
        }

        const scenes = [
            { name: 'LaunchScene', nodes: LAUNCH_SCENE_NODES },
            { name: 'LevelSelectScene', nodes: LEVEL_SELECT_SCENE_NODES },
            { name: 'GameScene', nodes: GAME_SCENE_NODES },
        ];

        for (const scene of scenes) {
            const filePath = join(scenesDir, `${scene.name}.scene`);
            if (existsSync(filePath)) {
                console.log(`[scene-setup] 跳过已存在的场景: ${scene.name}`);
                continue;
            }
            const json = generateSceneJson(scene.name, scene.nodes);
            writeFileSync(filePath, JSON.stringify(json, null, 2), 'utf-8');
            console.log(`[scene-setup] 已创建场景: ${scene.name}`);
        }

        // 刷新资源数据库
        await Editor.Message.request('asset-db', 'refresh-asset', 'db://assets/scenes');
        console.log('[scene-setup] 场景创建完成！请在 Build Settings 中添加场景。');
        console.log('[scene-setup] 场景加载顺序: LaunchScene(首场景) → LevelSelectScene → GameScene');
        console.log('[scene-setup] 注意: 创建完成后需手动将 @property 节点拖入对应脚本组件的插槽中。');
    },
};

export function load() {
    console.log('[scene-setup] 草原牧歌场景搭建扩展已加载');
}

export function unload() {
    console.log('[scene-setup] 草原牧歌场景搭建扩展已卸载');
}
