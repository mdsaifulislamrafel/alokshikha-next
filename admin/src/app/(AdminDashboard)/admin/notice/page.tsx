"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { 
  Plus, 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  FileText, 
  Eye,
  Calendar
} from "lucide-react";
import { format } from "date-fns";
import { INotice, useDeleteNoticeMutation, useGetNoticesQuery } from "@/redux/features/notice/noticeApi";
import toast from "react-hot-toast";
import CreateNoticeDialog from "./_components/CreateNoticeDialog";
import EditNoticeDialog from "./_components/EditNoticeDialog";
import ViewNoticeDialog from "./_components/ViewNoticeDialog";

export default function NoticesPage() {
  const { data: noticesResponse, isLoading, error } = useGetNoticesQuery();
  const [deleteNotice] = useDeleteNoticeMutation();
  
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  
  const [selectedNotice, setSelectedNotice] = useState<INotice | null>(null);

  const notices = noticesResponse?.data || [];

  const handleView = (notice: INotice) => {
    setSelectedNotice(notice);
    setViewDialogOpen(true);
  };

  const handleEdit = (notice: INotice) => {
    setSelectedNotice(notice);
    setEditDialogOpen(true);
  };

  const handleDelete = (notice: INotice) => {
    setSelectedNotice(notice);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedNotice) return;
    
    try {
      await deleteNotice(selectedNotice._id).unwrap();
      toast.success("Notice deleted successfully");
      setDeleteDialogOpen(false);
      setSelectedNotice(null);
    } catch (error) {
      toast.error("Failed to delete notice");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-destructive">Error</CardTitle>
            <CardDescription>
              Failed to load notices. Please try again later.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Notices</h1>
          <p className="text-muted-foreground">
            Manage and publish important notices
          </p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Create Notice
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Notices</CardTitle>
          <CardDescription>
            {notices.length} notice{notices.length !== 1 ? 's' : ''} found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {notices.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold">No notices found</h3>
              <p className="text-muted-foreground mt-2">
                Get started by creating your first notice.
              </p>
              <Button 
                className="mt-4"
                onClick={() => setCreateDialogOpen(true)}
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Notice
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Attachment</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {notices.map((notice) => (
                  <TableRow key={notice._id}>
                    <TableCell className="font-medium">{notice.title}</TableCell>
                    <TableCell className="max-w-md truncate">
                      {notice.description}
                    </TableCell>
                    <TableCell>
                      {notice.pdfFile ? (
                        <Badge variant="secondary" className="flex items-center gap-1 w-fit">
                          <FileText className="w-3 h-3" />
                          PDF
                        </Badge>
                      ) : (
                        <Badge variant="outline">No File</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Calendar className="w-3 h-3" />
                        {format(new Date(notice.createdAt), 'MMM dd, yyyy')}
                      </div>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleView(notice)}>
                            <Eye className="w-4 h-4 mr-2" />
                            View
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEdit(notice)}>
                            <Edit className="w-4 h-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => handleDelete(notice)}
                            className="text-destructive"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create Notice Dialog */}
      <CreateNoticeDialog 
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
      />

      {/* Edit Notice Dialog */}
      {selectedNotice && (
        <EditNoticeDialog
          open={editDialogOpen}
          onOpenChange={setEditDialogOpen}
          notice={selectedNotice}
        />
      )}

      {/* View Notice Dialog */}
      {selectedNotice && (
        <ViewNoticeDialog
          open={viewDialogOpen}
          onOpenChange={setViewDialogOpen}
          notice={selectedNotice}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the notice
              "{selectedNotice?.title}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}