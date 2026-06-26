export const GAME_THEME_PROFILE = {
    code: 'fxxrz',
    title: '开局我超牛',
    share: {
        title: '开局我超牛',
        imageUrl: '',
    },
    storage: {
        userData: 'fxxrz_user_data',
        privacyAgreement: 'cat_hideout_privacy_agreed_v1',
    },
} as const;

export const THEME_ROUND_TITLES: readonly string[] = [
    '工牌刚挂好',
    '前台登记处',
    '证件夹线索',
    '办公桌一排',
    '会议卡座',
    '门禁旁边',
    '蓝绳角落',
    '照片刚露出',
    '签到台巡查',
    '胸牌翻起来',
    '最后一张牌',
    '开局很稳',
    '资料柜旁边',
    '文件袋线索',
    '打卡机附近',
    '工位复核',
    '超牛一把',
    '证件别漏看',
    '下班前确认',
    '收工归档',
];

export type ThemeHiddenChallengeKey = 'noMistake' | 'noHint' | 'fastClear' | 'firstTry' | 'markFive' | 'steadyFinish';

export type ThemeHiddenChallengeConfig = {
    key: ThemeHiddenChallengeKey;
    text: string;
};

export const THEME_HIDDEN_CHALLENGES: readonly ThemeHiddenChallengeConfig[] = [
    { key: 'noMistake', text: '这关别点错' },
    { key: 'noHint', text: '这关能省提示' },
    { key: 'fastClear', text: '30秒内过关' },
    { key: 'firstTry', text: '一把过' },
    { key: 'markFive', text: '先排5格' },
    { key: 'steadyFinish', text: '最后一步别急' },
];

export const THEME_RULE_CARD_TEXTS = {
    left: '每种工牌\n藏1个目标',
    middle: '每行每列\n各1个',
    right: '工牌隔开\n不相邻',
} as const;

export const THEME_RULE_LABEL_MATCH = {
    leftAny: ['每种物品', '每个藏身处', '每种工牌'],
    middleAll: ['每行', '每列'],
    rightAny: ['不能相邻', '不相邻', '目标工牌之间', '工牌隔开'],
} as const;

export const THEME_GUIDE_TIPS: readonly string[] = [
    '连点两下，把目标工牌找出来',
    '每种工牌都藏着1个目标工牌',
    '目标工牌之间不能相邻，单击排除周围格子',
    '每行每列都有1个目标工牌，继续排除这些格子',
    '只剩最后一种工牌了，连点两下锁定目标吧',
    '最后两个目标工牌藏在哪儿，你找到了吗？',
];

export type ThemeHowToPlayStep = {
    title: string;
    desc: string;
    highlight?: string;
};

export const THEME_HOW_TO_PLAY_STEPS: readonly ThemeHowToPlayStep[] = [
    { title: '欢迎来到开局我超牛！', desc: '在办公室工牌格里找出目标工牌\n每种工牌只会藏1个目标' },
    { title: '先标记', desc: '点击格子可以标记或取消\n确定无关的格子先标记' },
    { title: '排除思路', desc: '每行每列都只会有1个目标工牌\n定住一格后，其他格就能继续排' },
    { title: '双击确认', desc: '双击格子可以直接揭示\n判断对了就能锁定目标工牌' },
    { title: '相邻规则', desc: '目标工牌之间不会挨着（包括对角线）\n这个规则最容易帮你缩范围' },
    { title: '准备开始！', desc: '规则不多，但特别容易差一格\n开始试试吧！' },
];

export const THEME_HINT_COPY = {
    colorDisplayName: '这种工牌',
    colorCellName: '这种工牌格子',
    colorTargetName: '这种工牌对应的目标',
    rowColLocked: '这行和这列已经锁定目标工牌了；每行每列只能有1个，所以同排同列其他格子都可以排除。',
} as const;

export const THEME_GAMEPLAY_COPY = {
    target: '目标工牌',
    targetShort: '工牌',
    targetUnit: '个',
    targetCategory: '工牌',
    targetTool: '工牌定位',
    targetFoundLabel: '找到工牌',
    targetRemainingLabel: '剩余工牌',
    settingsTitle: '工牌设置',
    staminaTitle: '补充体力',
    staminaSubtitle: '领取体力继续查牌',
    staminaHint: '每日挑战和生存模式也会奖励体力',
    rankTitle: '排行榜',
    rankLevelTitle: '关卡榜',
    rankSurvivalTitle: '生存榜',
} as const;

export const THEME_CURRENCY_COPY = {
    name: '工牌币',
    rewardLabel: '工牌币奖励',
    rewardPrefix: '工牌币+',
    balancePrefix: '工牌币: ',
    insufficient: '工牌币不足',
} as const;
