import { config } from '../config';

/**
 * Appends a 1x1 tracking pixel before </body> or at end of HTML.
 */
export function injectTrackingPixel(html: string, trackingUrl: string): string {
  const pixel = `<img src="${trackingUrl}" alt="" width="1" height="1" style="display:none" />`;
  if (/<\/body>/i.test(html)) {
    return html.replace(/<\/body>/i, `${pixel}</body>`);
  }
  return `${html}${pixel}`;
}

export function buildOpenTrackingUrl(token: string): string {
  const base = config.trackingPublicUrl.replace(/\/$/, '');
  const prefix = config.apiPrefix.replace(/\/$/, '');
  return `${base}${prefix}/tracking/open/${encodeURIComponent(token)}`;
}
