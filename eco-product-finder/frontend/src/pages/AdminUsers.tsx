import { useEffect, useState } from 'react';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Eye, Mail, MoreHorizontal, Pencil, Trash2, User } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { deleteUserById, fetchAdminUsers, updateUserById } from '@/lib/api';

const ADMIN_ALLOWLIST = ['admin@ecochoice.com', 'sakshidodal1008@gmail.com'];

const AdminUsers = () => {
  const [users, setUsers] = useState<Array<{ id: string; name: string; email: string; role: 'admin' | 'user' }>>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [editUser, setEditUser] = useState<{ id: string; name: string; email: string; role: 'admin' | 'user' } | null>(null);
  const [editForm, setEditForm] = useState({ name: '', email: '', role: 'user' as 'admin' | 'user' });
  const [deleteUser, setDeleteUser] = useState<{ id: string; name: string } | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setIsLoading(true);
      try {
        const data = await fetchAdminUsers();
        if (!mounted) return;
        setUsers(data);
      } catch {
        if (!mounted) return;
        setUsers([]);
      } finally {
        if (mounted) setIsLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const openEdit = (user: { id: string; name: string; email: string; role: 'admin' | 'user' }) => {
    setEditUser(user);
    setEditForm({
      name: user.name || '',
      email: user.email || '',
      role: user.role,
    });
  };

  const handleSave = async () => {
    if (!editUser) return;
    try {
      const updated = await updateUserById(editUser.id, editForm);
      setUsers((prev) => prev.map((u) => (u.id === editUser.id ? updated : u)));
      setEditUser(null);
      toast({ title: 'User updated', description: `${updated.name} saved successfully.` });
    } catch (err: any) {
      toast({ title: 'Update failed', description: 'Could not update this user.' });
    }
  };

  const handleDelete = async () => {
    if (!deleteUser) return;
    try {
      await deleteUserById(deleteUser.id);
      setUsers((prev) => prev.filter((u) => u.id !== deleteUser.id));
      setDeleteUser(null);
      toast({ title: 'User deleted', description: 'User removed successfully.' });
    } catch {
      toast({ title: 'Delete failed', description: 'Could not delete this user.' });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <AdminSidebar />

      <main className="ml-20 lg:ml-64 transition-all duration-300">
        <div className="p-6 lg:p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-xl bg-primary/10">
              <User className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-foreground">
                Users
              </h1>
              <p className="text-muted-foreground text-sm">
                View all users in this mock admin panel.
              </p>
            </div>
          </div>

          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle className="text-base md:text-lg">All users</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>{user.name}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {user.email}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={user.role === 'admin' ? 'default' : 'outline'}
                          className="capitalize"
                        >
                          {user.role}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                            >
                              <MoreHorizontal className="w-4 h-4" />
                              <span className="sr-only">Open user actions</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onSelect={(e) => {
                                e.preventDefault();
                                toast({
                                  title: 'View user',
                                  description: `Would open a detailed view for ${user.name}.`,
                                });
                              }}
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              View
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onSelect={(e) => {
                                e.preventDefault();
                                openEdit(user);
                              }}
                            >
                              <Pencil className="w-4 h-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onSelect={(e) => {
                                e.preventDefault();
                                toast({
                                  title: 'Reset password',
                                  description: `A password reset link would be emailed to ${user.email} in a real system.`,
                                });
                              }}
                            >
                              <Mail className="w-4 h-4 mr-2" />
                              Send reset link
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-destructive focus:bg-destructive/10"
                              onSelect={(e) => {
                                e.preventDefault();
                                setDeleteUser({ id: user.id, name: user.name });
                              }}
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
              {!isLoading && users.length === 0 && (
                <div className="text-center py-6 text-muted-foreground">
                  No users found.
                </div>
              )}
              {isLoading && (
                <div className="text-center py-6 text-muted-foreground">
                  Loading users...
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Edit Dialog */}
      <Dialog open={!!editUser} onOpenChange={() => setEditUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>Update name, email, or role.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Name</Label>
              <Input
                id="edit-name"
                value={editForm.name}
                onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-email">Email</Label>
              <Input
                id="edit-email"
                type="email"
                value={editForm.email}
                onChange={(e) => setEditForm((prev) => ({ ...prev, email: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Select
                value={editForm.role}
                onValueChange={(v) => setEditForm((prev) => ({ ...prev, role: v as 'admin' | 'user' }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin" disabled={!ADMIN_ALLOWLIST.includes(editForm.email.toLowerCase())}>
                    Admin
                  </SelectItem>
                  <SelectItem value="user">User</SelectItem>
                </SelectContent>
              </Select>
              {!ADMIN_ALLOWLIST.includes(editForm.email.toLowerCase()) && (
                <p className="text-xs text-muted-foreground">
                  This email is not in the admin allowlist.
                </p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditUser(null)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={!!deleteUser} onOpenChange={() => setDeleteUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete User</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{deleteUser?.name}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteUser(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminUsers;
