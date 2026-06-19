import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ProjectProvider } from './contexts/ProjectContext';
import { ErrorProvider } from './contexts/ErrorContext';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <ErrorProvider>
      <ProjectProvider>
        <App />
      </ProjectProvider>
    </ErrorProvider>
  </React.StrictMode>
);