type ToastType = 'success' | 'error' | 'warning' | 'info';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

// Global listeners management
let listeners: Array<(toast: Toast) => void> = [];
let toastId = 0;

export function showToast(message: string, type: ToastType = 'info', duration = 4000) {
  const id = String(++toastId);
  listeners.forEach((fn) => fn({ id, message, type }));
  if (duration > 0) {
    setTimeout(() => {
      listeners.forEach((fn) => fn({ id, message: '', type: 'info' }));
    }, duration);
  }
  return id;
}

export function toastSuccess(message: string) { showToast(message, 'success'); }
export function toastError(message: string) { showToast(message, 'error'); }

export function subscribeToToasts(fn: (toast: Toast) => void) {
  listeners.push(fn);
  return () => {
    listeners = listeners.filter((l) => l !== fn);
  };
}