import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { TripResponse, InsertTrip } from "@shared/schema";

export function usePublicTrips(search?: string) {
  return useQuery({
    queryKey: [api.trips.listPublic.path, search],
    queryFn: async () => {
      const url = new URL(api.trips.listPublic.path, window.location.origin);
      if (search) url.searchParams.append("search", search);
      const res = await fetch(url.toString(), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch trips");
      return api.trips.listPublic.responses[200].parse(await res.json()) as TripResponse[];
    },
  });
}

export function useMyTrips() {
  return useQuery({
    queryKey: [api.trips.listMine.path],
    queryFn: async () => {
      const res = await fetch(api.trips.listMine.path, { credentials: "include" });
      if (res.status === 401) return [];
      if (!res.ok) throw new Error("Failed to fetch my trips");
      return api.trips.listMine.responses[200].parse(await res.json()) as TripResponse[];
    },
  });
}

export function useTrip(id: number) {
  return useQuery({
    queryKey: [api.trips.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.trips.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch trip");
      return api.trips.get.responses[200].parse(await res.json()) as TripResponse;
    },
    enabled: !!id,
  });
}

export function useCreateTrip() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: any) => {
      // Filter out empty strings and convert dates properly
      const payload: any = {
        title: data.title,
        description: data.description || undefined,
        coverImageUrl: data.coverImageUrl || undefined,
        isPublic: data.isPublic !== false,
      };

      // Handle dates - convert valid date strings to ISO format
      if (data.startDate && data.startDate.trim()) {
        try {
          payload.startDate = new Date(data.startDate).toISOString();
        } catch {
          // If date conversion fails, don't include it
        }
      }
      if (data.endDate && data.endDate.trim()) {
        try {
          payload.endDate = new Date(data.endDate).toISOString();
        } catch {
          // If date conversion fails, don't include it
        }
      }

      const res = await fetch(api.trips.create.path, {
        method: api.trips.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include",
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create trip");
      }
      return res.json() as Promise<any>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.trips.listMine.path] });
      queryClient.invalidateQueries({ queryKey: [api.trips.listPublic.path] });
    },
  });
}

export function useUpdateTrip() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<InsertTrip> }) => {
      const url = buildUrl(api.trips.update.path, { id });
      const res = await fetch(url, {
        method: api.trips.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update trip");
      return res.json() as Promise<TripResponse>;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: [api.trips.get.path, id] });
      queryClient.invalidateQueries({ queryKey: [api.trips.listMine.path] });
      queryClient.invalidateQueries({ queryKey: [api.trips.listPublic.path] });
    },
  });
}

export function useDeleteTrip() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.trips.delete.path, { id });
      const res = await fetch(url, {
        method: api.trips.delete.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete trip");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.trips.listMine.path] });
      queryClient.invalidateQueries({ queryKey: [api.trips.listPublic.path] });
    },
  });
}

export function useToggleLikeTrip() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.trips.like.path, { id });
      const res = await fetch(url, {
        method: api.trips.like.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to toggle like");
      return res.json() as Promise<{ liked: boolean; likeCount: number }>;
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: [api.trips.get.path, id] });
      queryClient.invalidateQueries({ queryKey: [api.trips.listPublic.path] });
    },
  });
}
