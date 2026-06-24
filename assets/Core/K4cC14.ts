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
    '货架第一排',
    '快递站巡查',
    '纸箱编号',
    '胶带封口处',
    '包裹堆线索',
    '扫码台旁边',
    '推车转角',
    '仓库灯亮起',
    '分拣口确认',
    '小件货架',
    '大件专区',
    '签收单旁边',
    '货架角落',
    '出库前复核',
    '快件别漏看',
    '标签翻起来',
    '最后一件货',
    '聪明盘点',
    '稳稳发车',
    '收工确认',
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
    middle: '每行每列\n各1件',
    right: '目标之间\n不相邻',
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

export const THEME_GAMEPLAY_COPY = {
    target: '目标货件',
    targetShort: '货件',
    targetUnit: '件',
    targetCategory: '货件',
    targetTool: '货件雷达',
    targetFoundLabel: '找到货件',
    targetRemainingLabel: '剩余货件',
    settingsTitle: '货架设置',
    staminaTitle: '补充体力',
    staminaSubtitle: '领取体力继续盘货',
    staminaHint: '每日挑战和生存模式也会奖励体力',
    rankTitle: '排行榜',
    rankLevelTitle: '关卡榜',
    rankSurvivalTitle: '生存榜',
} as const;

export const THEME_CURRENCY_COPY = {
    name: '包裹积分',
    rewardLabel: '包裹积分奖励',
    rewardPrefix: '包裹积分+',
    balancePrefix: '包裹积分: ',
    insufficient: '包裹积分不足',
} as const;
