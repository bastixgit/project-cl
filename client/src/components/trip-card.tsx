import { Link } from "wouter";
import { format } from "date-fns";
import { MapPin, Calendar, Heart, MessageCircle } from "lucide-react";
import { TripResponse } from "@shared/schema";
import { useToggleLikeTrip } from "@/hooks/use-trips";
import { useAuth } from "@/hooks/use-auth";

export function TripCard({ trip }: { trip: TripResponse }) {
  const { user } = useAuth();
  const { mutate: toggleLike } = useToggleLikeTrip();
  
  const stopCount = trip.stops?.length || 0;
  
  // Create a beautiful gradient fallback if no cover image
  const gradientId = (trip.id * 13) % 5;
  const gradients = [
    "from-teal-400 to-emerald-500",
    "from-blue-500 to-indigo-500",
    "from-orange-400 to-rose-400",
    "from-violet-500 to-purple-500",
    "from-amber-400 to-orange-500"
  ];
  const bgClass = `bg-gradient-to-br ${gradients[gradientId]}`;

  const handleLike = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return; // Could show toast here
    toggleLike(trip.id);
  };

  return (
    <Link href={`/trip/${trip.id}`}>
      <div className="group h-full bg-card rounded-3xl overflow-hidden border border-border/50 shadow-md shadow-black/5 hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-1 transition-all duration-300 ease-out cursor-pointer flex flex-col">
        
        {/* Cover Image Area */}
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          {trip.coverImageUrl ? (
            <img 
              src={trip.coverImageUrl} 
              alt={trip.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className={`w-full h-full ${bgClass} opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500`} />
          )}
          
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />
          
          <div className="absolute top-4 left-4 bg-background/90 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-sm">
            <MapPin className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs font-semibold text-foreground">{stopCount} stops</span>
          </div>

          {user && (
            <button 
              onClick={handleLike}
              className="absolute top-4 right-4 p-2 rounded-full bg-background/50 backdrop-blur-md hover:bg-background/90 transition-colors shadow-sm"
            >
              <Heart 
                className={`w-4 h-4 ${trip.isLikedByCurrentUser ? "fill-rose-500 text-rose-500" : "text-foreground"}`} 
              />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col flex-1">
          <div className="flex items-center gap-2 mb-3">
            {trip.user?.avatarUrl ? (
              <img src={trip.user.avatarUrl} className="w-6 h-6 rounded-full" alt={trip.user.username} />
            ) : (
              <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                <span className="text-[10px] font-bold text-primary">{trip.user?.username.charAt(0).toUpperCase()}</span>
              </div>
            )}
            <span className="text-sm font-medium text-muted-foreground">{trip.user?.username}</span>
          </div>

          <h3 className="font-display text-xl font-bold text-foreground mb-2 line-clamp-1 group-hover:text-primary transition-colors">
            {trip.title}
          </h3>
          
          <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
            {trip.description || "A wonderful journey filled with memories and beautiful destinations."}
          </p>

          <div className="flex items-center justify-between pt-4 border-t border-border/50">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Calendar className="w-4 h-4" />
              <span className="text-xs font-medium">
                {trip.startDate ? format(new Date(trip.startDate), 'MMM d, yyyy') : 'Anytime'}
              </span>
            </div>
            
            <div className="flex items-center gap-4 text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <Heart className="w-4 h-4" />
                <span className="text-xs font-medium">{trip.likeCount || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
