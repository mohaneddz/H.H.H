import { notFound } from 'next/navigation';

/** Sends unknown addresses to the app's own not-found screen instead of the framework default. */
export default function MissingPage() {
  notFound();
}
