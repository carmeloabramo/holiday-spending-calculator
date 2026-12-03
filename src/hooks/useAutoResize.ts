import { useEffect } from 'react';

/** Message the embedding page listens for; the Ghost HTML card resizes the iframe to `height`. */
export const RESIZE_MESSAGE_TYPE = 'wealthyparrot:resize';
export const APP_ID = 'holiday-spending-calculator';

/**
 * In embed mode, tell the parent page how tall the calculator is whenever its content changes
 * height (sinking fund opened, flights added, an error shown), so the iframe never clips or
 * leaves blank space. Only a height is sent, nothing the user typed.
 */
export function useAutoResize(enabled: boolean): void {
  useEffect(() => {
    if (!enabled || window.parent === window) return;
    const root = document.getElementById('root');
    if (!root) return;

    let last = 0;
    const post = () => {
      const height = Math.ceil(root.getBoundingClientRect().height);
      if (height === last) return;
      last = height;
      window.parent.postMessage({ type: RESIZE_MESSAGE_TYPE, id: APP_ID, height }, '*');
    };

    const observer = new ResizeObserver(post);
    observer.observe(root);
    post();
    return () => observer.disconnect();
  }, [enabled]);
}
