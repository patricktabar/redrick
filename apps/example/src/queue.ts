import { ToastQueue, type ToastContent } from '@patricktabar/redrick-react/toast';

/** One queue for the whole console: every page reports into the same toast region. */
export const queue = new ToastQueue<ToastContent>({ maxVisibleToasts: 3 });
