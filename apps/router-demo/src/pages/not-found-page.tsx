import { Link } from "react-router";
import { Button } from "@/components/ui/button";

export const NotFoundPage = () => (
  <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
    <p className="text-4xl font-semibold">404</p>
    <p className="text-sm text-muted-foreground">Bu sayfa yok; açık pencereler yine de yerinde.</p>
    <Button variant="outline" size="sm" asChild>
      <Link to="/">Gösterge paneline dön</Link>
    </Button>
  </div>
);
