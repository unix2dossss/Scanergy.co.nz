"use client";

import { useEffect, useState } from "react";
import createClient from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { handleSignOut } from "@/app/auth/handleSignOut"
import { Separator } from "@/components/ui/separator";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { PlusCircle, Power, Zap } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

type ApplianceType = {
  id: string;
  user_id: string;
  brand: string;
  model_number: string;
  category: string;
  subcategory: string;
  power_type: string;
  volts: string;
  watts: string;
  always_on: boolean;
  image_url: string | null;
  created_at: string;
};

export default function AppliancePortfolioPage() {
  const router = useRouter();
  const supabase = createClient();

  const [appliances, setAppliances] = useState<ApplianceType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuthAndFetch = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      // Fetching from your table named: "Appliance"
      const { data, error } = await supabase
        .from("Appliance")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) console.error("Error fetching Appliance data:", error);
      setAppliances(data || []);
      setLoading(false);
    };

    checkAuthAndFetch();
  }, [router, supabase]);

  return (
    <main className="mx-auto max-w-md min-h-[100dvh] flex flex-col bg-background">
      <header className="sticky top-0 z-20 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="max-w-md mx-auto w-full px-4 py-3 flex items-center gap-2">
          <h1 className="text-lg font-semibold tracking-tight">My Appliances</h1>
          <div className="ml-auto flex items-center gap-2">
              <ThemeToggle />
              <Button variant="outline" size="sm" className="inline-flex cursor-pointer" onClick={handleSignOut}>
              Sign Out
              </Button>
          </div>
        </div>
      </header>

      <section className="flex-1 px-4 py-6 space-y-4">
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[...Array(6)].map((_, i) => (
              <Card key={i}>
                <CardContent className="p-2 space-y-2">
                  <Skeleton className="w-full aspect-square rounded-xl" />
                  <Skeleton className="h-3 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : appliances.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground text-sm">
            No appliances yet.
            <br />
            <Link href="/capture" className="underline underline-offset-2">
              Add one now
            </Link>
            .
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {appliances.map((a) => (
              <Card
                key={a.id}
                className="rounded-2xl shadow-sm hover:shadow-md transition"
              >
                <div className="relative w-full aspect-square bg-muted rounded-t-2xl overflow-hidden">
                  {a.image_url ? (
                    <Image
                      src={a.image_url}
                      alt={a.brand ?? "Appliance image"}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-muted-foreground text-xs">
                      No image
                    </div>
                  )}
                </div>

                <CardContent className="p-3 space-y-1">
                  <h2 className="text-sm font-semibold truncate">
                    {a.brand || "Unknown"} {a.model_number || ""}
                  </h2>
                  <p className="text-xs text-muted-foreground truncate">
                    {a.category} • {a.subcategory}
                  </p>

                  <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                    {a.power_type && (
                      <>
                        <Power className="h-3 w-3" />
                        <span>{a.power_type}</span>
                      </>
                    )}
                    {a.watts && (
                      <>
                        <Zap className="h-3 w-3" />
                        <span>{a.watts} W</span>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <Separator />

      <footer className="p-4 text-center text-xs text-muted-foreground">
        Showing {appliances.length} appliance{appliances.length !== 1 && "s"}
      </footer>
    </main>
  );
}
