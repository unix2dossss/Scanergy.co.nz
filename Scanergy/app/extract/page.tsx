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

  amps: string[] | null;
  volts: string[] | null;
  isac: (boolean | null)[] | null;

  watts: string[] | null;

  frequency: string | null;
  other_markings: string[];
  /*always_on: boolean;*/
  hours_per_day: number | null;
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

/** Prefer explicit Watts field; if blank, fall back to V*A */
const getRowWatts = (rowIdx: number, d: ExtractionResult | null) => {
  if (!d) return null;

  // Respect your “single watts value applies to all rows” behaviour
  const wattsSingle = toNum(d.watts?.length === 1 ? d.watts?.[0] : undefined);
  const watts = toNum(d.watts?.[rowIdx] ?? wattsSingle);
  if (watts !== null) return watts;

  const v = toNum(d.volts?.[rowIdx]);
  const a = toNum(d.amps?.[rowIdx]);
  if (v !== null && a !== null) return v * a; // VA≈W for preview

  return null;
};

const getRowWhPerDay = (rowIdx: number, d: ExtractionResult | null) => {
  const w = getRowWatts(rowIdx, d);
  const hrs = (d?.hours_per_day ?? 1) || 1;
  return w === null ? null : w * hrs; // Wh/day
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
      const newData = { ...prev, [key]: value } as ExtractionResult
      sessionStorage.setItem("extractionResult", JSON.stringify({ output_text: JSON.stringify(newData) }))
      return newData
    })
    console.log(data)
  }

  const handleSubmit = async () => {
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
      const ext = dotIndex ?? 1 > 0 ? file?.name.slice(dotIndex ?? 0 + 1) : '';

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
    if (!previewURL) return; // optional: only ask if there’s actually an image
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
        hours_per_day: null,
        power_type: null,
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
      };
      [next.volts, next.amps, next.isac, next.watts].forEach(arr => { if (arr && arr.length > idx) (arr as any).splice(idx, 1); });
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
              {(data?.volts && data.volts.length > 0) && (
                <div className="grid grid-cols-18 gap-2 text-xs text-muted-foreground mt-4">
                  <div className="col-span-4">Voltage (V)</div>
                  <div className="col-span-4">Amps (A)</div>
                  <div className="col-span-4">AC / DC</div>
                  <div className="col-span-4">Watts (W)</div>
                  <div className="col-span-1"></div>
                </div>
              )}
              {rowCount > 0 ? (
                Array.from({ length: rowCount }).map((_, i) => (
                  <div key={i} className="grid grid-cols-18 gap-2 items-start">
                    {/* Volts */}
                    <div className="col-span-4 relative">
                      <Input
                        inputMode="decimal"
                        value={sanitizeNum(data?.volts?.[i] ?? "")}
                        onChange={(e) => updateArrayField("volts", i, sanitizeNum(e.target.value))}
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">V</span>
                    </div>

                    <div className="col-span-4 relative">
                      <Input
                        inputMode="decimal"
                        value={sanitizeNum(data?.amps?.[i] ?? "")}
                        onChange={(e) => updateArrayField("amps", i, sanitizeNum(e.target.value))}
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">A</span>
                    </div>

                    <div className="col-span-4">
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
                        <SelectTrigger className="w-full text-xs h-8">
                          <SelectValue placeholder="Unsure" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="AC">AC</SelectItem>
                          <SelectItem value="DC">DC</SelectItem>
                          <SelectItem value="unknown">—</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="col-span-4">
                      <div className="relative">
                        <Input
                          inputMode="decimal"
                          value={sanitizeNum(data?.watts?.length == 1 ? data?.watts?.[0] : data?.watts?.[i] ?? "")}
                          onChange={(e) => updateArrayField("watts", i, sanitizeNum(e.target.value))}
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">W</span>
                      </div>

                      {/* Computed preview: Wh/day only */}
                      {(() => {
                        const whDay = getRowWhPerDay(i, data); // Wh per day
                        return (
                          <div className="mt-1 text-[11px] text-muted-foreground leading-tight">
                            {whDay === null
                              ? "Enter watts, or volts and amps, to see Wh/day."
                              : <>≈ {Math.round(whDay)} Wh/day</>}
                          </div>
                        );
                      })()}
                    </div>

                    {/* Remove row */}
                    <div className="col-span-2 flex items-center justify-end">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove row ${i + 1}`}
                        onClick={() => removePowerRow(setData, i)}
                        className="h-8 w-8"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-xs text-muted-foreground mt-4">
                  No power data detected yet click <span className="font-medium">Add row</span> to input voltage, amperage, AC/DC type, and wattage.
                </div>
              )}
            </div>

            <Separator />

            {/* <div className="col-span-1 sm:col-span-2">
              <div className="flex items-start justify-between gap-4">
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
            </div> */}

            {/* Power Settings */}
            <div
              className="mt-3 flex flex-col gap-4"
              style={
                {
                  ['--pill-h' as any]: '38px',
                  ['--pill-pad' as any]: '4px',
                  ['--pill-inner-h' as any]: '30px',
                } as React.CSSProperties
              }
            >
              {/* Hours per day */}
              <div className="grid grid-cols-1 gap-6 items-start w-full">
                {/* Keep the whole section anchored left */}
                <div className="flex flex-col items-start w-full">
                  {/* Center text around the pill (but keep this cluster left via self-start) */}
                  <div className="flex flex-col items-center gap-2 self-start">
                    <Label className="text-sm font-medium text-foreground text-center">
                      Hours used per day
                    </Label>

                    <div className="inline-flex items-center rounded-full border bg-background shadow-sm !h-[var(--pill-h)] !p-[var(--pill-pad)]">
                      {/* − */}
                      <button
                        type="button"
                        className="px-3 rounded-full text-sm !h-[var(--pill-inner-h)] leading-none hover:bg-accent/50"
                        onClick={() => {
                          const cur = Number(data?.hours_per_day ?? 1);
                          const next = Math.max(1, cur - 1);
                          updateField('hours_per_day', next);
                        }}
                        aria-label="Decrease hours"
                      >
                        -
                      </button>

                      {/* Input */}
                      <Input
                        id="hoursPerDay"
                        type="number"
                        min={1}
                        max={24}
                        step={1}
                        className="mx-1 w-12 border-0 bg-transparent text-center text-sm font-medium focus-visible:ring-0 leading-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none !h-[var(--pill-inner-h)]"
                        value={data?.hours_per_day === null ? '' : String(data?.hours_per_day ?? '')}
                        onChange={(e) => {
                          const raw = e.target.value;
                          if (raw === '') {
                            updateField('hours_per_day', null); // allow blank while typing
                          } else {
                            const num = Number(raw);
                            if (!Number.isNaN(num)) {
                              const val = Math.max(1, Math.min(24, num));
                              updateField('hours_per_day', val);
                            }
                          }
                        }}
                        onBlur={(e) => {
                          const raw = e.target.value;
                          if (raw === '' || raw === null) {
                            updateField('hours_per_day', 1); // reset to 1 on blur if empty
                          }
                        }}
                      />

                      <span className="text-xs text-muted-foreground select-none mx-1 !h-[var(--pill-inner-h)] flex items-center">
                        hrs
                      </span>

                      {/* + */}
                      <button
                        type="button"
                        className="px-3 rounded-full text-sm !h-[var(--pill-inner-h)] leading-none hover:bg-accent/50"
                        onClick={() => {
                          const cur = Number(data?.hours_per_day ?? 1);
                          const next = Math.min(24, cur + 1);
                          updateField('hours_per_day', next);
                        }}
                        aria-label="Increase hours"
                      >
                        +
                      </button>
                    </div>

                    {/* Helper — centered under the pill */}
                    {typeof data?.hours_per_day === 'number' && (
                      <p className="text-xs text-muted-foreground text-center">
                        ~{Math.round(((Number(data?.hours_per_day ?? 0) / 24) * 100))}% of the day
                      </p>
                    )}
                  </div>
                </div>
              </div>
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
              disabled={loading || uploading || !data?.volts || data.volts.length === 0}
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
