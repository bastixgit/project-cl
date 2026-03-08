import { motion } from "framer-motion";
import { Library, Plus } from "lucide-react";
import { useMyTrips } from "@/hooks/use-trips";
import { useAuth } from "@/hooks/use-auth";
import { TripCard } from "@/components/trip-card";
import { CreateTripDialog } from "@/components/trip-form";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function MyTrips() {
  const { user } = useAuth();
  const { data: trips, isLoading } = useMyTrips();

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-32 text-center flex flex-col items-center">
        <Library className="w-16 h-16 text-muted-foreground mb-6 opacity-50" />
        <h1 className="font-display text-4xl font-bold mb-4">Your Travel Library</h1>
        <p className="text-lg text-muted-foreground mb-8">Sign in to start mapping your own journeys and saving your memories.</p>
        {/* The layout header has the login form, so we just prompt them */}
        <div className="px-6 py-4 bg-primary/10 rounded-2xl text-primary font-medium">
          Use the login field in the top right to continue.
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1 w-full">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
        <div>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground tracking-tight">
            My Trips
          </h1>
          <p className="text-lg text-muted-foreground mt-3 max-w-xl">
            All your planned routes, past journeys, and saved memories in one place.
          </p>
        </div>
        
        <CreateTripDialog />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="rounded-3xl overflow-hidden border border-border/50 bg-card">
              <Skeleton className="w-full aspect-[4/3]" />
              <div className="p-6 space-y-4">
                <Skeleton className="h-6 w-2/3" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : trips?.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center bg-card rounded-3xl border border-border/50 shadow-sm">
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-6">
            <Route className="w-10 h-10 text-primary" />
          </div>
          <h3 className="text-3xl font-display font-bold text-foreground mb-3">Blank Canvas</h3>
          <p className="text-lg text-muted-foreground max-w-md mb-8">
            You haven't planned any trips yet. Where is your next adventure taking you?
          </p>
          <CreateTripDialog />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {trips?.map((trip, i) => (
            <motion.div
              key={trip.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className="h-full"
            >
              <TripCard trip={trip} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

// Just importing this so it doesn't fail compilation
import { Route } from "lucide-react";
