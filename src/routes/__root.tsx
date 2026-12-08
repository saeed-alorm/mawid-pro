import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { LanguageProvider } from "../lib/i18n";
import { appPath } from "../lib/navigation";
import { DemoProvider } from "../lib/store";
import { Toaster } from "../components/ui/sonner";
import { MawidBootLoader } from "../components/mawid-boot-loader";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  useEffect(() => {
    console.error("MAWID route boundary", error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href={appPath("/")}
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "MAWID | موعد — Salon booking, beautifully managed" },
      {
        name: "description",
        content: "A bilingual appointment booking and management prototype for salons in Lebanon.",
      },
      { name: "author", content: "MAWID prototype" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "theme-color", content: "#0B4D3B" },
      { property: "og:title", content: "MAWID | موعد" },
      {
        property: "og:description",
        content: "Smarter schedules. Stronger salons. A fictional bilingual product prototype.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: appPath("/mawid-social-preview.png") },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: appPath("/mawid-social-preview.png") },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: appPath("/favicon.ico"), type: "image/x-icon" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <MawidBootLoader />
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function usePilotRoute() {
  return useRouterState({
    select: (state) =>
      state.matches.some((match) => match.routeId === "/pilot" || match.routeId === "/brand"),
  });
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const isPilot = usePilotRoute();

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <DemoProvider
          key={isPilot ? "pilot" : "main"}
          {...(isPilot ? { storageKey: "bwaqto.pilot.v1" } : {})}
        >
          <Outlet />
          <Toaster richColors position="top-center" />
        </DemoProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}
