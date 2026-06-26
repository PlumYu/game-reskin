export const GAME_THEME_PROFILE = {
    code: 'zllb',
    title: '再来两把',
    share: {
        title: '再来两把',
        imageUrl: '',
    },
    storage: {
        userData: 'zllb_user_data',
        privacyAgreement: 'cat_hideout_privacy_agreed_v1',
    },
} as const;

export const THEME_ROUND_TITLES: readonly string[] = [
    '热锅刚开局',
    '鸳鸯锅巡查',
    '毛肚下锅前',
    '虾滑排排坐',
    '丸子翻滚线索',
    '肥牛香气重',
    '蘸料台排查',
    '青菜藏得稳',
    '豆皮卷边角',
    '金针菇成排',
    '小酥肉旁边',
    '鱼丸冒泡了',
    '红油锅底热',
    '清汤锅里找',
    '餐盘边缘线索',
    '筷子夹起来',
    '最后一盘菜',
    '锅边别漏看',
    '开涮前确认',
    '这把要稳住',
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
    left: '每种食材\n藏1个目标',
    middle: '每行每列\n各1个',
    right: '目标之间\n不相邻',
} as const;

export const THEME_RULE_LABEL_MATCH = {
    leftAny: ['每种物品', '每个藏身处', '每种食材'],
    middleAll: ['每行', '每列'],
    rightAny: ['不能相邻', '不相邻', '目标食材之间'],
} as const;

export const THEME_GUIDE_TIPS: readonly string[] = [
    '连点两下，把目标食材找出来',
    '每种食材都藏着1个目标食材',
    '目标食材之间不能相邻，单击排除周围格子',
    '每行每列都有1个目标食材，继续排除这些格子',
    '只剩最后一种食材了，连点两下锁定目标吧',
    '最后两个目标食材藏在哪儿，你找到了吗？',
];

export type ThemeHowToPlayStep = {
    title: string;
    desc: string;
    highlight?: string;
};

export const THEME_HOW_TO_PLAY_STEPS: readonly ThemeHowToPlayStep[] = [
    { title: '欢迎来到再来两把！', desc: '在火锅食材格里找出目标食材\n每种食材只会藏1个目标' },
    { title: '先标记', desc: '点击格子可以标记或取消\n确定无关的格子先标记' },
    { title: '排除思路', desc: '每行每列都只会有1个目标食材\n定住一格后，其他格就能继续排' },
    { title: '双击确认', desc: '双击格子可以直接揭示\n判断对了就能锁定目标食材' },
    { title: '相邻规则', desc: '目标食材之间不会挨着（包括对角线）\n这个规则最容易帮你缩范围' },
    { title: '准备开始！', desc: '规则不多，但特别容易差一格\n开始试试吧！' },
];

export const THEME_HINT_COPY = {
    colorDisplayName: '这种食材',
    colorCellName: '这种食材格子',
    colorTargetName: '这种食材对应的目标',
    rowColLocked: '这行和这列已经锁定目标食材了；每行每列只能有1个，所以同排同列其他格子都可以排除。',
} as const;

export const THEME_GAMEPLAY_COPY = {
    target: '目标食材',
    targetShort: '食材',
    targetUnit: '个',
    targetCategory: '食材',
    targetTool: '食材定位',
    targetFoundLabel: '找到食材',
    targetRemainingLabel: '剩余食材',
    settingsTitle: '火锅设置',
    staminaTitle: '补充体力',
    staminaSubtitle: '领取体力继续开涮',
    staminaHint: '每日挑战和生存模式也会奖励体力',
    rankTitle: '排行榜',
    rankLevelTitle: '关卡榜',
    rankSurvivalTitle: '生存榜',
} as const;

export const THEME_CURRENCY_COPY = {
    name: '火锅券',
    rewardLabel: '火锅券奖励',
    rewardPrefix: '火锅券+',
    balancePrefix: '火锅券: ',
    insufficient: '火锅券不足',
} as const;
