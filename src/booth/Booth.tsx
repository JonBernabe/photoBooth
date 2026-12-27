import { useEffect, useRef, useState } from "react";
import { SHOTS, captureShot } from "./strip";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function cameraError(e: unknown) {
  const name = e instanceof DOMException ? e.name : "";
  if (name === "NotAllowedError") return "Camera access was blocked. Allow it in your browser's site settings, then reload.";
  if (name === "NotFoundError") return "No camera was found on this device.";
  if (name === "NotReadableError") return "Your camera is being used by another app. Close it and reload.";
  return "Couldn't start the camera. Reload and try again.";
}

/** Camera preview + countdown; calls onDone with SHOTS captured frames. */
export default function Booth({ onDone }: { onDone: (shots: HTMLCanvasElement[]) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shooting, setShooting] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const [taken, setTaken] = useState(0);
  // getUserMedia only exists on HTTPS or localhost.
  const unsupported = !navigator.mediaDevices?.getUserMedia;

  useEffect(() => {
    if (unsupported) return;
    let stream: MediaStream | undefined;
    let cancelled = false;
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 } }, audio: false })
      .then((s) => {
        stream = s;
        if (cancelled) s.getTracks().forEach((t) => t.stop());
        else if (videoRef.current) videoRef.current.srcObject = s;
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(cameraError(e));
      });
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [unsupported]);

  async function shoot() {
    setShooting(true);
    const shots: HTMLCanvasElement[] = [];
    for (let i = 0; i < SHOTS; i++) {
      for (let n = 3; n > 0; n--) {
        setCount(n);
        await sleep(1000);
      }
      setCount(null);
      const video = videoRef.current;
      if (!video) return; // left the page mid-shoot
      shots.push(captureShot(video));
      setTaken(i + 1);
      await sleep(600);
    }
    setShooting(false);
    setTaken(0);
    onDone(shots);
  }

  if (unsupported || error) {
    return (
      <p role="alert" className="notice">
        {error ?? "This browser can't use the camera here. Open the page over HTTPS."}
      </p>
    );
  }

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-5">
      <div className="camera-frame w-full">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          aria-label="Camera preview"
          onPlaying={() => setReady(true)}
          className="aspect-4/3 w-full -scale-x-100 object-cover"
        />
        {count !== null && (
          <span
            aria-hidden
            className="absolute inset-0 m-auto flex size-28 items-center justify-center rounded-full border border-ivory/70 bg-espresso/30 font-serif text-7xl text-ivory lining-nums backdrop-blur-[2px] sm:size-36 sm:text-8xl"
          >
            {count}
          </span>
        )}
        {taken > 0 && (
          // key remounts it per shot so the flash replays
          <span key={taken} aria-hidden className="absolute inset-0 rounded-[3px] bg-paper animate-flash motion-reduce:hidden" />
        )}
      </div>
      {/* hidden from screen readers: the status line below already announces progress */}
      <div aria-hidden className="flex gap-2">
        {Array.from({ length: SHOTS }, (_, i) => (
          <span
            key={i}
            className={`h-4 w-6 rounded-[2px] border transition-colors duration-300 ${i < taken ? "border-burgundy bg-burgundy" : "border-burgundy/40"}`}
          />
        ))}
      </div>
      <p aria-live="polite" className="font-serif text-lg text-espresso/75 italic">
        {shooting ? `Photo ${Math.min(taken + 1, SHOTS)} of ${SHOTS}${count ? ` in ${count}…` : ""}` : `${SHOTS} photos, 3 seconds apart`}
      </p>
      <button type="button" className="btn" onClick={shoot} disabled={!ready || shooting}>
        {ready ? "Start" : "Starting camera…"}
      </button>
    </div>
  );
}
