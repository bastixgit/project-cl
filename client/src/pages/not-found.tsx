import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6 space-y-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-6 w-6 text-destructive flex-shrink-0 mt-1" />
            <h1 className="text-xl sm:text-2xl font-display font-bold text-foreground">404 Not Found</h1>
          </div>

          <p className="text-sm sm:text-base text-muted-foreground">
            This page doesn't exist. Let's get you back on the road!
          </p>
          
          <Link href="/">
            <Button className="w-full rounded-lg" size="sm">
              Return Home
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
