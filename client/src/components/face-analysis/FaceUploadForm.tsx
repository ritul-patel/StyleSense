"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, Camera, Check, X, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useFaceSession } from "@/lib/face-analysis/session";
import { staggerContainer, staggerItem } from "@/lib/motion";

const ACCEPTED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

type ValidationError = {
  type: "mime" | "size" | "generic";
  message: string;
};

const PHOTO_REQUIREMENTS = [
  { text: "Front-facing photo", icon: Camera },
  { text: "Good, even lighting", icon: Check },
  { text: "Hair clearly visible", icon: Check },
  { text: "No sunglasses or hats", icon: Check },
  { text: "Minimum 500×500 pixels", icon: Check },
];

interface FaceUploadFormProps {
  error?: string | null;
}

export default function FaceUploadForm({ error }: FaceUploadFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<ValidationError | null>(null);
  const [externalError, setExternalError] = useState<string | null>(error ?? null);

  useEffect(() => {
    if (error) setExternalError(error);
  }, [error]);

  const validateFile = useCallback((f: File): ValidationError | null => {
    if (!ACCEPTED_MIME_TYPES.includes(f.type)) {
      return {
        type: "mime",
        message: "Invalid file format. Please upload a JPEG, PNG, or WebP image.",
      };
    }
    if (f.size > MAX_FILE_SIZE_BYTES) {
      return {
        type: "size",
        message: `File is too large (${(f.size / 1024 / 1024).toFixed(1)}MB). Maximum size is 5MB.`,
      };
    }
    return null;
  }, []);

  const handleFileSelect = useCallback(
    (selected: File) => {
      const err = validateFile(selected);
      if (err) {
        setValidationError(err);
        return;
      }

      setFile(selected);
      setValidationError(null);
      setExternalError(null);

      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        setPreview(dataUrl);
      };
      reader.readAsDataURL(selected);
    },
    [validateFile]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) handleFileSelect(f);
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const f = e.dataTransfer.files?.[0];
    if (f) handleFileSelect(f);
  };

  const resetUpload = () => {
    setFile(null);
    setPreview(null);
    setValidationError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const { setState } = useFaceSession();
  const handleSubmit = () => {
    if (!file || !preview || submitting) return;
    setSubmitting(true);
    setState({ file });
    router.push("/face-analysis/loading");
  };

  const hasFile = !!file && !!preview;

  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={staggerContainer}
      className="w-full max-w-2xl mx-auto"
    >
      {/* External error from previous attempts */}
      <AnimatePresence>
        {externalError && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            role="alert"
            aria-live="assertive"
            className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3"
          >
            <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700 flex-1">{externalError}</p>
            <button
              type="button"
              onClick={() => setExternalError(null)}
              className="text-red-400 hover:text-red-600 transition-colors flex-shrink-0"
              aria-label="Dismiss error"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Upload Card */}
      <motion.div variants={staggerItem}>
        <Card variant="elevated" padding="lg" className="mb-6">
          {/* Drag and drop zone */}
          <div
            className={`
              relative flex flex-col items-center justify-center w-full min-h-[240px] sm:min-h-[300px]
              border-2 border-dashed rounded-xl cursor-pointer transition-all duration-300
              ${
                dragActive
                  ? "border-violet-500 bg-violet-50"
                  : hasFile
                    ? "border-violet-300 bg-violet-50/30"
                    : "border-gray-300 bg-gray-50 hover:border-violet-400 hover:bg-violet-50/50"
              }
            `}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={() => !hasFile && fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            aria-label="Upload image area. Click or drag and drop a photo for face analysis."
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                if (!hasFile) fileInputRef.current?.click();
              }
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleFileChange}
              aria-label="Select image file for face analysis"
            />

            {/* Empty state */}
            {!hasFile && (
              <div className="flex flex-col items-center text-center px-6 py-10">
                <div className="w-14 h-14 rounded-full bg-violet-100 flex items-center justify-center mb-5">
                  <Upload className="h-6 w-6 text-violet-600" />
                </div>
                <h3
                  className="text-lg sm:text-xl font-bold text-gray-900 mb-1"
                  style={{ fontFamily: "Manrope, sans-serif" }}
                >
                  Drag & drop your photo here
                </h3>
                <p className="text-gray-500 text-sm sm:text-base">
                  or{" "}
                  <span className="text-violet-600 font-semibold">
                    click to browse
                  </span>
                </p>
                <p className="text-xs text-gray-400 mt-3">
                  JPEG, PNG, or WebP · Max 5MB
                </p>
              </div>
            )}

            {/* Preview state */}
            {hasFile && preview && (
              <div className="flex flex-col items-center justify-center w-full h-full p-4">
                <div className="relative">
                  <img
                    src={preview}
                    alt="Selected photo preview"
                    className="max-h-[240px] w-auto rounded-lg shadow-md object-cover"
                  />
                  <button
                    type="button"
                    className="absolute -top-3 -right-3 w-8 h-8 bg-white text-gray-700 rounded-full shadow-lg flex items-center justify-center hover:bg-red-50 hover:text-red-600 transition-colors z-10"
                    onClick={(e) => {
                      e.stopPropagation();
                      resetUpload();
                    }}
                    aria-label="Remove selected photo"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-3 text-sm font-medium text-gray-600 truncate max-w-[200px]">
                  {file?.name}
                </p>
                <p className="mt-1 text-sm text-green-600 font-medium flex items-center gap-1">
                  <Check className="h-4 w-4" />
                  Ready for analysis
                </p>
              </div>
            )}
          </div>

          {/* Validation error */}
          <AnimatePresence>
            {validationError && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.18 }}
                role="alert"
                aria-live="polite"
                className="overflow-hidden"
              >
                <div className="flex items-center gap-2 mt-3 px-3 py-2 rounded-lg bg-red-50 border border-red-200">
                  <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0" />
                  <p className="text-sm text-red-700">{validationError.message}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Photo requirements */}
          <div className="mt-6 pt-5 border-t border-gray-100">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">
              Photo Requirements
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PHOTO_REQUIREMENTS.map((req) => {
                const IconComponent = req.icon;
                return (
                  <div key={req.text} className="flex items-center gap-2">
                    <IconComponent className="h-4 w-4 text-violet-500 flex-shrink-0" />
                    <span className="text-xs sm:text-sm text-gray-600">
                      {req.text}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Submit button */}
      <motion.div variants={staggerItem} className="flex flex-col items-center gap-3">
        <Button
          variant="primary"
          size="lg"
          disabled={!hasFile || submitting}
          isLoading={submitting}
          onClick={handleSubmit}
          icon={!submitting ? <Camera className="h-5 w-5" /> : undefined}
          className="w-full sm:w-auto min-w-[220px] !bg-gradient-to-br !from-violet-600 !to-violet-700 !shadow-[0_4px_16px_rgba(124,58,237,0.25)] hover:!shadow-[0_8px_24px_rgba(124,58,237,0.3)]"
        >
          {submitting ? "Processing..." : "Analyze My Face"}
        </Button>

        {hasFile && !submitting && (
          <button
            type="button"
            onClick={resetUpload}
            className="text-sm text-gray-500 hover:text-violet-600 transition-colors font-medium py-1"
          >
            Choose another photo
          </button>
        )}
      </motion.div>
    </motion.div>
  );
}
