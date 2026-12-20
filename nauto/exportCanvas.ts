import type { CanvasLayer, DesignProject, ShapeVariant } from '../types/studio';
import { jsPDF } from 'jspdf';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawShapeOnCanvas(
  ctx: CanvasRenderingContext2D,
  variant: ShapeVariant,
  w: number,
  h: number,
  fill: string,
  stroke: string,
  strokeWidth: number,
  borderRadius = 0
) {
  ctx.save();
  ctx.fillStyle = fill === 'none' ? 'transparent' : fill;
  ctx.strokeStyle = stroke === 'none' ? 'transparent' : stroke;
  ctx.lineWidth = strokeWidth;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const cx = w / 2;
  const cy = h / 2;
  const r = Math.min(w, h) / 2 - strokeWidth;

  switch (variant) {
    case 'rect':
      drawRoundedRect(ctx, strokeWidth / 2, strokeWidth / 2, w - strokeWidth, h - strokeWidth, borderRadius);
      if (fill !== 'none') ctx.fill();
      if (stroke !== 'none' && strokeWidth > 0) ctx.stroke();
      break;
    case 'circle':
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(4, r), 0, Math.PI * 2);
      if (fill !== 'none') ctx.fill();
      if (stroke !== 'none' && strokeWidth > 0) ctx.stroke();
      break;
    case 'ring':
      ctx.strokeStyle = stroke !== 'none' ? stroke : fill;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(4, r), 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha *= 0.4;
      ctx.lineWidth = Math.max(1, strokeWidth * 0.4);
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(4, r * 0.78), 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'line':
      ctx.fillStyle = fill !== 'none' ? fill : stroke;
      drawRoundedRect(ctx, 0, 0, w, h, h / 2);
      ctx.fill();
      break;
    case 'triangle':
      ctx.beginPath();
      ctx.moveTo(cx, strokeWidth);
      ctx.lineTo(w - strokeWidth, h - strokeWidth);
      ctx.lineTo(strokeWidth, h - strokeWidth);
      ctx.closePath();
      if (fill !== 'none') ctx.fill();
      if (stroke !== 'none' && strokeWidth > 0) ctx.stroke();
      break;
    case 'chakra-seal': {
      const col = stroke !== 'none' ? stroke : fill;
      ctx.strokeStyle = col;
      ctx.fillStyle = col;
      ctx.setLineDash([r * 0.35, r * 0.14]);
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(4, r * 0.96), 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha *= 0.85;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(4, r * 0.7), 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(3, r * 0.12), 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'ripple-rings': {
      const col = stroke !== 'none' ? stroke : fill;
      ctx.strokeStyle = col;
      ctx.fillStyle = col;
      [0.95, 0.74, 0.53, 0.32].forEach((f, i) => {
        ctx.lineWidth = i === 0 ? Math.max(2, strokeWidth) : 1.8;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(3, r * f), 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(3, r * 0.12), 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'shuriken': {
      const s = Math.min(w, h);
      const ox = (w - s) / 2;
      const oy = (h - s) / 2;
      const p = (v: number) => v / 120 * s;
      ctx.beginPath();
      ctx.moveTo(ox + p(60), oy + p(6));
      ctx.lineTo(ox + p(72), oy + p(48));
      ctx.lineTo(ox + p(114), oy + p(60));
      ctx.lineTo(ox + p(72), oy + p(72));
      ctx.lineTo(ox + p(60), oy + p(114));
      ctx.lineTo(ox + p(48), oy + p(72));
      ctx.lineTo(ox + p(6), oy + p(60));
      ctx.lineTo(ox + p(48), oy + p(48));
      ctx.closePath();
      if (fill !== 'none') ctx.fill();
      if (stroke !== 'none' && strokeWidth > 0) ctx.stroke();
      ctx.fillStyle = '#08090F';
      ctx.beginPath();
      ctx.arc(cx, cy, p(11), 0, Math.PI * 2);
      ctx.fill();
      if (stroke !== 'none' && strokeWidth > 0) ctx.stroke();
      break;
    }
    case 'crimson-cloud': {
      const sx = w / 160;
      const sy = h / 100;
      ctx.scale(sx, sy);
      ctx.beginPath();
      ctx.moveTo(34, 68);
      ctx.bezierCurveTo(16, 68, 12, 48, 28, 42);
      ctx.bezierCurveTo(26, 24, 52, 14, 68, 28);
      ctx.bezierCurveTo(82, 8, 122, 14, 126, 38);
      ctx.bezierCurveTo(148, 38, 152, 68, 130, 70);
      ctx.closePath();
      if (fill !== 'none') ctx.fill();
      if (stroke !== 'none' && strokeWidth > 0) ctx.stroke();
      break;
    }
    case 'speech-bubble': {
      const sx = w / 160;
      const sy = h / 100;
      ctx.scale(sx, sy);
      ctx.beginPath();
      ctx.moveTo(16, 12);
      ctx.lineTo(144, 12);
      ctx.quadraticCurveTo(152, 12, 152, 20);
      ctx.lineTo(152, 68);
      ctx.quadraticCurveTo(152, 76, 144, 76);
      ctx.lineTo(66, 76);
      ctx.lineTo(36, 94);
      ctx.lineTo(46, 76);
      ctx.lineTo(16, 76);
      ctx.quadraticCurveTo(8, 76, 8, 68);
      ctx.lineTo(8, 20);
      ctx.quadraticCurveTo(8, 12, 16, 12);
      ctx.closePath();
      if (fill !== 'none') ctx.fill();
      if (stroke !== 'none' && strokeWidth > 0) ctx.stroke();
      break;
    }
    default: {
      // kunai, eye-motif, scroll-bar fallback
      ctx.strokeStyle = stroke !== 'none' ? stroke : fill;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(4, r * 0.85), 0, Math.PI * 2);
      if (fill !== 'none') ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(2, r * 0.2), 0, Math.PI * 2);
      ctx.fillStyle = stroke !== 'none' ? stroke : fill;
      ctx.fill();
      break;
    }
  }
  ctx.restore();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const imgRatio = img.width / img.height;
  const targetRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > targetRatio) {
    sw = img.height * targetRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / targetRatio;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

export async function renderProjectToCanvas(
  project: DesignProject,
  scale = 1
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(project.width * scale);
  canvas.height = Math.round(project.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Unable to initialize canvas context.');

  ctx.scale(scale, scale);

  // 1. Background
  const bg = project.background;
  if (bg.type === 'solid') {
    ctx.fillStyle = bg.color;
    ctx.fillRect(0, 0, project.width, project.height);
  } else if (bg.type === 'gradient') {
    const angle = ((bg.gradientAngle ?? 135) * Math.PI) / 180;
    const x1 = project.width / 2 - Math.cos(angle) * (project.width / 2);
    const y1 = project.height / 2 - Math.sin(angle) * (project.height / 2);
    const x2 = project.width / 2 + Math.cos(angle) * (project.width / 2);
    const y2 = project.height / 2 + Math.sin(angle) * (project.height / 2);
    const grad = ctx.createLinearGradient(x1, y1, x2, y2);
    grad.addColorStop(0, bg.gradientFrom || bg.color);
    grad.addColorStop(1, bg.gradientTo || '#FF7A18');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, project.width, project.height);
  } else if (bg.type === 'image' && bg.imageSrc) {
    ctx.fillStyle = bg.color || '#08090F';
    ctx.fillRect(0, 0, project.width, project.height);
    try {
      const img = await loadImage(bg.imageSrc);
      drawCoverImage(ctx, img, 0, 0, project.width, project.height);
    } catch {
      // Keep solid fallback if image unavailable
    }
    if (bg.overlayOpacity && bg.overlayOpacity > 0) {
      ctx.fillStyle = `rgba(8, 9, 15, ${bg.overlayOpacity})`;
      ctx.fillRect(0, 0, project.width, project.height);
    }
  }

  // 2. Chakra aura glow behind layers
  const fx = project.effects;
  if (fx.auraIntensity > 0) {
    const posMap = {
      center: [0.5, 0.5],
      top: [0.5, 0.2],
      bottom: [0.5, 0.8],
      left: [0.22, 0.5],
      right: [0.78, 0.5],
    };
    const [px, py] = posMap[fx.auraPosition];
    const gx = project.width * px;
    const gy = project.height * py;
    const rad = Math.max(project.width, project.height) * 0.55;
    const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, rad);
    grad.addColorStop(0, hexToRgba(fx.auraColor, fx.auraIntensity * 0.65));
    grad.addColorStop(1, hexToRgba(fx.auraColor, 0));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, project.width, project.height);
  }

  // 3. Speed lines overlay
  if (fx.speedLines > 0) {
    ctx.save();
    ctx.strokeStyle = `rgba(255,255,255,${fx.speedLines * 0.26})`;
    ctx.lineWidth = 2;
    const cx = project.width / 2;
    const cy = project.height / 2;
    const maxR = Math.hypot(project.width, project.height) * 0.65;
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      const startR = maxR * (0.42 + (i % 5) * 0.06);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * startR, cy + Math.sin(a) * startR);
      ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 4. Layers
  for (const layer of project.layers) {
    if (layer.hidden) continue;
    await drawLayer(ctx, layer);
  }

  // 5. Light leak
  if (fx.lightLeak > 0) {
    const leak = ctx.createLinearGradient(0, 0, project.width, project.height);
    leak.addColorStop(0, `rgba(255, 122, 24, ${fx.lightLeak * 0.35})`);
    leak.addColorStop(0.5, 'rgba(255, 122, 24, 0)');
    leak.addColorStop(1, `rgba(56, 189, 248, ${fx.lightLeak * 0.22})`);
    ctx.fillStyle = leak;
    ctx.fillRect(0, 0, project.width, project.height);
  }

  // 6. Vignette
  if (fx.vignette > 0) {
    const vig = ctx.createRadialGradient(
      project.width / 2,
      project.height / 2,
      Math.min(project.width, project.height) * 0.3,
      project.width / 2,
      project.height / 2,
      Math.max(project.width, project.height) * 0.72
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, `rgba(4,5,10,${Math.min(0.88, fx.vignette * 0.85)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, project.width, project.height);
  }

  return canvas;
}

async function drawLayer(ctx: CanvasRenderingContext2D, layer: CanvasLayer) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, layer.opacity));
  const cx = layer.x + layer.width / 2;
  const cy = layer.y + layer.height / 2;
  ctx.translate(cx, cy);
  ctx.rotate((layer.rotation * Math.PI) / 180);
  ctx.translate(-layer.width / 2, -layer.height / 2);

  if (layer.shadowBlur && layer.shadowBlur > 0) {
    ctx.shadowColor = layer.shadowColor || 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = layer.shadowBlur;
    ctx.shadowOffsetX = layer.shadowOffsetX || 0;
    ctx.shadowOffsetY = layer.shadowOffsetY || 0;
  }

  if (layer.type === 'image' && layer.src) {
    try {
      const img = await loadImage(layer.src);
      if (layer.filter) {
        ctx.filter = `brightness(${layer.filter.brightness}) contrast(${layer.filter.contrast}) saturate(${layer.filter.saturate}) blur(${layer.filter.blur}px) grayscale(${layer.filter.grayscale})`;
      }
      if (layer.borderRadius && layer.borderRadius > 0) {
        drawRoundedRect(ctx, 0, 0, layer.width, layer.height, layer.borderRadius);
        ctx.clip();
      }
      drawCoverImage(ctx, img, 0, 0, layer.width, layer.height);
    } catch {
      // skip broken image cleanly
    }
  } else if ((layer.type === 'shape' || layer.type === 'sticker') && layer.shape) {
    drawShapeOnCanvas(
      ctx,
      layer.shape,
      layer.width,
      layer.height,
      layer.fill || 'none',
      layer.stroke || 'none',
      layer.strokeWidth ?? 2,
      layer.borderRadius ?? 0
    );
  } else if (layer.type === 'text' && layer.text) {
    const fontSize = layer.fontSize || 48;
    const fontWeight = layer.fontWeight || 700;
    const fontFamily = layer.fontFamily || '"Archivo", sans-serif';
    ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
    ctx.textBaseline = 'top';
    const align = layer.textAlign || 'left';
    ctx.textAlign = align;

    const lines = layer.text.split('\n');
    const lineH = fontSize * (layer.lineHeight || 1.15);
    const tx = align === 'center' ? layer.width / 2 : align === 'right' ? layer.width : 0;

    if (layer.textEffect === 'neon') {
      ctx.shadowColor = layer.shadowColor || layer.color || '#38BDF8';
      ctx.shadowBlur = 24;
    } else if (layer.textEffect === 'fire') {
      ctx.shadowColor = '#FF7A18';
      ctx.shadowBlur = 22;
    } else if (layer.textEffect === 'lightning') {
      ctx.shadowColor = '#38BDF8';
      ctx.shadowBlur = 24;
    }

    if (layer.textEffect === 'gradient') {
      const grad = ctx.createLinearGradient(0, 0, layer.width, layer.height);
      grad.addColorStop(0, '#F8FAFC');
      grad.addColorStop(0.5, '#C4B5FD');
      grad.addColorStop(1, '#FF7A18');
      ctx.fillStyle = grad;
    } else if (layer.textEffect === 'metallic') {
      const grad = ctx.createLinearGradient(0, 0, 0, layer.height);
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.5, '#94A3B8');
      grad.addColorStop(1, '#F8FAFC');
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = layer.color || '#F8FAFC';
    }

    lines.forEach((line, idx) => {
      const yPos = idx * lineH;
      if (layer.textEffect === '3d') {
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,0.72)';
        ctx.fillText(line, tx + 6, yPos + 6);
        ctx.restore();
      }
      if (layer.textEffect === 'outline') {
        ctx.strokeStyle = layer.color || '#08090F';
        ctx.lineWidth = Math.max(2, fontSize * 0.045);
        ctx.strokeText(line, tx, yPos);
      } else {
        ctx.fillText(line, tx, yPos);
      }
    });
  }

  ctx.restore();
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(255,122,24,${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export async function exportProjectFile(
  project: DesignProject,
  format: 'PNG' | 'JPG' | 'PDF',
  quality = 0.92,
  scale = 1
): Promise<void> {
  const canvas = await renderProjectToCanvas(project, scale);
  const safeName = (project.title || 'shinobi-design')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-');

  if (format === 'PDF') {
    const orientation = project.width >= project.height ? 'landscape' : 'portrait';
    const pdf = new jsPDF({
      orientation,
      unit: 'px',
      format: [project.width, project.height],
    });
    const imgData = canvas.toDataURL('image/jpeg', quality);
    pdf.addImage(imgData, 'JPEG', 0, 0, project.width, project.height);
    pdf.save(`${safeName}.pdf`);
    return;
  }

  const mime = format === 'JPG' ? 'image/jpeg' : 'image/png';
  const dataUrl = canvas.toDataURL(mime, quality);
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `${safeName}.${format.toLowerCase()}`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
