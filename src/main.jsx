import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 min
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
       <QueryClientProvider client={queryClient}>
        <App />
       </QueryClientProvider>
    </BrowserRouter>
  </StrictMode>,
)
