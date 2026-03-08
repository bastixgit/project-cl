import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateTrip } from "@/hooks/use-trips";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { MapPin, Plus, AlertCircle } from "lucide-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  title: z.string().min(1, "Trip title is required"),
  description: z.string().optional().default(""),
  startDate: z.string().optional().default(""),
  endDate: z.string().optional().default(""),
  coverImageUrl: z.string().optional().default(""),
  isPublic: z.boolean().default(true),
});

type FormData = z.infer<typeof formSchema>;

export function CreateTripDialog() {
  const [open, setOpen] = useState(false);
  const [, setLocation] = useLocation();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const { toast } = useToast();
  const { mutate: createTrip, isPending } = useCreateTrip();

  const { register, handleSubmit, formState: { errors }, setValue, watch, reset } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      startDate: "",
      endDate: "",
      coverImageUrl: "",
      isPublic: true,
    }
  });

  const isPublic = watch("isPublic");

  const onSubmit = (data: FormData) => {
    setSubmitError(null);
    createTrip(data, {
      onSuccess: (newTrip) => {
        toast({ title: "Trip created!", description: "Your journey has been started." });
        reset();
        setOpen(false);
        setLocation(`/trip/${newTrip.id}`);
      },
      onError: (error) => {
        const message = error instanceof Error ? error.message : "Failed to create trip";
        setSubmitError(message);
        toast({ title: "Error", description: message, variant: "destructive" });
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="rounded-xl font-semibold shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all gap-2">
          <Plus className="w-4 h-4" />
          Plan New Trip
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] rounded-3xl p-0 overflow-hidden border-0 shadow-2xl">
        <div className="bg-gradient-to-r from-primary to-blue-500 p-6 text-white">
          <DialogHeader>
            <DialogTitle className="text-2xl font-display flex items-center gap-2 text-white">
              <MapPin className="w-6 h-6" />
              Where to next?
            </DialogTitle>
          </DialogHeader>
          <p className="text-primary-foreground/80 text-sm mt-2">
            Start a new journey and map out your stops.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 flex flex-col gap-5 bg-background">
          {submitError && (
            <div className="flex gap-3 p-3 rounded-lg bg-destructive/10 border border-destructive/30">
              <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
              <p className="text-sm text-destructive">{submitError}</p>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="title" className="text-foreground font-semibold">Trip Title *</Label>
            <Input 
              id="title" 
              placeholder="e.g. Pacific Coast Highway" 
              {...register("title")} 
              className="rounded-xl bg-muted/50 border-transparent focus:bg-background h-12"
            />
            {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-foreground font-semibold">Description</Label>
            <Textarea 
              id="description" 
              placeholder="What's the vibe?" 
              {...register("description")} 
              className="rounded-xl bg-muted/50 border-transparent focus:bg-background resize-none h-24"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate" className="text-foreground font-semibold">Start Date</Label>
              <Input 
                id="startDate" 
                type="date" 
                {...register("startDate")} 
                className="rounded-xl bg-muted/50 border-transparent h-12"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate" className="text-foreground font-semibold">End Date</Label>
              <Input 
                id="endDate" 
                type="date" 
                {...register("endDate")} 
                className="rounded-xl bg-muted/50 border-transparent h-12"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="coverImageUrl" className="text-foreground font-semibold">Cover Image URL (Optional)</Label>
            <Input 
              id="coverImageUrl" 
              placeholder="https://images.unsplash.com/..." 
              {...register("coverImageUrl")} 
              className="rounded-xl bg-muted/50 border-transparent h-12"
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-muted/40 rounded-xl border border-border/50">
            <div className="space-y-0.5">
              <Label className="text-base font-semibold">Make Trip Public</Label>
              <p className="text-sm text-muted-foreground">Allow others to explore your journey.</p>
            </div>
            <Switch 
              checked={isPublic}
              onCheckedChange={(val) => setValue("isPublic", val)}
            />
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isPending}
              className="rounded-xl bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 min-w-[120px]"
            >
              {isPending ? "Creating..." : "Create Trip"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
