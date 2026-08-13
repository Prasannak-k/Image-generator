"use client";

import { useState, useEffect, useRef } from "react";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [imageUrl, setImageUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(false);


  const isMountedRef = useRef(true);

  const requestIdRef = useRef(0);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    const thisRequestId = ++requestIdRef.current;

    setIsLoading(true);
    setImageUrl(null);

    const seed = Math.floor(Math.random() * 999999);
    const encodedPrompt = encodeURIComponent(prompt);
    const url = `https://image.pollinations.ai/prompt/${encodedPrompt}?seed=${seed}&width=1024&height=1024&nologo=true`;

    const img = new Image();
    img.src = url;

    img.onload = () => {
      // Ignore this result if a newer request has since started,
      // or if the component has unmounted.
      if (!isMountedRef.current || requestIdRef.current !== thisRequestId) return;
      setImageUrl(url);
      setIsLoading(false);
    };

    img.onerror = () => {
      if (!isMountedRef.current || requestIdRef.current !== thisRequestId) return;
      setIsLoading(false);
      alert(
        "Couldn't generate that image. This can happen if you're generating too quickly — wait a few seconds and try again."
      );
    };
  };

  return (
    <main className="bg-gray-50 text-gray-900 flex items-center justify-center min-h-screen p-6 font-sans antialiased">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
        <h1 className="text-2xl font-semibold text-center mb-2">Text to Image</h1>
        <p className="text-sm text-gray-500 text-center mb-8">
          Type a description to create an image instantly.
        </p>

        <form onSubmit={handleGenerate} className="flex gap-3 mb-8">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="A minimal white modern house..."
            required
            className="flex-1 px-4 py-3 text-sm border border-gray-200 rounded-lg outline-none focus:border-gray-400 focus:ring-1 focus:ring-gray-400 transition-all"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="px-6 py-3 text-sm font-medium bg-gray-900 text-white rounded-lg hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            Create
          </button>
        </form>

        <div className="w-full aspect-square bg-gray-50 rounded-xl border border-dashed border-gray-200 flex items-center justify-center overflow-hidden relative">
          {isLoading && (
            <div className="flex flex-col items-center gap-3 text-sm text-gray-500">
              <div className="w-6 h-6 border-2 border-gray-200 border-t-gray-900 rounded-full animate-spin"></div>
              <span>Generating image...</span>
            </div>
          )}

          {imageUrl && !isLoading && (
            <img
              src={imageUrl}
              alt="AI Generated Art"
              className="w-full h-full object-cover animate-fade-in"
            />
          )}
        </div>
      </div>
    </main>
  );
}