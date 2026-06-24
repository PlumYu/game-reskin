export const GAME_THEME_PROFILE = {
    code: 'xgddx',
    title: '轻松来亿把',
    share: {
        title: '轻松来亿把',
        imageUrl: '',
    },
    storage: {
        userData: 'xgddx_user_data',
        privacyAgreement: 'cat_hideout_privacy_agreed_v1',
    },
} as const;

export const THEME_ROUND_TITLES: readonly string[] = [
    '点名刚开始',
    '座位表巡查',
    '空位很可疑',
    '课桌边角',
    '讲台视角',
    '窗边一排',
    '后排安静',
    '名单翻到这',
    '笔袋旁边',
    '书本挡住了',
    '铃声刚响',
    '同桌线索',
    '缺席确认',
    '老师回头',
    '最后一排',
    '稳稳点到',
    '轻松来一把',
    '名单复核',
    '座位别漏看',
    '下课前确认',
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
    left: '每种座位\n藏1个目标',
    middle: '每行每列\n各1个',
    right: '目标之间\n不相邻',
} as const;

export const THEME_RULE_LABEL_MATCH = {
    leftAny: ['每种物品', '每个藏身处'],
    middleAll: ['每行', '每列'],
    rightAny: ['不能相邻', '不相邻'],
} as const;

export const THEME_GUIDE_TIPS: readonly string[] = [
    '连点两下，把缺席目标找出来',
    '每种颜色座位都藏着1个缺席目标',
    '缺席目标之间不能相邻，单击排除周围格子',
    '每行每列都有1个缺席目标，继续排除这些格子',
    '只剩最后一种颜色座位了，连点两下锁定目标吧',
    '最后两个缺席目标藏在哪儿，你找到了吗？',
];

export type ThemeHowToPlayStep = {
    title: string;
    desc: string;
    highlight?: string;
};

export const THEME_HOW_TO_PLAY_STEPS: readonly ThemeHowToPlayStep[] = [
    { title: '欢迎来到轻松来亿把！', desc: '在彩色座位格里找出缺席目标\n每种颜色座位只会藏1个目标' },
    { title: '先标记', desc: '点击格子可以标记或取消\n确定无关的格子先标记' },
    { title: '排除思路', desc: '每行每列都只会有1个缺席目标\n定住一格后，其他格就能继续排' },
    { title: '双击确认', desc: '双击格子可以直接揭示\n判断对了就能锁定缺席目标' },
    { title: '相邻规则', desc: '缺席目标之间不会挨着（包括对角线）\n这个规则最容易帮你缩范围' },
    { title: '准备开始！', desc: '规则不多，但特别容易差一格\n开始试试吧！' },
];

export const THEME_HINT_COPY = {
    colorDisplayName: '这种颜色座位',
    colorCellName: '这种颜色座位格子',
    colorTargetName: '这种颜色座位对应的目标',
    rowColLocked: '这行和这列已经锁定缺席目标了；每行每列只能有1个，所以同排同列其他格子都可以排除。',
} as const;

export const THEME_GAMEPLAY_COPY = {
    target: '缺席目标',
    targetShort: '目标',
    targetUnit: '个',
    targetCategory: '座位',
    targetTool: '点名雷达',
    targetFoundLabel: '找到目标',
    targetRemainingLabel: '剩余目标',
    settingsTitle: '点名设置',
    staminaTitle: '补充体力',
    staminaSubtitle: '领取体力继续点名',
    staminaHint: '每日挑战和生存模式也会奖励体力',
    rankTitle: '排行榜',
    rankLevelTitle: '关卡榜',
    rankSurvivalTitle: '生存榜',
} as const;

export const THEME_CURRENCY_COPY = {
    name: '金币',
    rewardLabel: '金币奖励',
    rewardPrefix: '金币+',
    balancePrefix: '金币: ',
    insufficient: '金币不足',
} as const;
