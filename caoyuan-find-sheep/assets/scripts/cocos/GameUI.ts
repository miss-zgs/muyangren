import { _decorator, Component, Node, Label, Button, UIOpacity, tween, director } from 'cc';
import { GameManager } from '../core/GameManager';
import { StarRating } from '../core/GameTypes';
import { onLevelCompleted } from '../ui/LevelSelectUI';
import { SCENE_NAMES } from './SceneConstants';

const { ccclass, property } = _decorator;

/**
 * GameUI - 游戏内 HUD 和结算弹窗
 * 包含：倒计时、找羊进度、Toast 提示、结算面板
 */
@ccclass('GameUI')
export class GameUI extends Component {

    @property(Label)
    timeLabel: Label = null!;

    @property(Label)
    progressLabel: Label = null!;

    @property(Node)
    toastNode: Node = null!;

    @property(Label)
    toastLabel: Label = null!;

    @property(Node)
    resultPanel: Node = null!;

    @property(Label)
    resultTitleLabel: Label = null!;

    @property(Label)
    resultStarsLabel: Label = null!;

    @property(Label)
    resultTimeLabel: Label = null!;

    @property(Button)
    retryButton: Button = null!;

    @property(Button)
    nextLevelButton: Button = null!;

    @property(Button)
    backToMenuButton: Button = null!;

    private currentLevel: number = 1;

    init(gameManager: GameManager): void {
        this.currentLevel = gameManager.getConfig().level;
        this.resultPanel.active = false;
        this.toastNode.active = false;
        this.updateHUD(gameManager);
        this.bindButtonEvents();
    }

    updateHUD(gameManager: GameManager): void {
        const remaining = Math.max(0, gameManager.getTimeLimit() - gameManager.getElapsed());
        const minutes = Math.floor(remaining / 60);
        const seconds = Math.floor(remaining % 60);
        this.timeLabel.string = `${minutes}:${seconds.toString().padStart(2, '0')}`;

        const found = gameManager.getFoundCount();
        const goal = gameManager.getGoalSheepCount();
        this.progressLabel.string = `🐑 ${found}/${goal}`;
    }

    showToast(message: string): void {
        this.toastLabel.string = message;
        this.toastNode.active = true;

        const opacity = this.toastNode.getComponent(UIOpacity) || this.toastNode.addComponent(UIOpacity);
        opacity.opacity = 255;

        tween(opacity)
            .delay(1.5)
            .to(0.5, { opacity: 0 })
            .call(() => { this.toastNode.active = false; })
            .start();
    }

    showResult(success: boolean, stars: StarRating, elapsed: number): void {
        this.resultPanel.active = true;

        this.resultTitleLabel.string = success ? '🎉 找到了！' : '⏰ 时间到！';
        this.resultStarsLabel.string = '★'.repeat(stars) + '☆'.repeat(3 - stars);

        const minutes = Math.floor(elapsed / 60);
        const seconds = Math.floor(elapsed % 60);
        this.resultTimeLabel.string = `用时 ${minutes}:${seconds.toString().padStart(2, '0')}`;

        this.nextLevelButton.node.active = success;

        if (success) {
            onLevelCompleted(this.currentLevel, stars, elapsed);
        }
    }

    private bindButtonEvents(): void {
        this.retryButton?.node.on(Node.EventType.TOUCH_END, this.onRetry, this);
        this.nextLevelButton?.node.on(Node.EventType.TOUCH_END, this.onNextLevel, this);
        this.backToMenuButton?.node.on(Node.EventType.TOUCH_END, this.onBackToMenu, this);
    }

    private onRetry(): void {
        (globalThis as any).__selectedLevel = this.currentLevel;
        director.loadScene(SCENE_NAMES.GAME);
    }

    private onNextLevel(): void {
        (globalThis as any).__selectedLevel = this.currentLevel + 1;
        director.loadScene(SCENE_NAMES.GAME);
    }

    private onBackToMenu(): void {
        director.loadScene(SCENE_NAMES.LEVEL_SELECT);
    }
}
