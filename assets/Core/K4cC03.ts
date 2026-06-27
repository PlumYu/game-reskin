import { PlatformBase, AdCallback, InterstitialCallback, ShareCallback, RankResult, MenuButtonRect } from './K4cC11';
import { GAME_THEME_PROFILE } from './K4cC14';

declare const tt: any;

type BytedanceAdConfig = {
    rewardVideoId?: string;
    bannerId?: string;
    interstitialId?: string;
};

const BYTEDANCE_AD_CONFIG: BytedanceAdConfig = {
    rewardVideoId: '3ghjilmm2old27ob0m',
    bannerId: '37nmhm2630n3b2f1f6',
    interstitialId: '562al35mpq1gbax9ro',
};

export default class BytedancePlatform extends PlatformBase {
    private rewardVideoAd: any = null;
    private bannerAd: any = null;
    private interstitialAd: any = null;
    private latestShowOptions: any = null;
    private sidebarNavigatePending = false;
    private sidebarReturnConfirmed = false;
    private shareTime: number = 0;
    private shareCallback: ShareCallback | null = null;
    private adConfig: BytedanceAdConfig = { ...BYTEDANCE_AD_CONFIG };

    constructor() {
        super();
        this.initShare();
        this.registerLifecycle();
        this.initAds();
    }

    private getTt(): any | null {
        const root = globalThis as any;
        if (root.tt) return root.tt;
        if (typeof tt !== 'undefined') return tt;
        return null;
    }

    private initShare(): void {
        const ttApi = this.getTt();
        if (!ttApi) return;

        try {
            if (typeof ttApi.showShareMenu === 'function') {
                ttApi.showShareMenu({});
            }
            if (typeof ttApi.onShareAppMessage === 'function') {
                ttApi.onShareAppMessage(() => ({
                    title: GAME_THEME_PROFILE.share.title,
                    imageUrl: GAME_THEME_PROFILE.share.imageUrl,
                }));
            }
        } catch (e) {
            console.warn('[BytedancePlatform] initShare failed', e);
        }
    }

    private registerLifecycle(): void {
        const ttApi = this.getTt();
        if (!ttApi) return;

        try {
            if (typeof ttApi.getLaunchOptionsSync === 'function') {
                this.latestShowOptions = ttApi.getLaunchOptionsSync();
                this.sidebarReturnConfirmed = this.isSidebarLaunchOptions(this.latestShowOptions);
                console.log('[BytedancePlatform] launch options', this.latestShowOptions);
            }
            if (typeof ttApi.onShow !== 'function') return;
            ttApi.onShow((options: any) => {
                this.latestShowOptions = options || null;
                console.log('[BytedancePlatform] onShow options', this.latestShowOptions);
                if (this.sidebarNavigatePending) {
                    this.sidebarNavigatePending = false;
                    this.sidebarReturnConfirmed = true;
                    console.log('[BytedancePlatform] sidebar return confirmed after navigate');
                } else if (this.isSidebarLaunchOptions(this.latestShowOptions)) {
                    this.sidebarReturnConfirmed = true;
                    console.log('[BytedancePlatform] sidebar return confirmed by launch options');
                }
                if (this.shareCallback && Date.now() - this.shareTime > 3000) {
                    this.finishShare(true);
                }
            });
        } catch (e) {
            console.warn('[BytedancePlatform] registerLifecycle failed', e);
        }
    }

    public checkSidebarScene(callback: (available: boolean) => void): void {
        const ttApi = this.getTt();
        if (!ttApi || typeof ttApi.checkScene !== 'function') {
            callback(false);
            return;
        }

        try {
            ttApi.checkScene({
                scene: 'sidebar',
                success: (res: any) => callback(!!res?.isExist),
                fail: (err: any) => {
                    console.warn('[BytedancePlatform] check sidebar scene failed', err);
                    callback(false);
                },
            });
        } catch (e) {
            console.warn('[BytedancePlatform] check sidebar scene error', e);
            callback(false);
        }
    }

    public navigateToSidebar(callback?: (success: boolean) => void): void {
        const ttApi = this.getTt();
        if (!ttApi || typeof ttApi.navigateToScene !== 'function') {
            callback?.(false);
            return;
        }

        try {
            ttApi.navigateToScene({
                scene: 'sidebar',
                success: () => {
                    this.sidebarNavigatePending = true;
                    callback?.(true);
                },
                fail: (err: any) => {
                    console.warn('[BytedancePlatform] navigate to sidebar failed', err);
                    callback?.(false);
                },
            });
        } catch (e) {
            console.warn('[BytedancePlatform] navigate to sidebar error', e);
            callback?.(false);
        }
    }

    public isFromSidebarScene(): boolean {
        return this.sidebarReturnConfirmed || this.isSidebarLaunchOptions(this.latestShowOptions || {});
    }

    public clearSidebarReturnState(): void {
        this.sidebarNavigatePending = false;
        this.sidebarReturnConfirmed = false;
    }

    private isSidebarLaunchOptions(options: any): boolean {
        if (!options || typeof options !== 'object') return false;
        const scene = `${options.scene ?? ''}`.toLowerCase();
        if (scene === '021036' || scene === 'sidebar') return true;

        const launchFrom = `${options.launch_from ?? options.launchFrom ?? ''}`.toLowerCase();
        const location = `${options.location ?? ''}`.toLowerCase();
        if (launchFrom === 'homepage' && (location === 'sidebar_card' || location.indexOf('sidebar') >= 0)) {
            return true;
        }

        const refererExtra = options.refererInfo?.extraData || {};
        const query = options.query || {};
        const extraLaunchFrom = `${refererExtra.launch_from ?? refererExtra.launchFrom ?? query.launch_from ?? query.launchFrom ?? ''}`.toLowerCase();
        const extraLocation = `${refererExtra.location ?? query.location ?? ''}`.toLowerCase();
        if (extraLaunchFrom === 'homepage' && extraLocation.indexOf('sidebar') >= 0) {
            return true;
        }

        try {
            const serialized = JSON.stringify(options).toLowerCase();
            return serialized.indexOf('sidebar') >= 0 && serialized.indexOf('homepage') >= 0;
        } catch (e) {
            return false;
        }
    }

    private initAds(): void {
        const ttApi = this.getTt();
        if (!ttApi) return;

        this.ensureRewardVideoAd();

        if (this.adConfig.interstitialId && typeof ttApi.createInterstitialAd === 'function') {
            try {
                this.interstitialAd = ttApi.createInterstitialAd({ adUnitId: this.adConfig.interstitialId });
            } catch (e) {
                this.interstitialAd = null;
                console.warn('[BytedancePlatform] interstitial ad init failed', e);
            }
        }
    }

    private ensureRewardVideoAd(): any | null {
        if (this.rewardVideoAd) return this.rewardVideoAd;
        const ttApi = this.getTt();
        if (!this.adConfig.rewardVideoId || !ttApi || typeof ttApi.createRewardedVideoAd !== 'function') {
            return null;
        }

        try {
            this.rewardVideoAd = ttApi.createRewardedVideoAd({ adUnitId: this.adConfig.rewardVideoId });
            this.rewardVideoAd?.onError?.((e: any) => {
                console.warn('[BytedancePlatform] reward video ad error', e);
            });
            const loadResult = this.rewardVideoAd?.load?.();
            if (loadResult && typeof loadResult.catch === 'function') {
                loadResult.catch((e: any) => console.warn('[BytedancePlatform] reward video ad load failed', e));
            }
        } catch (e) {
            this.rewardVideoAd = null;
            console.warn('[BytedancePlatform] reward video ad init failed', e);
        }
        return this.rewardVideoAd;
    }

    public async login(): Promise<void> {
        const ttApi = this.getTt();
        if (!ttApi || typeof ttApi.login !== 'function') {
            return Promise.resolve();
        }

        return new Promise((resolve) => {
            try {
                ttApi.login({
                    success: (res: any) => {
                        if (res?.code) {
                            console.log('[BytedancePlatform] tt.login succeeded; backend exchange is deferred');
                        }
                        resolve();
                    },
                    fail: (err: any) => {
                        console.warn('[BytedancePlatform] tt.login failed; continue as local user', err);
                        resolve();
                    },
                });
            } catch (e) {
                console.warn('[BytedancePlatform] tt.login error; continue as local user', e);
                resolve();
            }
        });
    }

    private finishShare(success: boolean): void {
        const callback = this.shareCallback;
        if (!callback) return;
        this.shareCallback = null;
        callback(success);
    }

    public share(callback: ShareCallback): void {
        const ttApi = this.getTt();
        if (!ttApi || typeof ttApi.shareAppMessage !== 'function') {
            callback(false);
            return;
        }

        this.shareCallback = callback;
        this.shareTime = Date.now();
        try {
            ttApi.shareAppMessage({
                title: GAME_THEME_PROFILE.share.title,
                imageUrl: GAME_THEME_PROFILE.share.imageUrl,
                success: () => this.finishShare(true),
                fail: () => this.finishShare(false),
            });
        } catch (e) {
            console.warn('[BytedancePlatform] share failed', e);
            this.finishShare(false);
        }
    }

    public watchAd(callback: AdCallback): void {
        const rewardVideoAd = this.ensureRewardVideoAd();
        if (!rewardVideoAd) {
            console.warn('[BytedancePlatform] rewardVideoAd not configured');
            callback(false);
            return;
        }

        const onClose = (res: any) => {
            rewardVideoAd.offClose?.(onClose);
            callback(res?.isEnded === true);
        };

        try {
            rewardVideoAd.onClose?.(onClose);
            const showResult = rewardVideoAd.show();
            if (showResult && typeof showResult.catch === 'function') {
                showResult.catch(() => {
                    const loadResult = rewardVideoAd.load?.();
                    if (loadResult && typeof loadResult.then === 'function') {
                        loadResult
                            .then(() => rewardVideoAd.show())
                            .catch(() => {
                                rewardVideoAd.offClose?.(onClose);
                                callback(false);
                            });
                        return;
                    }
                    rewardVideoAd.offClose?.(onClose);
                    callback(false);
                });
            }
        } catch (e) {
            console.warn('[BytedancePlatform] reward video ad show failed', e);
            rewardVideoAd.offClose?.(onClose);
            callback(false);
        }
    }

    public showBannerAd(): void {
        if (!this.adConfig.bannerId) return;
        const ttApi = this.getTt();
        if (!ttApi || typeof ttApi.createBannerAd !== 'function') return;

        try {
            if (!this.bannerAd) {
                this.bannerAd = ttApi.createBannerAd({ adUnitId: this.adConfig.bannerId });
            }
            this.bannerAd?.show?.();
        } catch (e) {
            console.warn('[BytedancePlatform] showBannerAd failed', e);
        }
    }

    public hideBannerAd(): void {
        try {
            this.bannerAd?.hide?.();
        } catch (e) {
            console.warn('[BytedancePlatform] hideBannerAd failed', e);
        }
    }

    public showInterstitialAd(callback?: InterstitialCallback): void {
        if (!this.interstitialAd) {
            callback?.(false);
            return;
        }

        try {
            const result = this.interstitialAd.show();
            if (result && typeof result.then === 'function') {
                result.then(() => callback?.(true)).catch(() => callback?.(false));
            } else {
                callback?.(true);
            }
        } catch (e) {
            console.warn('[BytedancePlatform] showInterstitialAd failed', e);
            callback?.(false);
        }
    }

    public isRewardAdAvailable(): boolean {
        const ttApi = this.getTt();
        return !!this.adConfig.rewardVideoId && !!ttApi && typeof ttApi.createRewardedVideoAd === 'function';
    }

    public isInterstitialAdAvailable(): boolean {
        return !!this.interstitialAd;
    }

    public submitScore(_score: number): void {}

    public submitScoreForRank(_type: number, _score: number, callback?: () => void): void {
        callback?.();
    }

    public vibrate(type: 'short' | 'long'): void {
        const ttApi = this.getTt();
        if (!ttApi) return;

        try {
            if (type === 'long' && typeof ttApi.vibrateLong === 'function') {
                ttApi.vibrateLong({});
            } else if (typeof ttApi.vibrateShort === 'function') {
                ttApi.vibrateShort({});
            }
        } catch (e) {
            console.warn('[BytedancePlatform] vibrate failed', e);
        }
    }

    public getPlatformName(): string {
        return 'bytedance';
    }

    public getRankInfo(_type: number, callback: (data: RankResult) => void): void {
        callback({
            myRank: 0,
            myInfo: null,
            userList: [],
            errorMessage: '排行榜未启用',
        });
    }

    public openNativeRankList(_type: number, callback?: (opened: boolean) => void): void {
        callback?.(false);
    }

    public checkPrivacy(callback: (agreed: boolean) => void): void {
        callback(true);
    }

    public checkAntiAddiction(callback: (allowed: boolean) => void): void {
        callback(true);
    }

    public getMenuButtonBoundingClientRect(): MenuButtonRect | null {
        const ttApi = this.getTt();
        if (!ttApi || typeof ttApi.getMenuButtonBoundingClientRect !== 'function') {
            return null;
        }

        try {
            const rect = ttApi.getMenuButtonBoundingClientRect();
            if (!rect) return null;
            return {
                top: Number(rect.top) || 0,
                bottom: Number(rect.bottom) || 0,
                left: Number(rect.left) || 0,
                right: Number(rect.right) || 0,
                width: Number(rect.width) || 0,
                height: Number(rect.height) || 0,
            };
        } catch (e) {
            console.warn('[BytedancePlatform] getMenuButtonBoundingClientRect failed', e);
            return null;
        }
    }
}
