/* eslint-disable @typescript-eslint/no-explicit-any */

'use client';

import { useCaptureStore } from "@/lib/capture-store";
import useUploadToSupabase from "@/components/uploadtosupabase";
import React, { useState, useRef, useEffect, } from 'react';
import { ArrowLeft, ChevronRight, Image as ImageIcon, LogIn, Pencil, TriangleAlert } from 'lucide-react';
import Link from "next/link"
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { handleSignOut } from "@/app/auth/handleSignOut"
import { shrinkImage } from "@/utils/shrinkImage";
import createClient from "@/lib/supabase/client";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import ProfileMenu from "@/components/ui/ProfileMenu";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import ThemeToggle from "@/components/ui/ThemeToggle";

type ExtractionResult = {
  brand: string | null;
  category: string;
  subcategory: string | null;
  model_number: string | null;
  amps: string | null;
  volts: string | null;
  watts: string | null;
  frequency: string | null;
  other_markings: string[];
  always_on: boolean;
  power_type: "AC" | "DC" | null;
};

const subcategories: Record<string, string[]> = {
  "1": ["80 litre fridge", "40 litre fridge", "Refrigerator - Other"],
  "2": ["TV", "Laptop", "Mobile", "Electronics - Other"],
  "3": ["LED", "Halogen", "Lights - Other"],
  "5": ["Microwave", "Blender", "Toaster", "Coffee Machine", "Kitchen Appliances - Other"],
  "6": ["Water Pump", "Water Pump - Other"],
  "4": ["Miscellaneous"],
};

const subCategoriesMap: Record<number, string> = {

  14: "Refrigerator - Other",
  15: "Electronics - Other",
  16: "Lights - Other",
  8: "Miscellaneous",
  17: "Kitchen Appliances - Other",
  18: "Water Pump - Other"
}

const defaultSubCategory: Record<number, number> = {
  1: 14,
  2: 15,
  3: 16,
  4: 8,
  5: 17,
  6: 18
}

function Segmented({
  value,
  onChange,
  options,
  className = "",
}: {
  value: string;
  onChange: (val: string) => void;
  options: { label: string; value: string }[];
  className?: string;
}) {
  return (
    <div
      role="radiogroup"
      className={
        "inline-flex items-center rounded-full border bg-background p-1 " + className
      }
    >
      {options.map((opt, i) => {
        const active = value === opt.value;
        return (
          <div key={opt.value} className="flex items-stretch">
            <button
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(opt.value)}
              className={
                "px-3 py-1 text-xs rounded-full transition " +
                (active
                  ? "bg-primary text-primary-foreground shadow"
                  : "text-muted-foreground")
              }
            >
              {opt.label}
            </button>
            {i < options.length - 1 && (
              <span
                aria-hidden="true"
                className="mx-1 my-1 self-stretch w-px bg-border pointer-events-none"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function Page() {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<ExtractionResult | null>(null);
  const [category, setCategory] = useState("4");
  const [subcategory, setSubCategory] = useState<string | null>(null);
  const loggedRef = useRef(false);

  const { handleUpload, uploading, url, setUrl } = useUploadToSupabase();
  const previewURL = useCaptureStore((s) => s.previewURL);
  const file = useCaptureStore((s) => s.file);

  const supabase = createClient();
  const router = useRouter();

  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);


  useEffect(() => {
    if (loggedRef.current) return;
    loggedRef.current = true;

    const raw = sessionStorage.getItem("extractionResult");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        let text = parsed.output_text ?? "";

        text = text.replace(/```json\s*([\s\S]*?)```/i, "$1").trim();

        const obj: ExtractionResult = JSON.parse(text);
        setData(obj);

        console.log("Extraction JSON (pretty):");
        Object.entries(obj).forEach(([key, value]) => {
          console.log(`${key}:`, value);
        });
      } catch (err) {
        console.error("Failed to parse extraction result:", err, raw);
      }
    } else {
      console.log("No extraction result found.");
    }
  }, []);

useEffect(() => {

    const cat = data?.category ?? "4"
    setCategory(cat.trim());

    const sub = data?.subcategory ?? null
    setSubCategory(sub)

  }, [data]);

  const updateField = (key: keyof ExtractionResult, value: any) => {
    setData((prev) => {
      const newData = {...prev, [key]: value} as ExtractionResult
      sessionStorage.setItem("extractionResult", JSON.stringify({output_text: JSON.stringify(newData)}))
      return newData
    })
  }

  const handleSubmit = async () => {
    try {
      setLoading(true)

      const raw = sessionStorage.getItem('extractionResult')
      if (!raw) throw new Error('No extraction data found')
      const obj: ExtractionResult = JSON.parse(raw)

      const {
        data: { user },
        error: userError
      } = await supabase.auth.getUser()
      if (userError) throw userError
      const userId = user?.id
      if (!userId) throw new Error("User not logged in")

      let toUpload = file;
      if (toUpload) {
        toUpload = await shrinkImage(toUpload);
        await handleUpload(toUpload, data ?? undefined);
      }

      const res = await fetch('/api/db', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ ...obj, userId })
      })

      console.log(JSON.stringify(obj))

      if (!res.ok) {
        sessionStorage.setItem('errorMessage', 'Unsuccessfully extracted the image')
        const msg = sessionStorage.getItem('errorMessage');
        setMessage(null);
        setErrorMessage(msg);
        sessionStorage.removeItem('errorMessage');
        throw new Error("Failed to save data.")
      }

      const result = await res.json()
      console.log('server response', result)



      setLoading(false);
      setData(null);
      setCategory("4");
      setSubCategory(null);
  
      useCaptureStore.setState({ previewURL: null, file: null });
  
      if (loggedRef) loggedRef.current = false;

      sessionStorage.setItem('submissionStatus', 'Successfully submitted data')

      window.location.href = "/capture";


    } catch (err) {
      console.error(err)
      sessionStorage.setItem('errorMessage', 'Unsuccessfully extracted the image')
      const msg = sessionStorage.getItem('errorMessage');
      setMessage(null);
      setErrorMessage(msg);
      sessionStorage.removeItem('errorMessage');
    } finally {
      setLoading(false)
    }
  }

  const discardExtraction = async () => {
    setLoading(false);
    setData(null);
    setCategory("4");
    setSubCategory(null);

    useCaptureStore.setState({ previewURL: null, file: null });

    if (loggedRef) loggedRef.current = false;

    window.location.href = "/capture";

  }

  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) router.push("/login");
    };
    checkAuth();
  }, [supabase, router]);
  
  useEffect(() => {
    const msg = sessionStorage.getItem('successMessage');
    if (msg) {
      setMessage(msg);
      sessionStorage.removeItem('successMessage');
    }
  }, []);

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

  const [discardConfirmOpen, setDiscardConfirmOpen] = useState(false);

  const requestDiscard = () => {
    if (!previewURL) return; // optional: only ask if there’s actually an image
    setDiscardConfirmOpen(true);
  };

  const confirmDiscard = () => {
    setDiscardConfirmOpen(false);
    discardExtraction();
  };

  const cancelDiscard = () => setDiscardConfirmOpen(false);
  

  return (
    <div className="mx-auto max-w-md min-h-[100dvh] flex flex-col bg-background">
      <header className="sticky top-0 z-20 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60 relative">
        {/* header row */}
        <div
          className="mx-auto w-full max-w-md px-4 py-3 flex items-center gap-2"
          data-menu-boundary
        >
          <Link
            href="/capture"
            aria-label="Back to Capture"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-accent/50"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <h1 className="text-lg font-semibold tracking-tight">Extract</h1>

          <div className="ml-auto">
             <ProfileMenu initialEmail={userInfo?.initialEmail ?? ""} initialFullName={userInfo?.initialFullName ?? ""} />
          </div>
        </div>

        {/* divider pinned to the very bottom, aligned to content */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0">
          <div className="mx-auto w-full max-w-xl px-2">
            <div className="h-px bg-border" />
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto w-full px-4 pb-20 pt-4 space-y-4">
        
        {message && (
          <div className="items-center mx-auto max-w-md w-full rounded-md bg-green-500/10 border border-green-500/50 text-green-600 px-4 py-2 text-sm text-center">
            <p className="text-green-500 text-sm">{message}</p>
          </div>
        )}



        <Card>
          <CardHeader className="py-3">
            <CardTitle className="text-base">Label Preview</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className={`relative ${previewURL ? "" : "aspect-[4/3]"} w-full rounded-xl border bg-muted grid place-items-center overflow-hidden`}>
              {previewURL && (
                <img
                  src={previewURL}
                  alt="Uploaded preview"
                  className="block max-w-full h-auto mx-auto"
                />
              )}
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                <strong>
                  Make sure text is clear before confirming.
                </strong>
              </span>
              <Link
                href="/capture"
                aria-label="Back to Capture"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-accent/50"
              >
                <ArrowLeft className="h-4 w-4" />
              </Link>

            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Extracted Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="brand">Brand</Label>
              <Input id="brand" placeholder="e.g. Samsung" value={data?.brand ?? ""} onChange={(e) => 
                updateField("brand", e.target.value)
              } />
            </div>

            <div className="space-y-2">
              <Label htmlFor="model">Model</Label>
              <Input id="model" placeholder="e.g. RT29K5035" value={data?.model_number ?? ""} onChange={(e) =>
                updateField("model_number", e.target.value)
              } />
            </div>

            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={category} onValueChange={(val) => {
                setCategory(val)
                updateField("category", val)
                const newSub = defaultSubCategory[parseInt(val)]
                const newSubVal = subCategoriesMap[newSub]
                setSubCategory(newSubVal)
                updateField("subcategory", newSubVal)
              }}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Refrigerator</SelectItem>
                  <SelectItem value="2">Electronics</SelectItem>
                  <SelectItem value="3">Lights</SelectItem>
                  <SelectItem value="5">Kitchen Appliances</SelectItem>
                  <SelectItem value="6">Water Pump</SelectItem>
                  <SelectItem value="4">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {category && subcategories[category] && (
              <div className="space-y-2">
                <Label>Subcategory</Label>
                <Select
                  value={subcategory ?? subCategoriesMap[defaultSubCategory[parseInt(category)]]}
                  onValueChange={(val) => {
                    setSubCategory(val); 
                    updateField("subcategory", val);
                  }}
                  >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select subcategory" />
                  </SelectTrigger>
                  <SelectContent>
                    {subcategories[category].map((sub, idx) => (
                      <SelectItem key={idx} value={sub}>{sub}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <Separator />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="voltage">Voltage</Label>
                <div className="relative">
                  <Input
                    id="voltage"
                    placeholder="e.g. 230"
                    value={data?.volts?.replace(/[^\d.]/g, "") ?? ""}
                    onChange={(e) => updateField("volts", e.target.value)}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    V
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="wattage">Wattage</Label>
                <div className="relative">
                  <Input
                    id="wattage"
                    placeholder="e.g. 150"
                    value={data?.watts?.replace(/[^\d.]/g, "") ?? ""}
                    onChange={(e) => updateField("watts", e.target.value)}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    W
                  </span>
                </div>
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="amps">Amps</Label>
                <div className="relative">
                  <Input
                    id="amps"
                    placeholder="e.g. 0.65"
                    value={data?.amps?.replace(/[^\d.]/g, "") ?? ""}
                    onChange={(e) => updateField("amps", e.target.value)}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    A
                  </span>
                </div>
              </div>
            </div>

            <Separator/>

            {/* Row: Always On (left) + Voltage Type (right) */}
            <div className="col-span-1 sm:col-span-2">
              <div className="flex items-start justify-between gap-4">
                {/* Always On */}
                <div className="inline-flex w-fit flex-col items-center gap-2">
                  <Label htmlFor="alwaysOn" className="text-center">Always On</Label>
                  <Segmented
                    value={(data?.always_on ?? false) ? "on" : "off"} // default to NO
                    onChange={(val) => updateField("always_on", val === "on")}
                    options={[
                      { label: "NO", value: "off" },  // left & default
                      { label: "YES", value: "on" },
                    ]}
                  />
                </div>

                {/* Voltage Type */}
                <div className="inline-flex w-fit flex-col items-center gap-2">
                  <Label htmlFor="voltageType" className="text-center">Voltage Type</Label>
                  <Segmented
                    value={data?.power_type ?? "unknown"} // default to "Unsure"
                    onChange={(val) =>
                      updateField("power_type", val === "unknown" ? null : (val as "AC" | "DC"))
                    }
                    options={[
                      { label: "AC", value: "AC" },
                      { label: "Unsure", value: "unknown" },
                      { label: "DC", value: "DC" },
                    ]}
                  />
                </div>
              </div>
            </div>

          </CardContent>

          <CardFooter className="pt-0">
            <div className="text-xs text-muted-foreground">
              Review the fields above. You can edit anything before submitting.
            </div>
          </CardFooter>
        </Card>

        {errorMessage && (
          <div className="items-center w-full rounded-md bg-red-500/10 border border-red-500/50 text-red-600 px-4 py-2 text-sm top-2 mt-2 text-center">
            <p className="text-red-500 text-sm">{errorMessage}</p>
          </div>
        )}

      </main>

      <footer className="fixed bottom-0 left-0 right-0 z-30 border-t bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-md mx-auto w-full px-4 py-3">
          <div className="flex items-center gap-2">
            <Button variant="outline" className="flex-1" onClick={requestDiscard}>
              Discard
            </Button>

            <Button 
              className="flex-[1.2]"
              onClick={handleSubmit}
              disabled={loading || uploading}
            >
              {loading || uploading ? 'Submitting...' : 'Submit'}
             </Button>
          </div>
        </div>
      </footer>

      {discardConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm discard"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-3"
          onClick={cancelDiscard} // backdrop click cancels
        >
          <div
            className="bg-background rounded-2xl border shadow-xl w-full max-w-md"
            onClick={(e) => e.stopPropagation()} // keep clicks inside card
          >
            {/* header (no top-right close) */}
            <div className="px-4 py-3 ">
              <div className="grid place-items-center">
                <TriangleAlert className="h-8 w-8 text-red-500" />
              </div>       
            </div>

            {/* body */}
            <div className="px-4 py-3 text-sm text-muted-foreground text-center">
              Discard and return to Capture? The image and extracted fields will be cleared.
            </div>

            {/* actions */}
            <div className="px-4 py-3 flex items-center justify-center gap-2">
              <Button variant="secondary" onClick={cancelDiscard}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={confirmDiscard} autoFocus>
                Discard
              </Button>
            </div>
          </div>
        </div>
      )}


    
    </div>
  );
}
