'use client';

import * as React from 'react';
import createClient from '@/lib/supabase/client';
import type { SupabaseClient } from '@supabase/supabase-js';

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
  always_on: boolean;
  power_type: "AC" | "DC" | null;
};

type UploadHookReturn = {
  handleUpload: (file: File | null, extract_data?: ExtractionResult) => Promise<void>;
  uploading: boolean;
  message: string | null;
  url: string | null;
  setUrl: React.Dispatch<React.SetStateAction<string | null>>;
  setMessage: React.Dispatch<React.SetStateAction<string | null>>;
};

export default function useUploadToSupabase(): UploadHookReturn {
  const supabase: SupabaseClient = createClient();

  const [uploading, setUploading] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [url, setUrl] = React.useState<string | null>(null);

  const bucket = 'image-uploads';
  const makePublicUrl = true;

  const handleUpload = async (file: File | null, extract_data?: ExtractionResult | null): Promise<void> => {
    if (!file) {
      setMessage('Choose a file first.');
      return;
    }

    try {
      setUploading(true);
      setMessage(null);

      // must be logged in
      const { data: { user }, error: getUserError } = await supabase.auth.getUser();
      if (getUserError) throw getUserError;
      if (!user) {
        setMessage('You must be logged in to upload.');
        return;
      }

      // Build a unique path inside the user’s folder
      const dotIndex = file.name.lastIndexOf('.');
      const base = dotIndex > 0 ? file.name.slice(0, dotIndex) : file.name;
      const ext = dotIndex > 0 ? file.name.slice(dotIndex + 1) : '';

      const path = `${user.id}/${extract_data?.brand ?? ''}_${extract_data?.model_number ?? ''}_${Date.now()}_${base}${ext ? `.${ext}` : ''}`;

      // upload
      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(path, file, {
          cacheControl: '3600',
          upsert: false,
          contentType: file.type,
        });
      if (uploadError) throw uploadError;

      // URL
      if (makePublicUrl) {
        const { data } = supabase.storage.from(bucket).getPublicUrl(path);
        setUrl(data.publicUrl ?? null);
      } else {
        const { data, error: signErr } = await supabase.storage
          .from(bucket)
          .createSignedUrl(path, 60 * 10);
        if (signErr) throw signErr;
        setUrl(data.signedUrl ?? null);
      }

      setMessage('Upload complete');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setMessage(`Upload failed: ${msg}`);
    } finally {
      setUploading(false);
    }
  };

  return { handleUpload, uploading, message, url, setUrl, setMessage };
}