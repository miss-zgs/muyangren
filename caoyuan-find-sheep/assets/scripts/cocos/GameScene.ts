import { _decorator, Component, Node, input, Input, EventTouch, Camera } from 'cc';
import { GameManager } from '../core/GameManager';
import { EventBus } from '../core/EventBus';
import { Vec2 } from '../../utils/Vec2';
import { MapRenderer } from './MapRenderer';
import { SheepRenderer } from './SheepRenderer';
import { PlayerRenderer } from './PlayerRenderer';
import { ClueRenderer } from './ClueRenderer';
import { GameUI } from './GameUI';
import { CameraFollow } from './CameraFollow';
import { Minimap } from './Minimap';
import { AudioManager } from './AudioManager';
import { WxAdapter } from './WxAdapter';

const { ccclass, property } = _decorator;

/**
 * GameScene - 游戏主场景控制器
 * 桥接 GameManager 逻辑层与 Cocos Creator 渲染层
 */
@ccclass('GameScene')
export class GameScene extends Component {

    @property(Node)
    mapRoot: Node = null!;

    @property(Node)
    entityRoot: Node = null!;

    @property(Node)
    clueRoot: Node = null!;

    @property(Node)
    uiRoot: Node = null!;

    @property(Camera)
    mainCamera: Camera = null!;

    @property(Node)
    minimapNode: Node | null = null;

    /** 每个逻辑单位对应的像素大小 */
    @property
    tileSize: number = 32;

    private gameManager: GameManager = new GameManager();
    private mapRenderer: MapRenderer | null = null;
    private sheepRenderer: SheepRenderer | null = null;
    private playerRenderer: PlayerRenderer | null = null;
    private clueRenderer: ClueRenderer | null = null;
    private gameUI: GameUI | null = null;
    private cameraFollow: CameraFollow | null = null;
    private minimap: Minimap | null = null;

    private currentLevel: number = 1;

    // -------------------------------------------------------
    // Lifecycle
    // -------------------------------------------------------

    onLoad(): void {
        this.mapRenderer = this.mapRoot.getComponent(MapRenderer);
        this.sheepRenderer = this.entityRoot.getComponent(SheepRenderer);
        this.playerRenderer = this.entityRoot.getComponent(PlayerRenderer);
        this.clueRenderer = this.clueRoot.getComponent(ClueRenderer);
        this.gameUI = this.uiRoot.getComponent(GameUI);
        this.cameraFollow = this.mainCamera.node.getComponent(CameraFollow);
        this.minimap = this.minimapNode?.getComponent(Minimap) ?? null;

        // 从 LevelSelectScene 传入的关卡号
        const selectedLevel = (globalThis as any).__selectedLevel;
        if (typeof selectedLevel === 'number' && selectedLevel >= 1) {
            this.currentLevel = selectedLevel;
        }

        this.registerTouchEvents();
        this.registerGameEvents();
    }

    start(): void {
        this.startLevel(this.currentLevel);
    }

    update(dt: number): void {
        if (this.gameManager.getState() !== 'playing') return;

        this.gameManager.update(dt);
        this.syncRenderState();
    }

    onDestroy(): void {
        this.unregisterTouchEvents();
        this.unregisterGameEvents();
    }

    // -------------------------------------------------------
    // Public API
    // -------------------------------------------------------

    startLevel(levelNumber: number): void {
        this.currentLevel = levelNumber;
        this.gameManager.initLevel(levelNumber);

        this.mapRenderer?.renderMap(this.gameManager.getMap(), this.tileSize);
        this.playerRenderer?.init(this.gameManager.getPlayer(), this.tileSize);
        this.sheepRenderer?.init(this.gameManager.getSheepAIs(), this.tileSize);
        this.clueRenderer?.init(this.gameManager.getClueManager(), this.tileSize);
        this.gameUI?.init(this.gameManager);
        this.cameraFollow?.setTarget(this.playerRenderer!.node);
        this.minimap?.configure(this.gameManager.getMap().getWidth(), this.gameManager.getMap().getHeight());
    }

    restartLevel(): void {
        this.startLevel(this.currentLevel);
    }

    // -------------------------------------------------------
    // Touch → PlayerController 桥接
    // -------------------------------------------------------

    private registerTouchEvents(): void {
        input.on(Input.EventType.TOUCH_START, this.onTouchStart, this);
        input.on(Input.EventType.TOUCH_MOVE, this.onTouchMove, this);
        input.on(Input.EventType.TOUCH_END, this.onTouchEnd, this);
        input.on(Input.EventType.TOUCH_CANCEL, this.onTouchEnd, this);
    }

    private unregisterTouchEvents(): void {
        input.off(Input.EventType.TOUCH_START, this.onTouchStart, this);
        input.off(Input.EventType.TOUCH_MOVE, this.onTouchMove, this);
        input.off(Input.EventType.TOUCH_END, this.onTouchEnd, this);
        input.off(Input.EventType.TOUCH_CANCEL, this.onTouchEnd, this);
    }

    private onTouchStart(event: EventTouch): void {
        const location = event.getLocation();
        this.gameManager.getPlayer().onTouchStart(new Vec2(location.x, location.y));
    }

    private onTouchMove(event: EventTouch): void {
        const location = event.getLocation();
        this.gameManager.getPlayer().onTouchMove(new Vec2(location.x, location.y));
    }

    private onTouchEnd(): void {
        this.gameManager.getPlayer().onTouchEnd();
    }

    // -------------------------------------------------------
    // 逻辑层事件 → UI/渲染反馈
    // -------------------------------------------------------

    private boundSheepLost = this.onSheepLost.bind(this);
    private boundSheepFound = this.onSheepFound.bind(this);
    private boundClueDiscovered = this.onClueDiscovered.bind(this);
    private boundStateChanged = this.onStateChanged.bind(this);

    private registerGameEvents(): void {
        const bus = EventBus.getInstance();
        bus.on('sheep-lost', this.boundSheepLost);
        bus.on('sheep-found', this.boundSheepFound);
        bus.on('clue-discovered', this.boundClueDiscovered);
        bus.on('state-changed', this.boundStateChanged);
    }

    private unregisterGameEvents(): void {
        const bus = EventBus.getInstance();
        bus.off('sheep-lost', this.boundSheepLost);
        bus.off('sheep-found', this.boundSheepFound);
        bus.off('clue-discovered', this.boundClueDiscovered);
        bus.off('state-changed', this.boundStateChanged);
    }

    private onSheepLost(data: { sheepId: string; position: { x: number; y: number } }): void {
        this.gameUI?.showToast(`${data.sheepId} 走丢了！`);
        AudioManager.getInstance()?.playSheepLost();
        WxAdapter.getInstance()?.vibrateShort();
    }

    private onSheepFound(data: { sheepId: string }): void {
        this.gameUI?.showToast(`找到了 ${data.sheepId}！`);
        AudioManager.getInstance()?.playSheepFound();
        WxAdapter.getInstance()?.vibrateShort();
    }

    private onClueDiscovered(_data: unknown): void {
        this.clueRenderer?.refresh(this.gameManager.getClueManager());
        AudioManager.getInstance()?.playClueDiscovered();
    }

    private onStateChanged(data: { from: string; to: string }): void {
        if (data.to === 'found') {
            const stars = this.gameManager.getStars();
            const elapsed = this.gameManager.getElapsed();
            this.gameUI?.showResult(true, stars, elapsed);
            AudioManager.getInstance()?.playLevelComplete();
            if (this.currentLevel >= 3) {
                WxAdapter.getInstance()?.showInterstitial();
            }
        } else if (data.to === 'failed') {
            AudioManager.getInstance()?.playLevelFail();
            this.offerReviveByAd();
        }
    }

    /**
     * 失败时提供激励视频续命。
     * 如果微信环境可用且用户完整观看广告 → 重新开始当前关卡。
     * 否则（无广告/用户跳过/非微信环境）→ 展示失败结算面板。
     */
    private offerReviveByAd(): void {
        const wxAdapter = WxAdapter.getInstance();
        if (!wxAdapter || !wxAdapter.isWxEnvironment()) {
            this.gameUI?.showResult(false, 0, this.gameManager.getElapsed());
            return;
        }

        wxAdapter.showRewardedVideo((rewarded) => {
            if (rewarded) {
                this.restartLevel();
            } else {
                this.gameUI?.showResult(false, 0, this.gameManager.getElapsed());
            }
        });
    }

    // -------------------------------------------------------
    // 每帧同步渲染位置
    // -------------------------------------------------------

    private syncRenderState(): void {
        this.playerRenderer?.syncPosition(this.gameManager.getPlayer());
        this.sheepRenderer?.syncPositions(this.gameManager.getSheepAIs());
        this.clueRenderer?.syncFreshness(this.gameManager.getClueManager());
        this.gameUI?.updateHUD(this.gameManager);
        this.minimap?.render(this.gameManager);
    }
}
