// _components/ViewNoticeDialog.tsx
"use client";

import { INotice } from "@/redux/features/notice/noticeApi";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FileText, Download, Calendar, User, ExternalLink } from "lucide-react";
import { format } from "date-fns";

interface ViewNoticeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  notice: INotice;
}

export default function ViewNoticeDialog({ open, onOpenChange, notice }: ViewNoticeDialogProps) {
  
  const handleDownloadPDF = () => {
    if (notice.pdfFile?.url) {
      // Open PDF in new tab or download
      window.open(notice.pdfFile.url, '_blank');
    }
  };

  const handleViewInBrowser = () => {
    if (notice.pdfFile?.url) {
      window.open(notice.pdfFile.url, '_blank');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="text-2xl">{notice.title}</DialogTitle>
          <DialogDescription>
            <div className="flex items-center gap-4 mt-2 text-sm">
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {format(new Date(notice.createdAt), 'MMMM dd, yyyy')}
              </div>
              <div className="flex items-center gap-1">
                <User className="w-4 h-4" />
                Admin
              </div>
            </div>
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Description */}
          <div>
            <h3 className="font-semibold mb-2">Description</h3>
            <p className="text-muted-foreground whitespace-pre-wrap">
              {notice.description}
            </p>
          </div>

          {/* PDF Attachment */}
          {notice.pdfFile && (
            <div>
              <h3 className="font-semibold mb-3">Attachment</h3>
              <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <FileText className="w-8 h-8 text-primary" />
                  <div>
                    <p className="font-medium">{notice.pdfFile.originalName}</p>
                    <p className="text-sm text-muted-foreground">
                      PDF • {(notice.pdfFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={handleViewInBrowser}
                    variant="outline"
                    size="sm"
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    View
                  </Button>
                  <Button
                    onClick={handleDownloadPDF}
                    variant="outline"
                    size="sm"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Metadata */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">Created:</span>
              <p className="text-muted-foreground">
                {format(new Date(notice.createdAt), 'PPpp')}
              </p>
            </div>
            <div>
              <span className="font-medium">Last Updated:</span>
              <p className="text-muted-foreground">
                {format(new Date(notice.updatedAt), 'PPpp')}
              </p>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}