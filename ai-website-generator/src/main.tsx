// src/main.tsx

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Import context providers
import { ChatProvider } from './context/ChatContext';
import { ProjectProvider } from './context/ProjectContext';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ProjectProvider>
      <ChatProvider>
        <App />
      </ChatProvider>
    </ProjectProvider>
  </React.StrictMode>
);