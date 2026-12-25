export const SHOTS = 4;
export const SHOT_W = 480;
export const SHOT_H = 360;

const PAD = 24;
const GAP = 12;
const FOOTER = 72;

/** Source rect that center-crops sw×sh to the dw:dh aspect, like CSS object-fit: cover. */
export function coverCrop(sw: number, sh: number, dw: number, dh: number) {
  const scale = Math.min(sw / dw, sh / dh);
  const w = dw * scale;
  const h = dh * scale;
  return { x: (sw - w) / 2, y: (sh - h) / 2, w, h };
}

function makeCanvas(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return [canvas, canvas.getContext("2d")!] as const;
}

export function captureShot(video: HTMLVideoElement) {
  const [canvas, ctx] = makeCanvas(SHOT_W, SHOT_H);
  const { x, y, w, h } = coverCrop(video.videoWidth, video.videoHeight, SHOT_W, SHOT_H);
  // Mirrored like the preview, so the photo matches what they saw.
  ctx.translate(SHOT_W, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, x, y, w, h, 0, 0, SHOT_W, SHOT_H);
  return canvas;
}

/** Partner A's upload: their shots stacked in one column, no gaps. */
export function stackShots(shots: HTMLCanvasElement[]) {
  const [canvas, ctx] = makeCanvas(SHOT_W, SHOT_H * shots.length);
  shots.forEach((shot, i) => ctx.drawImage(shot, 0, i * SHOT_H));
  return canvas;
}

/** Final strip: each row is A's shot (left) next to B's shot (right). */
export function composeStrip(aColumn: CanvasImageSource, bShots: HTMLCanvasElement[]) {
  const width = PAD * 2 + SHOT_W * 2 + GAP;
  const height = PAD + SHOTS * SHOT_H + (SHOTS - 1) * GAP + FOOTER;
  const [canvas, ctx] = makeCanvas(width, height);

  ctx.fillStyle = "#fff1f2";
  ctx.fillRect(0, 0, width, height);
  for (let i = 0; i < SHOTS; i++) {
    const y = PAD + i * (SHOT_H + GAP);
    ctx.drawImage(aColumn, 0, i * SHOT_H, SHOT_W, SHOT_H, PAD, y, SHOT_W, SHOT_H);
    ctx.drawImage(bShots[i], PAD + SHOT_W + GAP, y);
  }

  const date = new Date().toLocaleDateString(undefined, { dateStyle: "medium" });
  ctx.fillStyle = "#9f1239";
  ctx.font = "600 28px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`Memory Lane · ${date}`, width / 2, height - FOOTER / 2);
  return canvas;
}

export const toJpeg = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Couldn't encode the photo."))),
      "image/jpeg",
      0.9,
    ),
  );
