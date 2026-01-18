
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';

console.log("IBS Leipzig App: Starting initialization...");

const rootElement = document.getElementById('root');
if (!rootElement) {
  console.error("IBS Leipzig App: Root element not found!");
  throw new Error("Could not find root element to mount to");
}

try {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
  console.log("IBS Leipzig App: Rendered successfully.");
} catch (error) {
  console.error("IBS Leipzig App: Rendering error:", error);
}
