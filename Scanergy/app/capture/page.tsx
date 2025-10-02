"use client";

import { Camera, ImagePlus, X, RotateCcw, ChevronRight } from "lucide-react";
import { Suspense } from "react";
import React from "react";
import Link from "next/link";
import createClient from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import useUploadToSupabase from "@/components/uploadtosupabase";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { handleSignOut } from "@/app/auth/handleSignOut"
import { useCaptureStore } from "@/lib/capture-store";
import { useRouter, useSearchParams } from "next/navigation";

type CtaMode = "return" | "extract";

const fileSig = (f: File | null) =>
  f ? `${f.name}|${f.size}|${f.lastModified}` : "";

export default function Page() {
  return (
    <Suspense fallback={<div className="p-4">Loading…</div>}>
      <CapturePageInner />;
    </Suspense>
  )
}

function CapturePageInner() {
  const router = useRouter();
  const params = useSearchParams();
  const fromExtract = params.get("from") === "extract";

  const supabase = createClient();

  const previewURL = useCaptureStore((s) => s.previewURL);
  const file = useCaptureStore((s) => s.file);

  const setPicked  = useCaptureStore((s) => s.setPicked);

  const { handleUpload, uploading, message, url, setUrl, setMessage } = useUploadToSupabase()


  // const [file, setFile] = React.useState<File | null>(null)
  const [extracting, setExtracting] = React.useState(false)
  const [cta, setCta] = React.useState<CtaMode>("extract");


  React.useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) router.push("/login");
    };
    checkAuth();
  }, [supabase, router]);

  React.useEffect(() => {
    if (!fromExtract) {
      setCta("extract");
      return;
    }
    const lastSig = sessionStorage.getItem("lastExtractFileSig") || "";
    const curSig = fileSig(file);

    if (!curSig || curSig === lastSig) setCta("return");
    else setCta("extract");
  }, [fromExtract, file]);

  const fileToDataURL = (f: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = reject
      reader.readAsDataURL(f)
    })

  const handlePick = async (picked: File | null) => {
    // setMessage(null)
    // setUrl(null)
    // setFile(picked);
    setPicked(picked);
  }

  const onCameraChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    handlePick(e.target.files?.[0] ?? null)
  }
  const onUploadChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    handlePick(e.target.files?.[0] ?? null)
  }

  const onRetake = () => {
    (document.getElementById('capture-camera') as HTMLInputElement)?.click()
  }
  const onRemove = () => {
    handlePick(null)
  }

  const onPrimaryCta = async () => {
    if (cta === "return") {
      // Just go back to the already-extracted data
      router.push("/extract");
      return;
    }
    // cta === "extract"
    if (!file) return;
    try {
      setExtracting(true);
      const b64 = await fileToDataURL(file);
      const res = await fetch("/api/openai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ base64: b64 }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      sessionStorage.setItem("extractionResult", JSON.stringify(json));
      // Save the signature of the file we just extracted from ⬅️
      sessionStorage.setItem("lastExtractFileSig", fileSig(file));
      router.push("/extract");
    } catch (err) {
      console.error(err);
      alert("Extraction failed. Please try again.");
    } finally {
      setExtracting(false);
    }
  };

  return (
    <main className="mx-auto max-w-md min-h-[100dvh] flex flex-col bg-background">
      <header className="sticky top-0 z-20 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="max-w-md mx-auto w-full px-4 py-3 flex items-center gap-2">
          <h1 className="text-lg font-semibold tracking-tight">Capture</h1>

          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <Button variant="outline" size="sm" className="inline-flex" onClick={handleSignOut}>
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <div className="flex-1 px-4 pt-4 pb-20 space-y-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Add an image</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            <label htmlFor="capture-camera" className="cursor-pointer" aria-label="Take a photo">
              <input id="capture-camera" type="file" accept="image/*" capture="environment" className="hidden" onClick={(e) => { (e.currentTarget as HTMLInputElement).value = "" }} onChange={onCameraChange} />
              <div className="flex flex-col items-center justify-center rounded-xl border p-4 hover:bg-muted">
                <Camera className="h-6 w-6 mb-2" />
                <span className="text-sm font-medium">Take Photo</span>
                <span className="text-xs text-muted-foreground mt-1">Camera</span>
              </div>
            </label>

            <label htmlFor="capture-upload" className="cursor-pointer" aria-label="Upload from device">
              <input id="capture-upload" type="file" accept="image/*" className="hidden" onClick={(e) => { (e.currentTarget as HTMLInputElement).value = "" }} onChange={onUploadChange} />
              <div className="flex flex-col items-center justify-center rounded-xl border p-4 hover:bg-muted">
                <ImagePlus className="h-6 w-6 mb-2" />
                <span className="text-sm font-medium">Upload</span>
                <span className="text-xs text-muted-foreground mt-1">From Files</span>
              </div>
            </label>
          </CardContent>
        </Card>

        <section aria-label="Image preview">
          <div className="text-sm font-medium mb-2">Preview</div>
          <div className="relative rounded-xl border overflow-hidden bg-muted">
            <div className="aspect-[3/4] flex items-center justify-center">
              {previewURL ? (
                <img src={previewURL} alt="preview" className="max-h-full object-contain" />
              ) : (
                <div className="text-center px-6 py-10">
                  <div className="text-sm text-muted-foreground">
                    No image selected yet
                    <br />
                    <span className="text-xs">Choose “Take Photo” or “Upload”.</span>
                  </div>
                </div>
              )}
            </div>

            <div className="absolute top-2 right-2 flex gap-2 cursor-pointer">
              <Button variant="secondary" size="sm" aria-label="Remove" onClick={onRemove} disabled={!previewURL}>
                <X className="h-4 w-4 mr-1" />
                Remove
              </Button>
            </div>
          </div>
        </section>

        <Separator />

        <div className="text-xs text-muted-foreground leading-relaxed">
          Tip: Fill the frame with the energy label. Avoid glare or blur for best results.
        </div>
        

      </div>

      <footer className="fixed bottom-0 left-0 right-0 z-30 border-t bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-md mx-auto w-full px-4 py-3">
          <div className="flex items-center gap-2">
            <Button
              className="flex-[1.2]"
              onClick={onPrimaryCta}
              // disabled={cta === "extract" ? (!file || extracting) : false}
              disabled={!file || extracting}
            >
              {cta === "return"
                ? "Return to Extracted Data"
                : (extracting ? "Extracting…" : "Extract")}
            </Button>
          </div>
        </div>
      </footer>
    </main>
  );
}
