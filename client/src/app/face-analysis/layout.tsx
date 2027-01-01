"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import RequireAuth from "@/app/components/RequireAuth";
import { useAuth } from "@/lib/auth-context";
import { FaceSession, type FaceState } from "@/lib/face-analysis/session";

function ReportSession({ children }: { children: ReactNode }) {
  const [state, setState] = useState<FaceState>({});
  return (
    <FaceSession.Provider value={{ state, setState }}>
      <div
        className="ph-no-capture ph-mask ph-block sentry-block"
        data-ph-block="true"
        data-sentry-block="true"
      >
        {children}
      </div>
    </FaceSession.Provider>
  );
}

export default function FaceLayout({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const path = usePathname();
  // History has no reason to retain a portrait or its landmarks.
  const savedView = path === "/face-analysis/history" || path.startsWith("/face-analysis/result/");
  return (
    <RequireAuth>
      <ReportSession key={user?.id + (savedView ? "-history" : "-local")}>{children}</ReportSession>
    </RequireAuth>
  );
}
