/* eslint-disable @typescript-eslint/no-explicit-any */

'use client';

import { useCaptureStore } from "@/lib/capture-store";
import useUploadToSupabase from "@/components/uploadtosupabase";
import React, { useState, useRef, useEffect, } from 'react';
import { ArrowLeft, ChevronRight, Image as ImageIcon, LogIn, Pencil, TriangleAlert, Plus, Trash2 } from 'lucide-react';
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
import { Slider } from "@/components/ui/slider";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import ThemeToggle from "@/components/ui/ThemeToggle";

type ExtractionResult = {
  brand: string | null;
  category: string;
  subcategory: string | null;
  model_number: string | null;

  amps: string[] | null;
  volts: string[] | null;
  isac: (boolean | null)[] | null;

  watts: string[] | null;

  frequency: string | null;
  other_markings: string[];
  /*always_on: boolean;*/
  hours_per_day: number | 0;
  power_type: boolean[] | null;

  // Advanced fields (now always editable)
  power_factor: string[] | null;
  surge_factor: string[] | null;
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

function getSafeSubcategory(category: string, subcategory: string | null): string {
  const allowedSubs = subcategories[category];
  if (!allowedSubs || allowedSubs.length === 0) {
    return "Other";
  }

  if (subcategory && allowedSubs.includes(subcategory)) {
    return subcategory;
  }

  const defaultSubId = defaultSubCategory[parseInt(category)];
  const defaultSubName = subCategoriesMap[defaultSubId];
  return defaultSubName && allowedSubs.includes(defaultSubName)
    ? defaultSubName
    : allowedSubs[0];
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

const sanitizeNum = (s: string) => s.replace(/[^\d.]/g, "");

function setArrayIndex<T>(
  arr: T[] | null | undefined,
  index: number,
  value: T
): T[] {
  const safe = Array.isArray(arr) ? [...arr] : [];
  safe[index] = value;
  return safe;
}

const toNum = (x: unknown) => {
  if (x === null || x === undefined) return null;
  const n = Number(String(x).replace(/[^\d.]/g, ""));
  return Number.isFinite(n) ? n : null;
};

const getRowWhPerDay = (rowIdx: number, d: ExtractionResult | null) => {
  if (!d) return 0;

  const wattsSingle = toNum(d.watts?.length === 1 ? d.watts?.[0] : undefined);
  const watts = toNum(d.watts?.[rowIdx] ?? wattsSingle) ?? 0;
  const hrs = Number(d.hours_per_day ?? 0) || 0;

  return watts * hrs; // Wh/day
};

export default function Page() {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<ExtractionResult | null>(null);
  const [category, setCategory] = useState("4");
  const [subcategory, setSubCategory] = useState<string | null>(null);
  const hasLoadedExtractionResult = useRef(false);

  const { handleUpload, uploading, url, setUrl } = useUploadToSupabase();
  const previewURL = useCaptureStore((s) => s.previewURL);
  const file = useCaptureStore((s) => s.file);

  const supabase = createClient();
  const router = useRouter();

  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [fieldErrors, setFieldErrors] = useState<{
      brand?: string;
      model_number?: string;
      hours_per_day?: string;
      volts?: string[];
      amps?: string[];
      watts?: string[];
      row?: string;
    }>({});

  const updateArrayField = <K extends keyof ExtractionResult>(
    key: K,
    index: number,
    value: any
  ) => {
    setData(prev => {
      const prevVal = prev?.[key] as any[] | null | undefined;
      const nextArr = setArrayIndex(prevVal, index, value);
      const newData = { ...(prev ?? {}), [key]: nextArr } as ExtractionResult;
      sessionStorage.setItem("extractionResult", JSON.stringify({ output_text: JSON.stringify(newData) }));
      return newData;
    });

    console.log(data);
  };

  useEffect(() => {
    if (hasLoadedExtractionResult.current) return;
    hasLoadedExtractionResult.current = true;

    const raw = sessionStorage.getItem("extractionResult");
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        let text = parsed.output_text ?? "";

        text = text.replace(/```json\s*([\s\S]*?)```/i, "$1").trim();

        const obj: ExtractionResult = JSON.parse(text);

        const num = (x: unknown) => {
          if (x === null || x === undefined) return null;
          const n = Number(String(x).replace(/[^\d.]/g, ""));
          return Number.isFinite(n) ? n : null;
        };

        function autofillExtractedPower(d: ExtractionResult): ExtractionResult {
          const rows = Math.max(
            d.volts?.length ?? 0,
            d.amps?.length ?? 0,
            d.watts?.length ?? 0,
          );

          for (let i = 0; i < rows; i++) {
            const v0 = d.volts?.[i];
            const a0 = d.amps?.[i];
            const w0 = d.watts?.[i];

            let V = num(v0);
            let I = num(a0);
            let P = num(w0);

            if (P == null && V != null && I != null) P = V * I;
            else if (I == null && V != null && P != null && V > 0) I = P / V;
            else if (V == null && I != null && P != null && I > 0) V = P / I;

            if ((v0 == null || v0 === "") && V != null) {
              d.volts = Array.isArray(d.volts) ? [...d.volts] : [];
              d.volts[i] = String(Math.round(V));
            }
            if ((a0 == null || a0 === "") && I != null) {
              d.amps = Array.isArray(d.amps) ? [...d.amps] : [];
              d.amps[i] = String(Number(I.toFixed(2)));
            }
            if ((w0 == null || w0 === "") && P != null) {
              d.watts = Array.isArray(d.watts) ? [...d.watts] : [];
              d.watts[i] = String(Number(P.toFixed(2)));
            }
          }

          return d;
        }

        const filled = autofillExtractedPower({ ...obj });

        sessionStorage.setItem("extractionResult", JSON.stringify({ output_text: JSON.stringify(filled) }));
        setData(filled);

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
    if (!data) return;
    const cat = data?.category ?? "4"
    const sub = getSafeSubcategory(cat, data?.subcategory ?? null)
    setCategory(cat.trim());

    if (data.subcategory !== sub) {
      setData(prev => prev ? { ...prev, category: cat, subcategory: sub } : null);
    }

    setSubCategory(sub)


  }, [data]);

  const updateField = (key: keyof ExtractionResult, value: any) => {
    setData((prev) => {
      const newData = { ...prev, [key]: value } as ExtractionResult
      sessionStorage.setItem("extractionResult", JSON.stringify({ output_text: JSON.stringify(newData) }))
      return newData
    })
    console.log(data)
  }

  const validate = () => {
      const errors: any = {};

    if (!data?.brand?.trim()) errors.brand = "Brand is required";
    if (!data?.model_number?.trim()) errors.model_number = "Model Number is required";
    // if (!data?.category) errors.category = "Category is required";
    // if (!data?.subcategory) errors.subcategory = "Subcategory is required";
    if (!data?.hours_per_day) errors.hours_per_day = "Hours per day is required";
    
    const ampserrors: string[] = [];
    const voltserrors: string[] = [];
    const wattserrors: string[] = [];

    // fix for loop 
    if(data?.volts && data.volts.length > 0){
      for(let i=0;i<data.volts.length;i++){
        if (!data?.amps?.[i] || data?.amps?.[i].trim() === "") ampserrors[i] = "Amps are required";
        if (!data?.volts?.[i] || data?.volts?.[i].trim() === "") voltserrors[i] = "Volts are required";
        if (!data?.watts?.[i] ||  data?.watts?.[i].trim() === "") wattserrors[i] = "Watts are required";
      }
    } else{
      errors.row = "At least one power row is required";
    }

    if(ampserrors.length >0 || voltserrors.length>0 || wattserrors.length >0){
       errors.amps = ampserrors;
      errors.volts = voltserrors;
      errors.watts = wattserrors;
    }
     
    setFieldErrors(errors); 
    return Object.keys(errors).length === 0;
  }

  const handleSubmit = async () => {
    const validatesubmit = validate()
    if(!validatesubmit){ 
      setErrorMessage("Error, please try again.");
      return;
    }


    try {
      setLoading(true)

      const raw = sessionStorage.getItem('extractionResult')
      if (!raw) throw new Error('No extraction data found')
      const obj: ExtractionResult = JSON.parse(raw)
      console.log(obj)

      const {
        data: { user },
        error: userError
      } = await supabase.auth.getUser()
      if (userError) throw userError
      const userId = user?.id
      if (!userId) throw new Error("User not logged in")

      const dotIndex = file?.name.lastIndexOf('.');
      const base = dotIndex ?? 1 > 0 ? file?.name.slice(0, dotIndex) : file?.name;
      const ext = dotIndex ?? 1 > 0 ? file?.name.slice((dotIndex ?? 0) + 1) : '';

      const supabaseFilename = `${data?.brand ?? ''}_${data?.model_number ?? ''}_${Date.now()}_${base}${ext ? `${ext}` : ''}`

      const path = `${user.id}/${data?.brand ?? ''}_${data?.model_number ?? ''}_${Date.now()}_${base}${ext ? `${ext}` : ''}`;
      console.log(path)
      console.log(supabaseFilename)

      let toUpload = file;
      if (toUpload) {
        toUpload = await shrinkImage(toUpload);
        await handleUpload(toUpload, supabaseFilename ?? undefined);
      }

      const res = await fetch('/api/db', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ ...obj, userId, supabaseFilename })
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

      if (hasLoadedExtractionResult) hasLoadedExtractionResult.current = false;

      sessionStorage.setItem('submissionStatus', 'Successfully submitted data')

      window.location.href = "/capture";

    } catch (err) {
      console.error(err)
      sessionStorage.setItem('errorMessage', 'Voltages are required. Please check and try again.')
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

    if (hasLoadedExtractionResult) hasLoadedExtractionResult.current = false;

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
    if (!previewURL) return;
    setDiscardConfirmOpen(true);
  };

  const confirmDiscard = () => {
    setDiscardConfirmOpen(false);
    discardExtraction();
  };

  const cancelDiscard = () => setDiscardConfirmOpen(false);

  const persist = (obj: ExtractionResult | null) => {
    sessionStorage.setItem("extractionResult", JSON.stringify({ output_text: JSON.stringify(obj) }));
  };

  const addPowerRow = (setter: React.Dispatch<React.SetStateAction<ExtractionResult | null>>) => {
    setter(prev => {
      const base: ExtractionResult = prev ?? {
        brand: null,
        category: "4",
        subcategory: null,
        model_number: null,
        volts: [],
        amps: [],
        isac: [],
        watts: [],
        frequency: null,
        other_markings: [],
        /*always_on: false,*/
        hours_per_day: 0,
        power_type: null,
        power_factor: null,
        surge_factor: null,
      };
      const next: ExtractionResult = {
        ...base,
        volts: [...(base.volts ?? []), ""],
        amps: [...(base.amps ?? []), ""],
        isac: [...(base.isac ?? []), null],
        watts: [...(base.watts ?? []), ""],
      };
      persist(next);
      return next;
    });
  };

  const removePowerRow = (setter: React.Dispatch<React.SetStateAction<ExtractionResult | null>>, idx: number) => {
    setter(prev => {
      if (!prev) return prev;
      const next: ExtractionResult = {
        ...prev,
        volts: [...(prev.volts ?? [])],
        amps: [...(prev.amps ?? [])],
        isac: [...(prev.isac ?? [])],
        watts: [...(prev.watts ?? [])],
        power_factor: [...(prev.watts ?? [])],
        surge_factor: [...(prev.watts ?? [])],
      };
      [next.volts, next.amps, next.isac, next.watts, next.power_factor, next.surge_factor].forEach(arr => { if (arr && arr.length > idx) (arr as any).splice(idx, 1); });
      persist(next);
      return next;
    });
  };

  const rowCount = Math.max(
    data?.volts?.length ?? 0,
    data?.amps?.length ?? 0,
    data?.isac?.length ?? 0,
    data?.watts?.length ?? 0,
  );

  return (
    <div className="mx-auto max-w-md min-h-[100dvh] flex flex-col bg-background">
      <header className="top-0 z-20 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60 relative">
        {/* header row */}
        <div
          className="mx-auto w-full max-w-md px-4 py-3 flex items-center gap-2"
          data-menu-boundary
        >
          <Link
            href="/capture?from=extract"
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
                Make sure text is clear before confirming.
              </span>
              <Link href="/capture?from=extract" passHref>
                <Button variant="outline" size="sm" className="gap-1.5">
                  <Pencil className="h-4 w-4" />
                  Replace
                </Button>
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
              <Input
                id="brand"
                placeholder="e.g. Samsung"
                value={data?.brand ?? ""}
                onChange={(e) => updateField("brand", e.target.value)}
                className={`${fieldErrors.brand ? "border-red-500" : ""}`} 
              />
              {fieldErrors.brand && (
              <p className="text-sm text-red-500">{fieldErrors.brand}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="model">Model</Label>
              <Input
                id="model"
                placeholder="e.g. RT29K5035"
                value={data?.model_number ?? ""}
                onChange={(e) => updateField("model_number", e.target.value)}
                className={`${fieldErrors.model_number ? "border-red-500" : ""}`} 
              />
              {fieldErrors.model_number && (
              <p className="text-sm text-red-500">{fieldErrors.model_number}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Category</Label>
              <Select
                value={category}
                onValueChange={(val) => {
                  setCategory(val)
                  updateField("category", val)
                  const newSub = getSafeSubcategory(val, data?.subcategory ?? null)
                  // const newSubVal = subCategoriesMap[newSub]
                  setSubCategory(newSub)
                  updateField("subcategory", newSub)
                }}
              >
                <SelectTrigger className={`w-full`}>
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
               {/* {fieldErrors.category && (
              <p className="text-sm text-red-500">{fieldErrors.category}</p>
              )} */}
            </div>

            {category && subcategories[category] && (
              <div className="space-y-2">
                <Label>Subcategory</Label>
                <Select
                  // value={subcategory ?? subCategoriesMap[defaultSubCategory[parseInt(category)]]}
                  value={getSafeSubcategory(category, subcategory)}
                  onValueChange={(val) => {
                    const sub = getSafeSubcategory(category, val)
                    setSubCategory(sub);
                    updateField("subcategory", sub);
                  }}
                >
                  <SelectTrigger className={`w-full`}>
                    <SelectValue placeholder="Select subcategory" />
                  </SelectTrigger>
                  <SelectContent>
                    {subcategories[category].map((sub, idx) => (
                      <SelectItem key={idx} value={sub}>{sub}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                  {/* {fieldErrors.subcategory && (
              <p className="text-sm text-red-500">{fieldErrors.subcategory}</p>
              )} */}
              </div>
            )}

            <Separator />

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Power Details</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addPowerRow(setData)}
                  className="h-8"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add row
                </Button>
              </div>

              {rowCount > 0 ? (
                Array.from({ length: rowCount }).map((_, i) => (
                <Card className="p-3" key={i}>
                {(data?.volts && data.volts.length > 0) && (
                <div className="grid grid-cols-18 gap-2 text-xs text-muted-foreground">
                  <div className="col-span-4">Volts (V)</div>
                  <div className="col-span-4">Amps (A)</div>
                  <div className="col-span-5">AC / DC</div>
                  <div className="col-span-4">Watts (W)</div>
                  <div className="col-span-1"><Trash2 className="h-4 w-4 hover:text-red-500" aria-label={`Remove row ${i + 1}`} onClick={() => removePowerRow(setData, i)}/></div>
                </div>
                )}
                  <div key={i} className="grid grid-cols-18 gap-2 items-start">
                    {/* Volts */}
                    <div className="col-span-4 relative">
                      <Input
                        inputMode="decimal"
                        value={sanitizeNum(data?.volts?.[i] ?? "")}
                        onChange={(e) => updateArrayField("volts", i, sanitizeNum(e.target.value))}
                         className={`${fieldErrors.volts?.[i] ? "border-red-500" : ""}`} 
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">V</span>
                    </div>

                    <div className="col-span-4 relative">
                      <Input
                        inputMode="decimal"
                        value={sanitizeNum(data?.amps?.[i] ?? "")}
                        onChange={(e) => updateArrayField("amps", i, sanitizeNum(e.target.value))}
                        className={`${fieldErrors.amps?.[i] ? "border-red-500" : ""}`} 
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">A</span>
                    </div>

                    <div className="col-span-5">
                      <Select
                        value={
                          (data?.isac?.[i] === true && "AC") ||
                          (data?.isac?.[i] === false && "DC") ||
                          "unknown"
                        }
                        onValueChange={(val) =>
                          updateArrayField(
                            "isac",
                            i,
                            val === "unknown" ? null : val === "AC"
                          )
                        }
                      >
                        <SelectTrigger className={`w-full text-xs h-8`}>
                          <SelectValue placeholder="Unsure" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="AC">AC</SelectItem>
                          <SelectItem value="DC">DC</SelectItem>
                          <SelectItem value="unknown">—</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="col-span-5">
                      <div className="relative">
                        <Input
                          inputMode="decimal"
                          value={sanitizeNum(data?.watts?.length === 1 ? data?.watts?.[0] : data?.watts?.[i] ?? "")}
                          onChange={(e) => updateArrayField("watts", i, sanitizeNum(e.target.value))}
                          className={`${fieldErrors.watts?.[i] ? "border-red-500" : ""}`} 
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">W</span>
                      </div>

                      {/* Computed preview: Wh/day */}
                      {(() => {
                        const whDay = getRowWhPerDay(i, data);
                        return (
                          <div className="mt-1 text-[11px] text-muted-foreground leading-tight whitespace-nowrap inline-block">
                            ≈ {Math.round(whDay)} Wh/day
                          </div>
                        );
                      })()}
                    </div>

                    {/* Power Factor */}
                    <div className="col-span-9 relative">
                      <Input
                        inputMode="decimal"
                        value={data?.power_factor?.[i] ?? ""}
                        onChange={(e) => updateArrayField("power_factor", i, sanitizeNum(e.target.value))}
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">power factor</span>
                    </div>

                    

                    {/* Surge Factor */}
                    <div className="col-span-9 relative">
                      <Input
                        inputMode="decimal"
                        value={data?.surge_factor?.[i] ?? ""}
                        onChange={(e) => updateArrayField("surge_factor", i, sanitizeNum(e.target.value))}
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">surge factor</span>
                    </div>
                  </div>
                  {fieldErrors.row && (<p className="text-sm text-red-500">
                      {fieldErrors.row}
                      </p>)}
                  </Card>
                ))
              ) : (
                <div className="text-xs text-muted-foreground mt-4 text-red-500">
                  No power data detected yet click <span className="font-medium">Add row</span> to input voltage, amperage, AC/DC type, and wattage.
                </div>
              )}





            </div>

            {/* Hours per day (inline) */}
            <div className="flex items-center gap-3 w-full max-w-[420px]">
              <Label htmlFor="hoursPerDay" className="text-sm font-medium whitespace-nowrap">
                Hours/Day
              </Label>
              
              <Slider
                id="hoursPerDay"
                min={0}
                max={24}
                step={1}
                className="flex-1 max-w-[240px] w-full"
                value={[Math.min(24, Math.max(0, Number(data?.hours_per_day ?? 0)))]}
                onValueChange={([v]) => updateField('hours_per_day', v)}
                aria-label="Hours per day"
              />

              <input
                type="number"
                min={0}
                max={24}
                className="py-0.5 text-xs rounded-full border bg-background text-center
             appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                value={data?.hours_per_day ?? 0}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '') {
                    updateField('hours_per_day', '');
                  } else {
                    const num = Number(val);
                    if (!isNaN(num)) updateField('hours_per_day', num);
                  }
                }}
                onBlur={() => {
                  const val = Number(data?.hours_per_day);
                  if (isNaN(val) || val < 0) updateField('hours_per_day', 0);
                  else if (val > 24) updateField('hours_per_day', 24);
                }}
              />
              </div>


            {typeof data?.hours_per_day === 'number' && (
              <p className="text-xs text-muted-foreground w-full text-center mt-1">
                ~{Math.round(((Number(data?.hours_per_day ?? 0) / 24) * 100))}% of the day
              </p>
            )}
            
            <div className="flex justify-center">
               {fieldErrors.hours_per_day && (
              <p className="text-sm text-red-500 items-center">{fieldErrors.hours_per_day}</p>
              )}
              </div>
            
             
            <Separator />

            {/* Advanced fields (always editable) */}
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="powerFactor">Power Factor</Label>
                  <Input
                    id="powerFactor"
                    inputMode="decimal"
                    placeholder="e.g. 0.80"
                    value={data?.power_factor ?? ""}
                    onChange={(e) => updateField("power_factor", sanitizeNum(e.target.value))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="surgeFactor">Surge Factor</Label>
                  <Input
                    id="surgeFactor"
                    inputMode="decimal"
                    placeholder="e.g. 1.20"
                    value={data?.surge_factor ?? ""}
                    onChange={(e) => updateField("surge_factor", sanitizeNum(e.target.value))}
                  />
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground">
                These parameters require advanced calculations. Adjust only if you understand their impact.
              </p>
            </div>

          </CardContent>
        </Card>

        <Separator />

        <div className="text-xs text-muted-foreground leading-relaxed">
          <strong>
            Review the fields above. You can edit anything before submitting.
          </strong>
        </div>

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
              disabled={loading || uploading || !data?.volts || data?.volts.length === 0}
            >
              {loading || uploading ? 'Submitting...' : 'Submit'}
            </Button>
          </div>
        </div>
      </footer>

      {/* Existing discard confirmation */}
      {discardConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm discard"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-3"
          onClick={cancelDiscard}
        >
          <div
            className="bg-background rounded-2xl border shadow-xl w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            {/* header (no top-right close) */}
            <div className="px-4 py-3 ">
              <div className="grid place-items-center">
                <TriangleAlert className="h-10 w-10 text-red-500" />
              </div>
            </div>

            {/* body */}
            <div className="px-4 text-sm text-muted-foreground text-center">
              Discard and return to Capture?<br /> The image and extracted fields will be cleared.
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
