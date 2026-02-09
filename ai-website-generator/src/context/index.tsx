// src/context/index.tsx

import React, { ReactNode } from 'react';
import { AppProvider } from './AppContext';
import { ChatProvider } from './ChatContext';
import { ProjectProvider } from './ProjectContext';
import { PreviewProvider } from './PreviewContext';

// Export individual contexts and hooks
export { AppProvider, useApp } from './AppContext';
export { ChatProvider, useChat } from './ChatContext';
export { ProjectProvider, useProject } from './ProjectContext';
export { PreviewProvider, usePreview } from './PreviewContext';

// Combined provider that wraps all contexts
interface AllProvidersProps {
  children: ReactNode;
}

export function AllProviders({ children }: AllProvidersProps) {
  return (
    <AppProvider>
      <ProjectProvider>
        <ChatProvider>
          <PreviewProvider>
            {children}
          </PreviewProvider>
        </ChatProvider>
      </ProjectProvider>
    </AppProvider>
  );
}

export default AllProviders;