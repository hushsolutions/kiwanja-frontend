/* eslint-disable react/no-unescaped-entities */
"use client";

import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import { MapPinOff } from "lucide-react";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function LocationsError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error("Locations error:", error);
  }, [error]);

  return (
    <div className="h-[calc(100vh-12rem)] flex flex-col items-center justify-center gap-6 px-4">
      <div className="p-4 bg-muted rounded-full">
        <MapPinOff className="h-8 w-8 text-muted-foreground" />
      </div>
      <div className="flex flex-col items-center gap-2 text-center">
        <h2 className="text-2xl font-bold">Map Loading Error</h2>
        <p className="text-muted-foreground">
          We couldn't load the location data at the moment.
        </p>
        <p className="text-sm text-muted-foreground">
          {error.message || "An unexpected error occurred"}
        </p>
      </div>
      <div className="flex gap-4">
        <Button onClick={() => window.location.reload()}>Refresh Page</Button>
        <Button variant="outline" onClick={() => reset()}>
          Try Again
        </Button>
      </div>
    </div>
  );
}
