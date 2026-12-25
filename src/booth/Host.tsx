import { useState } from "react";
import Booth from "./Booth";
import { stackShots, toJpeg } from "./strip";
import { uploadSession } from "./storage";

/** Partner A: takes their photos, uploads them, gets a link for Partner B. */
export default function Host() {
  const [column, setColumn] = useState<HTMLCanvasElement | null>(null);
  const [preview, setPreview] = useState("");
  const [link, setLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function upload(canvas: HTMLCanvasElement) {
    setError(null);
    try {
      const id = await uploadSession(await toJpeg(canvas));
      setLink(`${location.origin}${location.pathname}?s=${id}`);
    } catch (e) {
      console.error(e);
      setError("Couldn't upload your photos. Check your connection and try again.");
    }
  }

  function handleShots(shots: HTMLCanvasElement[]) {
    const canvas = stackShots(shots);
    setColumn(canvas);
    setPreview(canvas.toDataURL("image/jpeg", 0.8));
    upload(canvas);
  }

  if (!column) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 py-12 text-center">
        <p className="eyebrow -mb-3">Part One</p>
        <h1 className="text-4xl sm:text-5xl">You go first</h1>
        <p className="lede">Take your photos, then send the link to your partner.</p>
        <div className="ornament" aria-hidden />
        <Booth onDone={handleShots} />
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 py-12 text-center">
      <img src={preview} alt="Your photos" className="print w-36 -rotate-2" />
      {link ? (
        <>
          <h1 className="text-4xl sm:text-5xl">Send this link to your partner</h1>
          <label className="flex w-full max-w-md flex-col gap-2 text-left text-[0.7rem] font-medium tracking-[0.25em] text-espresso/75 uppercase">
            Share link
            <input
              readOnly
              value={link}
              onFocus={(e) => e.currentTarget.select()}
              className="rounded-[3px] border border-sand bg-paper px-4 py-3 text-sm font-normal tracking-normal text-espresso normal-case focus:border-burgundy focus:ring-2 focus:ring-burgundy/25 focus:outline-none"
            />
          </label>
          <div className="flex gap-3">
            <button
              type="button"
              className="btn"
              onClick={() => navigator.clipboard.writeText(link).then(() => setCopied(true), () => setCopied(false))}
            >
              {copied ? "Copied!" : "Copy link"}
            </button>
            {typeof navigator.share === "function" && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigator.share({ title: "Memory Lane", text: "Your turn in our photobooth!", url: link }).catch(() => {})}
              >
                Share
              </button>
            )}
          </div>
        </>
      ) : error ? (
        <>
          <p role="alert" className="text-burgundy">{error}</p>
          <button type="button" className="btn" onClick={() => upload(column)}>
            Try again
          </button>
        </>
      ) : (
        <p aria-live="polite" className="lede">Uploading your photos…</p>
      )}
    </main>
  );
}
