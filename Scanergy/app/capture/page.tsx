'use client';

import { Camera, ImagePlus, X, RotateCcw, Check } from "lucide-react";
import { useEffect } from "react";
import createClient from "@/lib/supabase/client";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { create } from "domain";




export default function Page() {
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    console.log("in checking auth function");
    const checkAuth = async () => {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error || !user) {
        router.push("/login");
      }
    };    

    checkAuth();
  }, [supabase, router]); 

  return (
    <main className="mx-auto max-w-md min-h-[100dvh] flex flex-col bg-background">
      <header className="sticky top-0 z-20 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="max-w-md mx-auto w-full px-4 py-3 flex items-center gap-2">
          <h1 className="text-lg font-semibold tracking-tight">Capture</h1>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="outline" size="sm" className="hidden sm:inline-flex">
              Previous
            </Button>
            <Button size="sm" className="hidden sm:inline-flex">
              Next
              <ChevronRight className="ml-1.5 h-4 w-4" />
            </Button>
          </div>
        </div>
        <div className="px-4 pb-3">
          <Progress value={50} />
        </div>
      </header>

      <div className="flex-1 px-4 pt-4 pb-20 space-y-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Add an image</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            <label
              htmlFor="capture-camera"
              className="cursor-pointer"
              aria-label="Take a photo"
            >
              <input id="capture-camera" type="file" accept="image/*" capture="environment" className="hidden" />
              <div className="flex flex-col items-center justify-center rounded-xl border p-4 hover:bg-muted">
                <Camera className="h-6 w-6 mb-2" />
                <span className="text-sm font-medium">Take Photo</span>
                <span className="text-xs text-muted-foreground mt-1">Camera</span>
              </div>
            </label>

            <label
              htmlFor="capture-upload"
              className="cursor-pointer"
              aria-label="Upload from device"
            >
              <input id="capture-upload" type="file" accept="image/*" className="hidden" />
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
              <div className="text-center px-6 py-10">
                <div className="text-sm text-muted-foreground">
                  No image selected yet
                  <br />
                  <span className="text-xs">Choose “Take Photo” or “Upload”.</span>
                </div>
              </div>
            </div>

            <div className="absolute top-2 right-2 flex gap-2">
              <Button variant="secondary" size="sm" aria-label="Retake">
                <RotateCcw className="h-4 w-4 mr-1" />
                Retake
              </Button>
              <Button variant="secondary" size="sm" aria-label="Remove">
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

      <footer className="fixed inset-x-0 bottom-0 border-t bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto max-w-md px-4 py-3 grid grid-cols-1 gap-3">
          <Button className="w-full" disabled aria-label="Continue">
            Continue
          </Button>
        </div>
      </footer>
    </main>
  );
}