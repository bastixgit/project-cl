import { ReactNode, useState } from "react";
import { Link, useLocation } from "wouter";
import { Map, Compass, Library, UserCircle, LogOut, Route as RouteIcon, Home, Settings } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { user, login, logout, isLoggingIn } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [username, setUsername] = useState("");

  const navLinks = [
    { href: "/", label: "Home", icon: Home },
    { href: "/explore", label: "Explore", icon: Compass },
    { href: "/my-trips", label: "Trips", icon: Library },
  ];

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim()) {
      login(username.trim());
      setUsername("");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background relative selection:bg-primary/20 md:flex-row">
      {/* Desktop Sidebar - Hidden on Mobile */}
      <aside className="hidden md:flex flex-col w-64 border-r border-border bg-card sticky top-0 h-screen z-40">
        <div className="p-6 border-b border-border">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="bg-primary/10 p-2 rounded-xl group-hover:bg-primary/20 transition-colors">
              <RouteIcon className="w-6 h-6 text-primary" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-foreground">
              Road<span className="text-primary">Trip</span>
            </span>
          </Link>
        </div>

        <nav className="flex-1 p-6 flex flex-col gap-2">
          {navLinks.map((link) => {
            const isActive = location === link.href;
            const Icon = link.icon;
            return (
              <Link 
                key={link.href} 
                href={link.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${
                  isActive 
                    ? "bg-primary/10 text-primary" 
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Desktop Auth Section */}
        <div className="p-6 border-t border-border">
          {user ? (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3 px-3 py-2 bg-secondary/10 rounded-lg">
                <UserCircle className="w-5 h-5 text-secondary-foreground flex-shrink-0" />
                <span className="font-medium text-sm text-foreground truncate">{user.username}</span>
              </div>
              <Button 
                variant="outline" 
                onClick={() => logout()}
                className="w-full justify-start gap-2 rounded-lg border-border"
              >
                <LogOut className="w-4 h-4" />
                Log out
              </Button>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="flex flex-col gap-3">
              <Input 
                placeholder="Username..." 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="rounded-lg h-10 text-sm bg-muted/50 border-transparent"
              />
              <Button 
                type="submit" 
                disabled={isLoggingIn || !username.trim()}
                className="w-full rounded-lg bg-primary hover:bg-primary/90"
              >
                Sign in
              </Button>
            </form>
          )}
        </div>
      </aside>

      {/* Mobile/Desktop Main Content */}
      <div className="flex-1 flex flex-col relative z-0 md:min-h-screen">
        {/* Mobile Header */}
        <header className="sticky top-0 z-40 md:hidden bg-background/80 backdrop-blur-lg border-b border-border/50">
          <div className="flex justify-between items-center h-16 px-4">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="bg-primary/10 p-1.5 rounded-lg group-hover:bg-primary/20 transition-colors">
                <RouteIcon className="w-5 h-5 text-primary" />
              </div>
              <span className="font-display font-bold text-lg text-foreground hidden xs:inline">
                Road<span className="text-primary">Trip</span>
              </span>
            </Link>

            {/* Mobile Profile Button */}
            <button 
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
            >
              {user ? (
                <UserCircle className="w-6 h-6 text-primary" />
              ) : (
                <Settings className="w-6 h-6 text-muted-foreground" />
              )}
            </button>

            {/* Mobile Profile Menu */}
            <AnimatePresence>
              {isProfileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute top-16 right-4 bg-card rounded-lg border border-border shadow-lg p-4 min-w-48"
                >
                  {user ? (
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center gap-2 px-3 py-2 text-sm">
                        <span className="font-medium text-foreground">{user.username}</span>
                      </div>
                      <Button 
                        variant="ghost" 
                        onClick={() => { logout(); setIsProfileOpen(false); }}
                        className="w-full justify-start gap-2 text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        <LogOut className="w-4 h-4" />
                        Log out
                      </Button>
                    </div>
                  ) : (
                    <form onSubmit={(e) => { handleLogin(e); setIsProfileOpen(false); }} className="flex flex-col gap-2">
                      <label className="text-xs font-medium text-muted-foreground">Sign in</label>
                      <Input 
                        placeholder="Username..." 
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="h-9 text-sm rounded-lg bg-muted/50 border-transparent"
                      />
                      <Button 
                        type="submit" 
                        disabled={isLoggingIn || !username.trim()}
                        size="sm"
                        className="w-full rounded-lg"
                      >
                        Continue
                      </Button>
                    </form>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        <main className="flex-1 flex flex-col relative z-0 pb-20 md:pb-0">
          {children}
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-card/90 backdrop-blur-lg border-t border-border shadow-lg">
          <div className="flex justify-around h-20 items-center max-w-2xl mx-auto w-full">
            {navLinks.map((link) => {
              const isActive = location === link.href;
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex-1 flex flex-col items-center justify-center gap-1 h-full group"
                >
                  <div className={`p-2 rounded-lg transition-all ${isActive ? "bg-primary/20" : "group-hover:bg-muted"}`}>
                    <Icon className={`w-6 h-6 transition-colors ${isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"}`} />
                  </div>
                  <span className={`text-xs font-medium transition-colors ${isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"}`}>
                    {link.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
