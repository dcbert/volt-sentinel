import {spacing} from '../theme/spacing';

interface DashboardLayoutInput {
  width: number;
  height: number;
  insetTop: number;
  insetLeft: number;
  insetRight: number;
  insetBottom: number;
  tabBarHeight: number;
  cardCount: number;
}

export interface DashboardLayout {
  headerHeight: number;
  bodyHeight: number;
  leftPanelWidth: number;
  rightPanelWidth: number;
  speedometerSize: number;
  speedometerPadding: number;
  columns: number;
  cardWidth: number;
  cardGap: number;
  bottomInset: number;
}

const HEADER_HEIGHT = 32;
const LEFT_PANEL_RATIO = 0.3;
const MIN_CARD_WIDTH = 108;
const MAX_CARD_WIDTH = 168;

export function computeDashboardLayout({
  width,
  height,
  insetTop,
  insetLeft,
  insetRight,
  insetBottom,
  tabBarHeight,
  cardCount,
}: DashboardLayoutInput): DashboardLayout {
  const topPadding = Math.max(insetTop, 10) + spacing.sm;
  const horizontalPadding = insetLeft + insetRight + spacing.screenPadding * 2;
  const bottomInset = tabBarHeight + insetBottom + spacing.lg;
  const contentWidth = width - horizontalPadding;
  const bodyHeight =
    height - topPadding - HEADER_HEIGHT - spacing.sm - bottomInset;

  const leftPanelWidth = Math.round(contentWidth * LEFT_PANEL_RATIO);
  const rightPanelWidth = contentWidth - leftPanelWidth - spacing.md;
  const cardGap = spacing.sm;

  let columns = 3;
  while (
    columns > 1 &&
    (rightPanelWidth - cardGap * (columns - 1)) / columns < MIN_CARD_WIDTH
  ) {
    columns -= 1;
  }

  if (cardCount > 0 && cardCount < columns) {
    columns = cardCount;
  }

  const rawCardWidth =
    (rightPanelWidth - cardGap * Math.max(columns - 1, 0)) / Math.max(columns, 1);
  const cardWidth = Math.min(MAX_CARD_WIDTH, Math.floor(rawCardWidth));

  const speedometerPadding = 12;
  const maxSpeedometerOuter = Math.min(
    leftPanelWidth - spacing.xs,
    bodyHeight - spacing.xs,
    200,
  );
  const speedometerSize = Math.max(
    110,
    Math.floor(maxSpeedometerOuter - speedometerPadding * 2),
  );

  return {
    headerHeight: HEADER_HEIGHT,
    bodyHeight,
    leftPanelWidth,
    rightPanelWidth,
    speedometerSize,
    speedometerPadding,
    columns,
    cardWidth,
    cardGap,
    bottomInset,
  };
}