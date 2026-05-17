"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  File as FileIcon,
  FileText,
  Image as ImageIcon,
  Video,
  Music,
  Archive,
  Download,
  Trash2,
  MoreVertical,
  Search,
} from "lucide-react";
import {
  GlassCard,
  GlassCardHeader,
  GlassCardTitle,
  GlassCardContent,
} from "@/components/ui/glass-card";

interface TeamFile {
  id: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
  description?: string;
  uploadedBy: {
    id: string;
    name: string;
  };
  uploadedAt: string;
}

interface FileBrowserProps {
  teamId: string;
  files: TeamFile[];
  onUpload: (file: File, description?: string) => Promise<void>;
  onDelete: (fileId: string) => Promise<void>;
  onDownload: (file: TeamFile) => void;
}

const getFileIcon = (mimeType: string) => {
  if (mimeType.startsWith("image/")) return <ImageIcon className="h-5 w-5" />;
  if (mimeType.startsWith("video/")) return <Video className="h-5 w-5" />;
  if (mimeType.startsWith("audio/")) return <Music className="h-5 w-5" />;
  if (mimeType.includes("pdf")) return <FileText className="h-5 w-5" />;
  if (mimeType.includes("zip") || mimeType.includes("rar")) return <Archive className="h-5 w-5" />;
  return <FileIcon className="h-5 w-5" />;
};

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
};

export function FileBrowser({
  teamId: _teamId,
  files,
  onUpload,
  onDelete,
  onDownload,
}: FileBrowserProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [showUploadModal, setShowUploadModal] = React.useState(false);
  const [selectedFile, setSelectedFile] = React.useState<TeamFile | null>(null);

  const filteredFiles = React.useMemo(() => {
    if (!searchQuery) return files;
    const query = searchQuery.toLowerCase();
    return files.filter(
      (file) =>
        file.fileName.toLowerCase().includes(query) ||
        file.description?.toLowerCase().includes(query) ||
        file.uploadedBy.name.toLowerCase().includes(query)
    );
  }, [files, searchQuery]);

  const totalSize = React.useMemo(() => {
    return files.reduce((sum, file) => sum + file.fileSize, 0);
  }, [files]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">Team Files</h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {files.length} files • {formatFileSize(totalSize)} total
          </p>
        </div>
        <button
          onClick={() => setShowUploadModal(true)}
          className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-[var(--accent-purple)] to-[var(--accent-teal)] px-4 py-2 text-sm font-medium text-white transition-all hover:shadow-[var(--accent-purple)]/30 hover:shadow-lg"
        >
          <Upload className="h-4 w-4" />
          Upload File
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search files..."
          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-secondary)] py-2 pr-4 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--accent-purple)] focus:ring-2 focus:ring-[var(--accent-purple)]/20 focus:outline-none"
        />
      </div>

      {/* Files Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence>
          {filteredFiles.map((file) => (
            <FileCard
              key={file.id}
              file={file}
              onDelete={onDelete}
              onDownload={onDownload}
              onClick={() => setSelectedFile(file)}
            />
          ))}
        </AnimatePresence>
      </div>

      {filteredFiles.length === 0 && (
        <div className="py-12 text-center">
          <FileIcon className="mx-auto mb-4 h-12 w-12 text-[var(--text-tertiary)]" />
          <p className="text-[var(--text-secondary)]">
            {searchQuery ? "No files found" : "No files uploaded yet"}
          </p>
        </div>
      )}

      {/* Upload Modal */}
      <AnimatePresence>
        {showUploadModal && (
          <UploadModal
            onClose={() => setShowUploadModal(false)}
            onUpload={async (file, description) => {
              await onUpload(file, description);
              setShowUploadModal(false);
            }}
          />
        )}
      </AnimatePresence>

      {/* File Details Modal */}
      <AnimatePresence>
        {selectedFile && (
          <FileDetailsModal
            file={selectedFile}
            onClose={() => setSelectedFile(null)}
            onDelete={async () => {
              await onDelete(selectedFile.id);
              setSelectedFile(null);
            }}
            onDownload={() => onDownload(selectedFile)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function FileCard({
  file,
  onDelete,
  onDownload,
  onClick,
}: {
  file: TeamFile;
  onDelete: (fileId: string) => Promise<void>;
  onDownload: (file: TeamFile) => void;
  onClick: () => void;
}) {
  const [showMenu, setShowMenu] = React.useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="group relative"
    >
      <GlassCard
        className="cursor-pointer transition-all hover:border-[var(--accent-purple)] hover:shadow-lg"
        onClick={onClick}
      >
        <GlassCardContent className="p-4">
          <div className="flex items-start gap-3">
            {/* File Icon */}
            <div className="flex-shrink-0 rounded-lg bg-[var(--accent-purple)]/10 p-3 text-[var(--accent-purple)]">
              {getFileIcon(file.mimeType)}
            </div>

            {/* File Info */}
            <div className="min-w-0 flex-1">
              <h4 className="mb-1 truncate text-sm font-medium text-[var(--text-primary)]">
                {file.fileName}
              </h4>
              <p className="mb-2 text-xs text-[var(--text-secondary)]">
                {formatFileSize(file.fileSize)}
              </p>
              {file.description && (
                <p className="mb-2 line-clamp-2 text-xs text-[var(--text-secondary)]">
                  {file.description}
                </p>
              )}
              <div className="flex items-center gap-2 text-xs text-[var(--text-tertiary)]">
                <span>{file.uploadedBy.name}</span>
                <span>•</span>
                <span>
                  {new Date(file.uploadedAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex-shrink-0">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMenu(!showMenu);
                }}
                className="rounded p-1 opacity-0 transition-all group-hover:opacity-100 hover:bg-[var(--bg-tertiary)]"
              >
                <MoreVertical className="h-4 w-4 text-[var(--text-secondary)]" />
              </button>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mt-3 flex gap-2 border-t border-[var(--border-subtle)] pt-3">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDownload(file);
              }}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[var(--bg-secondary)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition-all hover:bg-[var(--bg-tertiary)]"
            >
              <Download className="h-3 w-3" />
              Download
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(file.id);
              }}
              className="flex-0 rounded-lg p-2 text-red-500 transition-colors hover:bg-red-500/10"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        </GlassCardContent>
      </GlassCard>
    </motion.div>
  );
}

function UploadModal({
  onClose,
  onUpload,
}: {
  onClose: () => void;
  onUpload: (file: File, description?: string) => Promise<void>;
}) {
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [description, setDescription] = React.useState("");
  const [uploading, setUploading] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    setUploading(true);
    try {
      await onUpload(selectedFile, description);
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setUploading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size (50MB limit)
      if (file.size > 50 * 1024 * 1024) {
        alert("File size must be less than 50MB");
        return;
      }
      setSelectedFile(file);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg"
      >
        <GlassCard>
          <GlassCardHeader>
            <GlassCardTitle>Upload File</GlassCardTitle>
          </GlassCardHeader>
          <GlassCardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* File Input */}
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full rounded-lg border-2 border-dashed border-[var(--border-default)] bg-[var(--bg-secondary)]/50 p-8 text-center transition-all hover:border-[var(--accent-purple)] hover:bg-[var(--bg-secondary)]"
                >
                  {selectedFile ? (
                    <div className="space-y-2">
                      <FileIcon className="mx-auto h-8 w-8 text-[var(--accent-purple)]" />
                      <p className="text-sm font-medium text-[var(--text-primary)]">
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {formatFileSize(selectedFile.size)}
                      </p>
                      <p className="text-xs text-[var(--accent-purple)]">Click to change file</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Upload className="mx-auto h-8 w-8 text-[var(--text-tertiary)]" />
                      <p className="text-sm font-medium text-[var(--text-primary)]">
                        Click to select file
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        Maximum file size: 50MB
                      </p>
                    </div>
                  )}
                </button>
              </div>

              {/* Description */}
              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--text-primary)]">
                  Description (optional)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Add a description for this file..."
                  className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-secondary)] px-4 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--accent-purple)] focus:ring-2 focus:ring-[var(--accent-purple)]/20 focus:outline-none"
                />
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={uploading}
                  className="flex-1 rounded-lg border border-[var(--border-default)] bg-[var(--bg-secondary)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-all hover:bg-[var(--bg-tertiary)] disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!selectedFile || uploading}
                  className="flex-1 rounded-lg bg-gradient-to-r from-[var(--accent-purple)] to-[var(--accent-teal)] px-4 py-2 text-sm font-medium text-white transition-all hover:shadow-[var(--accent-purple)]/30 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {uploading ? "Uploading..." : "Upload"}
                </button>
              </div>
            </form>
          </GlassCardContent>
        </GlassCard>
      </motion.div>
    </motion.div>
  );
}

function FileDetailsModal({
  file,
  onClose,
  onDelete,
  onDownload,
}: {
  file: TeamFile;
  onClose: () => void;
  onDelete: () => Promise<void>;
  onDownload: () => void;
}) {
  const [deleting, setDeleting] = React.useState(false);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this file?")) return;
    setDeleting(true);
    try {
      await onDelete();
    } catch (error) {
      console.error("Delete failed:", error);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg"
      >
        <GlassCard>
          <GlassCardHeader>
            <GlassCardTitle>File Details</GlassCardTitle>
          </GlassCardHeader>
          <GlassCardContent className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 rounded-lg bg-[var(--accent-purple)]/10 p-4 text-[var(--accent-purple)]">
                {getFileIcon(file.mimeType)}
              </div>
              <div className="flex-1">
                <h3 className="mb-1 font-semibold text-[var(--text-primary)]">{file.fileName}</h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  {formatFileSize(file.fileSize)}
                </p>
              </div>
            </div>

            {file.description && (
              <div>
                <h4 className="mb-1 text-sm font-medium text-[var(--text-primary)]">Description</h4>
                <p className="text-sm text-[var(--text-secondary)]">{file.description}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 border-t border-[var(--border-subtle)] pt-4">
              <div>
                <h4 className="mb-1 text-xs font-medium text-[var(--text-tertiary)]">
                  Uploaded By
                </h4>
                <p className="text-sm text-[var(--text-primary)]">{file.uploadedBy.name}</p>
              </div>
              <div>
                <h4 className="mb-1 text-xs font-medium text-[var(--text-tertiary)]">
                  Upload Date
                </h4>
                <p className="text-sm text-[var(--text-primary)]">
                  {new Date(file.uploadedAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={onDownload}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[var(--border-default)] bg-[var(--bg-secondary)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-all hover:bg-[var(--bg-tertiary)]"
              >
                <Download className="h-4 w-4" />
                Download
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-500 transition-all hover:bg-red-500/20 disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" />
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </GlassCardContent>
        </GlassCard>
      </motion.div>
    </motion.div>
  );
}
