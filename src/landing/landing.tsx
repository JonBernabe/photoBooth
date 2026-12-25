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
      <div className="flex flex-col items-center justify-center min-h-screen">
        <h1 className="text-4xl font-bold mb-4">Welcome to Memory Lane</h1>
        {isLoading ? (
          "Loading..."
        ) : (
          <div className="text-center">
            <p className="text-lg mb-4">Your personal memory vault.</p>
            <button type="button" className="btn" onClick={onStart}>
              Start a photobooth
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
