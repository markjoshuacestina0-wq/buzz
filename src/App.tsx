import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import EventDashboard from "./pages/EventDashboard";
import EventDetails from "./pages/EventDetails";
import CreateEvent from "./pages/CreateEvent";
import CheckIn from "./pages/CheckIn";
import PurchaseTickets from "./pages/PurchaseTickets";
import MyTickets from "./pages/MyTickets";
import NotFound from "./pages/NotFound";
import { storageService } from "./services/storage";

const queryClient = new QueryClient();

const App = () => {
  useEffect(() => {
    // Initialize sample data on first load
    storageService.initializeSampleData();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<EventDashboard />} />
            <Route path="/event/:id" element={<EventDetails />} />
            <Route path="/event/:id/purchase" element={<PurchaseTickets />} />
            <Route path="/create-event" element={<CreateEvent />} />
            <Route path="/check-in" element={<CheckIn />} />
            <Route path="/my-tickets" element={<MyTickets />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
