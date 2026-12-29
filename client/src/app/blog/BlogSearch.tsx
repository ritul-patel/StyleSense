"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppIcon } from "@/components/ui/AppIcon";

export default function BlogSearch({ filters }: { filters: Record<string, string> }) {
  const router = useRouter();
  const [value, setValue] = useState(filters.search || "");
  useEffect(() => {
    if (value.trim() === (filters.search || "")) return;
    const timer = setTimeout(() => {
      const query = new URLSearchParams(filters);
      if (value.trim()) query.set("search", value.trim());
      else query.delete("search");
      router.replace(query.size ? "/blog?" + query : "/blog", { scroll: false });
    }, 350);
    return () => clearTimeout(timer);
  }, [filters, router, value]);

  return (
    <form action="/blog" className="relative w-full md:w-64">
      {Object.entries(filters).map(([key, item]) => key !== "search" &&
        <input key={key} type="hidden" name={key} value={item} />)}
      <AppIcon name="search" size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
      <input type="search" name="search" value={value} onChange={e => setValue(e.target.value)}
        aria-label="Search articles" placeholder="Search articles..."
        className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#002b92]/20" />
    </form>
  );
}
