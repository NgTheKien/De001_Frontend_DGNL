import { createContext, useContext, useEffect, useState } from 'react';

// Toast dùng chung: gọi ở trang form, hiện ở trang danh sách sau khi chuyển trang.
const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [message, setMessage] = useState('');
  const [stamp, setStamp] = useState(0); // đổi mỗi lần gọi, để toast trùng nội dung vẫn hẹn giờ lại

  function showToast(text) {
    setMessage(text);
    setStamp((s) => s + 1);
  }

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(''), 3000);
    return () => clearTimeout(timer);
  }, [message, stamp]);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      {message && (
        <div data-testid="toast" className="toast" role="status">
          {message}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
