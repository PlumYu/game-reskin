export const GAME_THEME_PROFILE = {
    code: 'txddx',
    title: '快乐来亿把',
    share: {
        title: '快乐来亿把',
        imageUrl: '',
    },
    storage: {
        userData: 'txddx_user_data',
        privacyAgreement: 'cat_hideout_privacy_agreed_v1',
    },
} as const;

export const THEME_ROUND_TITLES: readonly string[] = [
    '珍珠刚煮好',
    '奶盖排队中',
    '芋泥杯旁边',
    '冰块轻轻响',
    '吸管还没插',
    '封口膜线索',
    '柜台左上角',
    '焦糖香气重',
    '柠檬茶一排',
    '小料台巡查',
    '最后一杯茶',
    '点单牌亮起',
    '外卖袋旁边',
    '杯套翻起来',
    '快乐续一把',
    '甜度确认',
    '少冰也稳',
    '奶茶到手',
    '再来一杯',
    '收工封杯',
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
    left: '每种口味\n藏1杯目标',
    middle: '每行每列\n各1杯',
    right: '奶茶之间\n不相邻',
} as const;

export const THEME_RULE_LABEL_MATCH = {
    leftAny: ['每种物品', '每个藏身处'],
    middleAll: ['每行', '每列'],
    rightAny: ['不能相邻', '不相邻'],
} as const;

export const THEME_GUIDE_TIPS: readonly string[] = [
    '连点两下，把奶茶找出来',
    '每种口味都藏着1杯奶茶',
    '奶茶之间不能相邻，单击排除周围格子',
    '每行每列都有1杯奶茶，继续排除这些格子',
    '只剩最后一种口味了，连点两下锁定目标吧',
    '最后两个奶茶藏在哪儿，你找到了吗？',
];

export type ThemeHowToPlayStep = {
    title: string;
    desc: string;
    highlight?: string;
};

export const THEME_HOW_TO_PLAY_STEPS: readonly ThemeHowToPlayStep[] = [
    { title: '欢迎来到快乐来亿把！', desc: '在奶茶杯格里找出奶茶\n每种口味只会藏1杯目标' },
    { title: '先标记', desc: '点击格子可以标记或取消\n确定无关的格子先标记' },
    { title: '排除思路', desc: '每行每列都只会有1杯奶茶\n定住一格后，其他格就能继续排' },
    { title: '双击确认', desc: '双击格子可以直接揭示\n判断对了就能锁定奶茶' },
    { title: '相邻规则', desc: '奶茶之间不会挨着（包括对角线）\n这个规则最容易帮你缩范围' },
    { title: '准备开始！', desc: '规则不多，但特别容易差一格\n开始试试吧！' },
];

export const THEME_HINT_COPY = {
    colorDisplayName: '这种口味',
    colorCellName: '这种口味格子',
    colorTargetName: '这种口味对应的目标',
    rowColLocked: '这行和这列已经锁定奶茶了；每行每列只能有1杯，所以同排同列其他格子都可以排除。',
} as const;

export const THEME_GAMEPLAY_COPY = {
    target: '奶茶',
    targetShort: '奶茶',
    targetUnit: '杯',
    targetCategory: '口味',
    targetTool: '奶茶雷达',
    targetFoundLabel: '找到奶茶',
    targetRemainingLabel: '剩余奶茶',
    settingsTitle: '奶茶设置',
    staminaTitle: '补充体力',
    staminaSubtitle: '领取体力继续找奶茶',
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
