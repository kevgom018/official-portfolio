"use client";

import { useEffect, useRef, useState } from "react";

// The machine's perception of Kevin: a LiDAR-style point cloud. Points jitter
// like raw sensor noise and "resolve" — lock to position, brighten toward the
// accent — near the focus. Idle, the focus scans autonomously on a Lissajous
// path; a pointer takes over on contact.
//
// Samples public/portrait.png when present (transparent background), otherwise
// the KG monogram. A portrait is stippled, not just silhouetted: point density
// and brightness follow the photo's tone, and edges (eyes, jaw, folds, the
// outline) get extra points, so the face and clothing read in the cloud.

/** Resolution (px) of the square image the cloud is sampled from. */
const SOURCE = 400;
/** Spacing (source px) between candidate sample positions. */
const GRID = 2;
const MAX_POINTS_FINE = 7000;
const MAX_POINTS_COARSE = 3500;
/**
 * How much of the figure the portrait frame shows, from the top of the head
 * down, as a fraction of its height. 1 = full body; ~0.55 = head to waist;
 * ~0.42 = head, shoulders and crossed arms — tight enough for the face to read.
 */
const PORTRAIT_FRAME = 0.42;
/** Fraction of the frame, at the bottom, over which a cropped figure fades out. */
const PORTRAIT_FADE = 0.18;
/** Neighbourhood radius (source px) for the local-contrast boost. */
const LOCAL_RADIUS = 7;
/** How strongly local contrast is added on top of global tone. */
const DETAIL_BOOST = 1.8;
/** >1 darkens mid-tones so bright skin keeps some gradation. */
const TONE_GAMMA = 1.35;
const FOCUS_LEVELS = 9;
const TONE_BANDS = 4;
const MARGIN = 0.06;

type Particle = {
  tx: number;
  ty: number;
  /** 0–3: how strongly this point is drawn (from the photo's tone). */
  band: number;
  phase: number;
  freq: number;
};

/**
 * Weighted stipple sampling of an RGBA square. Weight per candidate =
 * a floor (so dark areas still show sparsely) + tone + local contrast + rim.
 * `invert` maps dark pixels to dense points, for dark-on-light rendering.
 */
function sampleParticles(
  data: Uint8ClampedArray,
  size: number,
  target: number,
  { invert, fadeBottom }: { invert: boolean; fadeBottom: boolean },
): Particle[] {
  const n = size * size;
  const lum = new Float32Array(n);
  const mask = new Uint8Array(n);
  const hist = new Uint32Array(256);
  let count = 0;
  for (let i = 0; i < n; i++) {
    if (data[i * 4 + 3] <= 120) continue;
    const l =
      0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2];
    lum[i] = l;
    mask[i] = 1;
    hist[l | 0]++;
    count++;
  }
  if (count === 0) return [];

  // Stretch tone between the 4th and 97th luminance percentiles of the figure,
  // so a dim photo still uses the full range.
  const percentile = (p: number) => {
    const goal = p * count;
    let acc = 0;
    for (let b = 0; b < 256; b++) {
      acc += hist[b];
      if (acc >= goal) return b;
    }
    return 255;
  };
  const lo = percentile(0.04);
  const hi = percentile(0.97);
  const flat = hi - lo < 8; // e.g. the monogram: one colour, outline only
  const range = Math.max(hi - lo, 1);

  // Local mean luminance over the figure only (summed-area tables), for an
  // unsharp-mask boost: a face is lit fairly evenly, so global tone alone
  // washes it out. Pushing each pixel away from its neighbourhood mean makes
  // eyes, brows, nostrils and the smile separate from the skin around them.
  const stride = size + 1;
  const sumL = new Float64Array(stride * stride);
  const sumM = new Float64Array(stride * stride);
  for (let y = 0; y < size; y++) {
    let rowL = 0;
    let rowM = 0;
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      rowL += lum[i];
      rowM += mask[i];
      const j = (y + 1) * stride + (x + 1);
      sumL[j] = sumL[j - stride] + rowL;
      sumM[j] = sumM[j - stride] + rowM;
    }
  }
  const localMean = (x: number, y: number) => {
    const x0 = Math.max(0, x - LOCAL_RADIUS);
    const y0 = Math.max(0, y - LOCAL_RADIUS);
    const x1 = Math.min(size, x + LOCAL_RADIUS + 1);
    const y1 = Math.min(size, y + LOCAL_RADIUS + 1);
    const box = (s: Float64Array) =>
      s[y1 * stride + x1] - s[y0 * stride + x1] - s[y1 * stride + x0] + s[y0 * stride + x0];
    const m = box(sumM);
    return m > 0 ? box(sumL) / m : 0;
  };

  const cells: number[] = [];
  const weights: number[] = [];
  const tones: number[] = [];
  for (let y = 1; y < size - 1; y += GRID) {
    for (let x = 1; x < size - 1; x += GRID) {
      const i = y * size + x;
      if (!mask[i]) continue;
      let tone = 1;
      if (!flat) {
        const base = (lum[i] - lo) / range;
        const detail = (lum[i] - localMean(x, y)) / range;
        tone = Math.min(1, Math.max(0, base + DETAIL_BOOST * detail)) ** TONE_GAMMA;
        if (invert) tone = 1 - tone;
      }
      const rim =
        mask[i - 1] & mask[i + 1] & mask[i - size] & mask[i + size] ? 0 : 1;
      const contrast = rim
        ? 0
        : Math.min(
            1,
            Math.hypot(lum[i + 1] - lum[i - 1], lum[i + size] - lum[i - size]) / 48,
          );
      let w = 0.1 + 0.8 * tone + 0.7 * contrast + 0.9 * rim;
      if (fadeBottom) {
        const fade = (size - y) / (size * PORTRAIT_FADE);
        if (fade < 1) w *= Math.max(0, fade) ** 1.5;
      }
      if (w <= 0) continue;
      cells.push(x, y);
      weights.push(w);
      tones.push(Math.max(tone, 0.6 * contrast, rim ? 0.75 : 0));
    }
  }

  // Find the scale that makes the expected number of kept points ≈ target.
  let scale = 1;
  const expected = (s: number) => {
    let e = 0;
    for (const w of weights) e += Math.min(1, w * s);
    return e;
  };
  if (expected(1e6) > target) {
    let a = 0;
    let b = 1;
    while (expected(b) < target) b *= 2;
    for (let k = 0; k < 24; k++) {
      const m = (a + b) / 2;
      if (expected(m) < target) a = m;
      else b = m;
    }
    scale = b;
  } else {
    scale = 1e6;
  }

  const pts: Particle[] = [];
  for (let c = 0; c < weights.length; c++) {
    if (Math.random() >= Math.min(1, weights[c] * scale)) continue;
    pts.push({
      tx: (cells[c * 2] + (Math.random() - 0.5) * GRID) / size,
      ty: (cells[c * 2 + 1] + (Math.random() - 0.5) * GRID) / size,
      band: Math.min(TONE_BANDS - 1, Math.floor(tones[c] * TONE_BANDS)),
      phase: Math.random() * Math.PI * 2,
      freq: 0.6 + Math.random() * 0.9,
    });
  }
  return pts;
}

/**
 * Draw a transparent-background portrait into the square source canvas,
 * framed on the figure: top of the head near the top, centred on the body,
 * showing PORTRAIT_FRAME of its height.
 */
function drawPortrait(c: CanvasRenderingContext2D, img: HTMLImageElement) {
  const probe = document.createElement("canvas");
  const ps = 240 / Math.max(img.width, img.height);
  probe.width = Math.max(1, Math.round(img.width * ps));
  probe.height = Math.max(1, Math.round(img.height * ps));
  const pc = probe.getContext("2d", { willReadFrequently: true });
  if (!pc) return false;
  pc.drawImage(img, 0, 0, probe.width, probe.height);
  const d = pc.getImageData(0, 0, probe.width, probe.height).data;

  let top = Infinity;
  let bottom = -1;
  let left = Infinity;
  let right = -1;
  for (let y = 0; y < probe.height; y++) {
    for (let x = 0; x < probe.width; x++) {
      if (d[(y * probe.width + x) * 4 + 3] > 120) {
        if (y < top) top = y;
        if (y > bottom) bottom = y;
        if (x < left) left = x;
        if (x > right) right = x;
      }
    }
  }
  if (bottom < 0) return false;

  const figH = bottom - top + 1;
  const figW = right - left + 1;
  const side = Math.max(figH * PORTRAIT_FRAME, figW) * 1.06;
  const cropTop = top - side * 0.05;

  // Centre on the figure's horizontal centroid within the framed rows.
  let sx = 0;
  let sn = 0;
  const yEnd = Math.min(probe.height, Math.ceil(cropTop + side));
  for (let y = Math.max(0, Math.floor(cropTop)); y < yEnd; y++) {
    for (let x = 0; x < probe.width; x++) {
      if (d[(y * probe.width + x) * 4 + 3] > 120) {
        sx += x;
        sn++;
      }
    }
  }
  const cx = sn ? sx / sn : (left + right) / 2;
  const cropLeft = cx - side / 2;

  const k = SOURCE / (side / ps); // probe px → image px → source px
  c.drawImage(img, (-cropLeft / ps) * k, (-cropTop / ps) * k, img.width * k, img.height * k);
  return side / figH < 0.98; // true when the figure is cropped (fade it out)
}

export function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const maxPoints = coarse ? MAX_POINTS_COARSE : MAX_POINTS_FINE;

    let raf = 0;
    let running = true;
    let disposed = false;
    let particles: Particle[] = [];
    let W = 0;
    let H = 0;

    // The sampled source, kept so the cloud can be re-stippled on theme change.
    let source: { data: Uint8ClampedArray; photo: boolean; cropped: boolean } | null =
      null;

    const isLight = () =>
      document.documentElement.getAttribute("data-theme") === "light";

    // styles[focusLevel * TONE_BANDS + band]; sizes in the same order.
    let styles: string[] = [];
    let sizes: number[] = [];
    const buildColors = () => {
      const accent = getComputedStyle(document.documentElement)
        .getPropertyValue("--accent")
        .trim()
        .replace("#", "");
      const ar = parseInt(accent.slice(0, 2), 16) || 34;
      const ag = parseInt(accent.slice(2, 4), 16) || 211;
      const ab = parseInt(accent.slice(4, 6), 16) || 238;
      const [dr, dg, db] = isLight() ? [70, 80, 94] : [118, 128, 146];
      styles = [];
      sizes = [];
      for (let l = 0; l < FOCUS_LEVELS; l++) {
        const t = l / (FOCUS_LEVELS - 1);
        const r = Math.round(dr + (ar - dr) * t);
        const g = Math.round(dg + (ag - dg) * t);
        const b = Math.round(db + (ab - db) * t);
        for (let band = 0; band < TONE_BANDS; band++) {
          const tone = band / (TONE_BANDS - 1);
          const alpha = (0.42 + 0.43 * t) * (0.25 + 0.75 * tone);
          styles.push(`rgba(${r},${g},${b},${alpha.toFixed(3)})`);
          // Kept small even when resolved: large dots fill in the dark gaps
          // (eyes, brows, mouth) that make the face legible.
          sizes.push((1.05 + t * 0.55) * (0.75 + 0.4 * tone));
        }
      }
    };

    const restipple = () => {
      if (!source) return;
      particles = sampleParticles(
        source.data,
        SOURCE,
        source.photo ? maxPoints : Math.round(maxPoints * 0.5),
        { invert: source.photo && isLight(), fadeBottom: source.cropped },
      );
    };

    const loadSource = (
      draw: (c: CanvasRenderingContext2D) => boolean | void,
      photo: boolean,
    ) => {
      const off = document.createElement("canvas");
      off.width = SOURCE;
      off.height = SOURCE;
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) return;
      const cropped = draw(octx) === true;
      source = { data: octx.getImageData(0, 0, SOURCE, SOURCE).data, photo, cropped };
      restipple();
      if (reduced) drawStatic();
    };

    const onTheme = () => {
      buildColors();
      restipple();
      if (reduced) drawStatic();
    };
    buildColors();
    const themeObserver = new MutationObserver(onTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = rect.width;
      H = rect.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const sampleMonogram = async () => {
      await document.fonts.ready;
      if (disposed) return;
      const family =
        getComputedStyle(document.documentElement).getPropertyValue("--font-space-grotesk") ||
        "sans-serif";
      loadSource((c) => {
        c.fillStyle = "#fff";
        c.font = `700 ${SOURCE / 2}px ${family}`;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText("KG", SOURCE / 2, SOURCE / 2);
      }, false);
    };

    const img = new Image();
    img.src = "/portrait.png";
    img.onload = () => {
      if (disposed) return;
      loadSource((c) => drawPortrait(c, img), true);
    };
    img.onerror = () => void sampleMonogram();

    let px = -1e4;
    let py = -1e4;
    let lastPointer = -1e4;
    let fx = 0;
    let fy = 0;
    let currentlyLocked = false;

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      px = e.clientX - r.left;
      py = e.clientY - r.top;
      lastPointer = performance.now();
    };
    const host = canvas.parentElement;
    host?.addEventListener("pointermove", onMove, { passive: true });

    const io = new IntersectionObserver(([entry]) => {
      running = entry.isIntersecting;
    });
    io.observe(canvas);

    const t0 = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!running || particles.length === 0 || W === 0) return;
      const t = (now - t0) / 1000;
      const pointerActive = now - lastPointer < 2600;
      const sx = pointerActive ? px : W * (0.5 + 0.36 * Math.sin(t * 0.37));
      const sy = pointerActive ? py : H * (0.5 + 0.32 * Math.sin(t * 0.53 + 1.3));
      fx += (sx - fx) * 0.06;
      fy += (sy - fy) * 0.06;
      if (pointerActive !== currentlyLocked) {
        currentlyLocked = pointerActive;
        setLocked(pointerActive);
      }

      ctx.clearRect(0, 0, W, H);
      const usable = 1 - MARGIN * 2;
      const R = Math.max(W, H) * 0.3;
      const buckets: number[][] = styles.map(() => []);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const bx = (MARGIN + p.tx * usable) * W;
        const by = (MARGIN + p.ty * usable) * H;
        let k = 1 - Math.hypot(bx - fx, by - fy) / R;
        if (k < 0) k = 0;
        k = k * k * (3 - 2 * k);
        const amp = 3 * (1 - k);
        buckets[Math.round(k * (FOCUS_LEVELS - 1)) * TONE_BANDS + p.band].push(
          bx + Math.sin(t * p.freq * 2 + p.phase) * amp,
          by + Math.cos(t * p.freq * 1.7 + p.phase * 1.3) * amp,
        );
      }
      for (let s = 0; s < buckets.length; s++) {
        const b = buckets[s];
        if (b.length === 0) continue;
        ctx.fillStyle = styles[s];
        const size = sizes[s];
        for (let i = 0; i < b.length; i += 2) ctx.fillRect(b[i], b[i + 1], size, size);
      }
    };

    const drawStatic = () => {
      if (disposed || particles.length === 0) return;
      resize();
      ctx.clearRect(0, 0, W, H);
      const usable = 1 - MARGIN * 2;
      const level = 5 * TONE_BANDS;
      for (const p of particles) {
        ctx.fillStyle = styles[level + p.band];
        const size = sizes[level + p.band];
        ctx.fillRect((MARGIN + p.tx * usable) * W, (MARGIN + p.ty * usable) * H, size, size);
      }
    };

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      if (reduced) drawStatic();
    });
    ro.observe(canvas);

    if (!reduced) raf = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      themeObserver.disconnect();
      host?.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div className="relative aspect-square w-full max-w-[520px]">
      <span aria-hidden="true" className="absolute -left-2 -top-2 h-5 w-5 border-l border-t border-accent/60" />
      <span aria-hidden="true" className="absolute -right-2 -top-2 h-5 w-5 border-r border-t border-accent/60" />
      <span aria-hidden="true" className="absolute -bottom-2 -left-2 h-5 w-5 border-b border-l border-accent/60" />
      <span aria-hidden="true" className="absolute -bottom-2 -right-2 h-5 w-5 border-b border-r border-accent/60" />
      <canvas
        ref={canvasRef}
        className="h-full w-full"
        role="img"
        aria-label="Point-cloud rendering, the way a robot's LiDAR would see it"
      />
      <p className="telemetry absolute -bottom-8 left-0 text-fg3" aria-hidden="true">
        perception.self — {locked ? "target locked" : "autonomous scan"}
      </p>
    </div>
  );
}
