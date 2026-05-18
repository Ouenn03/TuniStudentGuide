import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { 
  Home, 
  LayoutDashboard, 
  FileText, 
  Building2, 
  Languages, 
  CheckSquare, 
  Calendar, 
  FileBox, 
  MessageSquare,
  LogOut,
  User,
  Menu
} from "lucide-react";
import { useAuth, UserButton, SignInButton, SignUpButton } from "@clerk/react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { PuzzleHeader } from "./puzzle-animation";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Documents", href: "/documents", icon: FileText },
  { name: "Checklists", href: "/checklists", icon: CheckSquare },
  { name: "Deadlines", href: "/deadlines", icon: Calendar },
  { name: "Agencies", href: "/agencies", icon: Building2 },
  { name: "Translators", href: "/translators", icon: Languages },
  { name: "Templates", href: "/templates", icon: FileBox },
  { name: "Forum", href: "/forum", icon: MessageSquare },
];

export function Layout({ children }: { children: ReactNode }) {
  const { isSignedIn, isLoaded } = useAuth();
  const [location] = useLocation();

  if (!isLoaded) return null;

  return (
    <div className="flex min-h-screen flex-col md:flex-row bg-background">
      {/* Mobile Header & Sidebar */}
      <div className="md:hidden flex items-center justify-between p-4 border-b bg-card">
        <Link href="/" className="flex items-center gap-2 font-bold text-primary text-xl">
          <span className="text-secondary">🧩</span> PuzzleApply
        </Link>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0 bg-sidebar text-sidebar-foreground">
            <MobileNav location={location} isSignedIn={isSignedIn} />
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r bg-sidebar text-sidebar-foreground border-sidebar-border sticky top-0 h-screen">
        <div className="p-6 border-b border-sidebar-border">
          <Link href="/" className="flex items-center gap-2 font-bold text-sidebar-primary text-2xl tracking-tight">
            <span className="text-white">🧩</span> PuzzleApply
          </Link>
          <p className="text-sm text-sidebar-foreground/70 mt-2 font-medium">Assemble your future.</p>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {isSignedIn && navigation.map((item) => {
            const isActive = location === item.href || location.startsWith(item.href + '/');
            return (
              <Link 
                key={item.name} 
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  isActive 
                    ? "bg-sidebar-primary text-sidebar-primary-foreground" 
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                }`}
                data-testid={`nav-${item.name.toLowerCase()}`}
              >
                <item.icon className="h-5 w-5" />
                {item.name}
              </Link>
            );
          })}
          
          {!isSignedIn && (
            <div className="px-3 py-4 text-sm text-sidebar-foreground/60 text-center">
              Sign in to access your personal dashboard and tools.
            </div>
          )}
        </nav>

        <div className="p-4 border-t border-sidebar-border">
          {isSignedIn ? (
            <div className="flex items-center justify-between bg-sidebar-accent/50 p-2 rounded-lg">
              <div className="flex items-center gap-2 overflow-hidden">
                <UserButton afterSignOutUrl="/" appearance={{ elements: { userButtonAvatarBox: "w-8 h-8" } }} />
                <span className="text-sm font-medium truncate">My Account</span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <SignInButton mode="modal">
                <Button className="w-full bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90">
                  Log In
                </Button>
              </SignInButton>
              <SignUpButton mode="modal">
                <Button variant="outline" className="w-full text-sidebar-foreground border-sidebar-border hover:bg-sidebar-accent">
                  Sign Up
                </Button>
              </SignUpButton>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Desktop Nav (if needed, currently minimal as sidebar has mostly everything) */}
        <header className="hidden md:flex h-16 items-center justify-end px-8 border-b bg-card">
           {!isSignedIn && (
             <div className="flex gap-4">
               <SignInButton mode="modal">
                 <Button variant="ghost">Log in</Button>
               </SignInButton>
               <SignUpButton mode="modal">
                 <Button>Sign up</Button>
               </SignUpButton>
             </div>
           )}
        </header>

        <div className="flex-1 p-6 md:p-8 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
}

function MobileNav({ location, isSignedIn }: { location: string, isSignedIn: boolean }) {
  return (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b border-sidebar-border">
        <Link href="/" className="flex items-center gap-2 font-bold text-sidebar-primary text-xl">
          <span className="text-white">🧩</span> PuzzleApply
        </Link>
      </div>
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        <Link 
          href="/"
          className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium ${
            location === "/" ? "bg-sidebar-primary text-white" : "hover:bg-sidebar-accent"
          }`}
        >
          <Home className="h-5 w-5" />
          Home
        </Link>
        
        {isSignedIn && navigation.map((item) => {
          const isActive = location === item.href || location.startsWith(item.href + '/');
          return (
            <Link 
              key={item.name} 
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                isActive 
                  ? "bg-sidebar-primary text-white" 
                  : "hover:bg-sidebar-accent"
              }`}
            >
              <item.icon className="h-5 w-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-sidebar-border">
        {isSignedIn ? (
          <div className="flex justify-center">
            <UserButton afterSignOutUrl="/" />
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <SignInButton mode="modal">
              <Button className="w-full bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90">Log In</Button>
            </SignInButton>
            <SignUpButton mode="modal">
              <Button variant="outline" className="w-full">Sign Up</Button>
            </SignUpButton>
          </div>
        )}
      </div>
    </div>
  );
}
