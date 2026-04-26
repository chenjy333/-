
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';

const rootElement = document.getElementById('root');

if (!rootElement) {
  console.error("Critical: Root element not found.");
} else {
  try {
    const root = ReactDOM.createRoot(rootElement);
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  } catch (err) {
    rootElement.innerHTML = `<div style="padding: 40px; text-align: center; font-family: sans-serif;">
      <h1 style="color: #e11d48;">应用初始化失败</h1>
      <p style="color: #64748b;">${err instanceof Error ? err.message : '未知错误'}</p>
      <button onclick="location.reload()" style="padding: 10px 20px; border-radius: 8px; border: none; background: #0f172a; color: white; cursor: pointer;">刷新页面</button>
    </div>`;
  }
}
