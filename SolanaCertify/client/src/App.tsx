import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { useState } from "react";

// Pages
import Landing from "@/pages/landing";
import Register from "@/pages/register";
import Dashboard from "@/pages/dashboard";
import Login from "@/pages/login";
import Certificates from "@/pages/certificates";
import Verify from "@/pages/verify";
import Issuers from "@/pages/issuers";
import IssuerDashboard from "@/pages/issuer-dashboard";
import NotFound from "@/pages/not-found";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }
  
  return <>{children}</>;
}

function AppLayout({ children, title, description }: { 
  children: React.ReactNode; 
  title: string; 
  description?: string; 
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-background">
      <Sidebar className={`${sidebarOpen ? 'block' : 'hidden'} lg:block`} />
      <main className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title={title} 
          description={description}
          onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
        />
        <div className="flex-1 overflow-auto">
          {children}
        </div>
      </main>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      
      {/* Public landing page */}
      <Route path="/landing" component={Landing} />
      
      {/* Public verification - no auth required */}
      <Route path="/verify" component={Verify} />
      
      <Route path="/dashboard">
        <ProtectedRoute>
          <AppLayout 
            title="Dashboard" 
            description="Overview of your certificate management system"
          >
            <Dashboard />
          </AppLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/certificates">
        <ProtectedRoute>
          <AppLayout 
            title="Certificates" 
            description="Manage all certificates in the system"
          >
            <Certificates />
          </AppLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/issuer">
        <ProtectedRoute>
          <AppLayout 
            title="Certificate Issuing" 
            description="Issue and manage digital certificates"
          >
            <IssuerDashboard />
          </AppLayout>
        </ProtectedRoute>
      </Route>
      
      <Route path="/issuers">
        <ProtectedRoute>
          <AppLayout 
            title="Issuer Management" 
            description="Review and approve new certificate issuers"
          >
            <Issuers />
          </AppLayout>
        </ProtectedRoute>
      </Route>
      
      {/* Default to landing page */}
      <Route path="/">
        <Landing />
      </Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
