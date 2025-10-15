"use client";

import React, { useState, useEffect, } from 'react';
import createClient from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { handleSignOut } from "@/app/auth/handleSignOut";
import { Separator } from "@/components/ui/separator";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { ArrowLeft, Power, Zap, Image as ImageIcon } from "lucide-react";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import ProfileMenu from "@/components/ui/ProfileMenu";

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
  amps: string;
  always_on: boolean;
  image_url: string | null;
  created_at: string;
};

export default function AppliancePortfolioPage() {
  const router = useRouter();
  const supabase = createClient();

  const [appliances, setAppliances] = useState<ApplianceType[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<ApplianceType | null>(null);

  // >>> added for counting placeholders as appliances <<<
  const totalDisplayed = appliances.length;
  // <<< end added >>>

  useEffect(() => {
    const checkAuthAndFetch = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }
      //put post request here
      const res = await fetch('/api/appliances', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }, 
        body: JSON.stringify({ output_text: JSON.stringify(user.id) })
      })
      // make sure the request is sent back in the correct format and set the data
      const data = await res.json();
      console.log("Response from /api/appliances:", data);
      setAppliances(data || []);
      setLoading(false);
    };

    checkAuthAndFetch();
  }, [router, supabase]);

  const handleCardClick = (a: ApplianceType) => {
    setSelected(a);
    setOpen(true);
  };

  const detailsRow = (label: string, value?: any) => {
    let displayValue: string;

    if (Array.isArray(value)) {
      // Map each element in the array: replace empty/undefined/null with "—"
      displayValue = value.map(v => (v === null || v === undefined || v === "" ? "—" : String(v))).join(", ");
    } else if (typeof value === "boolean") {
      displayValue = value ? "Yes" : "No";
    } else if (value === null || value === undefined || value === "") {
      displayValue = "—";
    } else {
      displayValue = String(value);
    }
    return (
      <div className="flex items-center justify-between py-1">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="text-sm font-medium">{displayValue}</span>
      </div>
    );
  };

  const renderCard = (a: ApplianceType, isPlaceholder = false) => (
    <button
      key={a.id}
      type="button"
      onClick={() => handleCardClick(a)}
      className="text-left"
    >
      <Card className="rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition">
        <div className="relative aspect-[4/3] w-full bg-muted grid place-items-center overflow-hidden">
          {a.image_url ? (
            <img
              src={a.image_url}
              alt={a.brand || "Appliance image"}
              className="object-contain w-full h-full"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-muted-foreground text-xs">
              <ImageIcon className="h-6 w-6 mb-1 opacity-80" />
              <span>Preview</span>
            </div>
          )}
        </div>

        {/* Content */}
        <CardContent className="p-3 space-y-1 min-h-[60px]">
          <h2 className="text-sm font-semibold truncate">
            {(a.brand || "Unknown") + " " + (a.model_number || "")}
          </h2>
          <p className="text-xs text-muted-foreground truncate">
            {a.category} • {a.subcategory}
          </p>
        </CardContent>
      </Card>
    </button>
  );

  const showPlaceholders = loading;

   const [userInfo, setUserInfo] = React.useState<{ initialEmail: string | null; initialFullName: string | null } | null>(null);
  
    React.useEffect(() => {
      async function fetchUser() {
        const { data, error } = await supabase.auth.getUser();
        if (data?.user) {
          const initialEmail = data.user.email ?? null;
          const initialFullName =
            (data.user.user_metadata?.fullname as string) ||
            (data.user.user_metadata?.full_name as string) ||
            null;
          setUserInfo({ initialEmail, initialFullName });
        }
      }
      fetchUser();
    }, []);

  return (
    <main className="mx-auto max-w-md min-h-[100dvh] flex flex-col bg-background">
      <header className="sticky top-0 z-20 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="max-w-md mx-auto w-full px-4 py-3 flex items-center gap-2">
          <Link href="/capture?from=appliancedisplay" passHref>
            <Button variant="ghost" size="icon" className="shrink-0">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-lg font-semibold tracking-tight">My Appliances</h1>
          <div className="ml-auto">
            <ProfileMenu initialEmail={userInfo?.initialEmail ?? ""} initialFullName={userInfo?.initialFullName ?? ""} />
          </div>
        </div>
      </header>

      <section className="flex-1 px-4 py-6 space-y-4">
        {showPlaceholders ? (
          <>
            <div className="text-center text-sm text-muted-foreground">
              Loading your appliances…
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {appliances.map((p) => renderCard(p, true))}
            </div>
          </>
        ) : appliances.length === 0 ? (
          <>
            <div className="flex justify-center">
              <Link href="/capture">
                <Button className="mt-3 mb-5" size="sm">
                  Scan an appliance
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {appliances.map((p) => renderCard(p, true))}
            </div>
            <div className="text-center py-4 text-muted-foreground text-sm">
              Showing your appliances.
            </div>
          </>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {appliances.map((a) => renderCard(a))}
          </div>
        )}
      </section>

      <Separator />

      <footer className="p-4 text-center text-xs text-muted-foreground">
        Showing {totalDisplayed} appliance{totalDisplayed !== 1 && "s"}
      </footer>

      {/* Details modal */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="mx-auto w-[92vw] max-w-[26rem] sm:max-w-md rounded-2xl p-0 max-h-[95vh] flex flex-col">
          {/* Fixed top part: image */}
          <div className="w-full relative overflow-hidden rounded-t-2xl" style={{ paddingTop: "75%" }}>
            {selected?.image_url ? (
              <img
                src={selected.image_url}
                alt={selected.brand || "Appliance image"}
                className="absolute top-5 left-0 w-full h-full object-contain"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-muted text-muted-foreground text-xs">
                <ImageIcon className="h-6 w-6 mb-1 opacity-80" />
                <span>Preview</span>
              </div>
            )}
          </div>

          <div className="px-4 py-2 border-b border-t">
            <DialogTitle asChild>
              <h2 className="text-center font-semibold">
                {selected ? `${selected.brand || "Unknown"} • ${selected.model_number || ""}` : "Appliance"}
              </h2>
            </DialogTitle>
          </div>

          {/* Only the content below is scrollable */}
          <div className="overflow-y-auto flex-1 px-4 py-2 space-y-1">
            {selected && (
              <>
                {detailsRow("Brand", selected.brand)}
                {detailsRow("Model Number", selected.model_number)}
                {detailsRow("Category", selected.category)}
                {detailsRow("Subcategory", selected.subcategory)}
                {detailsRow("Power Type", selected.power_type)}
                {detailsRow("Volts", selected.volts)}
                {detailsRow("Watts", selected.watts)}
                {detailsRow("Amps", selected.amps)}
                {detailsRow("Always On", selected.always_on)}
              </>
            )}

            <div className="mt-4 flex items-center justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
