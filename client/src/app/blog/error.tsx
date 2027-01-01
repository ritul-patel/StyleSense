"use client";

export default function BlogError({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto max-w-xl px-6 py-24">
      <h1 className="text-2xl font-bold">We couldn’t load the style guides right now.</h1>
      <button className="mt-4 underline" onClick={reset}>Try again</button>
    </main>
  );
}
