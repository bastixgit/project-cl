import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Compass, MapPin } from "lucide-react";
import { usePublicTrips } from "@/hooks/use-trips";
import { TripCard } from "@/components/trip-card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

export default function Explore() {
  const [search, setSearch] = useState("");
  // Only search when user stops typing (simple debounce effect could be added, but keeping it simple)
  const { data: trips, isLoading } = usePublicTrips(search || undefined);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex-1 flex flex-col">
      <div className="flex flex-col gap-6 sm:gap-8 mb-8 sm:mb-12">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-foreground tracking-tight flex items-center gap-2 sm:gap-3">
            <Compass className="w-7 h-7 sm:w-10 sm:h-10 text-primary flex-shrink-0" />
            Explore Trips
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground mt-2 sm:mt-3 max-w-xl">
            Discover breathtaking journeys curated by travelers around the world. Get inspired for your next adventure.
          </p>
        </div>
        
        <div className="relative w-full">
          <div className="absolute inset-y-0 left-0 pl-3 sm:pl-4 flex items-center pointer-events-none">
            <Search className="w-5 h-5 text-muted-foreground" />
          </div>
          <Input 
            placeholder="Search destinations, titles..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 sm:pl-11 h-12 sm:h-14 rounded-xl sm:rounded-2xl bg-card border-border/50 shadow-sm text-base focus-visible:ring-primary/20 transition-all"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="rounded-2xl sm:rounded-3xl overflow-hidden border border-border/50 bg-card">
              <Skeleton className="w-full aspect-[4/3]" />
              <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
                <Skeleton className="h-5 sm:h-6 w-2/3" />
                <Skeleton className="h-3 sm:h-4 w-full" />
                <Skeleton className="h-3 sm:h-4 w-4/5" />
              </div>
            </div>
          ))}
        </div>
      ) : trips?.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 sm:py-20 text-center bg-muted/30 rounded-2xl sm:rounded-3xl border border-border/50 border-dashed">
          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-background rounded-full flex items-center justify-center mb-4 sm:mb-6 shadow-sm">
            <MapPin className="w-7 h-7 sm:w-8 sm:h-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl sm:text-2xl font-display font-bold text-foreground mb-2">No trips found</h3>
          <p className="text-sm sm:text-base text-muted-foreground max-w-md px-2">
            We couldn't find any public trips matching your search. Try different keywords.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8">
          {trips?.map((trip, i) => (
            <motion.div
              key={trip.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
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
