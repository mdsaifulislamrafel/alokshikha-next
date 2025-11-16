'use client';

import { useState, useEffect } from 'react';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search, Edit, Trash2, Loader2 } from 'lucide-react';
import { useDeleteUserMutation, useGetUsersQuery, useUpdateUserRoleMutation } from '@/redux/features/admin/adminApi';
import { User, UsersResponse } from '@/redux/features/admin/adminTypes';
import toast from 'react-hot-toast';



export default function UsersManagement() {
  // State for search, filters, and pagination
  const [searchText, setSearchText] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  // State for role change dialog
  const [roleChangeDialog, setRoleChangeDialog] = useState({
    open: false,
    userId: '',
    userName: '',
    currentRole: 'user' as 'user' | 'admin' | 'instructor',
    newRole: 'user' as 'user' | 'admin' | 'instructor',
  });
  
  // State for delete confirmation dialog
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    userId: '',
    userName: '',
  });
  
  // Fetch users with RTK Query
  const { data, error, isLoading, refetch } = useGetUsersQuery({
    page: page + 1,
    limit: rowsPerPage,
    search: searchText,
    role: roleFilter !== 'all' ? roleFilter : undefined,
  });

  
  // Mutations for updating and deleting users
  const [updateUserRole, { isLoading: isUpdating }] = useUpdateUserRoleMutation();
  const [deleteUser, { isLoading: isDeleting }] = useDeleteUserMutation();
  
  // Handle search with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(0); // Reset to first page when search/filter changes
      refetch();
    }, 500);
    
    return () => clearTimeout(timer);
  }, [searchText, roleFilter, refetch]);
  
  // Handle pagination changes
  const handleChangePage = (newPage: number) => {
    setPage(newPage);
  };
  
  const handleChangeRowsPerPage = (value: string) => {
    setRowsPerPage(parseInt(value, 10));
    setPage(0);
  };
  
  // Open role change dialog
  const handleOpenRoleChange = (user: User) => {
    setRoleChangeDialog({
      open: true,
      userId: user._id,
      userName: user.name,
      currentRole: user.role,
      newRole: user.role,
    });
  };
  
  // Close role change dialog
  const handleCloseRoleChange = () => {
    setRoleChangeDialog({
      open: false,
      userId: '',
      userName: '',
      currentRole: 'user',
      newRole: 'user',
    });
  };
  
  // Confirm role change
  const handleConfirmRoleChange = async () => {
    try {
      await updateUserRole({
        userId: roleChangeDialog.userId,
        role: roleChangeDialog.newRole,
      }).unwrap();
      toast.success("Role changed successfully")
      refetch(); // Refresh the user list
      handleCloseRoleChange();
    } catch (error: any) {
      console.error('Failed to update user role:', error);
      toast.error(error.data.data.message || "Something went wrong")
    }
  };
  
  // Open delete confirmation dialog
  const handleOpenDelete = (user: User) => {
    setDeleteDialog({
      open: true,
      userId: user._id,
      userName: user.name,
    });
  };
  
  // Close delete confirmation dialog
  const handleCloseDelete = () => {
    setDeleteDialog({
      open: false,
      userId: '',
      userName: '',
    });
  };
  
  // Confirm user deletion
  const handleConfirmDelete = async () => {
    try {
      await deleteUser(deleteDialog.userId).unwrap();
      toast.success("User delete successfully")
      refetch(); // Refresh the user list
      handleCloseDelete();
    } catch (error: any) {
      console.error('Failed to delete user:', error);
      toast.success(error.data.data.message || "Something went wrong")
    }
  };
  
  // Extract users data or default to empty array
  const usersData = data?.data || {
    users: [],
    totalPages: 0,
    currentPage: 0,
    totalUsers: 0,
  };

  
  
  // Get badge color based on role
  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'admin': return 'destructive';
      case 'instructor': return 'default';
      default: return 'secondary';
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
      </div>
      
      {/* Search and Filter Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Filter Users</CardTitle>
          <CardDescription>Search and filter users by name, email, or role</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search users..."
                className="pl-8"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
            
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filter by role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="user">User</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="instructor">Instructor</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
      
      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>Users</CardTitle>
          <CardDescription>
            Manage user accounts and permissions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    <div className="flex items-center justify-center">
                      <Loader2 className="h-8 w-8 animate-spin" />
                    </div>
                  </TableCell>
                </TableRow>
              ) : usersData.users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    No users found.
                  </TableCell>
                </TableRow>
              ) : (
                usersData.users.map((user) => (
                  <TableRow key={user._id}>
                    <TableCell className="font-medium">{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>{user.phone || 'N/A'}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge variant={getRoleBadgeVariant(user.role)}>
                          {user.role}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenRoleChange(user)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="destructive"
                        size="icon"
                        onClick={() => handleOpenDelete(user)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          
          {/* Pagination */}
          <div className="flex items-center justify-between space-x-2 py-4">
            <div className="flex-1 text-sm text-muted-foreground">
              Page {page + 1} of {usersData.totalPages}
            </div>
            <div className="flex items-center space-x-2">
              <p className="text-sm font-medium">Rows per page</p>
              <Select
                value={`${rowsPerPage}`}
                onValueChange={handleChangeRowsPerPage}
              >
                <SelectTrigger className="h-8 w-[70px]">
                  <SelectValue placeholder={rowsPerPage} />
                </SelectTrigger>
                <SelectContent side="top">
                  {[5, 10, 25].map((pageSize) => (
                    <SelectItem key={pageSize} value={`${pageSize}`}>
                      {pageSize}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleChangePage(page - 1)}
                disabled={page === 0}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleChangePage(page + 1)}
                disabled={page >= usersData.totalPages - 1}
              >
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Role Change Dialog */}
      <Dialog open={roleChangeDialog.open} onOpenChange={handleCloseRoleChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change User Role</DialogTitle>
            <DialogDescription>
              Update the role for {roleChangeDialog.userName}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <span className="text-right">New Role</span>
              <Select
                value={roleChangeDialog.newRole}
                onValueChange={(value: 'user' | 'admin' | 'instructor') =>
                  setRoleChangeDialog({
                    ...roleChangeDialog,
                    newRole: value,
                  })
                }
              >
                <SelectTrigger className='col-span-3'>
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">User</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="instructor">Instructor</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseRoleChange}>
              Cancel
            </Button>
            <Button
              onClick={handleConfirmRoleChange}
              disabled={isUpdating || roleChangeDialog.newRole === roleChangeDialog.currentRole}
            >
              {isUpdating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                'Update Role'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialog.open} onOpenChange={handleCloseDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the user
              account for <strong>{deleteDialog.userName}</strong> and remove their
              data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}