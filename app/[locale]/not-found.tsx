import { NotFoundView } from "@/components/not-found-view";

/**
 * 404 for paths under /[locale].
 *
 * Next renders not-found from the root layout, so this sits outside the
 * [locale] layout's NextIntlClientProvider; NotFoundView derives the locale
 * from the URL on the client. Kept as its own file so the [locale] segment
 * owns its boundary.
 */
export default function LocaleNotFound() {
  return <NotFoundView />;
}
