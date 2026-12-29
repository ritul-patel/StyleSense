"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Unavailable() {
  const router = useRouter();
  return (
    <main className="mx-auto max-w-xl px-6 py-24">
      <h1 className="text-2xl font-bold">Style guides are temporarily unavailable</h1>
      <p className="my-4">Please try again in a minute. You can still explore color analysis.</p>
      <button className="mr-6 underline" onClick={() => router.refresh()}>Try again</button>
      <Link href="/" className="underline">Back to StyleSense</Link>
    </main>
  );
}
