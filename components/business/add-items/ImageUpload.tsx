// src/components/business/add-item/ImageUpload.tsx
"use client";

import Image from "next/image";
import { XIcon, ImageIcon } from "lucide-react";

interface ImageUploadProps {
  type: "SERVICE" | "PRODUCT";
  imagePreview: string | null;
  onImageChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClearImage: () => void;
}

export default function ImageUpload({ type, imagePreview, onImageChange, onClearImage }: ImageUploadProps) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-foreground">
        Photo {type === "SERVICE" ? "(not required)" : "(required)"}
      </label>
      <div className="relative group">
        {imagePreview ? (
          <div className="relative h-48 w-full rounded-3xl overflow-hidden border border-border">
            <Image
              src={imagePreview}
              alt="Preview"
              fill
              className="object-cover"
            />
            <button
              onClick={onClearImage}
              type="button"
              aria-label="Remove photo"
              className="absolute top-3 right-3 z-10 flex size-9 cursor-pointer items-center justify-center rounded-full bg-destructive text-white shadow-md transition-transform hover:scale-105"
            >
              <XIcon size={16} />
            </button>
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center h-48 w-full border-2 border-dashed border-primary/25 rounded-3xl cursor-pointer bg-primary/5 hover:bg-primary/10 transition-colors">
            <ImageIcon className="size-10 text-primary/40 mb-2" />
            <span className="text-sm text-muted-foreground">
              Tap to add a photo
            </span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={onImageChange}
            />
          </label>
        )}
      </div>
    </div>
  );
}
