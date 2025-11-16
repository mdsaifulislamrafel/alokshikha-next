"use client";

import { useState, useEffect } from "react";
import { useUpdateNoticeMutation, useRemovePDFFromNoticeMutation, INotice } from "@/redux/features/notice/noticeApi";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FileText, Upload, X, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

interface EditNoticeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  notice: INotice;
}

export default function EditNoticeDialog({ open, onOpenChange, notice }: EditNoticeDialogProps) {
  const [updateNotice, { isLoading: isUpdating }] = useUpdateNoticeMutation();
  const [removePDF, { isLoading: isRemovingPDF }] = useRemovePDFFromNoticeMutation();
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
  });
  const [pdfFile, setPdfFile] = useState<File | null>(null);

  useEffect(() => {
    if (notice) {
      setFormData({
        title: notice.title,
        description: notice.description,
      });
    }
  }, [notice]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.description) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      const submitData = new FormData();
      submitData.append("title", formData.title);
      submitData.append("description", formData.description);
      
      if (pdfFile) {
        submitData.append("pdfFile", pdfFile);
      }

      await updateNotice({ id: notice._id, formData: submitData }).unwrap();
      
      toast.success("Notice updated successfully");
      handleClose();
    } catch (error) {
      toast.error("Failed to update notice");
    }
  };

  const handleRemovePDF = async () => {
    try {
      await removePDF(notice._id).unwrap();
      toast.success("PDF removed successfully");
    } catch (error) {
      toast.error("Failed to remove PDF");
    }
  };

  const handleClose = () => {
    setPdfFile(null);
    onOpenChange(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== "application/pdf") {
        toast.error("Please select a PDF file");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File size must be less than 5MB");
        return;
      }
      setPdfFile(file);
    }
  };

  const removeNewFile = () => {
    setPdfFile(null);
  };

  const isLoading = isUpdating || isRemovingPDF;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Edit Notice</DialogTitle>
          <DialogDescription>
            Update the notice information and attachment.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Enter notice title"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Enter notice description"
              rows={4}
              required
            />
          </div>

          <div className="space-y-2">
            <Label>PDF Attachment</Label>
            
            {/* Existing PDF */}
            {notice.pdfFile && !pdfFile && (
              <div className="flex items-center justify-between p-3 border rounded-lg bg-muted/50">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  <span className="text-sm font-medium">
                    {notice.pdfFile.originalName}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    ({(notice.pdfFile.size / 1024 / 1024).toFixed(2)} MB)
                  </span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleRemovePDF}
                  disabled={isRemovingPDF}
                >
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            )}

            {/* New PDF Upload */}
            {!pdfFile ? (
              <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center">
                <Input
                  id="pdfFile"
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Label
                  htmlFor="pdfFile"
                  className="cursor-pointer flex flex-col items-center gap-2"
                >
                  <Upload className="w-8 h-8 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    {notice.pdfFile ? "Replace PDF file" : "Upload PDF file"}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Maximum file size: 5MB
                  </span>
                </Label>
              </div>
            ) : (
              <div className="flex items-center justify-between p-3 border rounded-lg bg-muted/50">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  <span className="text-sm font-medium">{pdfFile.name}</span>
                  <span className="text-xs text-muted-foreground">
                    ({(pdfFile.size / 1024 / 1024).toFixed(2)} MB)
                  </span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={removeNewFile}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Updating..." : "Update Notice"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}