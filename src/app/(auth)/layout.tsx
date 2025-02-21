import { ThemeProvider } from "@/lib/theme/theme-provider";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ThemeProvider>
      <div className="min-h-screen bg-background">
        {/* Logo Section */}
        <div className="fixed top-6 left-6">
          <h1 className="text-2xl font-bold text-primary">Kiwanja</h1>
        </div>

        {/* Main Content */}
        <main className="flex min-h-screen items-center justify-center">
          <div className="relative w-full max-w-md px-4">
            {/* Background Effects */}
            <div className="absolute inset-0 -z-10">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-accent/10 blur-3xl" />
              <div className="absolute bottom-0 left-0 right-0 top-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:14px_24px]" />
            </div>

            {/* Content */}
            <div className="z-10">{children}</div>
          </div>
        </main>

        {/* Footer */}
        <footer className="fixed bottom-4 left-0 right-0 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} Kiwanja. All rights reserved.
        </footer>
      </div>
    </ThemeProvider>
  );
}
