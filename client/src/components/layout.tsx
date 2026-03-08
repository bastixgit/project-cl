import { ReactNode, useState } from "react";
import { Link, useLocation } from "wouter";
import { Map, Compass, Library, UserCircle, LogOut, Menu, X, Route as RouteIcon } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { user, login, logout, isLoggingIn } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [username, setUsername] = useState("");

  const navLinks = [
    { href: "/explore", label: "Explore", icon: Compass },
    { href: "/my-trips", label: "My Trips", icon: Library },
  ];

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim()) {
      login(username.trim());
      setUsername("");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background relative selection:bg-primary/20">
      <header className="sticky top-0 z-50 glass-nav">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="bg-primary/10 p-2.5 rounded-xl group-hover:bg-primary/20 transition-colors">
                <RouteIcon className="w-7 h-7 text-primary group-hover:scale-110 transition-transform" />
              </div>
              <span className="font-display font-bold text-2xl tracking-tight text-foreground">
                Road<span className="text-primary">Trip</span>
              </span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => {
                const isActive = location === link.href;
                const Icon = link.icon;
                return (
                  <Link 
                    key={link.href} 
                    href={link.href}
                    className={`flex items-center gap-2 font-medium transition-colors ${
                      isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? "text-primary" : ""}`} />
                    {link.label}
                  </Link>
                );
              })}

              <div className="w-px h-8 bg-border mx-2" />

              {user ? (
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 bg-secondary/20 px-4 py-2 rounded-full border border-secondary/30">
                    <UserCircle className="w-5 h-5 text-secondary-foreground" />
                    <span className="font-medium text-sm text-secondary-foreground">{user.username}</span>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => logout()}
                    className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full"
                    title="Log out"
                  >
                    <LogOut className="w-5 h-5" />
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleLogin} className="flex items-center gap-2">
                  <Input 
                    placeholder="Enter username" 
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-40 rounded-xl bg-muted/50 border-transparent focus:bg-background transition-all"
                  />
                  <Button 
                    type="submit" 
                    disabled={isLoggingIn || !username.trim()}
                    className="rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-md shadow-primary/20 transition-all hover:-translate-y-0.5 active:translate-y-0"
                  >
                    Login
                  </Button>
                </form>
              )}
            </nav>

            {/* Mobile Menu Toggle */}
            <button 
              className="md:hidden p-2 text-muted-foreground hover:text-foreground"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden border-t border-border overflow-hidden bg-background"
            >
              <div className="px-4 py-6 flex flex-col gap-4">
                {navLinks.map((link) => (
                  <Link 
                    key={link.href} 
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-3 p-4 rounded-xl hover:bg-muted font-medium text-lg"
                  >
                    <link.icon className="w-6 h-6 text-primary" />
                    {link.label}
                  </Link>
                ))}
                
                <div className="h-px bg-border my-2" />
                
                {user ? (
                  <div className="flex flex-col gap-4 p-4">
                    <div className="flex items-center gap-3">
                      <UserCircle className="w-6 h-6 text-primary" />
                      <span className="font-medium text-lg">{user.username}</span>
                    </div>
                    <Button 
                      variant="destructive" 
                      onClick={() => { logout(); setIsMobileMenuOpen(false); }}
                      className="w-full rounded-xl"
                    >
                      Log out
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleLogin} className="flex flex-col gap-3 p-4">
                    <label className="text-sm font-medium text-muted-foreground">Sign in instantly</label>
                    <Input 
                      placeholder="Choose a username..." 
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="rounded-xl h-12 text-lg"
                    />
                    <Button 
                      type="submit" 
                      disabled={isLoggingIn || !username.trim()}
                      className="w-full rounded-xl h-12 text-lg"
                    >
                      Continue
                    </Button>
                  </form>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1 flex flex-col relative z-0">
        {children}
      </main>
    </div>
  );
}
