import type { ExKinkCategory, InKinkCategory, ExKink } from "../types/kinks";
import type { Rating } from "../types/ratings";
import { APP_TITLE, SITE_URL } from "../version";

export type ImageStyle = 'classic' | 'faceoff';

const config = {
  numCols: 6,
  colsPerImage: 3,
  categoryWidthClassic: 250,
  columnGap: 48,
  categoryGap: 16,
  titleWithoutSubcategoryHeight: 35,
  titleWithSubcategoryHeight: 66,
  categoryRowHeight: 25,
  offsetTop: 60,
  offsetLeft: 10,
  offsetRight: 10,
  offsetBottom: 10,
  legendHeight: 40,
  legendItemWidth: 120,
  legendOffset: 15,
  footerHeight: 30,
  scale: 2,
} as const;

const stripIds = (data: InKinkCategory[]): ExKinkCategory[] => {
  return data.map((inCat): ExKinkCategory => ({
    name: inCat.name,
    subcategories: inCat.subcategories.slice(),
    kinks: inCat.kinks.map((inKink): ExKink => ({
      name: inKink.name,
      ratings: { ...inKink.ratings },
      comment: inKink.comment,
    })),
  }));
};

const computeFaceoffColumnWidth = (categories: ExKinkCategory[]): number => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  ctx.font = '12px "Inter Variable"';

  let maxTextWidth = 0;
  for (const cat of categories) {
    for (const kink of cat.kinks) {
      const w = ctx.measureText(kink.name).width;
      if (w > maxTextWidth) maxTextWidth = w;
    }
  }

  // left circle (10) + padding (8) + text + padding (8) + right circle (10)
  const circleSpace = 10 + 8;
  return Math.ceil(maxTextWidth + circleSpace * 2);
};

export const generateKinklistImages = (
  inCategories: InKinkCategory[],
  ratings: Rating[],
  username: string,
  split: boolean = true,
  imageStyle: ImageStyle = 'classic',
): HTMLCanvasElement[] => {
  const exCategories = stripIds(inCategories);
  const categoryWidth = imageStyle === 'faceoff'
    ? computeFaceoffColumnWidth(exCategories)
    : config.categoryWidthClassic;

  const groups: ExKinkCategory[][][] = split
    ? splitByHeight(exCategories).map(part => balanceColumns(part, config.colsPerImage))
    : [balanceColumns(exCategories, config.numCols)];
  const totalPages = groups.filter(g => g.length > 0).length;

  const canvases: HTMLCanvasElement[] = [];
  for (const [partIndex, colGroup] of groups.entries()) {
    if (colGroup.length === 0) continue;

    const groupTallest = colGroup.reduce((max, col) => {
      const h = col.reduce((sum, cat) => sum + calculateCategoryHeight(cat), 0) + (col.length - 1) * config.categoryGap;
      return Math.max(max, h);
    }, 0);

    const numCols = split ? config.colsPerImage : config.numCols;
    const logicalWidth = config.offsetLeft + (numCols * categoryWidth) + ((numCols - 1) * config.columnGap) + config.offsetRight;
    const footerSpace = SITE_URL ? config.footerHeight : 0;
    const logicalHeight = config.offsetTop + groupTallest + config.offsetBottom + config.legendHeight + 12 + footerSpace;
    const { canvas, context } = createScaledCanvas(logicalWidth, logicalHeight);

    addUsernameToCanvas(context, username);
    if (totalPages > 1) {
      drawPageNumber(context, partIndex + 1, totalPages, logicalWidth);
    }
    drawAllColumns(context, colGroup, ratings, categoryWidth, imageStyle);
    drawLegend(context, ratings, logicalWidth, logicalHeight - footerSpace);
    if (SITE_URL) drawFooter(context, logicalWidth, logicalHeight);

    canvases.push(canvas);
  }

  return canvases;
};

const createScaledCanvas = (logicalWidth: number, logicalHeight: number): { canvas: HTMLCanvasElement; context: CanvasRenderingContext2D } => {
  const s = config.scale;
  const canvas = document.createElement('canvas');
  canvas.width = logicalWidth * s;
  canvas.height = logicalHeight * s;

  const context = canvas.getContext('2d') as CanvasRenderingContext2D;
  context.scale(s, s);
  context.fillStyle = '#FFFFFF';
  context.fillRect(0, 0, logicalWidth, logicalHeight);

  return { context, canvas };
};

const drawAllColumns = (context: CanvasRenderingContext2D, columns: ExKinkCategory[][], ratings: Rating[], categoryWidth: number, imageStyle: ImageStyle): void => {
  const drawFn = imageStyle === 'faceoff' ? drawCategoryFaceOff : drawCategory;
  for (let i = 0; i < columns.length; i++) {
    const column = columns[i];
    const xOffset = config.offsetLeft + (categoryWidth + config.columnGap) * i;
    let yOffset = config.offsetTop;
    for (const cat of column) {
      const catHeight = calculateCategoryHeight(cat);
      drawFn(context, xOffset, yOffset, cat, ratings, categoryWidth);
      yOffset += catHeight + config.categoryGap;
    }
  }
};

const drawPageNumber = (context: CanvasRenderingContext2D, page: number, totalPages: number, canvasWidth: number): void => {
  const y = 25;
  const right = canvasWidth - config.offsetRight;

  context.font = "bold 24px 'Inter Variable'";
  const totalStr = `${totalPages}`;
  const totalWidth = context.measureText(totalStr).width;

  context.font = "400 24px 'Inter Variable'";
  const slashStr = '/';
  const slashWidth = context.measureText(slashStr).width;
  const pageStr = `${page}`;
  const pageWidth = context.measureText(pageStr).width;

  context.font = "bold 24px 'Inter Variable'";
  context.fillStyle = '#000000';
  context.fillText(totalStr, right - totalWidth, y);

  context.font = "400 24px 'Inter Variable'";
  context.fillText(slashStr, right - totalWidth - slashWidth, y);
  context.fillText(pageStr, right - totalWidth - slashWidth - pageWidth, y);
};

const addUsernameToCanvas = (context: CanvasRenderingContext2D, username: string): void => {
  context.fillStyle = '#000000';
  context.font = "bold 24px 'Inter Variable'";
  const prefix = `${APP_TITLE}`;
  context.fillText(prefix, config.offsetLeft, 25);
  const prefixWidth = context.measureText(prefix).width;
  context.font = "400 24px 'Inter Variable'";
  context.fillText(` | ${username}`, config.offsetLeft + prefixWidth, 25);
};

// Split categories into two halves at the point where running height crosses half of total.
// Preserves order; does not rebalance across the split.
const splitByHeight = (categories: ExKinkCategory[]): [ExKinkCategory[], ExKinkCategory[]] => {
  const totalHeight = categories.reduce((sum, cat) => sum + calculateCategoryHeight(cat), 0);
  const target = totalHeight / 2;
  let running = 0;
  let splitIdx = categories.length;
  for (let i = 0; i < categories.length; i++) {
    const h = calculateCategoryHeight(categories[i]);
    if (running + h / 2 > target) {
      splitIdx = i;
      break;
    }
    running += h + config.categoryGap;
  }
  return [categories.slice(0, splitIdx), categories.slice(splitIdx)];
};

// Distribute categories across N columns, aiming for even heights, preserving order.
const balanceColumns = (categories: ExKinkCategory[], numCols: number): ExKinkCategory[][] => {
  const columns: ExKinkCategory[][] = new Array(numCols).fill([]).map(() => []);
  if (categories.length === 0) return columns;
  const totalHeight = categories.reduce((sum, cat) => sum + calculateCategoryHeight(cat), 0);
  const targetPerCol = totalHeight / numCols;
  let colIndex = 0;
  let colHeight = 0;
  for (const cat of categories) {
    const catHeight = calculateCategoryHeight(cat);
    if (colHeight + catHeight / 2 > targetPerCol && colIndex + 1 < numCols) {
      colIndex++;
      colHeight = 0;
    }
    colHeight += catHeight + config.categoryGap;
    columns[colIndex].push(cat);
  }
  return columns;
};

const calculateCategoryHeight = (category: ExKinkCategory): number => {
  const titleHeight = category.subcategories.length > 1
    ? config.titleWithSubcategoryHeight
    : config.titleWithoutSubcategoryHeight;

  return titleHeight + (category.kinks.length * config.categoryRowHeight);
};

const drawCategory = (context: CanvasRenderingContext2D, x: number, y: number, category: ExKinkCategory, ratings: Rating[], _categoryWidth: number): void => {
  context.fillStyle = '#000000';
  context.font = 'bold 18px "Inter Variable"';
  context.fillText(category.name, x, y + 5);

  const hasSubtitle = category.subcategories.length > 1;
  if (hasSubtitle) {
    context.font = '12px "Inter Variable"';
    context.fillText(category.subcategories.join(', '), x, y + 20);
  }

  for (let i = 0; i < category.kinks.length; i++) {
    const kink = category.kinks[i];
    const rowY = y + (hasSubtitle ? config.titleWithSubcategoryHeight : config.titleWithoutSubcategoryHeight) + (i * config.categoryRowHeight);

    context.fillStyle = '#000000';
    context.font = '12px "Inter Variable"';
    context.fillText(
      kink.name,
      x + 5 + (category.subcategories.length * 20),
      rowY - 6,
    );

    for (let n = 0; n < category.subcategories.length; n++) {
      const subcategory = category.subcategories[n];
      const rating = ratings.find((r) => r.name === kink.ratings[subcategory]) ?? ratings[0];
      const cx = x + 10 + (n * 20);
      const cy = rowY - 10;

      context.beginPath();
      context.arc(cx, cy, 8, 0, 2 * Math.PI, false);
      context.fillStyle = rating.color;
      context.fill();
      context.strokeStyle = 'rgba(0, 0, 0, .5)';
      context.lineWidth = 1;
      context.stroke();
    }

    if (kink.comment) {
      const textWidth = context.measureText(kink.name).width;
      const iconX = x + 10 + (category.subcategories.length * 20) + textWidth;
      const iconSize = 12;
      const scale = iconSize / 960;
      context.save();
      context.translate(iconX, rowY - 18);
      context.scale(scale, scale);
      const path = new Path2D('M80-80v-720q0-33 23.5-56.5T160-880h640q33 0 56.5 23.5T880-800v480q0 33-23.5 56.5T800-240H240L80-80Zm126-240h594v-480H160v525l46-45Zm-46 0v-480 480Z');
      context.fillStyle = '#000';
      context.fill(path);
      context.restore();
    }
  }
};

const drawCategoryFaceOff = (context: CanvasRenderingContext2D, x: number, y: number, category: ExKinkCategory, ratings: Rating[], categoryWidth: number): void => {
  // Single-subcategory categories render the same as classic
  if (category.subcategories.length <= 1) {
    drawCategory(context, x, y, category, ratings, categoryWidth);
    return;
  }

  // Title — centered
  context.fillStyle = '#000000';
  context.font = 'bold 18px "Inter Variable"';
  const titleWidth = context.measureText(category.name).width;
  context.fillText(category.name, x + (categoryWidth - titleWidth) / 2, y + 5);

  // Separator: title / subcategory labels
  const sep1Y = Math.floor(y + 14) + 0.5;
  context.beginPath();
  context.moveTo(x, sep1Y);
  context.lineTo(x + categoryWidth, sep1Y);
  context.strokeStyle = 'rgba(0, 0, 0, 0.15)';
  context.lineWidth = 1;
  context.stroke();

  // Subcategory labels — left-aligned and right-aligned
  context.font = '12px "Inter Variable"';
  const leftLabel = category.subcategories[0];
  const rightLabel = category.subcategories[1];
  const leftCx = x + 10;
  const rightCx = x + categoryWidth - 10;
  context.fillText(leftLabel, x, y + 32);
  const rightLabelWidth = context.measureText(rightLabel).width;
  context.fillText(rightLabel, x + categoryWidth - rightLabelWidth, y + 32);

  // Separator: subcategory labels / first row
  const sep2Y = Math.floor(y + 40) + 0.5;
  context.beginPath();
  context.moveTo(x, sep2Y);
  context.lineTo(x + categoryWidth, sep2Y);
  context.strokeStyle = 'rgba(0, 0, 0, 0.15)';
  context.lineWidth = 1;
  context.stroke();

  for (let i = 0; i < category.kinks.length; i++) {
    const kink = category.kinks[i];
    const rowY = y + config.titleWithSubcategoryHeight + (i * config.categoryRowHeight);
    const cy = rowY - 10;

    // Left circle (first subcategory)
    const leftRating = ratings.find(r => r.name === kink.ratings[category.subcategories[0]]) as Rating;
    context.beginPath();
    context.arc(leftCx, cy, 8, 0, 2 * Math.PI, false);
    context.fillStyle = leftRating.color;
    context.fill();
    context.strokeStyle = 'rgba(0, 0, 0, .5)';
    context.lineWidth = 1;
    context.stroke();

    // Right circle (second subcategory)
    const rightRating = ratings.find(r => r.name === kink.ratings[category.subcategories[1]]) as Rating;
    context.beginPath();
    context.arc(rightCx, cy, 8, 0, 2 * Math.PI, false);
    context.fillStyle = rightRating.color;
    context.fill();
    context.strokeStyle = 'rgba(0, 0, 0, .5)';
    context.lineWidth = 1;
    context.stroke();

    // Kink name — centered between the two circles
    context.fillStyle = '#000000';
    context.font = '12px "Inter Variable"';
    const textWidth = context.measureText(kink.name).width;
    const centerX = (leftCx + rightCx) / 2;
    context.fillText(kink.name, centerX - textWidth / 2, rowY - 6);

    // Comment icon
    if (kink.comment) {
      const iconX = centerX + textWidth / 2 + 4;
      const iconSize = 12;
      const scale = iconSize / 960;
      context.save();
      context.translate(iconX, rowY - 18);
      context.scale(scale, scale);
      const path = new Path2D('M80-80v-720q0-33 23.5-56.5T160-880h640q33 0 56.5 23.5T880-800v480q0 33-23.5 56.5T800-240H240L80-80Zm126-240h594v-480H160v525l46-45Zm-46 0v-480 480Z');
      context.fillStyle = '#000';
      context.fill(path);
      context.restore();
    }
  }
};

const drawFooter = (context: CanvasRenderingContext2D, canvasWidth: number, canvasHeight: number): void => {
  const footerTop = canvasHeight - config.footerHeight;

  // Border between the legend and the footer
  const lineY = Math.floor(footerTop) + 0.5;
  context.beginPath();
  context.moveTo(-1, lineY);
  context.lineTo(canvasWidth + 1, lineY);
  context.strokeStyle = 'rgba(0, 0, 0, 0.2)';
  context.lineWidth = 1;
  context.stroke();

  const pretty = SITE_URL.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const text = `Create your list at ${pretty}`;
  context.font = '11px "Inter Variable"';
  context.fillStyle = '#000000';
  const textWidth = context.measureText(text).width;
  context.save();
  context.textBaseline = 'middle';
  context.fillText(text, (canvasWidth - textWidth) / 2, footerTop + config.footerHeight / 2);
  context.restore();
};

const drawLegend = (context: CanvasRenderingContext2D, ratings: Rating[], canvasWidth: number, canvasHeight: number): void => {
  const legendPadding = 8;
  const legendTop = canvasHeight - config.legendHeight - legendPadding;
  const legendY = legendTop + legendPadding + 16;

  const lineY = Math.floor(legendTop) + 0.5;
  context.beginPath();
  context.moveTo(-1, lineY);
  context.lineTo(canvasWidth + 1, lineY);
  context.strokeStyle = 'rgba(0, 0, 0, 0.2)';
  context.lineWidth = 1;
  context.stroke();

  const availableWidth = canvasWidth - config.offsetLeft - config.offsetRight;
  const colWidth = availableWidth / ratings.length;
  context.font = '12px "Inter Variable"';
  const circleRadius = 8;
  const gap = 6;

  for (let i = 0; i < ratings.length; i++) {
    const rating = ratings[i];
    const textWidth = context.measureText(rating.name).width;
    const itemWidth = (circleRadius * 2) + gap + textWidth;
    const colCenter = config.offsetLeft + (i * colWidth) + (colWidth / 2);
    const itemLeft = colCenter - (itemWidth / 2);
    const cx = itemLeft + circleRadius;

    context.beginPath();
    context.arc(cx, legendY, circleRadius, 0, 2 * Math.PI, false);
    context.fillStyle = rating.color;
    context.fill();
    context.strokeStyle = 'rgba(0, 0, 0, 0.5)';
    context.lineWidth = 1;
    context.stroke();

    context.fillStyle = '#000000';
    context.fillText(rating.name, cx + circleRadius + gap, legendY + 4);
  }
};
