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

// Placeholder appliances this will change once we have user data
const PLACEHOLDER_APPLIANCES: ApplianceType[] = [
  {
    id: "ph-1",
    user_id: "",
    brand: "Fisher & Paykel",
    model_number: "RF372BRPX6",
    category: "Refrigerator",
    subcategory: "Top Mount",
    power_type: "AC",
    volts: "230",
    watts: "130",
    amps: "0.57",
    always_on: true,
    image_url: null,
    created_at: "",
  },
  {
    id: "ph-2",
    user_id: "",
    brand: "Panasonic",
    model_number: "NN-ST64JW",
    category: "Microwave",
    subcategory: "Countertop",
    power_type: "AC",
    volts: "230",
    watts: "1100",
    amps: "4.78",
    always_on: false,
    image_url: null,
    created_at: "",
  },
  {
    id: "ph-3",
    user_id: "",
    brand: "LG",
    model_number: "WV5-801W",
    category: "Washing Machine",
    subcategory: "Front Loader",
    power_type: "AC",
    volts: "230",
    watts: "600",
    amps: "2.61",
    always_on: false,
    image_url: null,
    created_at: "",
  },
  {
    id: "ph-4",
    user_id: "",
    brand: "Haier",
    model_number: "HDV70A1",
    category: "Clothes Dryer",
    subcategory: "Vented",
    power_type: "AC",
    volts: "230",
    watts: "1800",
    amps: "7.83",
    always_on: false,
    image_url: null,
    created_at: "",
  },
  {
    id: "ph-5",
    user_id: "",
    brand: "Breville",
    model_number: "BKE395",
    category: "Kettle",
    subcategory: "Electric",
    power_type: "AC",
    volts: "230",
    watts: "2200",
    amps: "9.57",
    always_on: false,
    image_url: null,
    created_at: "",
  },
  {
    id: "ph-6",
    user_id: "",
    brand: "Sony",
    model_number: "KD-55X80L",
    category: "Television",
    subcategory: "LED",
    power_type: "AC",
    volts: "230",
    watts: "95",
    amps: "0.41",
    always_on: false,
    image_url: null,
    created_at: "",
  },
];

export default function AppliancePortfolioPage() {
  const router = useRouter();
  const supabase = createClient();

  const [appliances, setAppliances] = useState<ApplianceType[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<ApplianceType | null>(null);

  // >>> added for counting placeholders as appliances <<<
  const displayingPlaceholders = loading || appliances.length === 0;
  const totalDisplayed = displayingPlaceholders
    ? PLACEHOLDER_APPLIANCES.length
    : appliances.length;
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

  const handleCardClick = (a: ApplianceType) => {
    setSelected(a);
    setOpen(true);
  };

  const detailsRow = (label: string, value?: string | number | boolean | null) => (
    <div className="flex items-center justify-between py-1">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm font-medium">
        {value === null || value === undefined || value === "" ? "—" : String(value)}
      </span>
    </div>
  );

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
        <CardContent className="p-3 space-y-1 min-h-[92px]">
          <h2 className="text-sm font-semibold truncate">
            {(a.brand || "Unknown") + " " + (a.model_number || "")}
          </h2>
          <p className="text-xs text-muted-foreground truncate">
            {a.category} • {a.subcategory}
          </p>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-muted-foreground">
            {a.power_type && (
              <span className="inline-flex items-center gap-1">
                <Power className="h-3 w-3" />
                {a.power_type}
              </span>
            )}
            {a.watts && (
              <span className="inline-flex items-center gap-1">
                <Zap className="h-3 w-3" />
                {a.watts} W
              </span>
            )}
          </div>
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
              {PLACEHOLDER_APPLIANCES.map((p) => renderCard(p, true))}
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
              {PLACEHOLDER_APPLIANCES.map((p) => renderCard(p, true))}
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
        <DialogContent className="mx-auto w-[92vw] max-w-[26rem] sm:max-w-md rounded-2xl p-4">
          <DialogHeader>
            <DialogTitle>
              {selected ? `${selected.brand || "Unknown"} • ${selected.model_number || ""}` : "Appliance"}
            </DialogTitle>
          </DialogHeader>

          <Separator />

          {selected && (
            <div className="space-y-1">
              {detailsRow("Brand", `${selected.brand || "Unknown"}`)}
              {detailsRow("Model Number", `${selected.model_number || "Unknown"}`)}
              {detailsRow("Category", `${selected.category || "Unknown"}`)}
              {detailsRow("Subcategory", `${selected.subcategory || "Unknown"}`)}
              {detailsRow("Power Type", selected.power_type)}
              {detailsRow("Volts", selected.volts)}
              {detailsRow("Watts", selected.watts)}
              {detailsRow("Amps", selected.amps)}
              {detailsRow("Always On", selected.always_on ? "Yes" : "No")}
              {detailsRow("Power Type", selected.power_type)}
            </div>
          )}

          <div className="mt-4 flex items-center justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setOpen(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
