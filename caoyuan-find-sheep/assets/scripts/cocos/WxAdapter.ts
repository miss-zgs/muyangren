import { _decorator, Component, view, screen } from 'cc';

const { ccclass, property } = _decorator;

/** 微信小游戏 API 类型声明（精简版） */
interface WxAPI {
    getSystemInfoSync(): { screenWidth: number; screenHeight: number; pixelRatio: number; platform: string };
    onShareAppMessage(callback: () => { title: string; imageUrl?: string; query?: string }): void;
    shareAppMessage(options: { title: string; imageUrl?: string; query?: string }): void;
    createRewardedVideoAd(options: { adUnitId: string }): WxRewardedVideoAd;
    createInterstitialAd(options: { adUnitId: string }): WxInterstitialAd;
    showToast(options: { title: string; icon?: string; duration?: number }): void;
    vibrateShort(options?: { type?: string }): void;
}

interface WxRewardedVideoAd {
    load(): Promise<void>;
    show(): Promise<void>;
    onClose(callback: (res: { isEnded: boolean }) => void): void;
    offClose(callback: Function): void;
}

interface WxInterstitialAd {
    load(): Promise<void>;
    show(): Promise<void>;
}

declare const wx: WxAPI | undefined;

/**
 * WxAdapter - 微信小游戏平台适配器
 * 负责屏幕适配、分享配置、广告加载与展示、震动反馈
 */
@ccclass('WxAdapter')
export class WxAdapter extends Component {

    /** 激励视频广告位 ID（在微信后台申请） */
    @property
    rewardedVideoAdUnitId: string = '';

    /** 插屏广告位 ID */
    @property
    interstitialAdUnitId: string = '';

    private static _instance: WxAdapter | null = null;
    private rewardedVideoAd: WxRewardedVideoAd | null = null;
    private interstitialAd: WxInterstitialAd | null = null;
    private rewardCallback: ((rewarded: boolean) => void) | null = null;

    static getInstance(): WxAdapter | null {
        return WxAdapter._instance;
    }

    onLoad(): void {
        if (WxAdapter._instance && WxAdapter._instance !== this) {
            this.node.destroy();
            return;
        }
        WxAdapter._instance = this;

        if (!this.isWxEnvironment()) return;

        this.configureScreenAdaptation();
        this.configureShareMenu();
        this.initAds();
    }

    // -------------------------------------------------------
    // 平台检测
    // -------------------------------------------------------

    isWxEnvironment(): boolean {
        return typeof wx !== 'undefined';
    }

    // -------------------------------------------------------
    // 屏幕适配
    // -------------------------------------------------------

    private configureScreenAdaptation(): void {
        if (!this.isWxEnvironment()) return;

        const systemInfo = wx!.getSystemInfoSync();
        const designWidth = 720;
        const designHeight = 1280;

        const scaleX = systemInfo.screenWidth / designWidth;
        const scaleY = systemInfo.screenHeight / designHeight;
        const scale = Math.min(scaleX, scaleY);

        view.setDesignResolutionSize(designWidth, designHeight, 4); // SHOW_ALL = 4
    }

    // -------------------------------------------------------
    // 分享
    // -------------------------------------------------------

    private configureShareMenu(): void {
        if (!this.isWxEnvironment()) return;

        wx!.onShareAppMessage(() => ({
            title: '🐑 快来帮我找羊！草原牧歌等你来挑战',
            query: '',
        }));
    }

    shareWithResult(level: number, stars: number): void {
        if (!this.isWxEnvironment()) return;

        wx!.shareAppMessage({
            title: `我在第${level}关获得了${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}！来挑战吧`,
            query: `level=${level}`,
        });
    }

    // -------------------------------------------------------
    // 激励视频广告
    // -------------------------------------------------------

    private initAds(): void {
        if (!this.isWxEnvironment()) return;

        if (this.rewardedVideoAdUnitId) {
            this.rewardedVideoAd = wx!.createRewardedVideoAd({
                adUnitId: this.rewardedVideoAdUnitId,
            });
            this.rewardedVideoAd.load().catch(() => {});
        }

        if (this.interstitialAdUnitId) {
            this.interstitialAd = wx!.createInterstitialAd({
                adUnitId: this.interstitialAdUnitId,
            });
            this.interstitialAd.load().catch(() => {});
        }
    }

    /**
     * 展示激励视频广告
     * @param onComplete 回调，参数为是否完整观看
     */
    showRewardedVideo(onComplete: (rewarded: boolean) => void): void {
        if (!this.rewardedVideoAd) {
            onComplete(false);
            return;
        }

        this.rewardCallback = onComplete;

        const closeHandler = (res: { isEnded: boolean }) => {
            this.rewardedVideoAd!.offClose(closeHandler);
            const rewarded = res.isEnded;
            this.rewardCallback?.(rewarded);
            this.rewardCallback = null;
            // 预加载下一次
            this.rewardedVideoAd!.load().catch(() => {});
        };

        this.rewardedVideoAd.onClose(closeHandler);
        this.rewardedVideoAd.show().catch(() => {
            // 广告展示失败，尝试重新加载后再展示
            this.rewardedVideoAd!.load()
                .then(() => this.rewardedVideoAd!.show())
                .catch(() => {
                    this.rewardCallback?.(false);
                    this.rewardCallback = null;
                });
        });
    }

    /**
     * 展示插屏广告（关卡结算时调用）
     */
    showInterstitial(): void {
        if (!this.interstitialAd) return;

        this.interstitialAd.show().catch(() => {
            this.interstitialAd!.load().catch(() => {});
        });
    }

    // -------------------------------------------------------
    // 震动反馈
    // -------------------------------------------------------

    vibrateShort(): void {
        if (!this.isWxEnvironment()) return;
        wx!.vibrateShort({ type: 'medium' });
    }
}
