import { useState, useEffect, useCallback } from 'react';

export interface Toast {
  id: string;
  title: string;
  description?: string;
  duration?: number;
}

let toastListeners: Array<(toasts: Toast[]) => void> = [];
let toasts: Toast[] = [];

function notify() {
  toastListeners.forEach((listener) => listener([...toasts]));
}

export function toast({ title, description, duration = 3000 }: { title: string; description?: string; duration?: number }) {
  const id = Math.random().toString(36).substring(7);
  const newToast: Toast = { id, title, description, duration };
  
  toasts = [...toasts, newToast];
  notify();
  
  if (duration > 0) {
    setTimeout(() => {
      toasts = toasts.filter((t) => t.id !== id);
      notify();
    }, duration);
  }
  
  return id;
}

export function useToast() {
  const [toastList, setToastList] = useState<Toast[]>([]);
  
  useEffect(() => {
    const listener = (newToasts: Toast[]) => {
      setToastList(newToasts);
    };
    toastListeners.push(listener);
    setToastList([...toasts]);
    
    return () => {
      toastListeners = toastListeners.filter((l) => l !== listener);
    };
  }, []);
  
  const dismiss = useCallback((id: string) => {
    toasts = toasts.filter((t) => t.id !== id);
    notify();
  }, []);
  
  return {
    toasts: toastList,
    dismiss,
  };
}

