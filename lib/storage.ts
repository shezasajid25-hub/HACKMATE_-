/**
 * Supabase Storage Helper
 *
 * This module provides utilities for uploading, downloading, and managing files
 * using Supabase Storage.
 *
 * Usage:
 * ```typescript
 * const storage = new StorageClient();
 * const url = await storage.uploadTeamFile(teamId, file);
 * ```
 */

import { createClient } from "@/lib/supabase/client";

export interface UploadOptions {
  bucket?: string;
  folder?: string;
  maxSize?: number; // in bytes
  allowedTypes?: string[];
  onProgress?: (progress: number) => void;
}

export interface FileMetadata {
  fileName: string;
  fileSize: number;
  mimeType: string;
  url: string;
}

export class StorageClient {
  private supabase = createClient();
  private defaultBucket = "team-files";
  private maxFileSize = 50 * 1024 * 1024; // 50MB

  /**
   * Upload a file to team storage
   */
  async uploadTeamFile(
    teamId: string,
    file: File,
    options: UploadOptions = {}
  ): Promise<FileMetadata> {
    const {
      bucket = this.defaultBucket,
      folder = `teams/${teamId}`,
      maxSize = this.maxFileSize,
      allowedTypes,
    } = options;

    // Validate file size
    if (file.size > maxSize) {
      throw new Error(`File size exceeds maximum of ${this.formatBytes(maxSize)}`);
    }

    // Validate file type
    if (allowedTypes && !allowedTypes.includes(file.type)) {
      throw new Error(`File type ${file.type} is not allowed`);
    }

    // Generate unique file name
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const extension = file.name.split(".").pop();
    const fileName = `${timestamp}-${randomString}.${extension}`;
    const filePath = `${folder}/${fileName}`;

    try {
      // Upload file to Supabase Storage
      const { data: _data, error } = await this.supabase.storage
        .from(bucket)
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (error) {
        throw new Error(`Upload failed: ${error.message}`);
      }

      // Get public URL
      const { data: urlData } = this.supabase.storage.from(bucket).getPublicUrl(filePath);

      return {
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
        url: urlData.publicUrl,
      };
    } catch (error) {
      console.error("File upload error:", error);
      throw error;
    }
  }

  /**
   * Upload user avatar
   */
  async uploadAvatar(userId: string, file: File): Promise<string> {
    const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    const maxSize = 5 * 1024 * 1024; // 5MB

    const metadata = await this.uploadTeamFile(userId, file, {
      bucket: "avatars",
      folder: "users",
      maxSize,
      allowedTypes,
    });

    return metadata.url;
  }

  /**
   * Upload organization logo
   */
  async uploadOrganizationLogo(organizationId: string, file: File): Promise<string> {
    const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp", "image/svg+xml"];
    const maxSize = 5 * 1024 * 1024; // 5MB

    const metadata = await this.uploadTeamFile(organizationId, file, {
      bucket: "organization-logos",
      folder: "logos",
      maxSize,
      allowedTypes,
    });

    return metadata.url;
  }

  /**
   * Delete a file from storage
   */
  async deleteFile(filePath: string, bucket: string = this.defaultBucket): Promise<void> {
    try {
      const { error } = await this.supabase.storage.from(bucket).remove([filePath]);

      if (error) {
        throw new Error(`Delete failed: ${error.message}`);
      }
    } catch (error) {
      console.error("File deletion error:", error);
      throw error;
    }
  }

  /**
   * List files in a folder
   */
  async listFiles(folder: string, bucket: string = this.defaultBucket): Promise<unknown[]> {
    try {
      const { data, error } = await this.supabase.storage.from(bucket).list(folder, {
        limit: 100,
        offset: 0,
        sortBy: { column: "created_at", order: "desc" },
      });

      if (error) {
        throw new Error(`List failed: ${error.message}`);
      }

      return data || [];
    } catch (error) {
      console.error("File listing error:", error);
      throw error;
    }
  }

  /**
   * Get signed URL for private file
   */
  async getSignedUrl(
    filePath: string,
    expiresIn: number = 3600,
    bucket: string = this.defaultBucket
  ): Promise<string> {
    try {
      const { data, error } = await this.supabase.storage
        .from(bucket)
        .createSignedUrl(filePath, expiresIn);

      if (error) {
        throw new Error(`Failed to create signed URL: ${error.message}`);
      }

      return data.signedUrl;
    } catch (error) {
      console.error("Signed URL error:", error);
      throw error;
    }
  }

  /**
   * Download a file
   */
  async downloadFile(filePath: string, bucket: string = this.defaultBucket): Promise<Blob> {
    try {
      const { data, error } = await this.supabase.storage.from(bucket).download(filePath);

      if (error) {
        throw new Error(`Download failed: ${error.message}`);
      }

      return data;
    } catch (error) {
      console.error("File download error:", error);
      throw error;
    }
  }

  /**
   * Format bytes to human-readable string
   */
  private formatBytes(bytes: number): string {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  }

  /**
   * Validate file before upload
   */
  validateFile(file: File, options: UploadOptions = {}): { valid: boolean; error?: string } {
    const { maxSize = this.maxFileSize, allowedTypes } = options;

    if (file.size > maxSize) {
      return {
        valid: false,
        error: `File size exceeds maximum of ${this.formatBytes(maxSize)}`,
      };
    }

    if (allowedTypes && !allowedTypes.includes(file.type)) {
      return {
        valid: false,
        error: `File type ${file.type} is not allowed`,
      };
    }

    return { valid: true };
  }

  /**
   * Get file extension from filename
   */
  getFileExtension(filename: string): string {
    return filename.split(".").pop()?.toLowerCase() || "";
  }

  /**
   * Check if file is an image
   */
  isImage(file: File): boolean {
    return file.type.startsWith("image/");
  }

  /**
   * Check if file is a video
   */
  isVideo(file: File): boolean {
    return file.type.startsWith("video/");
  }

  /**
   * Check if file is a document
   */
  isDocument(file: File): boolean {
    const documentTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-powerpoint",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "text/plain",
    ];
    return documentTypes.includes(file.type);
  }
}

// For environments without React
declare const _React: unknown;
