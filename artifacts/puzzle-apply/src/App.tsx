import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ClerkProvider, Show } from "@clerk/react";
import NotFound from "@/pages/not-found";
import { Layout } from "@/components/layout";

// Pages
import Home from "@/pages/home";
import Dashboard from "@/pages/dashboard";
import Agencies from "@/pages/agencies";
import Translators from "@/pages/translators";
import Checklists from "@/pages/checklists";
import Deadlines from "@/pages/deadlines";
import Templates from "@/pages/templates";
import Forum from "@/pages/forum";
import ForumPost from "@/pages/forum-post";
import Documents from "@/pages/documents";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

if (!clerkPubKey) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY");
}

function ProtectedRoute({ component: Component, ...rest }: any) {
  return (
    <Route {...rest}>
      {(params) => (
        <>
          <Show when="signed-in">
            <Component params={params} />
          </Show>
          <Show when="signed-out">
            <Redirect to="/" />
          </Show>
        </>
      )}
    </Route>
  );
}

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <ProtectedRoute path="/dashboard" component={Dashboard} />
        <ProtectedRoute path="/documents" component={Documents} />
        <Route path="/agencies" component={Agencies} />
        <Route path="/translators" component={Translators} />
        <ProtectedRoute path="/checklists" component={Checklists} />
        <ProtectedRoute path="/deadlines" component={Deadlines} />
        <Route path="/templates" component={Templates} />
        <Route path="/forum" component={Forum} />
        <Route path="/forum/:id" component={ForumPost} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={{
        variables: {
          colorPrimary: "hsl(220, 70%, 35%)",
          colorBackground: "hsl(40, 25%, 98%)",
          colorText: "hsl(220, 40%, 15%)",
          fontFamily: "'Inter', sans-serif",
        },
      }}
    >
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={basePath}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

export default App;
