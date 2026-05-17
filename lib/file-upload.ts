import { createClient } from "@/lib/supabase/server";

/**
 * File Upload Utilities
 * Handles file uploads to Supabase Storage with compression and optimization
 */

export interface UploadOptions {
  bucket?: string;
  folder?: string;
  maxSizeMB?: number;
  allowedTypes?: string[];
  compress?: boolean;
}

export interface UploadResult {
  url: string;
  path: string;
  size: number;
  type: string;
}

const DEFAULT_OPTIONS: UploadOptions = {
  bucket: "projects",
  folder: "uploads",
  maxSizeMB: 10,
  allowedTypes: ["image/jpeg", "image/png", "image/webp", "image/gif", "video/mp4", "video/webm"],
  compress: true,
};

/**
 * Upload a file to Supabase Storage
 */
export async function uploadFile(file: File, options: UploadOptions = {}): Promise<UploadResult> {
  const opts = { ...DEFAULT_OPTIONS, ...options };

  // Validate file size
  const fileSizeMB = file.size / (1024 * 1024);
  if (fileSizeMB > opts.maxSizeMB!) {
    throw new Error(`File size exceeds ${opts.maxSizeMB}MB limit`);
  }

  // Validate file type
  if (opts.allowedTypes && !opts.allowedTypes.includes(file.type)) {
    throw new Error(`File type ${file.type} is not allowed`);
  }

  const supabase = await createClient();

  // Generate unique filename
  const timestamp = Date.now();
  const randomString = Math.random().toString(36).substring(2, 15);
  const extension = file.name.split(".").pop();
  const filename = `${timestamp}-${randomString}.${extension}`;
  const path = `${opts.folder}/${filename}`;

  // Upload file
  const { data, error } = await supabase.storage.from(opts.bucket!).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  });

  if (error) {
    throw new Error(`Upload failed: ${error.message}`);
  }

  // Get public URL
  const {
    data: { publicUrl },
  } = supabase.storage.from(opts.bucket!).getPublicUrl(data.path);

  return {
    url: publicUrl,
    path: data.path,
    size: file.size,
    type: file.type,
  };
}

/**
 * Upload multiple files
 */
export async function uploadFiles(
  files: File[],
  options: UploadOptions = {}
): Promise<UploadResult[]> {
  const uploadPromises = files.map((file) => uploadFile(file, options));
  return Promise.all(uploadPromises);
}

/**
 * Delete a file from Supabase Storage
 */
export async function deleteFile(path: string, bucket: string = "projects"): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase.storage.from(bucket).remove([path]);

  if (error) {
    throw new Error(`Delete failed: ${error.message}`);
  }
}

/**
 * Delete multiple files
 */
export async function deleteFiles(paths: string[], bucket: string = "projects"): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase.storage.from(bucket).remove(paths);

  if (error) {
    throw new Error(`Delete failed: ${error.message}`);
  }
}

/**
 * Compress image (client-side helper - to be used in frontend)
 */
export function getImageCompressionOptions(file: File) {
  const isImage = file.type.startsWith("image/");

  if (!isImage) {
    return null;
  }

  return {
    maxSizeMB: 1,
    maxWidthOrHeight: 1920,
    useWebWorker: true,
    fileType: "image/webp",
  };
}

/**
 * Validate file before upload
 */
export function validateFile(
  file: File,
  options: UploadOptions = {}
): { valid: boolean; error?: string } {
  const opts = { ...DEFAULT_OPTIONS, ...options };

  // Check file size
  const fileSizeMB = file.size / (1024 * 1024);
  if (fileSizeMB > opts.maxSizeMB!) {
    return {
      valid: false,
      error: `File size exceeds ${opts.maxSizeMB}MB limit`,
    };
  }

  // Check file type
  if (opts.allowedTypes && !opts.allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: `File type ${file.type} is not allowed. Allowed types: ${opts.allowedTypes.join(", ")}`,
    };
  }

  return { valid: true };
}

/**
 * Get file extension from filename
 */
export function getFileExtension(filename: string): string {
  return filename.split(".").pop()?.toLowerCase() || "";
}

/**
 * Check if file is an image
 */
export function isImageFile(file: File): boolean {
  return file.type.startsWith("image/");
}

/**
 * Check if file is a video
 */
export function isVideoFile(file: File): boolean {
  return file.type.startsWith("video/");
}

/**
 * Format file size for display
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
}
