import { _decorator, Color, Component, Graphics, Label, Node, Size, UITransform } from 'cc';
import GameApp from '../../Core/K4cC09';
import { UIID } from '../../Core/K4cC08';
import type { RankItem, RankResult } from '../../Core/K4cC11';
import { THEME_GAMEPLAY_COPY } from '../../Core/K4cC14';
import {
    addButtonFeedback,
    COLOR_DESC_GRAY,
    COLOR_WHITE,
    createFullScreenOverlay,
    createLabel,
    createNode,
    createRoundedButton,
    createRoundedCard,
    getScreenSize,
} from '../../Utils/K4cU07';

const { ccclass } = _decorator;

export const RANK_LEVEL = 0;
export const RANK_SURVIVAL = 4;

type RankType = typeof RANK_LEVEL | typeof RANK_SURVIVAL;

const PANEL_BG = new Color(255, 242, 216, 255);
const PANEL_HEADER = new Color(185, 54, 38, 255);
const PANEL_HEADER_DARK = new Color(126, 47, 28, 255);
const PANEL_GOLD = new Color(255, 214, 123, 255);
const ROW_BG = new Color(255, 250, 235, 248);
const SELF_ROW_BG = new Color(255, 229, 178, 255);
const MUTED_BLUE = new Color(154, 104, 66, 255);
const PANEL_TEXT = new Color(124, 55, 33, 255);
const PANEL_ACCENT = new Color(220, 70, 43, 255);
const PANEL_ACCENT_SOFT = new Color(255, 226, 167, 255);
const PANEL_DIVIDER = new Color(236, 176, 92, 210);
const PANEL_PAGE_MUTED = new Color(170, 129, 88, 255);
const PANEL_CLOSE_BG = new Color(255, 229, 178, 255);

function submitRankScores(onComplete?: () => void): void {
    const scores = [
        { type: RANK_LEVEL, score: GameApp.user.level },
        { type: RANK_SURVIVAL, score: GameApp.user.survivalBestRound ?? 0 },
    ];
    let remaining = scores.length;
    const finishOne = () => {
        remaining--;
        if (remaining <= 0) {
            onComplete?.();
        }
    };

    scores.forEach(({ type, score }) => {
        try {
            GameApp.platform.submitScoreForRank(type, score, finishOne);
        } catch (error) {
            console.warn('[RankPanel] submit rank score failed', { type, score, error });
            finishOne();
        }
    });
}

function rankTypeTitle(type: number): string {
    return type === RANK_SURVIVAL ? THEME_GAMEPLAY_COPY.rankSurvivalTitle : THEME_GAMEPLAY_COPY.rankLevelTitle;
}

function emptyRankText(type: number): string {
    const title = rankTypeTitle(type);
    return `暂无${title}数据`;
}

function formatScore(type: number, score: number): string {
    const normalized = Math.max(0, Math.floor(score || 0));
    return type === RANK_SURVIVAL ? `${normalized}轮` : `第${Math.max(1, normalized || 1)}关`;
}

function drawLine(parent: Node, name: string, width: number, y: number): void {
    const line = createNode(name, parent);
    line.setPosition(0, y, 0);
    const g = line.addComponent(Graphics);
    g.fillColor = PANEL_DIVIDER;
    g.rect(-width / 2, -1, width, 2);
    g.fill();
}

function drawPanelTrim(parent: Node, width: number, height: number): void {
    const trim = createNode('rankPanelTrim', parent);
    trim.getComponent(UITransform)!.setContentSize(new Size(width, height));
    const g = trim.addComponent(Graphics);
    g.strokeColor = PANEL_GOLD;
    g.lineWidth = 5;
    g.roundRect(-width / 2 + 3, -height / 2 + 3, width - 6, height - 6, 26);
    g.stroke();

    g.fillColor = PANEL_HEADER;
    g.roundRect(-width / 2 + 28, height / 2 - 94, width - 56, 70, 24);
    g.fill();
    g.strokeColor = PANEL_GOLD;
    g.lineWidth = 3;
    g.roundRect(-width / 2 + 36, height / 2 - 87, width - 72, 56, 20);
    g.stroke();

    g.fillColor = new Color(255, 226, 151, 135);
    g.circle(-width / 2 + 64, height / 2 - 58, 7);
    g.circle(width / 2 - 64, height / 2 - 58, 7);
    g.fill();
}

@ccclass('RankPanel')
export default class RankPanel extends Component {
    private built = false;
    private currentType: RankType = RANK_LEVEL;
    private titleLabel!: Label;
    private statusLabel!: Label;
    private myRankLabel!: Label;
    private rowsRoot!: Node;
    private levelTabLabel!: Label;
    private survivalTabLabel!: Label;
    private levelTabBg!: Graphics;
    private survivalTabBg!: Graphics;
    private prevPageLabel!: Label;
    private nextPageLabel!: Label;
    private pageLabel!: Label;
    private rankRows: RankItem[] = [];
    private currentPage = 0;
    private loadRequestId = 0;
    private cardWidth = 620;
    private rowWidth = 540;
    private readonly pageSize = 6;

    onLoad(): void {
        this.buildUI();
    }

    public show(type: number = RANK_LEVEL): void {
        this.buildUI();
        this.currentType = type === RANK_SURVIVAL ? RANK_SURVIVAL : RANK_LEVEL;
        this.currentPage = 0;
        this.refreshTabs();
        this.loadRank();
    }

    private buildUI(): void {
        if (this.built) {
            return;
        }
        this.built = true;

        const screenSize = getScreenSize();
        this.node.getComponent(UITransform)!.setContentSize(screenSize);

        const overlay = createFullScreenOverlay('mask', this.node, new Color(0, 0, 0, 255), 145);
        overlay.setPosition(0, 0, 0);

        this.cardWidth = Math.min(650, Math.max(560, screenSize.width * 0.86));
        const cardHeight = Math.min(860, Math.max(740, screenSize.height * 0.68));
        this.rowWidth = this.cardWidth - 80;
        const card = createRoundedCard('card', overlay, this.cardWidth, cardHeight, PANEL_BG, 28, 4, 35);
        card.setPosition(0, 0, 0);
        drawPanelTrim(card, this.cardWidth, cardHeight);

        this.titleLabel = createLabel('title', card, rankTypeTitle(this.currentType), 38, PANEL_GOLD, true);
        this.titleLabel.node.setPosition(0, cardHeight / 2 - 58, 0);
        this.titleLabel.node.getComponent(UITransform)!.setContentSize(new Size(this.cardWidth - 120, 54));

        const closeButton = createRoundedButton('close', card, 'X', 58, 58, PANEL_HEADER_DARK, PANEL_GOLD, 30, 29);
        closeButton.node.setPosition(this.cardWidth / 2 - 58, cardHeight / 2 - 58, 0);
        closeButton.node.on(Node.EventType.TOUCH_END, () => {
            GameApp.uiManager?.close(UIID.RankPanel);
        });

        const levelTab = this.createTab(card, 'levelTab', THEME_GAMEPLAY_COPY.rankLevelTitle);
        levelTab.node.setPosition(-118, cardHeight / 2 - 122, 0);
        this.levelTabLabel = levelTab.label;
        this.levelTabBg = levelTab.bg;
        levelTab.node.on(Node.EventType.TOUCH_END, () => this.switchType(RANK_LEVEL));

        const survivalTab = this.createTab(card, 'survivalTab', THEME_GAMEPLAY_COPY.rankSurvivalTitle);
        survivalTab.node.setPosition(118, cardHeight / 2 - 122, 0);
        this.survivalTabLabel = survivalTab.label;
        this.survivalTabBg = survivalTab.bg;
        survivalTab.node.on(Node.EventType.TOUCH_END, () => this.switchType(RANK_SURVIVAL));

        drawLine(card, 'divider', this.rowWidth, cardHeight / 2 - 162);

        const myRankBg = createNode('myRankBg', card);
        myRankBg.setPosition(0, cardHeight / 2 - 198, 0);
        myRankBg.getComponent(UITransform)!.setContentSize(new Size(this.rowWidth, 50));
        const myRankG = myRankBg.addComponent(Graphics);
        myRankG.fillColor = new Color(255, 249, 234, 232);
        myRankG.roundRect(-this.rowWidth / 2, -25, this.rowWidth, 50, 18);
        myRankG.fill();
        myRankG.strokeColor = PANEL_DIVIDER;
        myRankG.lineWidth = 2;
        myRankG.roundRect(-this.rowWidth / 2 + 2, -23, this.rowWidth - 4, 46, 16);
        myRankG.stroke();

        this.myRankLabel = createLabel('myRank', card, '我的排名：加载中', 24, PANEL_TEXT, true);
        this.myRankLabel.node.setPosition(0, cardHeight / 2 - 198, 0);
        this.myRankLabel.node.getComponent(UITransform)!.setContentSize(new Size(this.rowWidth, 46));

        this.rowsRoot = createNode('rows', card);
        this.rowsRoot.setPosition(0, 0, 0);

        const prevButton = createRoundedButton('prevPage', card, '上一页', 128, 48, PANEL_CLOSE_BG, PANEL_TEXT, 22, 20);
        prevButton.node.setPosition(-150, -cardHeight / 2 + 118, 0);
        prevButton.node.on(Node.EventType.TOUCH_END, () => this.changePage(-1));
        this.prevPageLabel = prevButton.label;

        this.pageLabel = createLabel('pageLabel', card, '1/1', 20, PANEL_PAGE_MUTED, true);
        this.pageLabel.node.setPosition(0, -cardHeight / 2 + 118, 0);
        this.pageLabel.node.getComponent(UITransform)!.setContentSize(new Size(130, 42));

        const nextButton = createRoundedButton('nextPage', card, '下一页', 128, 48, PANEL_CLOSE_BG, PANEL_TEXT, 22, 20);
        nextButton.node.setPosition(150, -cardHeight / 2 + 118, 0);
        nextButton.node.on(Node.EventType.TOUCH_END, () => this.changePage(1));
        this.nextPageLabel = nextButton.label;

        this.statusLabel = createLabel('status', card, '', 24, MUTED_BLUE, true);
        this.statusLabel.node.setPosition(0, -cardHeight / 2 + 66, 0);
        this.statusLabel.node.getComponent(UITransform)!.setContentSize(new Size(this.rowWidth, 48));
    }

    private createTab(parent: Node, name: string, text: string): { node: Node; label: Label; bg: Graphics } {
        const node = createNode(name, parent);
        node.getComponent(UITransform)!.setContentSize(new Size(190, 58));
        const bg = node.addComponent(Graphics);
        const label = createLabel('label', node, text, 24, COLOR_WHITE, true);
        label.node.getComponent(UITransform)!.setContentSize(new Size(170, 48));
        addButtonFeedback(node);
        return { node, label, bg };
    }

    private switchType(type: RankType): void {
        if (this.currentType === type) {
            return;
        }
        this.currentType = type;
        this.currentPage = 0;
        this.refreshTabs();
        this.loadRank();
    }

    private refreshTabs(): void {
        this.paintTab(this.levelTabBg, this.currentType === RANK_LEVEL);
        this.paintTab(this.survivalTabBg, this.currentType === RANK_SURVIVAL);
        this.levelTabLabel.color = this.currentType === RANK_LEVEL ? COLOR_WHITE : PANEL_TEXT;
        this.survivalTabLabel.color = this.currentType === RANK_SURVIVAL ? COLOR_WHITE : PANEL_TEXT;
        this.titleLabel.string = rankTypeTitle(this.currentType);
    }

    private paintTab(graphics: Graphics, active: boolean): void {
        graphics.clear();
        graphics.fillColor = active ? new Color(95, 35, 22, 72) : new Color(124, 55, 33, 26);
        graphics.roundRect(-91, -32, 182, 58, 24);
        graphics.fill();
        graphics.fillColor = active ? PANEL_ACCENT : PANEL_ACCENT_SOFT;
        graphics.roundRect(-95, -29, 190, 58, 24);
        graphics.fill();
        graphics.strokeColor = active ? PANEL_GOLD : PANEL_DIVIDER;
        graphics.lineWidth = active ? 3 : 2;
        graphics.roundRect(-92, -26, 184, 52, 21);
        graphics.stroke();
    }

    private loadRank(): void {
        const requestId = ++this.loadRequestId;
        this.clearRows();
        this.rankRows = [];
        this.currentPage = 0;
        this.statusLabel.string = '加载中...';
        this.myRankLabel.string = '我的排名：加载中';
        this.updatePageControls();

        submitRankScores(() => {
            if (requestId !== this.loadRequestId || !this.node.isValid) return;
            GameApp.platform.getRankInfo(this.currentType, (data) => {
                if (requestId !== this.loadRequestId || !this.node.isValid) {
                    return;
                }
                this.renderRank(data);
            });
        });
    }

    private renderRank(data: RankResult): void {
        this.clearRows();
        this.rankRows = Array.isArray(data.userList) ? data.userList.slice(0, 50) : [];
        this.currentPage = 0;
        const myInfo = data.myInfo;
        if (myInfo) {
            this.myRankLabel.string = `我的排名：${myInfo.rank || data.myRank || '-'}    ${formatScore(this.currentType, myInfo.score)}`;
        } else {
            this.myRankLabel.string = '我的排名：暂无';
        }

        if (data.errorMessage) {
            this.statusLabel.string = data.errorMessage;
            this.updatePageControls();
            return;
        }

        if (this.rankRows.length === 0) {
            this.statusLabel.string = emptyRankText(this.currentType);
            this.updatePageControls();
            return;
        }

        this.statusLabel.string = '数据来自微信云开发';
        this.renderCurrentPage();
    }

    private renderCurrentPage(): void {
        this.clearRows();
        const start = this.currentPage * this.pageSize;
        const rows = this.rankRows.slice(start, start + this.pageSize);
        rows.forEach((item, index) => this.createRankRow(item, index));
        this.updatePageControls();
    }

    private changePage(delta: number): void {
        const totalPages = this.getTotalPages();
        const nextPage = Math.min(totalPages - 1, Math.max(0, this.currentPage + delta));
        if (nextPage === this.currentPage) {
            return;
        }
        this.currentPage = nextPage;
        this.renderCurrentPage();
    }

    private updatePageControls(): void {
        const totalPages = this.getTotalPages();
        this.pageLabel.string = `${Math.min(this.currentPage + 1, totalPages)}/${totalPages}`;
        this.prevPageLabel.color = this.currentPage > 0 ? PANEL_TEXT : PANEL_PAGE_MUTED;
        this.nextPageLabel.color = this.currentPage < totalPages - 1 ? PANEL_TEXT : PANEL_PAGE_MUTED;
    }

    private getTotalPages(): number {
        return Math.max(1, Math.ceil(this.rankRows.length / this.pageSize));
    }

    private createRankRow(item: RankItem, index: number): void {
        const y = 108 - index * 58;
        const row = createRoundedCard(
            `row_${index}`,
            this.rowsRoot,
            this.rowWidth,
            48,
            item.isMe ? SELF_ROW_BG : ROW_BG,
            12,
            2,
            item.isMe ? 20 : 8,
        );
        row.setPosition(0, y, 0);
        const trimNode = createNode('rowTrim', row);
        trimNode.getComponent(UITransform)!.setContentSize(new Size(this.rowWidth, 48));
        const trim = trimNode.addComponent(Graphics);
        trim.strokeColor = item.isMe ? PANEL_ACCENT : PANEL_DIVIDER;
        trim.lineWidth = item.isMe ? 2 : 1;
        trim.roundRect(-this.rowWidth / 2 + 1, -23, this.rowWidth - 2, 46, 11);
        trim.stroke();

        const rank = createLabel('rank', row, String(item.rank || index + 1), 22, item.rank <= 3 ? PANEL_ACCENT : COLOR_DESC_GRAY, true);
        rank.node.setPosition(-this.rowWidth / 2 + 46, 0, 0);
        rank.node.getComponent(UITransform)!.setContentSize(new Size(58, 40));

        const name = createLabel('name', row, item.name || '玩家', 22, PANEL_TEXT, true);
        name.node.setPosition(-30, 0, 0);
        name.node.getComponent(UITransform)!.setContentSize(new Size(this.rowWidth - 230, 40));
        name.horizontalAlign = Label.HorizontalAlign.LEFT;

        const score = createLabel('score', row, formatScore(this.currentType, item.score), 22, PANEL_HEADER, true);
        score.node.setPosition(this.rowWidth / 2 - 78, 0, 0);
        score.node.getComponent(UITransform)!.setContentSize(new Size(130, 40));
    }

    private clearRows(): void {
        this.rowsRoot?.removeAllChildren();
    }
}

export function openRankPanel(type: number): void {
    const existing = GameApp.uiManager?.getPanel(UIID.RankPanel);
    if (existing) {
        existing.getComponent(RankPanel)?.show(type);
        return;
    }
    GameApp.uiManager?.open(UIID.RankPanel, (node) => {
        node.getComponent(RankPanel)?.show(type);
    });
}

export function createRankPanel(parent: Node): Component {
    const node = createNode('RankPanel', parent);
    return node.addComponent(RankPanel);
}
