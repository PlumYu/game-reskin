export const GAME_THEME_PROFILE = {
    code: 'dcmsx',
    title: '大聪明上线',
    share: {
        title: '大聪明上线',
        imageUrl: '',
    },
    storage: {
        userData: 'dcmsx_user_data',
        privacyAgreement: 'cat_hideout_privacy_agreed_v1',
    },
} as const;

export const THEME_ROUND_TITLES: readonly string[] = [
    '纸箱午睡点',
    '窗边小窝巡查',
    '毛线球藏身处',
    '沙发底下动静',
    '猫爪印刚出现',
    '鱼干香味线索',
    '猫窝忽然安静',
    '阳台纸箱排查',
    '铃铛声在附近',
    '毯子边角鼓起',
    '玩具堆里找找',
    '尾巴尖露出来',
    '小脚印到这里',
    '猫粮碗旁线索',
    '爪爪挠门声',
    '抱枕后面有声',
    '窗帘轻轻晃动',
    '空纸袋有动静',
    '猫薄荷味道重',
    '最后一只别躲',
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
    left: '每种货件\n藏1件目标',
    middle: '每行每列\n都有1件目标',
    right: '目标货件之间\n不相邻',
} as const;

export const THEME_RULE_LABEL_MATCH = {
    leftAny: ['每种物品', '每个藏身处'],
    middleAll: ['每行', '每列'],
    rightAny: ['不能相邻', '不相邻'],
} as const;

export const THEME_GUIDE_TIPS: readonly string[] = [
    '连点两下，把目标货件找出来',
    '每种货件都藏着1件目标货件',
    '目标货件之间不能相邻，单击排除周围格子',
    '每行每列都有1件目标货件，继续排除这些格子',
    '只剩最后一种货件了，连点两下锁定目标吧',
    '最后两个目标货件藏在哪儿，你找到了吗？',
];

export type ThemeHowToPlayStep = {
    title: string;
    desc: string;
    highlight?: string;
};

export const THEME_HOW_TO_PLAY_STEPS: readonly ThemeHowToPlayStep[] = [
    { title: '欢迎来到大聪明上线！', desc: '在货架格里找出目标货件\n每种货件只会藏1件目标' },
    { title: '先标记', desc: '点击格子可以标记或取消\n确定无关的格子先标记' },
    { title: '排除思路', desc: '每行每列都只会有1件目标货件\n定住一格后，其他格就能继续排' },
    { title: '双击确认', desc: '双击格子可以直接揭示\n判断对了就能锁定目标货件' },
    { title: '相邻规则', desc: '目标货件之间不会挨着（包括对角线）\n这个规则最容易帮你缩范围' },
    { title: '准备开始！', desc: '规则不多，但特别容易差一格\n开始试试吧！' },
];

export const THEME_HINT_COPY = {
    colorDisplayName: '这种货件',
    colorCellName: '这种货件格子',
    colorTargetName: '这种货件对应的目标',
    rowColLocked: '这行和这列已经锁定目标货件了；每行每列只能有1件，所以同排同列其他格子都可以排除。',
} as const;

export const THEME_CURRENCY_COPY = {
    name: '包裹积分',
    rewardLabel: '包裹积分奖励',
    rewardPrefix: '包裹积分+',
    balancePrefix: '包裹积分: ',
    insufficient: '包裹积分不足',
} as const;
