import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { BrowserRouter } from 'react-router'
import AppRouter from './config/AppRouter'
import { Toaster } from 'react-hot-toast'
import { ChatProvider } from './context/ChatContext.jsx'

createRoot(document.getElementById("root")).render(
    <BrowserRouter>
      <Toaster />
      <ChatProvider>
        <AppRouter />
      </ChatProvider>
    </BrowserRouter>
  
);
