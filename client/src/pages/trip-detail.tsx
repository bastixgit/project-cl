import { useState } from "react";
import { useParams, Link } from "wouter";
import { format } from "date-fns";
import { MapPin, Calendar, Heart, MessageCircle, ArrowLeft, Image as ImageIcon, Plus, Navigation } from "lucide-react";
import { useTrip, useToggleLikeTrip } from "@/hooks/use-trips";
import { useUploadPhoto } from "@/hooks/use-stops";
import { useComments, useCreateComment } from "@/hooks/use-comments";
import { useAuth } from "@/hooks/use-auth";
import { MapView } from "@/components/map-view";
import { StopFormDialog } from "@/components/stop-form";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";

export default function TripDetail() {
  const { id } = useParams();
  const tripId = parseInt(id || "0", 10);
  const { user } = useAuth();
  
  const { data: trip, isLoading } = useTrip(tripId);
  const { mutate: toggleLike } = useToggleLikeTrip();
  
  // Comments state
  const { data: comments } = useComments(tripId);
  const { mutate: postComment, isPending: isPostingComment } = useCreateComment();
  const [commentText, setCommentText] = useState("");

  // Map click / stop creation state
  const [mapClicked, setMapClicked] = useState<{lat: number, lng: number} | null>(null);
  const [isStopDialogOpen, setIsStopDialogOpen] = useState(false);

  // Photo upload state
  const { mutate: uploadPhoto, isPending: isUploading } = useUploadPhoto();
  const [uploadingStopId, setUploadingStopId] = useState<number | null>(null);

  if (isLoading) return <TripDetailSkeleton />;
  if (!trip) return <div className="p-12 text-center text-xl font-bold">Trip not found</div>;

  const isOwner = user?.id === trip.userId;
  const stops = trip.stops || [];
  const sortedStops = [...stops].sort((a, b) => a.orderIndex - b.orderIndex);

  const handleMapClick = (lat: number, lng: number) => {
    if (!isOwner) return;
    setMapClicked({ lat, lng });
    setIsStopDialogOpen(true);
  };

  const handlePhotoUpload = (stopId: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setUploadingStopId(stopId);
    uploadPhoto(
      { stopId, file },
      { onSettled: () => setUploadingStopId(null) }
    );
  };

  const submitComment = () => {
    if (!commentText.trim()) return;
    postComment(
      { tripId, content: commentText.trim() },
      { onSuccess: () => setCommentText("") }
    );
  };

  return (
    <div className="flex-1 w-full bg-background flex flex-col">
      {/* Header Banner */}
      <div className="relative h-[40vh] min-h-[300px] bg-muted overflow-hidden shrink-0">
        {trip.coverImageUrl ? (
          <img src={trip.coverImageUrl} className="w-full h-full object-cover" alt={trip.title} />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-teal-600 to-blue-700" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        
        <div className="absolute inset-0 p-6 md:p-12 flex flex-col justify-between max-w-7xl mx-auto w-full">
          <div>
            <Link href="/explore">
              <Button variant="outline" size="icon" className="bg-background/20 backdrop-blur-md border-white/20 text-white hover:bg-background/40 hover:text-white rounded-full">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
          </div>
          <div className="text-foreground pt-12">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-primary/20 backdrop-blur-md px-4 py-1.5 rounded-full text-primary font-bold text-sm border border-primary/20 shadow-sm">
                {stops.length} Stops
              </div>
              {trip.startDate && (
                <div className="bg-secondary/20 backdrop-blur-md px-4 py-1.5 rounded-full text-secondary-foreground font-semibold text-sm border border-secondary/20 shadow-sm flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  {format(new Date(trip.startDate), 'MMM d, yyyy')}
                </div>
              )}
            </div>
            <h1 className="font-display text-4xl md:text-6xl font-bold tracking-tight mb-4 text-foreground">{trip.title}</h1>
            <div className="flex items-center gap-4 text-muted-foreground text-lg">
              <span className="font-medium flex items-center gap-2">
                By {trip.user?.username || 'Traveler'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-8">
        
        {/* Left Column: Timeline & Details */}
        <div className="flex-1 flex flex-col gap-8 order-2 lg:order-1">
          {trip.description && (
            <div className="bg-card p-6 md:p-8 rounded-3xl border border-border/50 shadow-sm">
              <h3 className="font-display font-bold text-xl mb-3">About this journey</h3>
              <p className="text-muted-foreground leading-relaxed text-lg whitespace-pre-wrap">
                {trip.description}
              </p>
            </div>
          )}

          {/* Timeline Section */}
          <div className="bg-card p-6 md:p-8 rounded-3xl border border-border/50 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <h3 className="font-display font-bold text-2xl flex items-center gap-2">
                <Navigation className="w-6 h-6 text-primary" />
                Route & Timeline
              </h3>
              {isOwner && (
                <Button 
                  onClick={() => handleMapClick(39.8, -98.5)} // Fallback if they just click the button
                  variant="outline"
                  className="rounded-xl border-dashed border-2 hover:bg-primary/5 hover:text-primary hover:border-primary/50"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Stop manually
                </Button>
              )}
            </div>

            {sortedStops.length === 0 ? (
              <div className="text-center py-12 bg-muted/30 rounded-2xl border border-dashed border-border/50">
                <MapPin className="w-12 h-12 text-muted-foreground/50 mx-auto mb-3" />
                <p className="text-muted-foreground text-lg">No stops added yet.</p>
                {isOwner && <p className="text-sm mt-1 text-primary">Click anywhere on the map to add your first stop!</p>}
              </div>
            ) : (
              <div className="relative pl-4 md:pl-8 border-l-2 border-border space-y-12">
                {sortedStops.map((stop, i) => (
                  <div key={stop.id} className="relative">
                    {/* Timeline Node */}
                    <div className="absolute -left-[21px] md:-left-[37px] top-1 w-10 h-10 rounded-full bg-background border-4 border-primary flex items-center justify-center shadow-md">
                      <span className="text-primary font-bold text-sm">{i + 1}</span>
                    </div>

                    <div className="pl-6">
                      <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-2 mb-2">
                        <h4 className="text-xl font-bold text-foreground">{stop.title}</h4>
                        {stop.dateVisited && (
                          <span className="text-sm font-medium text-muted-foreground bg-muted px-2 py-1 rounded-md">
                            {format(new Date(stop.dateVisited), 'MMM d, yyyy')}
                          </span>
                        )}
                      </div>
                      
                      {stop.description && (
                        <p className="text-muted-foreground mb-6 text-base leading-relaxed">{stop.description}</p>
                      )}

                      {/* Photo Gallery for Stop */}
                      <div className="space-y-3">
                        {stop.photos && stop.photos.length > 0 && (
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {stop.photos.map(photo => (
                              <div key={photo.id} className="aspect-square rounded-2xl overflow-hidden bg-muted shadow-sm group">
                                <img src={photo.url} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="Stop photo" />
                              </div>
                            ))}
                          </div>
                        )}
                        
                        {isOwner && (
                          <div className="relative">
                            <input 
                              type="file" 
                              id={`photo-upload-${stop.id}`}
                              className="hidden" 
                              accept="image/*"
                              onChange={(e) => handlePhotoUpload(stop.id, e)}
                            />
                            <Label 
                              htmlFor={`photo-upload-${stop.id}`}
                              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                                isUploading && uploadingStopId === stop.id 
                                  ? 'bg-muted text-muted-foreground pointer-events-none' 
                                  : 'bg-secondary/10 text-secondary-foreground hover:bg-secondary/20 border border-secondary/20'
                              }`}
                            >
                              <ImageIcon className="w-4 h-4" />
                              {isUploading && uploadingStopId === stop.id ? "Uploading..." : "Add Photo"}
                            </Label>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Comments Section */}
          <div className="bg-card p-6 md:p-8 rounded-3xl border border-border/50 shadow-sm mt-8">
            <h3 className="font-display font-bold text-2xl flex items-center gap-2 mb-6">
              <MessageCircle className="w-6 h-6 text-primary" />
              Stories & Comments
            </h3>

            {user ? (
              <div className="flex gap-4 mb-8">
                <div className="w-10 h-10 rounded-full bg-primary/20 shrink-0 flex items-center justify-center">
                  <span className="font-bold text-primary">{user.username.charAt(0).toUpperCase()}</span>
                </div>
                <div className="flex-1 flex flex-col gap-3">
                  <Textarea 
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Share your thoughts or ask a question..."
                    className="resize-none rounded-xl bg-muted/50 border-transparent focus:bg-background"
                  />
                  <div className="flex justify-end">
                    <Button 
                      onClick={submitComment}
                      disabled={isPostingComment || !commentText.trim()}
                      className="rounded-xl px-6 bg-primary hover:bg-primary/90 text-white"
                    >
                      Post
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-muted p-4 rounded-xl text-center mb-8">
                <p className="text-muted-foreground">Log in to leave a comment.</p>
              </div>
            )}

            <div className="space-y-6">
              {comments?.length === 0 ? (
                <p className="text-center text-muted-foreground py-4">No comments yet. Be the first!</p>
              ) : (
                comments?.map((comment) => (
                  <div key={comment.id} className="flex gap-4 p-4 rounded-2xl hover:bg-muted/30 transition-colors">
                    <div className="w-10 h-10 rounded-full bg-secondary/20 shrink-0 flex items-center justify-center">
                      <span className="font-bold text-secondary-foreground">{comment.user.username.charAt(0).toUpperCase()}</span>
                    </div>
                    <div>
                      <div className="flex items-baseline gap-2 mb-1">
                        <span className="font-bold text-foreground">{comment.user.username}</span>
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(comment.createdAt!), 'MMM d')}
                        </span>
                      </div>
                      <p className="text-foreground/90">{comment.content}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Sticky Map */}
        <div className="w-full lg:w-[45%] lg:max-w-lg order-1 lg:order-2">
          <div className="sticky top-28 h-[50vh] lg:h-[calc(100vh-140px)] rounded-3xl overflow-hidden shadow-xl border border-border bg-muted">
            {/* Map Overlay info */}
            <div className="absolute top-4 right-4 z-[400] flex gap-2">
              <Button 
                onClick={() => user ? toggleLike(trip.id) : null}
                variant="secondary" 
                className="rounded-full shadow-lg bg-background/90 backdrop-blur font-bold hover:bg-background"
              >
                <Heart className={`w-4 h-4 mr-2 ${trip.isLikedByCurrentUser ? "fill-rose-500 text-rose-500" : ""}`} />
                {trip.likeCount || 0}
              </Button>
            </div>

            {isOwner && (
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[400] bg-background/90 backdrop-blur-md px-6 py-3 rounded-full shadow-xl border border-border font-medium text-sm text-foreground flex items-center gap-2 pointer-events-none">
                <MapPin className="w-4 h-4 text-primary" />
                Click anywhere on map to add a stop
              </div>
            )}

            <MapView 
              stops={sortedStops} 
              onMapClick={handleMapClick}
              interactive={true}
            />
          </div>
        </div>

      </div>

      {isOwner && mapClicked && (
        <StopFormDialog 
          tripId={tripId}
          open={isStopDialogOpen}
          onOpenChange={setIsStopDialogOpen}
          lat={mapClicked.lat}
          lng={mapClicked.lng}
          nextOrderIndex={stops.length}
        />
      )}
    </div>
  );
}

function TripDetailSkeleton() {
  return (
    <div className="flex-1 w-full flex flex-col">
      <Skeleton className="w-full h-[40vh] min-h-[300px] rounded-none" />
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-8">
        <div className="flex-1 flex flex-col gap-8 order-2 lg:order-1">
          <Skeleton className="h-40 rounded-3xl w-full" />
          <Skeleton className="h-96 rounded-3xl w-full" />
        </div>
        <div className="w-full lg:w-[45%] lg:max-w-lg order-1 lg:order-2">
          <Skeleton className="h-[50vh] lg:h-[calc(100vh-140px)] rounded-3xl w-full" />
        </div>
      </div>
    </div>
  );
}
