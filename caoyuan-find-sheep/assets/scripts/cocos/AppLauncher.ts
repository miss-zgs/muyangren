import { _decorator, Component, Node, director } from 'cc';
import { AudioManager } from './AudioManager';
import { WxAdapter } from './WxAdapter';
import { SCENE_NAMES } from './SceneConstants';

const { ccclass, property } = _decorator;

/**
 * AppLauncher - 应用启动入口脚本
 * 挂载在启动场景的常驻节点上，负责：
 * 1. 初始化全局单例（AudioManager、WxAdapter）
 * 2. 标记节点为常驻（跨场景不销毁）
 * 3. 启动完成后跳转到关卡选择场景
 *
 * 场景结构：
 * LaunchScene (启动场景，Build Settings 中设为首场景)
 * └── PersistentRoot (勾选常驻)
 *     ├── AppLauncher (本脚本)
 *     ├── AudioManager
 *     └── WxAdapter
 */
@ccclass('AppLauncher')
export class AppLauncher extends Component {

    @property(Node)
    audioManagerNode: Node | null = null;

    @property(Node)
    wxAdapterNode: Node | null = null;

    onLoad(): void {
        // 标记本节点为常驻节点（跨场景不销毁）
        director.addPersistRootNode(this.node);

        this.initAudioManager();
        this.initWxAdapter();
    }

    start(): void {
        // 初始化完成后跳转到关卡选择场景
        director.loadScene(SCENE_NAMES.LEVEL_SELECT);
    }

    private initAudioManager(): void {
        if (this.audioManagerNode) {
            if (!this.audioManagerNode.getComponent(AudioManager)) {
                this.audioManagerNode.addComponent(AudioManager);
            }
        } else {
            const audioNode = new Node('AudioManager');
            audioNode.addComponent(AudioManager);
            this.node.addChild(audioNode);
        }
    }

    private initWxAdapter(): void {
        if (this.wxAdapterNode) {
            if (!this.wxAdapterNode.getComponent(WxAdapter)) {
                this.wxAdapterNode.addComponent(WxAdapter);
            }
        } else {
            const wxNode = new Node('WxAdapter');
            wxNode.addComponent(WxAdapter);
            this.node.addChild(wxNode);
        }
    }
}
