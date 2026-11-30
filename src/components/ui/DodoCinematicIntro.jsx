/**
 * DodoCinematicIntro.jsx
 * Single Unified Downward Flow (PixiJS v8 ParticleContainer, high-performance GPU).
 * Zero Bounce, Zero Spring Jump — every particle flows strictly downward (vy > 0).
 *
 * Timeline:
 *   1. (0.0s -> 4.8s) Cinematic serif text fade-in + preload portrait into 2D colorGrid[col][row]
 *   2. (4.8s -> 6.8s) Text dissolves into falling 0/1s (no bounce) + unified rain columns start from y=0
 *   3. (6.8s -> 9.8s) Top-to-Bottom Waterfall Reveal activates portrait colorGrid
 *   4. (9.8s+)        1-to-1 Conservation Waterfall: upper feed -> crisp portrait -> colored bottom erosion + mouse speed-up
 */

import { useEffect, useRef, useState } from 'react';
import {
  Application,
  Container,
  ImageSource,
  Particle,
  ParticleContainer,
  Rectangle,
  Sprite,
  Text,
  TextStyle,
  Texture,
} from 'pixi.js';

const C_BRAND_HEX = '#F472B6';
const C_CTA_BG = '#DB2777';
const C_WHITE_HEX = '#FDF2F8';

const T_TEXT_FADE_START = 0.35;
const T_TEXT_HOLD_END = 4.8;
const T_COLLAPSE_END = 6.8;
const T_REVEAL_END = 9.8;

const FLIP_RATE = 0.01;
const MOUSE_R = 72;
const MOUSE_R_SQ = MOUSE_R * MOUSE_R;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function packRgb(r, g, b) {
  return (clamp(r | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(b | 0, 0, 255);
}

// Boost brightness, contrast & saturation (+18%) for crystal-clear portrait features
function boostColor15(r, g, b) {
  const avg = (r + g + b) / 3;
  const nr = clamp(Math.round((avg + (r - avg) * 1.18) * 1.18), 0, 255);
  const ng = clamp(Math.round((avg + (g - avg) * 1.18) * 1.18), 0, 255);
  const nb = clamp(Math.round((avg + (b - avg) * 1.18) * 1.18), 0, 255);
  return [nr, ng, nb];
}

// ─── Pre-bake thick, crisp '0' and '1' on a single GPU TextureSource ──────────
function createGlyphTextures() {
  const cellW = 36;
  const cellH = 36;
  const canvas = document.createElement('canvas');
  canvas.width = cellW * 2;
  canvas.height = cellH;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 28px ui-monospace, Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('0', cellW * 0.5, cellH * 0.5 + 1);
  ctx.fillText('1', cellW * 1.5, cellH * 0.5 + 1);

  const source = new ImageSource({ resource: canvas });
  const tex0 = new Texture({ source, frame: new Rectangle(0, 0, cellW, cellH) });
  const tex1 = new Texture({ source, frame: new Rectangle(cellW, 0, cellW, cellH) });
  return { tex0, tex1, source };
}

// ─── Sample Phase 1 Text Pixels ───────────────────────────────────────────────
function sampleTextPixels(W, H) {
  const oc = document.createElement('canvas');
  oc.width = W;
  oc.height = H;
  const ctx = oc.getContext('2d');

  const fontSize = Math.max(20, Math.round(W * 0.036));
  ctx.font = `italic ${fontSize}px 'Playfair Display', Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const line1 = 'The only thing in the universe that requires no proof';
  const line2 = 'is just how wonderful you are,';
  const line3 = 'dodo.';
  const lineGap = fontSize * 1.55;
  const startY = H / 2 - lineGap / 2;

  ctx.fillStyle = C_WHITE_HEX;
  ctx.fillText(line1, W / 2, startY);

  const l2w = ctx.measureText(line2).width;
  const spaceW = ctx.measureText(' ').width;
  const l3w = ctx.measureText(line3).width;
  const lineX = W / 2 - (l2w + spaceW + l3w) / 2;

  ctx.textAlign = 'left';
  ctx.fillText(line2, lineX, startY + lineGap);
  ctx.fillStyle = C_BRAND_HEX;
  ctx.fillText(line3, lineX + l2w + spaceW, startY + lineGap);

  const { data } = ctx.getImageData(0, 0, W, H);
  const pixels = [];
  const step = 4;

  for (let py = 0; py < H; py += step) {
    for (let px = 0; px < W; px += step) {
      const idx = (py * W + px) * 4;
      if (data[idx + 3] > 70) {
        pixels.push({
          x: px,
          y: py,
          tint: packRgb(data[idx], data[idx + 1], data[idx + 2]),
        });
      }
    }
  }
  return pixels;
}

// ─── Build Fast 2D colorGrid[col][row] from Portrait ──────────────────────────
function buildPortraitColorGrid(img, W, H, cellSize) {
  const numCols = Math.ceil(W / cellSize);
  const numRows = Math.ceil(H / cellSize);

  const targetH = Math.min(H * 0.68, H - 135);
  const aspect = img ? img.naturalWidth / img.naturalHeight : 1;
  const imgW = Math.round(targetH * aspect);
  const imgH = Math.round(targetH);
  const imgX = Math.round((W - imgW) / 2);
  const imgY = Math.round((H - imgH) / 2 - H * 0.05);

  const oc = document.createElement('canvas');
  oc.width = imgW;
  oc.height = imgH;
  const ctx = oc.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (img) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(imgW / 2, imgH / 2, imgW * 0.48, imgH * 0.48, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(img, 0, 0, imgW, imgH);
    ctx.restore();

    const grad = ctx.createRadialGradient(
      imgW / 2,
      imgH / 2,
      Math.min(imgW, imgH) * 0.34,
      imgW / 2,
      imgH / 2,
      Math.max(imgW, imgH) * 0.50
    );
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,0,0,1)');
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, imgW, imgH);
    ctx.globalCompositeOperation = 'source-over';
  } else {
    const grad = ctx.createRadialGradient(imgW / 2, imgH * 0.45, 10, imgW / 2, imgH * 0.45, imgW * 0.52);
    grad.addColorStop(0, '#F472B6');
    grad.addColorStop(0.55, '#DB2777');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, imgW, imgH);
    ctx.font = `bold ${Math.round(imgW * 0.25)}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFF5FA';
    ctx.fillText('🩷', imgW / 2, imgH * 0.42);
  }

  const { data } = ctx.getImageData(0, 0, imgW, imgH);
  const colorGrid = Array.from({ length: numCols }, () => new Array(numRows).fill(null));
  const colTopY = new Float32Array(numCols).fill(-1);
  const colBottomY = new Float32Array(numCols).fill(-1);
  const colBottomColor = new Uint32Array(numCols).fill(0xf472b6);

  for (let c = 0; c < numCols; c++) {
    const wx = c * cellSize + cellSize * 0.5;
    const ix = Math.floor(wx - imgX);
    if (ix < 0 || ix >= imgW) continue;

    for (let r = 0; r < numRows; r++) {
      const wy = r * cellSize + cellSize * 0.5;
      const iy = Math.floor(wy - imgY);
      if (iy < 0 || iy >= imgH) continue;

      const idx = (iy * imgW + ix) * 4;
      const a = data[idx + 3];
      if (a > 30) {
        const [br, bg, bb] = boostColor15(data[idx], data[idx + 1], data[idx + 2]);
        const packed = packRgb(br, bg, bb);
        colorGrid[c][r] = {
          r: br,
          g: bg,
          b: bb,
          tint: packed,
          alphaFactor: clamp(a / 255, 0.5, 1),
        };
        const yPos = r * cellSize;
        if (colTopY[c] < 0) colTopY[c] = yPos;
        colBottomY[c] = yPos;
        colBottomColor[c] = packed;
      }
    }
  }

  return {
    colorGrid,
    colTopY,
    colBottomY,
    colBottomColor,
    numCols,
    numRows,
    portraitTop: imgY,
    portraitBottom: imgY + imgH,
  };
}

export default function DodoCinematicIntro({ onEnter }) {
  const hostRef = useRef(null);
  const [ctaVisible, setCtaVisible] = useState(false);
  const [skipVisible, setSkipVisible] = useState(false);
  const [ctaFading, setCtaFading] = useState(false);

  const enterRef = useRef(onEnter);
  useEffect(() => {
    enterRef.current = onEnter;
  }, [onEnter]);

  const doEnter = () => {
    setCtaFading(true);
    setTimeout(() => {
      enterRef.current?.();
    }, 700);
  };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    let destroyed = false;
    let appReady = false;
    const app = new Application();

    const W = window.innerWidth;
    const H = window.innerHeight;
    const mouse = { x: -9999, y: -9999 };

    const onMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    window.addEventListener('mousemove', onMouseMove);

    const skipTimer = setTimeout(() => setSkipVisible(true), 3000);

    const loadPortrait = (src) =>
      new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });

    (async () => {
      await app.init({
        width: W,
        height: H,
        backgroundColor: 0x000000,
        preference: 'webgpu',
        powerPreference: 'high-performance',
        resolution: Math.min(window.devicePixelRatio || 1, 2),
        autoDensity: true,
        antialias: true,
      });

      if (destroyed) {
        app.destroy(true, { children: true, texture: true });
        return;
      }

      appReady = true;
      app.canvas.style.display = 'block';
      app.canvas.style.width = '100%';
      app.canvas.style.height = '100%';
      host.appendChild(app.canvas);

      const { tex0, tex1 } = createGlyphTextures();

      // Single unified ParticleContainer + Phase 1 text layer
      const streamContainer = new ParticleContainer({
        dynamicProperties: { position: true, color: true, vertex: false, rotation: false },
      });
      const textLayer = new Container();

      app.stage.addChild(streamContainer);
      app.stage.addChild(textLayer);

      // ── Phase 1 PIXI.Text ───────────────────────────────────────────────
      const fontSize = Math.max(20, Math.round(W * 0.036));
      const lineGap = fontSize * 1.55;
      const startY = H / 2 - lineGap / 2;

      const whiteStyle = new TextStyle({
        fontFamily: "'Playfair Display', Georgia, serif",
        fontStyle: 'italic',
        fontSize,
        fill: C_WHITE_HEX,
      });
      const pinkStyle = new TextStyle({
        fontFamily: "'Playfair Display', Georgia, serif",
        fontStyle: 'italic',
        fontSize,
        fill: C_BRAND_HEX,
        dropShadow: {
          color: '#FBCFE8',
          blur: 16,
          distance: 0,
          alpha: 0.9,
        },
      });

      const tLine1 = new Text({
        text: 'The only thing in the universe that requires no proof',
        style: whiteStyle,
      });
      tLine1.anchor.set(0.5);
      tLine1.position.set(W / 2, startY);

      const tLine2 = new Text({ text: 'is just how wonderful you are, ', style: whiteStyle });
      const tLine3 = new Text({ text: 'dodo.', style: pinkStyle });
      const totalL2 = tLine2.width + tLine3.width;
      tLine2.anchor.set(0, 0.5);
      tLine3.anchor.set(0, 0.5);
      tLine2.position.set(W / 2 - totalL2 / 2, startY + lineGap);
      tLine3.position.set(W / 2 - totalL2 / 2 + tLine2.width, startY + lineGap);

      textLayer.alpha = 0;
      textLayer.addChild(tLine1, tLine2, tLine3);

      // ── Preload Portrait into 2D colorGrid[col][row] ────────────────────
      const textPixels = sampleTextPixels(W, H);
      const [mainImg, jpgImg, pngImg] = await Promise.all([
        loadPortrait('/image.png'),
        loadPortrait('/dodo-portrait.jpg'),
        loadPortrait('/dodo-portrait.png'),
      ]);

      if (destroyed) return;

      const portraitImg = mainImg || jpgImg || pngImg;
      const cellSize = 3;
      const gridData = buildPortraitColorGrid(portraitImg, W, H, cellSize);
      const {
        colorGrid,
        colTopY,
        colBottomY,
        numCols,
        numRows,
        portraitTop,
        portraitBottom,
      } = gridData;

      // Soft circular pink glow behind portrait
      const glowSize = Math.round(Math.min(W, H) * 0.85);
      const glowCanvas = document.createElement('canvas');
      glowCanvas.width = glowSize;
      glowCanvas.height = glowSize;
      const gCtx = glowCanvas.getContext('2d');
      const gGrad = gCtx.createRadialGradient(
        glowSize / 2,
        glowSize / 2,
        glowSize * 0.12,
        glowSize / 2,
        glowSize / 2,
        glowSize * 0.5
      );
      gGrad.addColorStop(0, 'rgba(244, 114, 182, 0.16)');
      gGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      gCtx.fillStyle = gGrad;
      gCtx.fillRect(0, 0, glowSize, glowSize);
      const glowSprite = new Sprite(Texture.from(glowCanvas));
      glowSprite.anchor.set(0.5);
      glowSprite.position.set(W / 2, (portraitTop + portraitBottom) / 2);
      glowSprite.alpha = 0;
      app.stage.addChildAt(glowSprite, 0);

      // ── Build Text-Dissolve Particles (Phase 2 downward-only stream) ────
      const textDrops = [];
      for (let i = 0; i < textPixels.length; i++) {
        const tp = textPixels[i];
        const bit = Math.random() < 0.5 ? 0 : 1;
        const sprite = new Particle({
          texture: bit === 0 ? tex0 : tex1,
          x: tp.x,
          y: tp.y,
          scaleX: 0.16,
          scaleY: 0.16,
          tint: tp.tint,
          alpha: 0,
        });
        streamContainer.addParticle(sprite);
        textDrops.push({
          sprite,
          y: tp.y,
          vy: 70 + Math.random() * 140,
          delay: Math.random() * 0.45,
          active: true,
        });
      }

      // ── Build Unified Rain Stream (covers entire screen, vy > 0) ────────
      const streamParticles = [];
      const glyphScale = 0.17;
      const rainScale = 0.30;

      for (let c = 0; c < numCols; c += 2) {
        const colX = c * cellSize;
        const colBaseSpeed = 135 + Math.random() * 145;
        const colPink = Math.random() < 0.62;
        const colPhaseOffset = Math.random() * cellSize * 4;

        for (let r = 0; r < numRows; r += 3) {
          const startYPos = r * cellSize + colPhaseOffset;
          const bit = Math.random() < 0.5 ? 0 : 1;
          const rainTint = colPink ? 0xf472b6 : 0xfdf2f8;
          const rainAlpha = colPink ? 0.44 : 0.26;

          const sprite = new Particle({
            texture: bit === 0 ? tex0 : tex1,
            x: colX,
            y: startYPos,
            scaleX: rainScale,
            scaleY: rainScale,
            tint: rainTint,
            alpha: 0,
          });
          streamContainer.addParticle(sprite);

          streamParticles.push({
            sprite,
            c,
            x: colX,
            y: startYPos,
            vy: colBaseSpeed,
            colBaseSpeed,
            rainTint,
            rainAlpha,
            erodeTint: rainTint,
            hasErodedColor: false,
          });
        }
      }

      // ── Build Complete Portrait Grid Particles (100% full face first!) ─
      const portraitParticles = [];
      for (let c = 0; c < numCols; c++) {
        if (colBottomY[c] < 0) continue;
        const wx = c * cellSize;
        for (let r = 0; r < numRows; r++) {
          const cell = colorGrid[c][r];
          if (!cell) continue;
          const wy = r * cellSize;
          const bit = Math.random() < 0.5 ? 0 : 1;
          const sprite = new Particle({
            texture: bit === 0 ? tex0 : tex1,
            x: wx,
            y: wy,
            scaleX: glyphScale,
            scaleY: glyphScale,
            tint: cell.tint,
            alpha: 0,
          });
          streamContainer.addParticle(sprite);

          portraitParticles.push({
            sprite,
            c,
            r,
            tx: wx,
            ty: wy,
            y: wy,
            vy: 0,
            cell,
            dropping: false,
            dropDelay: Math.random() * 4.5,
          });
        }
      }

      // ── Single Continuous Ticker (60+ FPS, vy > 0 ALWAYS) ───────────────
      let elapsed = 0;
      let ctaShown = false;

      app.ticker.add((ticker) => {
        if (destroyed) return;
        const dt = Math.min(ticker.deltaMS / 1000, 0.05);
        elapsed += dt;

        // ── PHASE 1 (0 -> 4.8s): Cinematic Text ──────────────────────────
        if (elapsed < T_TEXT_HOLD_END) {
          const ft = elapsed - T_TEXT_FADE_START;
          textLayer.alpha = ft <= 0 ? 0 : clamp(ft / 1.6, 0, 1);
          return;
        }

        if (textLayer.visible) {
          textLayer.visible = false;
        }

        // ── PHASE 2+ Text Pixels Dissolve Downward (NO Bounce) ───────────
        const sinceCollapse = elapsed - T_TEXT_HOLD_END;
        for (let i = 0; i < textDrops.length; i++) {
          const td = textDrops[i];
          if (!td.active) continue;
          if (sinceCollapse < td.delay) {
            td.sprite.alpha = 1;
            continue;
          }
          td.vy += 260 * dt;
          td.y += td.vy * dt;
          td.sprite.y = td.y;
          td.sprite.alpha = clamp(1 - (td.y - H * 0.5) / (H * 0.55), 0, 1);
          if (td.y > H + 20) {
            td.sprite.alpha = 0;
            td.active = false;
          }
        }

        // ── PHASE 2 / 3 / 4: Unified Downward Rain Stream ────────────────
        const streamFadeIn = clamp(sinceCollapse / 1.2, 0, 1);
        const revealFrac =
          elapsed < T_COLLAPSE_END
            ? 0
            : clamp((elapsed - T_COLLAPSE_END) / (T_REVEAL_END - T_COLLAPSE_END), 0, 1);

        const revealY = lerp(portraitTop - 10, portraitBottom + 10, revealFrac);
        const isPhase4 = elapsed >= T_REVEAL_END;

        if (isPhase4 && !ctaShown) {
          ctaShown = true;
          setCtaVisible(true);
        }
        glowSprite.alpha = lerp(glowSprite.alpha, revealFrac > 0.2 ? 1 : 0, 0.05);

        const mx = mouse.x;
        const my = mouse.y;

        // 1) Update background/overlay rain stream (uniform pink & soft white outside portrait)
        for (let i = 0; i < streamParticles.length; i++) {
          const p = streamParticles[i];
          let mouseBoost = 0;
          if (mx > -500) {
            const dx = p.x - mx;
            const dy = p.y - my;
            const dSq = dx * dx + dy * dy;
            if (dSq < MOUSE_R_SQ) {
              mouseBoost = (1 - Math.sqrt(dSq) / MOUSE_R) * 240;
            }
          }

          p.vy = lerp(p.vy, p.colBaseSpeed + mouseBoost, 0.14);
          p.y += p.vy * dt;

          const row = Math.floor(p.y / cellSize);
          const hasPortrait = p.c < numCols && colBottomY[p.c] >= 0;
          const cell =
            hasPortrait && row >= 0 && row < numRows ? colorGrid[p.c][row] : null;
          const colTop = hasPortrait ? colTopY[p.c] : -1;
          const colBot = hasPortrait ? colBottomY[p.c] : -1;

          if (cell && p.y >= colTop && p.y <= colBot && p.y <= revealY) {
            // Inside circular portrait: subtle rain luminance head
            p.sprite.tint = 0xfff5fa;
            p.sprite.alpha = 0.65 * cell.alphaFactor * streamFadeIn;
          } else {
            // Outside circular portrait (top, sides, and bottom): uniform pink & soft white rain
            p.sprite.tint = p.rainTint;
            p.sprite.alpha = p.rainAlpha * streamFadeIn;
          }

          if (p.y > H + cellSize) {
            p.y -= H + cellSize * 2;
            p.vy = p.colBaseSpeed;
          }
          p.sprite.y = p.y;

          if (Math.random() < FLIP_RATE * 1.5) {
            p.sprite.texture = Math.random() < 0.5 ? tex0 : tex1;
          }
        }

        // 2) Update Complete Portrait Grid (drawn 100% first, then gently drops & refills 1-to-1)
        for (let i = 0; i < portraitParticles.length; i++) {
          const pp = portraitParticles[i];
          if (pp.ty > revealY) {
            pp.sprite.alpha = 0;
            continue;
          }

          // In Phase 3, fade in smoothly from top to bottom until 100% complete
          if (!isPhase4) {
            const rowFade = clamp((revealY - pp.ty) / 36, 0, 1);
            pp.sprite.y = pp.ty;
            pp.sprite.tint = pp.cell.tint;
            pp.sprite.alpha = rowFade * 0.96 * pp.cell.alphaFactor;
            continue;
          }

          // In Phase 4: keep portrait crisp inside circular contour, with mouse repel & live 0/1 flip
          let mouseHit = false;
          if (mx > -500) {
            const dx = pp.tx - mx;
            const dy = pp.ty - my;
            if (dx * dx + dy * dy < MOUSE_R_SQ) mouseHit = true;
          }

          pp.sprite.y = mouseHit ? pp.ty + 6 : pp.ty;
          pp.sprite.tint = mouseHit ? 0xfff5fa : pp.cell.tint;
          pp.sprite.alpha = (mouseHit ? 1.0 : 0.96) * pp.cell.alphaFactor;

          if (Math.random() < FLIP_RATE) {
            pp.sprite.texture = Math.random() < 0.5 ? tex0 : tex1;
          }
        }
      });
    })();

    return () => {
      destroyed = true;
      window.removeEventListener('mousemove', onMouseMove);
      clearTimeout(skipTimer);
      if (appReady) {
        app.destroy(true, { children: true, texture: true });
      }
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-[9999] overflow-hidden bg-black"
      style={{ width: '100vw', height: '100vh' }}
    >
      {/* PixiJS GPU Canvas Host */}
      <div ref={hostRef} className="absolute inset-0 h-full w-full" />

      {/* Readyyyy! CTA Button */}
      {ctaVisible && (
        <div
          style={{
            position: 'absolute',
            bottom: '6%',
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            opacity: ctaFading ? 0 : 1,
            transition: 'opacity 0.7s ease',
            pointerEvents: ctaFading ? 'none' : 'auto',
          }}
        >
          <button
            type="button"
            onClick={doEnter}
            style={{
              backgroundColor: C_CTA_BG,
              color: '#FFFFFF',
              border: `2px solid ${C_BRAND_HEX}`,
              borderRadius: '12px',
              padding: '0.75rem 2.5rem',
              fontSize: 'clamp(0.95rem, 1.8vw, 1.15rem)',
              fontWeight: '800',
              letterSpacing: '0.05em',
              cursor: 'pointer',
              boxShadow: '0 0 24px 6px rgba(244,114,182,0.45)',
              fontFamily: 'inherit',
              transition: 'box-shadow 0.2s, transform 0.15s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = '0 0 38px 10px rgba(244,114,182,0.75)';
              e.currentTarget.style.transform = 'scale(1.04)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = '0 0 24px 6px rgba(244,114,182,0.45)';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            Readyyyy!
          </button>
        </div>
      )}

      {/* Skip Button (appears after 3s) */}
      {skipVisible && !ctaFading && (
        <button
          type="button"
          onClick={doEnter}
          style={{
            position: 'absolute',
            top: '1.5rem',
            right: '1.5rem',
            backgroundColor: 'transparent',
            border: 'none',
            color: 'rgba(253,242,248,0.55)',
            fontSize: 'clamp(0.75rem, 1.4vw, 0.9rem)',
            cursor: 'pointer',
            letterSpacing: '0.08em',
            fontFamily: 'inherit',
            padding: '6px 10px',
            transition: 'color 0.2s',
            direction: 'ltr',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'rgba(253,242,248,0.9)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'rgba(253,242,248,0.55)';
          }}
        >
          تخطي ⏭
        </button>
      )}
    </div>
  );
}
