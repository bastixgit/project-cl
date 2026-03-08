import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { InsertStop, StopResponse, Photo } from "@shared/schema";

export function useCreateStop() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ tripId, data }: { tripId: number; data: Omit<InsertStop, 'tripId'> }) => {
      const url = buildUrl(api.stops.create.path, { tripId });
      const res = await fetch(url, {
        method: api.stops.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create stop");
      return res.json() as Promise<StopResponse>;
    },
    onSuccess: (_, { tripId }) => {
      queryClient.invalidateQueries({ queryKey: [api.trips.get.path, tripId] });
    },
  });
}

export function useDeleteStop() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ stopId, tripId }: { stopId: number; tripId: number }) => {
      const url = buildUrl(api.stops.delete.path, { id: stopId });
      const res = await fetch(url, {
        method: api.stops.delete.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete stop");
    },
    onSuccess: (_, { tripId }) => {
      queryClient.invalidateQueries({ queryKey: [api.trips.get.path, tripId] });
    },
  });
}

export function useUploadPhoto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ stopId, file }: { stopId: number; file: File }) => {
      const url = buildUrl(api.photos.create.path, { stopId });
      const formData = new FormData();
      formData.append("image", file);
      
      const res = await fetch(url, {
        method: api.photos.create.method,
        body: formData,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to upload photo");
      return res.json() as Promise<Photo>;
    },
    onSuccess: () => {
      // Invalidate all trips to refresh the specific trip data cleanly
      // (Could optimize by passing tripId, but keeping it simple)
      queryClient.invalidateQueries({ queryKey: [api.trips.get.path] });
    },
  });
}
