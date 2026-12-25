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
      <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-6 text-center">
        <h1 className="text-3xl font-bold">You go first</h1>
        <p className="text-gray-600">Take your photos, then send the link to your partner.</p>
        <Booth onDone={handleShots} />
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-6 text-center">
      <img src={preview} alt="Your photos" className="w-36 rounded-lg shadow" />
      {link ? (
        <>
          <h1 className="text-3xl font-bold">Send this link to your partner</h1>
          <label className="flex w-full max-w-md flex-col gap-1 text-left text-sm text-gray-600">
            Share link
            <input
              readOnly
              value={link}
              onFocus={(e) => e.currentTarget.select()}
              className="rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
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
                className="btn"
                onClick={() => navigator.share({ title: "Memory Lane", text: "Your turn in our photobooth!", url: link }).catch(() => {})}
              >
                Share
              </button>
            )}
          </div>
        </>
      ) : error ? (
        <>
          <p role="alert" className="text-rose-800">{error}</p>
          <button type="button" className="btn" onClick={() => upload(column)}>
            Try again
          </button>
        </>
      ) : (
        <p aria-live="polite" className="text-gray-600">Uploading your photos…</p>
      )}
    </main>
  );
}
