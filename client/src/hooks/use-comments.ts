import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { CommentResponse, InsertComment } from "@shared/schema";

export function useComments(tripId: number) {
  return useQuery({
    queryKey: [api.comments.list.path, tripId],
    queryFn: async () => {
      const url = buildUrl(api.comments.list.path, { tripId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch comments");
      return api.comments.list.responses[200].parse(await res.json()) as CommentResponse[];
    },
    enabled: !!tripId,
  });
}

export function useCreateComment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ tripId, content }: { tripId: number; content: string }) => {
      const url = buildUrl(api.comments.create.path, { tripId });
      const res = await fetch(url, {
        method: api.comments.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to post comment");
      return res.json() as Promise<CommentResponse>;
    },
    onSuccess: (_, { tripId }) => {
      queryClient.invalidateQueries({ queryKey: [api.comments.list.path, tripId] });
    },
  });
}
