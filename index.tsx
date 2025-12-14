import React from 'react';
import ReactDOM from 'react-dom/client';
import { createRoot } from "react-dom/client";
import App from './App';

const container = document.getElementById("root")!;
const existingRoot = (window as any).__REACT_ROOT__;

if (!existingRoot) {
  (window as any).__REACT_ROOT__ = createRoot(container);
}
(window as any).__REACT_ROOT__.render(<App />);
const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);