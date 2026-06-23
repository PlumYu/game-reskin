import { UIID, UILayer } from './K4cC08';
import type { UIConfigData } from './K4cC08';
import { createMainPanel } from '../UI/Panels/K4aPanel01';
import { createWinPanel } from '../UI/Panels/K4aPanel02';
import { createFailPanel } from '../UI/Panels/K4aPanel03';
import { createPopupPanel } from '../UI/Panels/K4aPanel04';
import { createSurvivalOverPanel } from '../UI/Panels/K4aPanel05';
import { createSettingPanel } from '../UI/Panels/K4aPanel06';
import { createPowerPanel } from '../UI/Panels/K4aPanel07';
import { createGuidePanel } from '../UI/Panels/K4aPanel08';
import { createSkinPanel } from '../UI/Panels/K4aPanel09';
import { createRankPanel } from '../UI/Panels/K4aPanel10';
import { createDailyChallengeOverPanel } from '../UI/Panels/K4aPanel11';
import { createPrivacyPanel } from '../UI/Panels/K4aPanel12';
import { createAntiAddictionPanel } from '../UI/Panels/K4aPanel13';

export const UIConfigMap: Partial<Record<UIID, UIConfigData>> = {
    [UIID.MainPanel]: { uiId: UIID.MainPanel, layer: UILayer.UI, factory: createMainPanel },
    [UIID.WinPanel]: { uiId: UIID.WinPanel, layer: UILayer.UI, factory: createWinPanel },
    [UIID.FailPanel]: { uiId: UIID.FailPanel, layer: UILayer.UI, factory: createFailPanel },
    [UIID.PopupPanel]: { uiId: UIID.PopupPanel, layer: UILayer.Popup, factory: createPopupPanel },
    [UIID.SurvivalOverPanel]: { uiId: UIID.SurvivalOverPanel, layer: UILayer.UI, factory: createSurvivalOverPanel },
    [UIID.SettingPanel]: { uiId: UIID.SettingPanel, layer: UILayer.Popup, factory: createSettingPanel },
    [UIID.PowerPanel]: { uiId: UIID.PowerPanel, layer: UILayer.Popup, factory: createPowerPanel },
    [UIID.GuidePanel]: { uiId: UIID.GuidePanel, layer: UILayer.Popup, factory: createGuidePanel },
    [UIID.SkinPanel]: { uiId: UIID.SkinPanel, layer: UILayer.Popup, factory: createSkinPanel },
    [UIID.RankPanel]: { uiId: UIID.RankPanel, layer: UILayer.Popup, factory: createRankPanel },
    [UIID.DailyChallengeOverPanel]: { uiId: UIID.DailyChallengeOverPanel, layer: UILayer.UI, factory: createDailyChallengeOverPanel },
    [UIID.PrivacyPanel]: { uiId: UIID.PrivacyPanel, layer: UILayer.Popup, factory: createPrivacyPanel },
    [UIID.AntiAddictionPanel]: { uiId: UIID.AntiAddictionPanel, layer: UILayer.Popup, factory: createAntiAddictionPanel },
};
