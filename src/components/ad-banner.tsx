"use client";

import { useEffect } from 'react';

export function AdBanner() {
  useEffect(() => {
    // This is still here to ensure AdSense script initializes,
    // but the actual ad unit is replaced by a placeholder for now.
    try {
      // @ts-ignore
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (err) {
      console.error(err);
    }
  }, []);

  return (
    <div className="my-8 flex justify-center">
      {/* AdSense ad unit placeholder */}
      <div className="flex h-[100px] w-full max-w-[728px] items-center justify-center rounded-lg bg-secondary text-sm text-muted-foreground">
        <p>Advertisement Placeholder</p>
      </div>
    </div>
  );
}
