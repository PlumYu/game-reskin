export const GAME_THEME_PROFILE = {
    code: 'hsxns',
    title: '这波好稳',
    share: {
        title: '这波好稳',
        imageUrl: '',
    },
    storage: {
        userData: 'hsxns_user_data',
        privacyAgreement: 'cat_hideout_privacy_agreed_v1',
    },
} as const;

export const THEME_ROUND_TITLES: readonly string[] = [
    '工位刚开灯',
    '咖啡杯旁边',
    '电脑屏幕亮',
    '会议室巡查',
    '键盘没动静',
    '文件夹后面',
    '茶水间线索',
    '老板路过前',
    '耳机旁边',
    '午休倒计时',
    '报表角落',
    '工牌挂绳',
    '最后一名员工',
    '这波好稳',
    '摸鱼别太近',
    '群聊闪一下',
    '工位复核',
    '下班前确认',
    '稳住节奏',
    '收工打卡',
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
    left: '每种工位\n藏1名目标',
    middle: '每行每列\n各1名',
    right: '目标之间\n不相邻',
} as const;

export const THEME_RULE_LABEL_MATCH = {
    leftAny: ['每种物品', '每个藏身处'],
    middleAll: ['每行', '每列'],
    rightAny: ['不能相邻', '不相邻'],
} as const;

export const THEME_GUIDE_TIPS: readonly string[] = [
    '连点两下，把摸鱼员工找出来',
    '每种工位都藏着1名摸鱼员工',
    '摸鱼员工之间不能相邻，单击排除周围格子',
    '每行每列都有1名摸鱼员工，继续排除这些格子',
    '只剩最后一种工位了，连点两下锁定目标吧',
    '最后两个摸鱼员工藏在哪儿，你找到了吗？',
];

export type ThemeHowToPlayStep = {
    title: string;
    desc: string;
    highlight?: string;
};

export const THEME_HOW_TO_PLAY_STEPS: readonly ThemeHowToPlayStep[] = [
    { title: '欢迎来到这波好稳！', desc: '在办公室格子里找出摸鱼员工\n每种工位只会藏1名目标' },
    { title: '先标记', desc: '点击格子可以标记或取消\n确定无关的格子先标记' },
    { title: '排除思路', desc: '每行每列都只会有1名摸鱼员工\n定住一格后，其他格就能继续排' },
    { title: '双击确认', desc: '双击格子可以直接揭示\n判断对了就能锁定摸鱼员工' },
    { title: '相邻规则', desc: '摸鱼员工之间不会挨着（包括对角线）\n这个规则最容易帮你缩范围' },
    { title: '准备开始！', desc: '规则不多，但特别容易差一格\n开始试试吧！' },
];

export const THEME_HINT_COPY = {
    colorDisplayName: '这种工位',
    colorCellName: '这种工位格子',
    colorTargetName: '这种工位对应的目标',
    rowColLocked: '这行和这列已经锁定摸鱼员工了；每行每列只能有1名，所以同排同列其他格子都可以排除。',
} as const;

export const THEME_GAMEPLAY_COPY = {
    target: '摸鱼员工',
    targetShort: '员工',
    targetUnit: '名',
    targetCategory: '工位',
    targetTool: '员工定位',
    targetFoundLabel: '找到员工',
    targetRemainingLabel: '剩余员工',
    settingsTitle: '工位设置',
    staminaTitle: '补充体力',
    staminaSubtitle: '领取体力继续巡查',
    staminaHint: '每日挑战和生存模式也会奖励体力',
    rankTitle: '排行榜',
    rankLevelTitle: '关卡榜',
    rankSurvivalTitle: '生存榜',
} as const;

export const THEME_CURRENCY_COPY = {
    name: '摸鱼币',
    rewardLabel: '摸鱼币奖励',
    rewardPrefix: '摸鱼币+',
    balancePrefix: '摸鱼币: ',
    insufficient: '摸鱼币不足',
} as const;
