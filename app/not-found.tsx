import { NotFoundView } from "@/components/not-found-view";

/**
 * Root-level 404 (paths outside /[locale], or an unknown locale segment).
 *
 * Lives above the [locale] layout that mounts NextIntlClientProvider, so it
 * cannot use next-intl's server APIs — see NotFoundView for the details.
 */
export default function NotFound() {
  return <NotFoundView />;
}
