const MARKER = '/assessment-files/';

/** Storage path inside the private bucket, taken from a stored file URL. */
export function storagePath(url: string): string | null {
  const i = url.indexOf(MARKER);
  return i === -1 ? null : decodeURIComponent(url.slice(i + MARKER.length).split('?')[0]);
}

/** Link for the browser: goes through /api/files, which checks who is asking. */
export function fileHref(url: string): string {
  const path = storagePath(url);
  return path ? `/api/files?path=${encodeURIComponent(path)}` : url;
}
