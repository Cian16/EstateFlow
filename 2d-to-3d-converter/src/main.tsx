console.log("HELLO FROM MAIN.TSX");
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

try {
  const rootElement = document.getElementById('root');
  if (!rootElement) {
    throw new Error("Target container '#root' not found in document.");
  }
  
  const root = createRoot(rootElement);
  root.render(
    <StrictMode>
      <App />
    </StrictMode>
  );
  console.log("Mounting succeeded!");
} catch (error) {
  console.error("CRITICAL MOUNT ERROR:", error);
  document.body.innerHTML = `
    <div style="padding: 40px; background-color: #7f1d1d; color: #fecaca; font-family: sans-serif; min-height: 100vh;">
      <h1 style="font-size: 24px; margin-bottom: 16px;">🚨 Critical React Mount Error</h1>
      <pre style="background: rgba(0,0,0,0.3); padding: 20px; border-radius: 8px; overflow-x: auto; font-size: 14px;">${error instanceof Error ? error.stack || error.message : String(error)}</pre>
    </div>
  `;
}
