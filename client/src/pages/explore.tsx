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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1 w-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground tracking-tight flex items-center gap-3">
            <Compass className="w-10 h-10 text-primary" />
            Explore Trips
          </h1>
          <p className="text-lg text-muted-foreground mt-3 max-w-xl">
            Discover breathtaking journeys curated by travelers around the world. Get inspired for your next adventure.
          </p>
        </div>
        
        <div className="relative w-full md:w-80">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="w-5 h-5 text-muted-foreground" />
          </div>
          <Input 
            placeholder="Search destinations, titles..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-11 h-14 rounded-2xl bg-card border-border/50 shadow-sm text-base focus-visible:ring-primary/20 transition-all"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="rounded-3xl overflow-hidden border border-border/50 bg-card">
              <Skeleton className="w-full aspect-[4/3]" />
              <div className="p-6 space-y-4">
                <Skeleton className="h-6 w-2/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
              </div>
            </div>
          ))}
        </div>
      ) : trips?.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center bg-muted/30 rounded-3xl border border-border/50 border-dashed">
          <div className="w-20 h-20 bg-background rounded-full flex items-center justify-center mb-6 shadow-sm">
            <MapPin className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-2xl font-display font-bold text-foreground mb-2">No trips found</h3>
          <p className="text-muted-foreground max-w-md">
            We couldn't find any public trips matching your search. Try different keywords.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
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
