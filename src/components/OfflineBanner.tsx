"use client";

import { useOffline } from "next/offline";

/** Tells people their change is waiting for a connection. Next.js sends it once they're back online. */
export function OfflineBanner() {
  const offline = useOffline();

  // The status element is always there, so screen readers notice when the message appears in it.
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-0 z-10 px-4 pb-4">
      {offline && (
        <p className="mx-auto w-fit rounded-lg bg-foreground px-4 py-3 text-sm font-medium text-background shadow-lg">
          You&apos;re offline. Keep this page open and your changes will be saved when you&apos;re
          back online.
        </p>
      )}
    </div>
  );
}
