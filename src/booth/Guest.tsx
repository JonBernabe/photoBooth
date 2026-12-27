import { useRef, useState, type ReactNode } from "react";
import Booth from "./Booth";
import { composeStrip, toJpeg } from "./strip";
import { isSessionId, sessionPhotoUrl } from "./storage";

function Message({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <p role="alert" className="notice text-center">
        {children}
      </p>
    </main>
  );
}

export default function Guest({ id }: { id: string }) {
  const partnerRef = useRef<HTMLImageElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "missing">(
    "loading",
  );
  const [strip, setStrip] = useState<{ url: string; file: File } | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isSessionId(id))
    return (
      <Message>
        This link looks broken. Ask your partner to send it again.
      </Message>
    );
  if (status === "missing") {
    return (
      <Message>
        We couldn't find your partner's photos. The link may be wrong, or the
        photos were removed.
      </Message>
    );
  }

  async function finish(shots: HTMLCanvasElement[]) {
    setError(null);
    try {
      const blob = await toJpeg(composeStrip(partnerRef.current!, shots));

      setStrip({
        url: URL.createObjectURL(blob),
        file: new File([blob], "memory-lane.jpg", { type: "image/jpeg" }),
      });
    } catch (e) {
      console.error(e);
      setError("Couldn't make your strip. Please take your photos again.");
    }
  }

  if (strip) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 py-12 text-center">
        <p className="eyebrow -mb-3">Freshly developed</p>
        <h1 className="text-4xl sm:text-5xl">Your strip is ready</h1>
        <div className="ornament" aria-hidden />
        <img
          src={strip.url}
          alt="Photo strip: your partner's photos next to yours"
          className="print max-h-[70vh]"
        />
        <div className="flex gap-3">
          <a className="btn" href={strip.url} download="memory-lane.jpg">
            Download
          </a>
          {navigator.canShare?.({ files: [strip.file] }) && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() =>
                navigator.share({ files: [strip.file] }).catch(() => {})
              }
            >
              Share
            </button>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 py-12 text-center">
      <p className="eyebrow -mb-3">Part Two</p>
      <h1 className="text-4xl sm:text-5xl">Your partner went first</h1>
      <p className="lede">Now it's your turn. Your photos go next to theirs.</p>
      <div className="ornament" aria-hidden />
      <div className="flex w-full flex-col items-center justify-center gap-6 md:flex-row md:items-start">
        {/* crossOrigin lets the canvas export a strip that contains this image. */}
        <img
          ref={partnerRef}
          src={sessionPhotoUrl(id)}
          crossOrigin="anonymous"
          alt="Your partner's photos"
          onLoad={() => setStatus("ready")}
          onError={() => setStatus("missing")}
          className={
            status === "ready" ? "print w-32 -rotate-2 md:w-40" : "hidden"
          }
        />
        {status === "ready" ? (
          <Booth onDone={finish} />
        ) : (
          <p aria-live="polite" className="lede">
            Loading your partner's photos…
          </p>
        )}
      </div>
      {error && (
        <p role="alert" className="text-burgundy">
          {error}
        </p>
      )}
    </main>
  );
}
