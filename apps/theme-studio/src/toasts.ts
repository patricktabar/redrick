import { ToastQueue, type ToastContent } from '@patricktabar/redrick-react/toast';

/**
 * One queue for every demo page. The console, the dashboard and the settings screen are three views of
 * the same product, so a toast raised on one must not vanish because the reviewer switched the tab.
 */
export const studioToasts = new ToastQueue<ToastContent>({ maxVisibleToasts: 2 });
