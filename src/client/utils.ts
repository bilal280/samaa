// src/client/utils.ts
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { useState, useEffect } from 'react';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// تعريف نوع لحالة المصادقة
type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

export const useAuth = ({ required = false } = {}) => {
  const [authState, setAuthState] = useState({
    status: 'loading' as AuthStatus,
    userId: null as string | null,
  });

  useEffect(() => {
    // استخدام localStorage للتخزين المؤقت للمستخدم
    const userId = localStorage.getItem('userId');
    
    setAuthState({
      status: userId ? 'authenticated' : 'unauthenticated',
      userId: userId || null,
    });
    
    if (required && !userId) {
      // إعادة توجيه المستخدم إلى صفحة تسجيل الدخول
      window.location.href = '/login';
    }
  }, [required]);

  return {
    ...authState,
    signIn: (newUserId: string) => {
      localStorage.setItem('userId', newUserId);
      setAuthState({
        status: 'authenticated',
        userId: newUserId,
      });
    },
    signOut: () => {
      localStorage.removeItem('userId');
      setAuthState({
        status: 'unauthenticated',
        userId: null,
      });
    },
  };
};

export const useToast = () => {
  return {
    toast: (options: any) => {
      // تنفيذ بسيط لإظهار الإشعارات
      console.log('Toast:', options);
      
      // يمكنك استخدام مكتبة toast حقيقية هنا
      if (typeof document !== 'undefined') {
        const toastElement = document.createElement('div');
        toastElement.className = 'fixed top-4 right-4 bg-primary text-white p-4 rounded-md shadow-lg z-50';
        toastElement.textContent = typeof options === 'string' ? options : options.title || options.description || 'Notification';
        
        document.body.appendChild(toastElement);
        
        setTimeout(() => {
          toastElement.remove();
        }, 3000);
      }
    }
  };
};
