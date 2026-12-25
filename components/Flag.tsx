"use client";

import { Globe } from "lucide-react";
import { useState } from "react";

/** Image flags, because Windows does not render emoji flags. */
export default function Flag({ code }: { code?: string }) {
  const [failed, setFailed] = useState<string | null>(null);
  const cc = code?.toLowerCase();

  if (!cc || !/^[a-z]{2}$/.test(cc) || failed === cc) {
    return <Globe className="h-5 w-7 shrink-0" aria-hidden />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`https://flagcdn.com/w40/${cc}.png`}
      alt=""
      width={28}
      height={20}
      onError={() => setFailed(cc)}
      className="h-5 w-7 shrink-0 rounded-[4px] object-cover shadow"
    />
  );
}
