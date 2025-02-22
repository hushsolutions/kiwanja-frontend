import { Card } from "@/components/ui/card";

export default function SettingsLoading() {
  return (
    <div className="space-y-6">
      {/* Header Skeleton */}
      <div className="space-y-2">
        <div className="h-8 w-32 bg-muted animate-pulse rounded" />
        <div className="h-4 w-64 bg-muted animate-pulse rounded" />
      </div>

      {/* Tabs Skeleton */}
      <div className="space-y-4">
        <div className="flex gap-2 border-b">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-10 w-32 bg-muted animate-pulse rounded" />
          ))}
        </div>

        {/* Content Skeleton */}
        <Card className="p-6">
          <div className="space-y-6">
            <div className="h-6 w-48 bg-muted animate-pulse rounded" />

            <div className="space-y-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="grid gap-4">
                  <div className="space-y-2">
                    <div className="h-4 w-24 bg-muted animate-pulse rounded" />
                    <div className="h-10 w-full bg-muted animate-pulse rounded" />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2">
              <div className="h-10 w-24 bg-muted animate-pulse rounded" />
              <div className="h-10 w-32 bg-muted animate-pulse rounded" />
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
