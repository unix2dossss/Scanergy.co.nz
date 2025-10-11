/* eslint-disable @typescript-eslint/no-explicit-any */

import { create } from "zustand";

type CaptureState = {
  file: File | null;
  previewURL: string | null;
  extraction: any | null;
  originalFile: File | null;
  hasBeenCroppedOrRotated: boolean;
  setPicked: (picked: File | null) => void;
  setExtraction: (data: any | null) => void;
  setOriginal: (picked: File | null) => void;
  setCroppedandRotated: (picked: File | null) => void;
  clear: () => void;
};

export const useCaptureStore = create<CaptureState>((set, get) => ({
  file: null,
  previewURL: null,
  extraction: null,
  hasBeenCroppedOrRotated: false,
  originalFile: null,

  setOriginal: (picked) => set({ originalFile: picked }),

  setCroppedandRotated: (picked) =>
    set((state) => {
      if (state.previewURL) URL.revokeObjectURL(state.previewURL);
      return {
        file: picked,
        previewURL: picked ? URL.createObjectURL(picked) : null,
        hasBeenCroppedOrRotated: true,
      };
    }),

  setPicked: (picked) =>
    set((state) => {
      if (state.previewURL) URL.revokeObjectURL(state.previewURL);
      return {
        file: picked,
        originalFile: picked,
        previewURL: picked ? URL.createObjectURL(picked) : null,
        hasBeenCroppedOrRotated: false,
      };
    }),

  setExtraction: (data) => set({ extraction: data }),

  clear: () => {
    const url = get().previewURL;
    if (url) URL.revokeObjectURL(url);
    set({ file: null, previewURL: null, extraction: null, originalFile: null, hasBeenCroppedOrRotated: false });
  },
}));
