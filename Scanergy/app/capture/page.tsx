"use client";

import React, { Suspense } from "react";
import NextImage from "next/image";
import { Camera, ImagePlus, X, RotateCw, Crop as CropIcon, ImageOff } from "lucide-react";
import createClient from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useState, useEffect, useRef } from 'react';
import { Separator } from "@/components/ui/separator";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { handleSignOut } from "@/app/auth/handleSignOut";
import { useCaptureStore } from "@/lib/capture-store";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { shrinkImage } from "@/utils/shrinkImage";
import ReactImageCrop, { type Crop, type PixelCrop, type PercentCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import ProfileMenu from "@/components/ui/ProfileMenu";


type CtaMode = "return" | "extract";

const fileSig = (f: File | null) =>
  f ? `${f.name}|${f.size}|${f.lastModified}` : "";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <CapturePageInner />
    </Suspense>
  );
}

function CapturePageInner() {
  const router = useRouter();
  const params = useSearchParams();
  const fromExtract = params.get("from") === "extract";

  const supabase = createClient();

  const previewURL = useCaptureStore((s) => s.previewURL);
  const originalFile = useCaptureStore((s) => s.originalFile);
  const file = useCaptureStore((s) => s.file);

  const setPicked = useCaptureStore((s) => s.setPicked);
  const setCroppedandRotated = useCaptureStore((s) => s.setCroppedandRotated);
  const hasBeenCroppedOrRotated = useCaptureStore((s) => s.hasBeenCroppedOrRotated);
  
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const pathname = usePathname();

  const [cropOpen, setCropOpen] = useState(false);
  const [crop, setCrop] = useState<Crop>({ unit: "px", x: 20, y: 20, width: 200, height: 120 });
  const [completedCrop, setCompletedCrop] = useState<PercentCrop | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const [extracting, setExtracting] = React.useState(false);
  const [cta, setCta] = React.useState<CtaMode>("extract");

  const [isRotating, setIsRotating] = useState(false);

  // --- Desktop/Mobile detection
  const [isMobile, setIsMobile] = React.useState<boolean>(true);
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const ua = navigator.userAgent || "";
      const likelyMobile =
        /Mobi|Android|iPhone|iPad|iPod/i.test(ua) || "ontouchstart" in window;
      setIsMobile(likelyMobile);
    }
  }, []);

  // --- Webcam modal state (desktop only)
  const [webcamOpen, setWebcamOpen] = React.useState(false);
  const [webcamError, setWebcamError] = React.useState<string | null>(null);
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const streamRef = React.useRef<MediaStream | null>(null);

  React.useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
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
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(f);
    });

  const handleReset = async (picked: File | null) => {
    setPicked(originalFile);
  };

  const handlePick = async (picked: File | null) => {
    setPicked(picked);
    setCropOpen(true);
  };

  const onCameraChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    handlePick(e.target.files?.[0] ?? null);
  };
  const onUploadChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    handlePick(e.target.files?.[0] ?? null);
  };

  // CHANGED: startWebcam now only opens the modal; stream is handled in the effect below
  const startWebcam = () => {
    setWebcamError(null);
    setWebcamOpen(true);
  };

  const stopWebcam = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setWebcamOpen(false);
  };

  const captureFromWebcam = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    const w = video.videoWidth || 1080;
    const h = video.videoHeight || 1440;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, w, h);
    const blob: Blob = await new Promise((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/jpeg", 0.92)
    );
    const f = new File([blob], `webcam_${Date.now()}.jpg`, {
      type: "image/jpeg",
      lastModified: Date.now(),
    });
    setPicked(f);
    stopWebcam();
  };

  // ADDED: Open/attach stream when webcamOpen is true; cleanup on close/unmount
  React.useEffect(() => {
    if (!webcamOpen) return;

    let active = true;

    (async () => {
      try {
        // --- COMPACT FALLBACK CHAIN FOR 4:3 ---
        const opts: MediaStreamConstraints[] = [
          { video: { width: { exact: 1280 }, height: { exact: 960 }, facingMode: { ideal: "environment" } }, audio: false },
          { video: { aspectRatio: { exact: 4 / 3 }, width: { ideal: 1280 }, height: { ideal: 960 }, facingMode: { ideal: "environment" } }, audio: false },
          { video: { aspectRatio: { ideal: 4 / 3 }, width: { ideal: 1280 }, height: { ideal: 960 }, facingMode: { ideal: "environment" } }, audio: false },
          { video: { width: { ideal: 1280 }, height: { ideal: 960 }, facingMode: { ideal: "environment" } }, audio: false },
        ];
        let stream: MediaStream | null = null;
        for (const o of opts) { try { stream = await navigator.mediaDevices.getUserMedia(o); break; } catch {} }
        if (!stream) throw new Error("No supported camera constraints");

        if (!active) { stream.getTracks().forEach((t) => t.stop()); return; }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          // eslint-disable-next-line @typescript-eslint/no-floating-promises
          videoRef.current.play();

          // --- NUDGE LIVE TRACK TOWARD 4:3 AFTER METADATA ---
          const v = videoRef.current, track = stream.getVideoTracks()[0];
          v?.addEventListener("loadedmetadata", async () => {
            const ar = v.videoWidth && v.videoHeight ? v.videoWidth / v.videoHeight : 0;
            if (Math.abs(ar - 4/3) > 0.02) { try { await track.applyConstraints({ aspectRatio: 4/3 }); } catch {} }
          }, { once: true });
        }
      } catch (err: unknown) {
        console.error("getUserMedia error:", err);
        const msg = err instanceof Error ? err.message : "Could not access the camera.";
        setWebcamError(`${msg} Check permissions or use Upload.`);
        setWebcamOpen(false);
        (document.getElementById("capture-camera") as HTMLInputElement)?.click();
      }
    })();

    return () => {
      active = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [webcamOpen]);

  // Click handler for the “Take Photo” tile
  const onClickTakePhoto = () => {
    if (isMobile) {
      (document.getElementById("capture-camera") as HTMLInputElement)?.click();
    } else {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        (document.getElementById("capture-upload") as HTMLInputElement)?.click();
        return;
      }
      void startWebcam();
    }
  };

  const onRemove = () => {
    void handlePick(null);
  };

  const onReset = () => {
    void handleReset(null);
  };


  useEffect(() => {

    const msg = sessionStorage.getItem('submissionStatus');
    if (msg) {
      setMessage(msg);
      sessionStorage.removeItem('submissionStatus');
    }
  }, [pathname]);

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
      console.log("Original:", (file.size/1024).toFixed(1), "KB");
      const small = await shrinkImage(file);
      // const b64 = await fileToDataURL(file);
      console.log("Compressed:", (small.size/1024).toFixed(1), "KB");
      const b64 = await fileToDataURL(small);

      const res = await fetch("/api/openai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ base64: b64 }),
      });
      if (!res.ok) 
        {
          sessionStorage.setItem('errorMessage', 'Unsuccessfully extracted the image')
          const msg = sessionStorage.getItem('errorMessage');
          setErrorMessage(msg);
          sessionStorage.removeItem('errorMessage');
          throw new Error(`HTTP ${res.status}`);
        }      
        
      const json = await res.json();
      sessionStorage.setItem("extractionResult", JSON.stringify(json));
      // Save the signature of the file we just extracted from ⬅️
      sessionStorage.setItem("lastExtractFileSig", fileSig(file));
      sessionStorage.setItem('successMessage', 'Successfully extracted the image')
      router.push("/extract");
    } catch (err) {
      console.error(err);
      sessionStorage.setItem('errorMessage', 'Unsuccessfully extracted the image');
      const msg = sessionStorage.getItem('errorMessage');
      setErrorMessage(msg);
      sessionStorage.removeItem('errorMessage');
    } finally {
      setExtracting(false);
    };
  };

  async function applyCropToFile(): Promise<File | null> {
    if (!imgRef.current || !completedCrop) return null;

    const img = imgRef.current;
    const crop = completedCrop;

    const renderedW = img.clientWidth;
    const renderedH = img.clientHeight;

    const scaleX = img.naturalWidth / renderedW;
    const scaleY = img.naturalHeight / renderedH;

    const outW = Math.max(1, renderedW* (crop.width/100) * scaleX);
    const outH = Math.max(1, renderedH * (crop.height/100) * scaleY);

    const canvas = document.createElement("canvas");
    const dpr = window.devicePixelRatio || 1;
    canvas.width = outW * dpr;
    canvas.height = outH * dpr;

    const ctx = canvas.getContext("2d")!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingQuality = "high";

    const sx = img.naturalWidth * (crop.x / 100);

    const sy = img.naturalHeight * (crop.y / 100);
    const sw = Math.max(1, (crop.width/100) * scaleX * img.clientWidth);
    const sh = Math.max(1, (crop.height/100) * scaleY * img.clientHeight);

    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);

    const blob: Blob = await new Promise((res, rej) =>
      canvas.toBlob(b => (b ? res(b) : rej(new Error("toBlob failed"))), "image/jpeg", 0.95)
    );
    return new File([blob], "crop.jpg", { type: "image/jpeg", lastModified: Date.now() });
  }

  const finalizeCrop = async () => {
    if (!file || !completedCrop) return;
    const cropped = await applyCropToFile();
    setCroppedandRotated(cropped);
    setCropOpen(false);
    setCta("extract");
  };

  async function rotateCurrent(direction: "cw" | "ccw") {
    if (!previewURL) return;
    try {
      setIsRotating(true);

      const imgEl = new Image();
      imgEl.crossOrigin = "anonymous";
      imgEl.src = previewURL;
      await new Promise((res, rej) => {
        imgEl.onload = res;
        imgEl.onerror = rej;
      });

      const angle = direction === "cw" ? 90 : -90;
      const radians = (angle * Math.PI) / 180;

      const srcW = imgEl.naturalWidth || imgEl.width;
      const srcH = imgEl.naturalHeight || imgEl.height;

      const dstW = Math.abs(angle) === 90 ? srcH : srcW;
      const dstH = Math.abs(angle) === 90 ? srcW : srcH;

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d")!;
      canvas.width = dstW;
      canvas.height = dstH;

      ctx.translate(dstW / 2, dstH / 2);
      ctx.rotate(radians);
      ctx.drawImage(imgEl, -srcW / 2, -srcH / 2);

      const mime = file?.type || "image/jpeg";
      const blob: Blob = await new Promise((res, rej) =>
        canvas.toBlob(b => (b ? res(b) : rej(new Error("toBlob failed"))), mime, 0.95)
      );

      const newName =
        (file?.name?.replace(/\.\w+$/, "") || "image") +
        `_rot${direction === "cw" ? "90" : "-90"}` +
        (mime === "image/png" ? ".png" : mime === "image/webp" ? ".webp" : ".jpg");

      const rotatedFile = new File([blob], newName, { type: mime, lastModified: Date.now() });

      setCroppedandRotated(rotatedFile);

      setCompletedCrop(null);
      setCropOpen(false);
    } finally {
      setIsRotating(false);
    }
  }
  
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

  //ask about this because image is already fully shown in box 

  const [fullPreviewOpen, setFullPreviewOpen] = useState(false);

  useEffect(() => {
    if (!fullPreviewOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFullPreviewOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullPreviewOpen]);

  const [removeConfirmOpen, setRemoveConfirmOpen] = useState(false);

  const requestRemove = () => {
    if (!previewURL) return;
    setRemoveConfirmOpen(true);
  };

  const confirmRemove = () => {
    setRemoveConfirmOpen(false);
    onRemove(); // calls your existing handlePick(null)
  };

  const cancelRemove = () => setRemoveConfirmOpen(false);

function useZoomPan(initialScale = 1, min = 1, max = 8) {
  const [scale, setScale] = useState(initialScale);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const last = useRef<{ x: number; y: number } | null>(null);

  const clamp = (v: number) => Math.min(max, Math.max(min, v));

  const onWheel: React.WheelEventHandler<HTMLDivElement> = (e) => {
    e.preventDefault();
    const delta = -e.deltaY;
    const factor = delta > 0 ? 1.1 : 0.9;
    setScale((s) => clamp(s * factor));
  };

  const onPointerDown: React.PointerEventHandler<HTMLDivElement> = (e) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    last.current = { x: e.clientX, y: e.clientY };
  };

  const onPointerMove: React.PointerEventHandler<HTMLDivElement> = (e) => {
    if (!last.current) return;
    const dx = e.clientX - last.current.x;
    const dy = e.clientY - last.current.y;
    last.current = { x: e.clientX, y: e.clientY };
    setOffset((o) => ({ x: o.x + dx, y: o.y + dy }));
  };

  const onPointerUp: React.PointerEventHandler<HTMLDivElement> = () => {
    last.current = null;
  };

  const reset = () => {
    setScale(initialScale);
    setOffset({ x: 0, y: 0 });
  };

  return { scale, offset, setScale, setOffset, onWheel, onPointerDown, onPointerMove, onPointerUp, reset };
}

function FullscreenZoomViewer({
  src,
  onClose,
}: {
  src: string;
  onClose: () => void;
}) {
  const [scale, setScale] = React.useState(1);
  const min = 1;
  const max = 8;

  // transform origin (in CSS px relative to the image element)
  const [origin, setOrigin] = React.useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const imgRef = React.useRef<HTMLImageElement | null>(null);

  const clamp = (v: number) => Math.min(max, Math.max(min, v));

  // helper: set origin to a client point (page coords) projected into the image box
  const setOriginFromClientPoint = (clientX: number, clientY: number) => {
    const img = imgRef.current;
    if (!img) return;
    const rect = img.getBoundingClientRect();

    // If the pointer is outside the image letterbox, clamp to the edge
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const y = Math.max(0, Math.min(clientY - rect.top, rect.height));

    setOrigin({ x, y });
  };

  // Wheel zoom (desktop): zoom around cursor
  const onWheel: React.WheelEventHandler<HTMLDivElement> = (e) => {
    e.preventDefault();
    setOriginFromClientPoint(e.clientX, e.clientY);
    const factor = e.deltaY < 0 ? 1.12 : 0.9;
    setScale((s) => clamp(s * factor));
  };

  // Double-click / double-tap: toggle zoom around click point
  const onDoubleClick: React.MouseEventHandler<HTMLDivElement> = (e) => {
    setOriginFromClientPoint(e.clientX, e.clientY);
    setScale((s) => (s === 1 ? 2 : 1));
  };

  // Pinch zoom (two pointers): zoom around midpoint, no pan
  const pointers = React.useRef<Map<number, { x: number; y: number }>>(new Map());
  const startDist = React.useRef<number | null>(null);
  const startScale = React.useRef<number>(1);

  const distance = (a: { x: number; y: number }, b: { x: number; y: number }) =>
    Math.hypot(a.x - b.x, a.y - b.y);

  const midpoint = (a: { x: number; y: number }, b: { x: number; y: number }) => ({
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
  });

  const onPointerDown: React.PointerEventHandler<HTMLDivElement> = (e) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.current.size === 2) {
      const [p1, p2] = Array.from(pointers.current.values());
      startDist.current = distance(p1, p2);
      startScale.current = scale;

      // set origin to pinch midpoint (relative to image)
      const m = midpoint(p1, p2);
      setOriginFromClientPoint(m.x, m.y);
    }
  };

  const onPointerMove: React.PointerEventHandler<HTMLDivElement> = (e) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.current.size === 2 && startDist.current) {
      const [p1, p2] = Array.from(pointers.current.values());
      const d = distance(p1, p2);
      const factor = d / startDist.current;
      setScale(clamp(startScale.current * factor));

      // keep origin tracking the current pinch midpoint
      const m = midpoint(p1, p2);
      setOriginFromClientPoint(m.x, m.y);
    }
  };

  const onPointerUp: React.PointerEventHandler<HTMLDivElement> = (e) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) {
      startDist.current = null;
    }
  };

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "0") setScale(1);
      if (e.key === "+") setScale((s) => clamp(s * 1.12));
      if (e.key === "-") setScale((s) => clamp(s * 0.9));
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Image preview"
      className="fixed inset-0 z-50 bg-black/80"
      onClick={onClose}
    >
      <button
        className="absolute top-4 right-4 z-[60] rounded-full bg-background/80 border px-3 py-1 text-sm pointer-events-auto"
        aria-label="Close preview"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
      >
        Close
      </button>

      <div
        className="absolute inset-0 grid place-items-center"
        onClick={(e) => e.stopPropagation()}
        onWheel={onWheel}
        onDoubleClick={onDoubleClick}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        style={{ touchAction: "none" }} // prevents browser's native panning/zooming
      >
        <img
          ref={imgRef}
          src={src}
          alt="Full-size preview"
          className="max-w-none select-none"
          style={{
            // key: zoom around the user-defined origin (no translate/pan)
            transform: `scale(${scale})`,
            transformOrigin: `${origin.x}px ${origin.y}px`,
            height: "90vh",
            objectFit: "contain",
            willChange: "transform",
          }}
          draggable={false}
        />
      </div>
    </div>
  );
}





 

  return (
    <main className="mx-auto max-w-md min-h-[100dvh] flex flex-col bg-background">
      <header className="sticky top-0 z-20 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60 relative">
        {/* header row */}
        <div className="mx-auto w-full max-w-md px-4 py-3 flex items-center gap-2" data-menu-boundary>
          <h1 className="text-lg font-semibold tracking-tight">Capture</h1>
          <div className="ml-auto">
           <ProfileMenu initialEmail={userInfo?.initialEmail ?? ""} initialFullName={userInfo?.initialFullName ?? ""} />
          </div>
        </div>

        {/* divider pinned to the very bottom of the blurred header */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0">
      <div className="mx-auto w-full max-w-xl px-2">
            <div className="h-px bg-border" />
          </div>
        </div>
      </header>
    

      <div className="flex-1 px-4 pt-4 pb-20 space-y-4">
        {message && !previewURL && (
          <div className="items-center mx-auto max-w-md w-full rounded-md bg-green-500/10 border border-green-500/50 text-green-600 px-4 py-2 text-sm text-center">
            <p className="text-green-500 text-sm">{message}</p>
          </div>
        )}

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Add an image</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            {/* Hidden inputs used for mobile camera and as fallback */}
            <input
              id="capture-camera"
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onClick={(e) => {
                (e.currentTarget as HTMLInputElement).value = "";
              }}
              onChange={onCameraChange}
            />
            <input
              id="capture-upload"
              type="file"
              accept="image/*"
              className="hidden"
              onClick={(e) => {
                (e.currentTarget as HTMLInputElement).value = "";
              }}
              onChange={onUploadChange}
            />

            {/* Take Photo tile (button) */}
            <button
              type="button"
              onClick={onClickTakePhoto}
              className="cursor-pointer"
              aria-label="Take a photo"
            >
              <div className="flex flex-col items-center justify-center rounded-xl border p-4 hover:bg-muted">
                <Camera className="h-6 w-6 mb-2" />
                <span className="text-sm font-medium">Take Photo</span>
                <span className="text-xs text-muted-foreground mt-1">
                  {isMobile ? "Camera" : "Webcam"}
                </span>
              </div>
            </button>

            {/* Upload tile */}
            <label htmlFor="capture-upload" className="cursor-pointer" aria-label="Upload from device">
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
            <div className={`relative ${previewURL ? "" : "aspect-[3/4]"}`}>
              {previewURL ? (
                <img
                  src={previewURL}
                  alt="preview"
                  className="block max-w-full h-auto mx-auto cursor-zoom-in"
                  onClick={() => setFullPreviewOpen(true)}
                  />

              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-center px-6 py-10">
                  <div className="text-sm text-muted-foreground">
                    No image selected yet
                    <br />
                    <span className="text-xs">Choose “Take Photo” or “Upload”.</span>
                  </div>
                </div>
              )}
            </div>

            {/* top-right REMOVE only */}
            <div className="absolute top-2 right-2">
              <Button
                variant="secondary"
                size="sm"
                aria-label="Remove"
                onClick={requestRemove}
                disabled={!previewURL}
              >
                <X className="h-4 w-4 mr-1" />
                <strong>Remove</strong>
              </Button>
            </div>

            {/* bottom-right RESET / CROP / ROTATE */}
            <div className="absolute bottom-2 right-2 flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                aria-label="Reset"
                onClick={onReset}
                disabled={!hasBeenCroppedOrRotated || !previewURL}
              >
                <ImageOff className="h-4 w-4 mr-1" />
                <strong>Reset</strong>
              </Button>

              <Button
                variant="secondary"
                size="sm"
                aria-label="Crop"
                onClick={() => setCropOpen(true)}
                disabled={!previewURL}
              >
                <CropIcon className="h-4 w-4 mr-1" />
                <strong>Crop</strong>
              </Button>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => rotateCurrent("cw")}
                disabled={!previewURL || isRotating}
                aria-label="Rotate clockwise"
                title="Rotate +90°"
              >
                <RotateCw className="h-4 w-4 mr-1" />
                <strong>Rotate</strong>
              </Button>
            </div>
          </div>
        </section>

        <Separator />

        <div className="text-xs text-muted-foreground leading-relaxed">
          <strong>
            Tip: Fill the frame with the label. Use Crop and Rotate to align it, and avoid glare or blur for best results.
          </strong>

      {errorMessage && (
          <div className="items-center w-full rounded-md bg-red-500/10 border border-red-500/50 text-red-600 px-4 py-2 text-sm top-2 mt-2 text-center">
            <p className="text-red-500 text-sm">{errorMessage}</p>
          </div>
        )}

        </div>
      </div>

      <footer className="fixed bottom-0 left-0 right-0 z-30 border-t bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-md mx-auto w-full px-4 py-3">
          <div className="flex items-center gap-2">
            <Button
              className="flex-[1.2]"
              onClick={onPrimaryCta}
              disabled={!file || extracting}
            >
              {cta === "return"
                ? "Return to Extracted Data"
                : extracting
                ? "Extracting…"
                : "Extract"}
            </Button>
          </div>
        </div>
      </footer>

      {/* --- Webcam Modal (desktop only) --- */}
      {webcamOpen && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="bg-background rounded-xl shadow-xl w-[92vw] max-w-md p-4">
            <div className="text-sm font-medium mb-2">Webcam</div>
            {webcamError && <div className="text-xs text-red-600 mb-2">{webcamError}</div>}
            <div className="rounded-lg overflow-hidden border">
              <div className="relative w-full aspect-[4/3] bg-black">
                <video ref={videoRef} playsInline autoPlay muted className="absolute inset-0 h-full w-full object-contain" />
              </div>
            </div>
            <canvas ref={canvasRef} className="hidden" />
            <div className="mt-3 flex items-center gap-2 justify-end">
              <Button variant="secondary" onClick={stopWebcam}>Cancel</Button>
              <Button onClick={captureFromWebcam}>Capture</Button>
            </div>
          </div>
        </div>
      )}
      {cropOpen && previewURL && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="bg-background rounded-xl shadow-xl w-[92vw] max-w-md p-4">
            <div className="text-sm font-medium mb-2">Crop image</div>

            <div className="relative w-full rounded-lg overflow-hidden border bg-black max-h-[70vh]">
              <ReactImageCrop
                crop={crop}
                onChange={(c) => setCrop(c)}
                onComplete={(_, percentCrop) => setCompletedCrop(percentCrop)}
                keepSelection
              >
                <img
                  ref={imgRef}
                  src={previewURL}
                  alt="to crop"
                  onLoad={() => {
                    const width = 80;
                    const height = 60;
                    setCrop({
                      unit: "%",
                      width,
                      height,
                      x: (100 - width) / 2,
                      y: (100 - height) / 2,
                    });
                  }}
                />
              </ReactImageCrop>
            </div>

            <div className="mt-3 flex items-center gap-2 justify-end">
              <Button variant="secondary" onClick={() => setCropOpen(false)}>Cancel</Button>
              <Button onClick={finalizeCrop} disabled={!completedCrop}>Apply Crop</Button>
            </div>
          </div>
        </div>
      )}

    {removeConfirmOpen && (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Confirm remove image"
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-3"
        onClick={cancelRemove}
      >
        <div
          className="bg-background rounded-2xl border shadow-xl w-full max-w-md"
          onClick={(e) => e.stopPropagation()}
        >
          {/* header (no close button) */}
          <div className="px-4 py-3 border-b">
            <div className="text-sm font-medium">Remove image?</div>
          </div>

          {/* body */}
          <div className="px-4 py-3 text-sm text-muted-foreground">
            Are you sure you want to remove this image?
          </div>

          {/* actions */}
          <div className="px-4 py-3 flex items-center justify-end gap-2 border-t">
            <Button variant="secondary" onClick={cancelRemove}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmRemove} autoFocus>
              Remove
            </Button>
          </div>
        </div>
      </div>
    )}

    
    {fullPreviewOpen && previewURL && (
      <FullscreenZoomViewer src={previewURL} onClose={() => setFullPreviewOpen(false)} />
    )}
  </main>
  );
}
