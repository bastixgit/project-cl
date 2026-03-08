import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertStopSchema } from "@shared/schema";
import { useCreateStop } from "@/hooks/use-stops";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { MapPin } from "lucide-react";

const formSchema = insertStopSchema.omit({ tripId: true }).extend({
  dateVisited: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface StopFormProps {
  tripId: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lat: number;
  lng: number;
  nextOrderIndex: number;
}

export function StopFormDialog({ tripId, open, onOpenChange, lat, lng, nextOrderIndex }: StopFormProps) {
  const { mutate: createStop, isPending } = useCreateStop();

  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      lat,
      lng,
      orderIndex: nextOrderIndex,
    }
  });

  // Update default values when props change
  useState(() => {
    reset({ lat, lng, orderIndex: nextOrderIndex });
  });

  const onSubmit = (data: FormData) => {
    createStop(
      { tripId, data: { ...data, dateVisited: data.dateVisited ? new Date(data.dateVisited) : undefined } },
      {
        onSuccess: () => {
          onOpenChange(false);
          reset();
        }
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] rounded-3xl p-6 border-0 shadow-2xl">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-2xl font-display flex items-center gap-2">
            <MapPin className="w-6 h-6 text-primary" />
            Add a Stop
          </DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Pinpoint your location and add some details.
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="space-y-2">
            <Label htmlFor="title">Location Name</Label>
            <Input 
              id="title" 
              placeholder="e.g. Grand Canyon Viewpoint" 
              {...register("title")} 
              className="rounded-xl h-11"
            />
            {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Story / Details</Label>
            <Textarea 
              id="description" 
              placeholder="What happened here?" 
              {...register("description")} 
              className="rounded-xl resize-none h-24"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="dateVisited">Date Visited</Label>
            <Input 
              id="dateVisited" 
              type="date" 
              {...register("dateVisited")} 
              className="rounded-xl h-11"
            />
          </div>

          {/* Hidden fields for lat/lng/order */}
          <input type="hidden" step="any" {...register("lat", { valueAsNumber: true })} />
          <input type="hidden" step="any" {...register("lng", { valueAsNumber: true })} />
          <input type="hidden" {...register("orderIndex", { valueAsNumber: true })} />

          <div className="text-xs text-muted-foreground bg-muted p-3 rounded-lg flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            <span>Coordinates saved: {lat.toFixed(4)}, {lng.toFixed(4)}</span>
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isPending}
              className="rounded-xl bg-primary hover:bg-primary/90 text-white shadow-md shadow-primary/20"
            >
              {isPending ? "Adding..." : "Save Stop"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
