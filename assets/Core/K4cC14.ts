export const GAME_THEME_PROFILE = {
    code: 'bxnny',
    title: '不信你能赢',
    share: {
        title: '不信你能赢',
        imageUrl: '',
    },
    storage: {
        userData: 'bxnny_user_data',
        privacyAgreement: 'bxnny_privacy_agreed_v1',
    },
} as const;

export const THEME_ROUND_TITLES: readonly string[] = [
    '沙发缝里找遥控器',
    '抱枕下面再看看',
    '电视柜旁别漏掉',
    '茶几附近有线索',
    '遥控器快出现了',
    '同排同列继续排除',
    '最后几个位置再确认',
    '客厅角落别放过',
    '这处沙发很可疑',
    '别让遥控器躲过去',
    '家具细节藏线索',
    '遥控器位置锁定',
    '地毯边缘再看看',
    '剩下位置不多了',
    '靠垫细节有提示',
    '遥控器快找到了',
    '最后一排别放过',
    '对角线也要排除',
    '慢慢也能找到它',
    '最后一格请确认',
];

export type ThemeHiddenChallengeKey = 'noMistake' | 'noHint' | 'fastClear' | 'firstTry' | 'markFive' | 'steadyFinish';

export type ThemeHiddenChallengeConfig = {
    key: ThemeHiddenChallengeKey;
    text: string;
};

export const THEME_HIDDEN_CHALLENGES: readonly ThemeHiddenChallengeConfig[] = [
    { key: 'noMistake', text: '这关别点错' },
    { key: 'noHint', text: '这关不看提示' },
    { key: 'fastClear', text: '30秒内过关' },
    { key: 'firstTry', text: '一把过关' },
    { key: 'markFive', text: '先排5格' },
    { key: 'steadyFinish', text: '最后一步别急' },
];

export const THEME_RULE_CARD_TEXTS = {
    left: '每种场景\n藏1个遥控器',
    middle: '每行每列\n各1个',
    right: '遥控器之间\n不相邻',
} as const;

export const THEME_RULE_LABEL_MATCH = {
    leftAny: ['每种场景', '每个场景', '每类家具'],
    middleAll: ['每行', '每列'],
    rightAny: ['不相邻', '不能挨着'],
} as const;

export const THEME_GUIDE_TIPS: readonly string[] = [
    '双击格子，标记遥控器位置',
    '每种场景里只藏1个遥控器',
    '遥控器之间不会相邻，先排除周围格子',
    '每行每列都只有1个目标，继续缩小范围',
    '这一类场景只剩最后一个可能了',
    '最后几个位置里，遥控器就快找到了',
];

export type ThemeHowToPlayStep = {
    title: string;
    desc: string;
    highlight?: string;
};

export const THEME_HOW_TO_PLAY_STEPS: readonly ThemeHowToPlayStep[] = [
    { title: '欢迎来到不信你能赢！', desc: '在客厅场景格里寻找遥控器\n每种场景只藏1个遥控器' },
    { title: '先做排除', desc: '单击格子可以标记或取消\n先把没有遥控器的位置排掉' },
    { title: '按行列判断', desc: '每行每列都只会有1个目标\n锁定一格后，同排同列继续排除' },
    { title: '双击确认', desc: '双击格子可以直接确认目标\n判断对了就能找回遥控器' },
    { title: '记住相邻规则', desc: '遥控器之间不会挨着，包括对角线\n这个规则最能帮你缩小范围' },
    { title: '准备开始', desc: '放轻松，观察别漏掉\n开始找遥控器吧' },
];

export const THEME_HINT_COPY = {
    colorDisplayName: '这类场景',
    colorCellName: '这类场景格',
    colorTargetName: '这类场景里的遥控器',
    rowColLocked: '这一行和这一列已经确定有遥控器了；每行每列只有1个，所以同排同列其他格子都可以排除。',
} as const;

export const THEME_CURRENCY_COPY = {
    name: '遥控币',
    rewardLabel: '遥控币奖励',
    rewardPrefix: '遥控币+',
    balancePrefix: '遥控币: ',
    insufficient: '遥控币不足',
} as const;
