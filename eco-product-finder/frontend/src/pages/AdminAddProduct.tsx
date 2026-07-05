import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Package, Leaf, Save, Plus, X, HelpCircle } from 'lucide-react';
import { EcoScore } from '@/types';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { createProduct } from '@/lib/api';

const AdminAddProduct = () => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    category: '',
    ecoScore: '' as EcoScore | '',
    ecoScoreValue: '',
    description: '',
    ingredients: '',
    harmfulIngredients: '',
    certifications: '',
    imageUrl: '',
    price: '',
  });

const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      await createProduct({
        name: formData.name,
        brand: formData.brand,
        category: formData.category,
        ecoScore: formData.ecoScore as EcoScore,
        ecoScoreValue: Number(formData.ecoScoreValue) || 0,
        description: formData.description,
        ingredients: formData.ingredients.split(',').map((s) => s.trim()).filter(Boolean),
        harmfulIngredients: formData.harmfulIngredients
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        certifications: formData.certifications
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        imageUrl: formData.imageUrl,
        price: Number(formData.price) || 0,
      });
    } catch {
      toast({
        title: 'Add failed',
        description: 'Could not add the product. Please try again.',
      });
      setIsLoading(false);
      return;
    }

    toast({
      title: 'Product added!',
      description: `"${formData.name}" has been added to the database.`,
    });

    // Reset form
    setFormData({
      name: '',
      brand: '',
      category: '',
      ecoScore: '',
      ecoScoreValue: '',
      description: '',
      ingredients: '',
      harmfulIngredients: '',
      certifications: '',
      imageUrl: '',
      price: '',
    });

    setIsLoading(false);

    // navigate to product list so user sees the new item (optional)
    navigate('/admin/products');
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-background">
      <AdminSidebar />

      <main className="ml-20 lg:ml-64 transition-all duration-300">
        <div className="p-6 lg:p-8 max-w-4xl">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 rounded-xl bg-primary/10">
              <Plus className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Add Product</h1>
              <p className="text-muted-foreground mt-1">
                Add a new product to the sustainability database
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info */}
            <Card className="shadow-soft">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5 text-primary" />
                  Basic Information
                </CardTitle>
                <CardDescription>Enter the product's basic details</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Product Name *</Label>
                  <Input
                    id="name"
                    placeholder="e.g., Natural Aloe Vera Gel"
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="brand">Brand *</Label>
                  <Input
                    id="brand"
                    placeholder="e.g., NaturGlow"
                    value={formData.brand}
                    onChange={(e) => handleChange('brand', e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category *</Label>
                  <Select value={formData.category} onValueChange={(v) => handleChange('category', v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Skincare">Skincare</SelectItem>
                      <SelectItem value="Haircare">Haircare</SelectItem>
                      <SelectItem value="Makeup">Makeup</SelectItem>
                      <SelectItem value="Bodycare">Bodycare</SelectItem>
                      <SelectItem value="Fragrance">Fragrance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="price">Price (₹) *</Label>
                  <Input
                    id="price"
                    type="number"
                    placeholder="e.g., 299"
                    value={formData.price}
                    onChange={(e) => handleChange('price', e.target.value)}
                    required
                  />
                </div>

                <div className="md:col-span-2 space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Brief description of the product..."
                    value={formData.description}
                    onChange={(e) => handleChange('description', e.target.value)}
                    rows={3}
                  />
                </div>

                <div className="md:col-span-2 space-y-2">
                  <Label htmlFor="imageUrl">Image URL</Label>
                  <Input
                    id="imageUrl"
                    placeholder="https://example.com/image.jpg"
                    value={formData.imageUrl}
                    onChange={(e) => handleChange('imageUrl', e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Sustainability Info */}
            <Card className="shadow-soft">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Leaf className="w-5 h-5 text-eco-safe" />
                  Sustainability Information
                </CardTitle>
                <CardDescription>Rate the product's environmental impact</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="ecoScore">Eco Score *</Label>
                    <Tooltip>
                      <TooltipTrigger>
                        <HelpCircle className="w-4 h-4 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="max-w-xs text-sm">
                          Safe: Natural ingredients, certified eco-friendly<br />
                          Moderate: Some synthetic ingredients<br />
                          Unsafe: Contains harmful chemicals
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <Select value={formData.ecoScore} onValueChange={(v) => handleChange('ecoScore', v)}>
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
                  <Label htmlFor="ecoScoreValue">Eco Score Value (0-100) *</Label>
                  <Input
                    id="ecoScoreValue"
                    type="number"
                    min="0"
                    max="100"
                    placeholder="e.g., 85"
                    value={formData.ecoScoreValue}
                    onChange={(e) => handleChange('ecoScoreValue', e.target.value)}
                    required
                  />
                </div>

                <div className="md:col-span-2 space-y-2">
                  <Label htmlFor="ingredients">Ingredients (comma-separated)</Label>
                  <Textarea
                    id="ingredients"
                    placeholder="Aloe Vera, Vitamin E, Citric Acid..."
                    value={formData.ingredients}
                    onChange={(e) => handleChange('ingredients', e.target.value)}
                    rows={2}
                  />
                </div>

                <div className="md:col-span-2 space-y-2">
                  <Label htmlFor="harmfulIngredients" className="text-eco-unsafe">
                    Harmful Ingredients (comma-separated)
                  </Label>
                  <Textarea
                    id="harmfulIngredients"
                    placeholder="Parabens, Formaldehyde..."
                    value={formData.harmfulIngredients}
                    onChange={(e) => handleChange('harmfulIngredients', e.target.value)}
                    rows={2}
                  />
                </div>

                <div className="md:col-span-2 space-y-2">
                  <Label htmlFor="certifications" className="text-eco-safe">
                    Certifications (comma-separated)
                  </Label>
                  <Input
                    id="certifications"
                    placeholder="USDA Organic, Cruelty-Free, Vegan..."
                    value={formData.certifications}
                    onChange={(e) => handleChange('certifications', e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex items-center gap-4">
              <Button type="submit" size="lg" disabled={isLoading}>
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    Adding...
                  </span>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Add Product
                  </>
                )}
              </Button>
              <Button type="button" variant="outline" size="lg">
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default AdminAddProduct;
