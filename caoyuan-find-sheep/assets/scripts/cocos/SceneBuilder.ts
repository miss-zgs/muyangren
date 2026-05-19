import { _decorator, Component, Node, Canvas, Camera, UITransform, Widget, Label, Button, Sprite, Color, Graphics } from 'cc';

const { ccclass } = _decorator;

/**
 * SceneBuilder - 编辑器辅助脚本
 * 在 Cocos Creator 中挂载到空节点并运行，自动生成 GameScene / LevelSelectScene 所需的完整节点树
 * 
 * 使用方式：
 * 1. 在 Cocos Creator 中新建空场景
 * 2. 创建空节点，挂载此脚本
 * 3. 在编辑器中右键执行 buildGameScene() 或 buildLevelSelectScene()
 *    或者在 onLoad 中调用对应方法（构建完成后删除此脚本节点）
 */
@ccclass('SceneBuilder')
export class SceneBuilder extends Component {

    onLoad(): void {
        // 取消注释以下某行来自动构建对应场景：
        // this.buildGameScene();
        // this.buildLevelSelectScene();
    }

    /**
     * 构建 GameScene 完整节点树
     * 结构：
     * - Canvas
     *   - MapRoot (MapRenderer)
     *   - EntityRoot (SheepRenderer, PlayerRenderer)
     *     - Player (由 PlayerRenderer 动态创建)
     *   - ClueRoot (ClueRenderer)
     *   - UIRoot (GameUI)
     *     - TimeLabel
     *     - ProgressLabel
     *     - ToastNode > ToastLabel
     *     - ResultPanel > ResultTitle, ResultStars, ResultTime, RetryBtn, NextBtn, BackBtn
     *   - MinimapNode (Minimap)
     * - Main Camera (Camera, CameraFollow)
     * - GameSceneRoot (GameScene)
     */
    buildGameScene(): void {
        const scene = this.node.scene!;

        // Canvas
        const canvas = this.createNodeWithComponent('Canvas', Canvas, scene);
        const canvasTransform = canvas.getComponent(UITransform) || canvas.addComponent(UITransform);
        canvasTransform.setContentSize(720, 1280);

        // MapRoot
        const mapRoot = new Node('MapRoot');
        canvas.addChild(mapRoot);

        // EntityRoot
        const entityRoot = new Node('EntityRoot');
        canvas.addChild(entityRoot);

        // ClueRoot
        const clueRoot = new Node('ClueRoot');
        canvas.addChild(clueRoot);

        // UIRoot
        const uiRoot = this.buildUIRoot();
        canvas.addChild(uiRoot);

        // MinimapNode
        const minimapNode = new Node('MinimapNode');
        minimapNode.addComponent(UITransform).setContentSize(120, 120);
        minimapNode.addComponent(Graphics);
        const minimapWidget = minimapNode.addComponent(Widget);
        minimapWidget.isAlignTop = true;
        minimapWidget.isAlignRight = true;
        minimapWidget.top = 20;
        minimapWidget.right = 20;
        canvas.addChild(minimapNode);

        // Main Camera
        const cameraNode = new Node('Main Camera');
        cameraNode.addComponent(Camera);
        scene.addChild(cameraNode);

        // GameScene Root Controller
        const controllerNode = new Node('GameSceneController');
        scene.addChild(controllerNode);

        console.log('[SceneBuilder] GameScene 节点树构建完成。请手动挂载以下脚本：');
        console.log('  - MapRoot → MapRenderer');
        console.log('  - EntityRoot → SheepRenderer + PlayerRenderer');
        console.log('  - ClueRoot → ClueRenderer');
        console.log('  - UIRoot → GameUI');
        console.log('  - MinimapNode → Minimap');
        console.log('  - Main Camera → CameraFollow');
        console.log('  - GameSceneController → GameScene（并将各节点拖入 @property 插槽）');
    }

    /**
     * 构建 LevelSelectScene 完整节点树
     * 结构：
     * - Canvas
     *   - TitleLabel
     *   - GridContainer (LevelSelectScene 的 gridContainer)
     *   - Camera
     */
    buildLevelSelectScene(): void {
        const scene = this.node.scene!;

        const canvas = this.createNodeWithComponent('Canvas', Canvas, scene);
        const canvasTransform = canvas.getComponent(UITransform) || canvas.addComponent(UITransform);
        canvasTransform.setContentSize(720, 1280);

        // Title
        const titleNode = new Node('TitleLabel');
        titleNode.addComponent(UITransform).setContentSize(400, 60);
        const titleLabel = titleNode.addComponent(Label);
        titleLabel.string = '🐑 草原牧歌 · 选择关卡';
        titleLabel.fontSize = 32;
        titleLabel.horizontalAlign = Label.HorizontalAlign.CENTER;
        titleNode.setPosition(0, 500, 0);
        canvas.addChild(titleNode);

        // Grid Container
        const gridContainer = new Node('GridContainer');
        gridContainer.addComponent(UITransform).setContentSize(600, 800);
        gridContainer.setPosition(-200, 300, 0);
        canvas.addChild(gridContainer);

        // Controller
        const controllerNode = new Node('LevelSelectController');
        scene.addChild(controllerNode);

        // Camera
        const cameraNode = new Node('Main Camera');
        cameraNode.addComponent(Camera);
        scene.addChild(cameraNode);

        console.log('[SceneBuilder] LevelSelectScene 节点树构建完成。请手动挂载：');
        console.log('  - LevelSelectController → LevelSelectScene（gridContainer 拖入 GridContainer 节点）');
    }

    private buildUIRoot(): Node {
        const uiRoot = new Node('UIRoot');
        uiRoot.addComponent(UITransform).setContentSize(720, 1280);

        // TimeLabel (左上)
        const timeNode = new Node('TimeLabel');
        timeNode.addComponent(UITransform).setContentSize(120, 40);
        const timeLabel = timeNode.addComponent(Label);
        timeLabel.string = '2:00';
        timeLabel.fontSize = 28;
        const timeWidget = timeNode.addComponent(Widget);
        timeWidget.isAlignTop = true;
        timeWidget.isAlignLeft = true;
        timeWidget.top = 20;
        timeWidget.left = 20;
        uiRoot.addChild(timeNode);

        // ProgressLabel (顶部居中)
        const progressNode = new Node('ProgressLabel');
        progressNode.addComponent(UITransform).setContentSize(100, 40);
        const progressLabel = progressNode.addComponent(Label);
        progressLabel.string = '🐑 0/1';
        progressLabel.fontSize = 24;
        const progressWidget = progressNode.addComponent(Widget);
        progressWidget.isAlignTop = true;
        progressWidget.top = 20;
        uiRoot.addChild(progressNode);

        // ToastNode (中间偏上，默认隐藏)
        const toastNode = new Node('ToastNode');
        toastNode.addComponent(UITransform).setContentSize(300, 50);
        toastNode.active = false;
        const toastBg = toastNode.addComponent(Sprite);
        toastBg.color = new Color(0, 0, 0, 180);
        toastNode.setPosition(0, 200, 0);
        uiRoot.addChild(toastNode);

        const toastLabelNode = new Node('ToastLabel');
        toastLabelNode.addComponent(UITransform).setContentSize(280, 40);
        const toastLabel = toastLabelNode.addComponent(Label);
        toastLabel.string = '';
        toastLabel.fontSize = 20;
        toastLabel.color = new Color(255, 255, 255, 255);
        toastNode.addChild(toastLabelNode);

        // ResultPanel (居中，默认隐藏)
        const resultPanel = this.buildResultPanel();
        uiRoot.addChild(resultPanel);

        return uiRoot;
    }

    private buildResultPanel(): Node {
        const panel = new Node('ResultPanel');
        panel.addComponent(UITransform).setContentSize(400, 350);
        const panelBg = panel.addComponent(Sprite);
        panelBg.color = new Color(40, 40, 40, 230);
        panel.active = false;
        panel.setPosition(0, 0, 0);

        // ResultTitle
        const titleNode = new Node('ResultTitleLabel');
        titleNode.addComponent(UITransform).setContentSize(300, 50);
        const titleLabel = titleNode.addComponent(Label);
        titleLabel.string = '🎉 找到了！';
        titleLabel.fontSize = 28;
        titleLabel.horizontalAlign = Label.HorizontalAlign.CENTER;
        titleLabel.color = new Color(255, 255, 255, 255);
        titleNode.setPosition(0, 120, 0);
        panel.addChild(titleNode);

        // ResultStars
        const starsNode = new Node('ResultStarsLabel');
        starsNode.addComponent(UITransform).setContentSize(200, 40);
        const starsLabel = starsNode.addComponent(Label);
        starsLabel.string = '★★★';
        starsLabel.fontSize = 32;
        starsLabel.horizontalAlign = Label.HorizontalAlign.CENTER;
        starsLabel.color = new Color(255, 200, 0, 255);
        starsNode.setPosition(0, 60, 0);
        panel.addChild(starsNode);

        // ResultTime
        const timeNode = new Node('ResultTimeLabel');
        timeNode.addComponent(UITransform).setContentSize(200, 30);
        const timeLabel = timeNode.addComponent(Label);
        timeLabel.string = '用时 1:30';
        timeLabel.fontSize = 20;
        timeLabel.horizontalAlign = Label.HorizontalAlign.CENTER;
        timeLabel.color = new Color(200, 200, 200, 255);
        timeNode.setPosition(0, 10, 0);
        panel.addChild(timeNode);

        // Buttons
        const retryBtn = this.createButton('RetryButton', '重试', -100, -80);
        panel.addChild(retryBtn);

        const nextBtn = this.createButton('NextLevelButton', '下一关', 100, -80);
        panel.addChild(nextBtn);

        const backBtn = this.createButton('BackToMenuButton', '返回', 0, -140);
        panel.addChild(backBtn);

        return panel;
    }

    private createButton(name: string, text: string, x: number, y: number): Node {
        const btnNode = new Node(name);
        btnNode.addComponent(UITransform).setContentSize(120, 45);
        btnNode.addComponent(Sprite).color = new Color(80, 160, 80, 255);
        btnNode.addComponent(Button);
        btnNode.setPosition(x, y, 0);

        const labelNode = new Node('Label');
        labelNode.addComponent(UITransform).setContentSize(120, 45);
        const label = labelNode.addComponent(Label);
        label.string = text;
        label.fontSize = 18;
        label.horizontalAlign = Label.HorizontalAlign.CENTER;
        label.verticalAlign = Label.VerticalAlign.CENTER;
        label.color = new Color(255, 255, 255, 255);
        btnNode.addChild(labelNode);

        return btnNode;
    }

    private createNodeWithComponent<T extends Component>(name: string, ComponentClass: new () => T, parent: Node): Node {
        const node = new Node(name);
        node.addComponent(ComponentClass as any);
        parent.addChild(node);
        return node;
    }
}
