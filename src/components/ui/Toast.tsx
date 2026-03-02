'use client';

import { useEffect } from 'react';
import { useNotifications } from '@/hooks/useStore';
import { cn } from '@/lib/utils';

const iconMap = {
  success: '✓',
  error: '✕',
  warning: '⚠',
  info: 'ℹ',
};

const colorMap = {
  success: 'bg-green-500',
  error: 'bg-red-500',
  warning: 'bg-yellow-500',
  info: 'bg-blue-500',
};

export function ToastContainer() {
  const { notifications, removeNotification } = useNotifications();

  return (
    <div className="fixed bottom-4 right-4 z-100 flex flex-col gap-2 pointer-events-none sm:bottom-4 sm:right-4 max-sm:bottom-16 max-sm:left-4 max-sm:right-4">
      {notifications.map((notification) => (
        <Toast
          key={notification.id}
          notification={notification}
          onClose={() => removeNotification(notification.id)}
        />
      ))}
    </div>
  );
}

interface ToastProps {
  notification: {
    id: string;
    type: 'success' | 'error' | 'info' | 'warning';
    message: string;
  };
  onClose: () => void;
}

function Toast({ notification, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      className={cn(
        'pointer-events-auto flex items-center gap-3 rounded-lg bg-white px-4 py-3 shadow-lg border animate-in slide-in-from-right-full duration-300',
        'max-sm:slide-in-from-bottom-full'
      )}
    >
      <span
        className={cn(
          'flex h-6 w-6 items-center justify-center rounded-full text-white text-sm font-bold',
          colorMap[notification.type]
        )}
      >
        {iconMap[notification.type]}
      </span>
      <p className="flex-1 text-sm text-gray-700">{notification.message}</p>
      <button
        onClick={onClose}
        className="text-gray-400 hover:text-gray-600 text-lg"
      >
        ×
      </button>
    </div>
  );
}
