import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Dashboard } from "./pages/Dashboard";

// Create a query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-background">
        <Dashboard />
      </div>
    </QueryClientProvider>
  );
}

export default App;
