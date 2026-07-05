import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { User, Mail, Phone, Lock, Trash } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { ProductCard } from '@/components/ProductCard';
import type { Product } from '@/types';
import { isValidEmail, isValidPhone, isStrongPassword } from '@/lib/utils';
import {
  deleteUserById,
  updateUserPassword,
  fetchSearchHistory,
  clearSearchHistory,
  fetchWishlist,
  removeWishlistItem,
  fetchProductById,
} from '@/lib/api';

const UserProfile = () => {
  const { user, updateUser, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  // profile form
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [emailError, setEmailError] = useState('');
  const [phoneError, setPhoneError] = useState('');

  // preferences (for My Info tab)
  const [preferences, setPreferences] = useState({
    vegan: false,
    crueltyFree: false,
    // use INR values instead of dollars per request
    budget: 'Under ₹2,000',
    organic: false,
  });

  const budgetOptions = ['Under ₹2,000', 'Under ₹5,000', 'Under ₹10,000', 'No preference'];

  // password change
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');

  // search history and saved products stub data
  const [searchHistory, setSearchHistory] = useState<
    Array<{ query: string; when: string; clicked?: string }>
  >([]);

  // saved products from wishlist
  const [savedProducts, setSavedProducts] = useState<Product[]>([]);

  // settings toggles
  const [settings, setSettings] = useState({
    weeklyTips: false,
    newRecs: false,
    priceAlerts: false,
  });

  // eco impact metrics (dummy values for now)
  const ecoImpact = {
    viewed: 45,
    swaps: 12,
    co2: 15,
    score: 8.5,
  };

  const formatWhen = (iso: string) => {
    const date = new Date(iso);
    const diffMs = Date.now() - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return 'just now';
    if (diffMin < 60) return `${diffMin} min ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr} hour${diffHr === 1 ? '' : 's'} ago`;
    const diffDay = Math.floor(diffHr / 24);
    return `${diffDay} day${diffDay === 1 ? '' : 's'} ago`;
  };

  const loadHistory = () => {
    if (!user?.id) return;
    fetchSearchHistory(user.id)
      .then((data) => {
        setSearchHistory(
          data.map((h) => ({
            query: h.query,
            clicked: h.clicked || undefined,
            when: formatWhen(h.timestamp),
          }))
        );
      })
      .catch(() => setSearchHistory([]));
  };

  const loadWishlist = () => {
    if (!user?.id) return;
    fetchWishlist(user.id)
      .then(async (ids) => {
        const products = await Promise.all(
          ids.map((pid) => fetchProductById(pid).catch(() => null))
        );
        setSavedProducts(products.filter((p): p is Product => !!p));
      })
      .catch(() => setSavedProducts([]));
  };

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let ok = true;
    if (!isValidEmail(email)) {
      setEmailError('Please enter a valid email (example: user@gmail.com).');
      ok = false;
    } else {
      setEmailError('');
    }

    if (!isValidPhone(phone)) {
      setPhoneError('Mobile number must be exactly 10 digits.');
      ok = false;
    } else {
      setPhoneError('');
    }

    if (!ok) return;

    updateUser({ name, email, phone });
    // show a confirmation without the "demo only" disclaimer
    toast({ title: 'Profile updated', description: 'Your account details have been saved.' });
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) {
      toast({ title: 'Update failed', description: 'No user logged in.' });
      return;
    }
    // validate password strength
    if (!isStrongPassword(newPassword)) {
      setPasswordError('Password must be at least 8 characters and include upper, lower, number, and special character.');
      return;
    } else {
      setPasswordError('');
    }

    if (newPassword !== confirmNewPassword) {
      setConfirmPasswordError('Passwords do not match.');
      return;
    } else {
      setConfirmPasswordError('');
    }

    updateUserPassword(user.id, currentPassword, newPassword)
      .then(() => {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
        toast({
          title: 'Password changed',
          description: 'Your password has been updated.',
        });
      })
      .catch(() => {
        toast({
          title: 'Update failed',
          description: 'Current password is incorrect or update failed.',
        });
      });
  };

  useEffect(() => {
    loadHistory();
    loadWishlist();
  }, [user?.id]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container py-10 max-w-4xl space-y-8">
        {/* header */}
        <div className="flex items-center gap-4">
          <img
            src="https://via.placeholder.com/80"
            alt="Profile"
            className="w-20 h-20 rounded-full object-cover"
          />
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              {user?.name || 'User Name'}
            </h1>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
          </div>
        </div>

        {/* tabs */}
        <Tabs defaultValue="info" className="space-y-4">
          <TabsList>
            <TabsTrigger value="info">My Info</TabsTrigger>
            <TabsTrigger value="history">Search History</TabsTrigger>
            <TabsTrigger value="saved">Saved Products</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="info">
            {/* reuse previous account details + preferences */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base md:text-lg">
                  Account details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    updateUser({ name, email, phone });
                    toast({
                      title: 'Profile updated',
                      description: 'Your account details have been saved.',
                    });
                  }}
                  className="space-y-6"
                >
                  <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <div className="relative">
                      <Input
                        id="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="pl-9"
                      />
                      <User className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <div className="relative">
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (emailError) {
                            if (isValidEmail(e.target.value)) setEmailError('');
                          }
                        }}
                        className="pl-9"
                      />
                      <Mail className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                    </div>
                    {emailError && <p className="text-destructive text-sm mt-1">{emailError}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <div className="relative">
                      <Input
                        id="phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => {
                          // allow only digits and limit to 10 characters
                          const digits = e.target.value.replace(/[^0-9]/g, '').slice(0, 10);
                          setPhone(digits);
                          if (phoneError && isValidPhone(digits)) setPhoneError('');
                        }}
                        className="pl-9"
                        placeholder="Enter your 10-digit phone number"
                      />
                      <Phone className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                    </div>
                    {phoneError && <p className="text-destructive text-sm mt-1">{phoneError}</p>}
                  </div>

                  {/* preferences checkboxes */}
                  <div className="space-y-2">
                    <Label>Preferences</Label>
                    <div className="flex flex-col space-y-1">
                      <label className="inline-flex items-center gap-2">
                        <Checkbox
                          checked={preferences.vegan}
                          onCheckedChange={(v) =>
                            setPreferences((p) => ({ ...p, vegan: !!v }))
                          }
                        />
                        Vegan products only
                      </label>
                      <label className="inline-flex items-center gap-2">
                        <Checkbox
                          checked={preferences.crueltyFree}
                          onCheckedChange={(v) =>
                            setPreferences((p) => ({ ...p, crueltyFree: !!v }))
                          }
                        />
                        Cruelty-free only
                      </label>
                      <label className="inline-flex items-center gap-2">
                        <Checkbox
                          checked={preferences.organic}
                          onCheckedChange={(v) =>
                            setPreferences((p) => ({ ...p, organic: !!v }))
                          }
                        />
                        Organic preferred
                      </label>
                      <div className="mt-1 text-sm text-muted-foreground">
                          <div className="flex items-center gap-2">
                            <span>Budget (₹):</span>
                            <select
                              value={preferences.budget}
                              onChange={(e) =>
                                setPreferences((p) => ({ ...p, budget: e.target.value }))
                              }
                              className="text-sm bg-card border border-border rounded-md px-2 py-1"
                            >
                              {budgetOptions.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                    </div>
                  </div>

                  <Button type="submit" className="mt-2">
                    Save profile
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* removed inline password card from Info tab; moved to Settings tab */}
          </TabsContent>

          <TabsContent value="history">
            <div className="space-y-4">
              {searchHistory.map((item, idx) => (
                <div key={idx} className="p-4 bg-card rounded-lg">
                  <p>
                    <strong>"{item.query}"</strong>
                  </p>
                  {item.clicked && (
                    <p className="text-sm text-muted-foreground">
                      Clicked: {item.clicked}
                    </p>
                  )}
                </div>
              ))}
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  if (!user?.id) return;
                  clearSearchHistory(user.id)
                    .then(() => {
                      setSearchHistory([]);
                      toast({ title: 'History cleared', description: 'Your search history is now empty.' });
                    })
                    .catch(() => {
                      toast({ title: 'Clear failed', description: 'Could not clear history.' });
                    });
                }}
              >
                Clear History
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="saved">
            {savedProducts.length === 0 ? (
              <p className="text-muted-foreground">No saved products yet.</p>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2">
                {savedProducts.map((p) => (
                  <div key={p.id} className="relative">
                    <ProductCard product={p} linkToDetails />
                    <button
                      className="absolute top-2 right-2 p-1 rounded-full bg-red-500 text-white"
                      onClick={async () => {
                        if (!user?.id) return;
                        try {
                          await removeWishlistItem(user.id, p.id);
                          setSavedProducts((prev) => prev.filter((x) => x.id !== p.id));
                        } catch {
                          toast({ title: 'Remove failed', description: 'Could not remove from wishlist.' });
                        }
                      }}
                      title="Remove"
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="settings">
            <div className="space-y-4">
              <div>
                <Label>Account Settings</Label>
                <Card className="mt-2">
                  <CardHeader>
                    <CardTitle className="text-sm">Change Password</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handlePasswordSubmit} className="space-y-3">
                      <div>
                        <Label htmlFor="currentPassword">Current password</Label>
                        <Input id="currentPassword" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
                      </div>

                      <div>
                        <Label htmlFor="newPassword">New password</Label>
                        <Input id="newPassword" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                        {passwordError && <p className="text-destructive text-sm mt-1">{passwordError}</p>}
                        <p className="text-xs text-muted-foreground mt-1">
                          Must be at least 8 characters and include uppercase, lowercase, number, and special character.
                        </p>
                      </div>

                      <div>
                        <Label htmlFor="confirmNewPassword">Confirm new password</Label>
                        <Input id="confirmNewPassword" type="password" value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} />
                        {confirmPasswordError && <p className="text-destructive text-sm mt-1">{confirmPasswordError}</p>}
                      </div>

                      <Button type="submit">Update password</Button>
                    </form>
                  </CardContent>
                </Card>

                <Card className="mt-4">
                  <CardHeader>
                    <CardTitle className="text-sm">Email Notifications</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col gap-2">
                      <label className="inline-flex items-center gap-2">
                        <Checkbox checked={settings.weeklyTips} onCheckedChange={(v) => setSettings((s) => ({ ...s, weeklyTips: !!v }))} />
                        Weekly eco-tips
                      </label>
                      <label className="inline-flex items-center gap-2">
                        <Checkbox checked={settings.newRecs} onCheckedChange={(v) => setSettings((s) => ({ ...s, newRecs: !!v }))} />
                        New recommendations
                      </label>
                      <label className="inline-flex items-center gap-2">
                        <Checkbox checked={settings.priceAlerts} onCheckedChange={(v) => setSettings((s) => ({ ...s, priceAlerts: !!v }))} />
                        Price alerts
                      </label>
                    </div>
                    <div className="mt-3">
                      <Button onClick={() => toast({ title: 'Notification settings saved', description: 'Email notification preferences updated (demo).' })}>
                        Save Notification Settings
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <div className="mt-4 text-red-500">
                  <button
                    className="underline"
                    onClick={async () => {
                      if (!user?.id) {
                        toast({ title: 'Delete account', description: 'No user logged in.' });
                        return;
                      }
                      const confirmed = window.confirm('Are you sure you want to delete your account? This cannot be undone.');
                      if (!confirmed) return;
                      try {
                        await deleteUserById(user.id);
                        logout();
                        toast({ title: 'Account deleted', description: 'Your account has been removed.' });
                        navigate('/login', { replace: true });
                      } catch {
                        toast({ title: 'Delete failed', description: 'Could not delete your account.' });
                      }
                    }}
                  >
                    Delete Account
                  </button>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* eco impact */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base md:text-lg">
              Your Eco‑Impact
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              <li>🌱 Products Viewed: {ecoImpact.viewed}</li>
              <li>✅ Eco Swaps Made: {ecoImpact.swaps}</li>
              <li>🌍 CO2 Saved: ~{ecoImpact.co2} kg</li>
              <li>💚 Impact Score: {ecoImpact.score}/10</li>
            </ul>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default UserProfile;
