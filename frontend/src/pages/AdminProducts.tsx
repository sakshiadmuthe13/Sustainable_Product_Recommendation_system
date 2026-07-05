import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Product } from '@/types';
import { EcoScoreBadge } from '@/components/EcoScoreBadge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import { Eye, MoreHorizontal, Pencil, Search, Trash2, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { deleteProductById, fetchProducts, updateProductById } from '@/lib/api';

const AdminProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteProduct, setDeleteProduct] = useState<Product | null>(null);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [editForm, setEditForm] = useState({
    name: '',
    brand: '',
    category: '',
    ecoScore: 'safe',
    ecoScoreValue: '',
    price: '',
    imageUrl: '',
    description: '',
  });
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setIsLoading(true);
      try {
        const data = await fetchProducts(searchQuery, 200);
        if (!mounted) return;
        setProducts(data);
      } catch {
        if (!mounted) return;
        setProducts([]);
      } finally {
        if (mounted) setIsLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [searchQuery]);

  const filteredProducts = products;

  const allSelected = filteredProducts.length > 0 && selectedIds.length === filteredProducts.length;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredProducts.map((p) => p.id));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const exportSelectedCSV = () => {
    if (selectedIds.length === 0) {
      toast({ title: 'No products selected', description: 'Please select products to export.' });
      return;
    }
    const rows = ['id,name,brand,category,ecoScore,price'];
    products
      .filter((p) => selectedIds.includes(p.id))
      .forEach((p) => rows.push(`${p.id},"${p.name}","${p.brand}","${p.category}",${p.ecoScoreValue || ''},${p.price}`));
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'products_export.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const deleteSelected = async () => {
    if (selectedIds.length === 0) return;
    try {
      await Promise.all(selectedIds.map((id) => deleteProductById(id)));
      setProducts((prev) => prev.filter((p) => !selectedIds.includes(p.id)));
      setSelectedIds([]);
      toast({ title: 'Deleted', description: 'Selected products removed.' });
    } catch {
      toast({ title: 'Delete failed', description: 'Could not delete selected products.' });
    }
  };

  const handleDelete = async () => {
    if (deleteProduct) {
      try {
        await deleteProductById(deleteProduct.id);
        setProducts(products.filter((p) => p.id !== deleteProduct.id));
        toast({
          title: 'Product deleted',
          description: `"${deleteProduct.name}" has been removed from the database.`,
        });
        setDeleteProduct(null);
      } catch {
        toast({ title: 'Delete failed', description: 'Could not delete this product.' });
      }
    }
  };

  const openEdit = (product: Product) => {
    setEditProduct(product);
    setEditForm({
      name: product.name || '',
      brand: product.brand || '',
      category: product.category || '',
      ecoScore: product.ecoScore || 'safe',
      ecoScoreValue: String(product.ecoScoreValue ?? ''),
      price: String(product.price ?? ''),
      imageUrl: product.imageUrl || product.image_url || '',
      description: product.description || '',
    });
  };

  const handleEditSave = async () => {
    if (!editProduct) return;
    try {
      const updated = await updateProductById(editProduct.id, {
        name: editForm.name,
        brand: editForm.brand,
        category: editForm.category,
        ecoScore: editForm.ecoScore as Product['ecoScore'],
        ecoScoreValue: Number(editForm.ecoScoreValue) || 0,
        price: Number(editForm.price) || 0,
        imageUrl: editForm.imageUrl,
        description: editForm.description,
      });
      setProducts((prev) => prev.map((p) => (p.id === editProduct.id ? updated : p)));
      setEditProduct(null);
      toast({ title: 'Product updated', description: `"${updated.name}" saved successfully.` });
    } catch {
      toast({ title: 'Update failed', description: 'Could not update this product.' });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <AdminSidebar />

      <main className="ml-20 lg:ml-64 transition-all duration-300">
        <div className="p-6 lg:p-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Products</h1>
              <p className="text-muted-foreground mt-1">
                Manage your product database
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-2">
                <Checkbox checked={allSelected} onCheckedChange={toggleSelectAll} />
                Select All
              </label>

              <Button variant="ghost" size="sm" onClick={exportSelectedCSV}>
                ⬇️ Export CSV
              </Button>
              <Button variant="destructive" size="sm" onClick={deleteSelected}>
                🗑️ Delete Selected
              </Button>
            </div>
          </div>

          {/* Search */}
          <div className="relative max-w-md mb-6">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-11"
            />
          </div>

          {/* Table */}
          <div className="rounded-xl border border-border overflow-hidden bg-card">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="w-12"> <span className="sr-only">Select</span> </TableHead>
                  <TableHead className="w-16">Image</TableHead>
                  <TableHead>Product Name</TableHead>
                  <TableHead>Brand</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Eco Score</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.map((product) => (
                  <TableRow key={product.id} className="hover:bg-muted/30">
                    <TableCell>
                      <Checkbox
                        checked={selectedIds.includes(product.id)}
                        onCheckedChange={() => toggleSelect(product.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <img
                        src={product.imageUrl || product.image_url || ''}
                        alt={product.name}
                        className="w-10 h-10 rounded-lg object-cover"
                      />
                    </TableCell>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell className="text-muted-foreground">{product.brand}</TableCell>
                    <TableCell>
                      <span className="px-2 py-1 rounded-full bg-muted text-xs font-medium">
                        {product.category}
                      </span>
                    </TableCell>
                    <TableCell>
                      <EcoScoreBadge score={product.ecoScore} size="sm" showLabel={false} />
                    </TableCell>
                    <TableCell>₹{product.price}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                          >
                            <MoreHorizontal className="w-4 h-4" />
                            <span className="sr-only">Open product actions</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link to={`/products/${product.id}`}>
                              <Eye className="w-4 h-4 mr-2" />
                              View details
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={(e) => {
                              e.preventDefault();
                              openEdit(product);
                            }}
                          >
                            <Pencil className="w-4 h-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive focus:bg-destructive/10"
                            onSelect={(e) => {
                              e.preventDefault();
                              setDeleteProduct(product);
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

            {!isLoading && filteredProducts.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                No products found matching your search.
              </div>
            )}
            {isLoading && (
              <div className="text-center py-12 text-muted-foreground">
                Loading products...
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteProduct} onOpenChange={() => setDeleteProduct(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Product</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{deleteProduct?.name}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteProduct(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Product Dialog */}
      <Dialog open={!!editProduct} onOpenChange={() => setEditProduct(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Product</DialogTitle>
            <DialogDescription>
              Update the product details and save changes.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Product Name</Label>
              <Input
                id="edit-name"
                value={editForm.name}
                onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="edit-brand">Brand</Label>
                <Input
                  id="edit-brand"
                  value={editForm.brand}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, brand: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-category">Category</Label>
                <Input
                  id="edit-category"
                  value={editForm.category}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, category: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Eco Score</Label>
                <Select
                  value={editForm.ecoScore}
                  onValueChange={(v) => setEditForm((prev) => ({ ...prev, ecoScore: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select eco score" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="safe">Eco-Friendly (Safe)</SelectItem>
                    <SelectItem value="moderate">Moderate</SelectItem>
                    <SelectItem value="unsafe">Not Eco-Friendly (Unsafe)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-score">Eco Score Value</Label>
                <Input
                  id="edit-score"
                  type="number"
                  value={editForm.ecoScoreValue}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, ecoScoreValue: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="edit-price">Price</Label>
                <Input
                  id="edit-price"
                  type="number"
                  value={editForm.price}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, price: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-image">Image URL</Label>
                <Input
                  id="edit-image"
                  value={editForm.imageUrl}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, imageUrl: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-description">Description</Label>
              <Input
                id="edit-description"
                value={editForm.description}
                onChange={(e) => setEditForm((prev) => ({ ...prev, description: e.target.value }))}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditProduct(null)}>
              Cancel
            </Button>
            <Button onClick={handleEditSave}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminProducts;
