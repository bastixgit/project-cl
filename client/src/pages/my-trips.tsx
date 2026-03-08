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
      <div className="w-full max-w-3xl mx-auto px-4 py-16 sm:py-32 text-center flex flex-col items-center">
        <Library className="w-12 h-12 sm:w-16 sm:h-16 text-muted-foreground mb-4 sm:mb-6 opacity-50" />
        <h1 className="font-display text-3xl sm:text-4xl font-bold mb-3 sm:mb-4">Your Travel Library</h1>
        <p className="text-base sm:text-lg text-muted-foreground mb-6 sm:mb-8">Sign in to start mapping your own journeys and saving your memories.</p>
        {/* The layout header has the login form, so we just prompt them */}
        <div className="px-4 sm:px-6 py-3 sm:py-4 bg-primary/10 rounded-xl sm:rounded-2xl text-primary font-medium text-sm sm:text-base">
          Use the sign-in button to continue.
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex-1 flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-6 mb-8 sm:mb-12">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-foreground tracking-tight">
            My Trips
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground mt-2 sm:mt-3 max-w-xl">
            All your planned routes, past journeys, and saved memories in one place.
          </p>
        </div>
        
        <div className="w-full sm:w-auto">
          <CreateTripDialog />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="rounded-2xl sm:rounded-3xl overflow-hidden border border-border/50 bg-card">
              <Skeleton className="w-full aspect-[4/3]" />
              <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
                <Skeleton className="h-5 sm:h-6 w-2/3" />
                <Skeleton className="h-3 sm:h-4 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : trips?.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 sm:py-24 text-center bg-card rounded-2xl sm:rounded-3xl border border-border/50 shadow-sm">
          <div className="w-20 h-20 sm:w-24 sm:h-24 bg-primary/10 rounded-full flex items-center justify-center mb-4 sm:mb-6">
            <Route className="w-9 h-9 sm:w-10 sm:h-10 text-primary" />
          </div>
          <h3 className="text-2xl sm:text-3xl font-display font-bold text-foreground mb-2 sm:mb-3">Blank Canvas</h3>
          <p className="text-base sm:text-lg text-muted-foreground max-w-md mb-6 sm:mb-8 px-2">
            You haven't planned any trips yet. Where is your next adventure taking you?
          </p>
          <CreateTripDialog />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8">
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
