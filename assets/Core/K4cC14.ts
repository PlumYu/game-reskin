export const GAME_THEME_PROFILE = {
    code: 'yqxc',
    title: '元气消除',
    share: {
        title: '元气消除',
        imageUrl: '',
    },
    storage: {
        userData: 'yqxc_user_data',
        privacyAgreement: 'cat_hideout_privacy_agreed_v1',
    },
} as const;

export const THEME_ROUND_TITLES: readonly string[] = [
    '早餐档开张',
    '热汤窗口巡查',
    '面点区排队',
    '甜品台线索',
    '取餐口确认',
    '餐盘边角',
    '窗口灯亮起',
    '蒸笼冒热气',
    '饭票小队',
    '午餐高峰',
    '自助区排查',
    '汤勺旁边',
    '窗口牌翻起',
    '米饭香气重',
    '小炒档找找',
    '饮品柜旁边',
    '最后一扇窗',
    '打饭队伍',
    '元气开饭',
    '稳稳收盘',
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
    left: '每种窗口\n藏1个目标',
    middle: '每行每列\n各1个',
    right: '目标之间\n不相邻',
} as const;

export const THEME_RULE_LABEL_MATCH = {
    leftAny: ['每种物品', '每个藏身处'],
    middleAll: ['每行', '每列'],
    rightAny: ['不能相邻', '不相邻'],
} as const;

export const THEME_GUIDE_TIPS: readonly string[] = [
    '连点两下，找出目标窗口',
    '每种窗口类型都有1个目标窗口',
    '目标窗口互不相邻，单击排除周围窗口',
    '每行每列都有目标窗口，继续排除这些窗口',
    '只剩最后一种窗口了，连点两下确认目标',
    '最后两个目标窗口在哪儿，你找到了吗？',
];

export type ThemeHowToPlayStep = {
    title: string;
    desc: string;
    highlight?: string;
};

export const THEME_HOW_TO_PLAY_STEPS: readonly ThemeHowToPlayStep[] = [
    { title: '欢迎来到元气消除！', desc: '在食堂窗口格里找出目标窗口\n每种窗口类型只会有1个目标' },
    { title: '先标记', desc: '点击格子可以打叉或取消\n确定无关的窗口先排除' },
    { title: '排除思路', desc: '每行每列都只会有1个目标窗口\n定住一格后，其他格就能继续排' },
    { title: '双击确认', desc: '双击格子可以直接揭示\n判断对了就能锁定一个目标窗口' },
    { title: '相邻规则', desc: '目标窗口之间不会挨着（包括对角线）\n这个规则最容易帮你缩范围' },
    { title: '准备开始！', desc: '规则不多，但特别容易差一格\n开始试试吧！' },
];

export const THEME_HINT_COPY = {
    colorDisplayName: '这种窗口',
    colorCellName: '这种窗口格子',
    colorTargetName: '这种窗口对应的目标',
    rowColLocked: '这行和这列已经锁定目标窗口了；每行每列只能有1个，所以同排同列其他格子都可以排除。',
} as const;

export const THEME_GAMEPLAY_COPY = {
    target: '目标窗口',
    targetShort: '窗口',
    targetUnit: '个',
    targetCategory: '窗口',
    targetTool: '窗口雷达',
    targetFoundLabel: '找到窗口',
    targetRemainingLabel: '剩余窗口',
    settingsTitle: '食堂设置',
    staminaTitle: '补充体力',
    staminaSubtitle: '领取体力继续消除',
    staminaHint: '每日挑战和生存模式也会奖励体力',
    rankTitle: '排行榜',
    rankLevelTitle: '关卡榜',
    rankSurvivalTitle: '生存榜',
} as const;

export const THEME_CURRENCY_COPY = {
    name: '元气饭票',
    rewardLabel: '元气饭票奖励',
    rewardPrefix: '元气饭票+',
    balancePrefix: '元气饭票: ',
    insufficient: '元气饭票不足',
} as const;
