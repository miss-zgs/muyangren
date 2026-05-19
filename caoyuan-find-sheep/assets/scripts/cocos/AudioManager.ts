import { _decorator, Component, AudioClip, AudioSource } from 'cc';

const { ccclass, property } = _decorator;

/**
 * AudioManager - 全局音效管理器（单例）
 * 管理背景音乐和游戏音效的播放/暂停/音量控制
 */
@ccclass('AudioManager')
export class AudioManager extends Component {

    private static _instance: AudioManager | null = null;

    @property(AudioClip)
    bgmClip: AudioClip | null = null;

    @property(AudioClip)
    sheepLostClip: AudioClip | null = null;

    @property(AudioClip)
    sheepFoundClip: AudioClip | null = null;

    @property(AudioClip)
    clueDiscoveredClip: AudioClip | null = null;

    @property(AudioClip)
    levelCompleteClip: AudioClip | null = null;

    @property(AudioClip)
    levelFailClip: AudioClip | null = null;

    @property(AudioClip)
    buttonClickClip: AudioClip | null = null;

    @property
    bgmVolume: number = 0.5;

    @property
    sfxVolume: number = 0.8;

    private bgmSource: AudioSource | null = null;
    private sfxSource: AudioSource | null = null;
    private isMuted: boolean = false;

    static getInstance(): AudioManager | null {
        return AudioManager._instance;
    }

    onLoad(): void {
        if (AudioManager._instance && AudioManager._instance !== this) {
            this.node.destroy();
            return;
        }
        AudioManager._instance = this;

        this.bgmSource = this.node.addComponent(AudioSource);
        this.sfxSource = this.node.addComponent(AudioSource);

        this.bgmSource.loop = true;
        this.bgmSource.volume = this.bgmVolume;
        this.sfxSource.loop = false;
        this.sfxSource.volume = this.sfxVolume;
    }

    // -------------------------------------------------------
    // BGM
    // -------------------------------------------------------

    playBGM(): void {
        if (!this.bgmSource || !this.bgmClip || this.isMuted) return;
        this.bgmSource.clip = this.bgmClip;
        this.bgmSource.play();
    }

    stopBGM(): void {
        this.bgmSource?.stop();
    }

    pauseBGM(): void {
        this.bgmSource?.pause();
    }

    resumeBGM(): void {
        if (this.isMuted) return;
        this.bgmSource?.play();
    }

    // -------------------------------------------------------
    // SFX
    // -------------------------------------------------------

    playSheepLost(): void {
        this.playSFX(this.sheepLostClip);
    }

    playSheepFound(): void {
        this.playSFX(this.sheepFoundClip);
    }

    playClueDiscovered(): void {
        this.playSFX(this.clueDiscoveredClip);
    }

    playLevelComplete(): void {
        this.playSFX(this.levelCompleteClip);
    }

    playLevelFail(): void {
        this.playSFX(this.levelFailClip);
    }

    playButtonClick(): void {
        this.playSFX(this.buttonClickClip);
    }

    private playSFX(clip: AudioClip | null): void {
        if (!this.sfxSource || !clip || this.isMuted) return;
        this.sfxSource.playOneShot(clip, this.sfxVolume);
    }

    // -------------------------------------------------------
    // Volume control
    // -------------------------------------------------------

    setBGMVolume(volume: number): void {
        this.bgmVolume = Math.max(0, Math.min(1, volume));
        if (this.bgmSource) {
            this.bgmSource.volume = this.bgmVolume;
        }
    }

    setSFXVolume(volume: number): void {
        this.sfxVolume = Math.max(0, Math.min(1, volume));
    }

    setMuted(muted: boolean): void {
        this.isMuted = muted;
        if (muted) {
            this.bgmSource?.pause();
        } else if (this.bgmSource?.clip) {
            this.bgmSource.play();
        }
    }

    getMuted(): boolean {
        return this.isMuted;
    }
}
