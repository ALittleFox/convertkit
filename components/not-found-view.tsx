"use client";

import {
  ArrowRight,
  Home,
  Shrink,
  ArrowRightLeft,
  Palette,
  Film,
  Music,
} from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { routing } from "@/i18n/routing";

/** The tools offered as escape routes on a 404. */
const TOOLS = [
  { href: "/compress", key: "compressTitle", Icon: Shrink },
  { href: "/convert", key: "convertTitle", Icon: ArrowRightLeft },
  { href: "/favicon", key: "faviconTitle", Icon: Palette },
  { href: "/transcode", key: "transcodeTitle", Icon: Film },
  { href: "/audio", key: "audioTitle", Icon: Music },
] as const;

interface Messages {
  errors?: Record<string, string>;
  home?: Record<string, string>;
}

/** The pathname never changes for a rendered 404, so nothing to subscribe to. */
const subscribeNoop = () => () => {};

function localeFromPath(pathname: string): string {
  const first = pathname.split("/").filter(Boolean)[0];
  return first && (routing.locales as readonly string[]).includes(first)
    ? first
    : routing.defaultLocale;
}

/**
 * Client component on purpose.
 *
 * Next renders `not-found` from the root layout, i.e. *outside* the [locale]
 * layout that mounts `NextIntlClientProvider`. Calling next-intl's server
 * APIs (`getTranslations`, `getLocale`) there throws "No intl context found"
 * and turns the response into a 500, and `@/i18n/navigation` needs the same
 * context. So the locale is read from the URL in the browser and the message
 * bundle is fetched directly — the same JSON files the server uses.
 */
export function NotFoundView({ locale }: { locale?: string }) {
  // Server snapshot is undefined so the first paint matches the prerendered
  // HTML; the real path shows up on hydration without a setState cascade.
  const pathLocale = useSyncExternalStore(
    subscribeNoop,
    () => localeFromPath(window.location.pathname),
    () => undefined
  );
  const resolved = locale ?? pathLocale ?? routing.defaultLocale;

  const [messages, setMessages] = useState<Messages | null>(null);

  useEffect(() => {
    let cancelled = false;
    import(`../messages/${resolved}.json`)
      .then((mod) => {
        if (!cancelled) setMessages(mod.default as Messages);
      })
      .catch(() => {
        if (!cancelled) setMessages({});
      });
    return () => {
      cancelled = true;
    };
  }, [resolved]);

  const t = messages?.errors ?? {};
  const th = messages?.home ?? {};
  const base = `/${resolved}`;

  return (
    <div className="container mx-auto max-w-2xl px-4 py-16 text-center">
      <a
        href={base}
        className="inline-block text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        {th.appName ?? "ConvertKit"}
      </a>

      <p className="mt-6 text-7xl font-bold tracking-tight text-foreground">404</p>

      <h1 className="mt-6 text-2xl font-semibold">{t.notFound}</h1>
      <p className="mt-3 text-muted-foreground leading-relaxed">
        {t.notFoundDesc}
      </p>

      <div className="mt-8">
        <a href={base}>
          <Button>
            <Home className="mr-2 h-4 w-4" />
            {t.backHome}
          </Button>
        </a>
      </div>

      <p className="mt-12 text-sm font-medium text-muted-foreground">
        {t.notFoundSuggest}
      </p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {TOOLS.map(({ href, key, Icon }) => (
          <a
            key={href}
            href={`${base}${href}`}
            className="flex items-center gap-3 rounded-lg border p-3 text-sm transition-colors hover:bg-accent"
          >
            <Icon className="h-4 w-4 shrink-0 text-primary" />
            <span className="flex-1 text-left">{th[key]}</span>
            <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
          </a>
        ))}
      </div>
    </div>
  );
}
