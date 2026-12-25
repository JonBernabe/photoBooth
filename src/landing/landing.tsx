import { useState, useEffect } from "react";

export default function Landing({ onStart }: { onStart: () => void }) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div>
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 py-16 text-center">
        <p className="eyebrow">A photobooth for two, miles apart</p>
        <h1 className="text-6xl sm:text-8xl">
          <span className="mb-2 block text-2xl text-burgundy italic sm:text-3xl">Welcome to </span>
          Memory Lane
        </h1>
        <div className="ornament" aria-hidden />
        {isLoading ? (
          <p className="lede motion-safe:animate-pulse">Loading...</p>
        ) : (
          <div className="flex flex-col items-center gap-8">
            <p className="lede">Your personal memory vault.</p>
            <button type="button" className="btn" onClick={onStart}>
              Start a photobooth
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
