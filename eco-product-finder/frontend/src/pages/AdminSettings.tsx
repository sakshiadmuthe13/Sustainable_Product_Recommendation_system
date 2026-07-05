import { AdminSidebar } from '@/components/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Settings } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { isStrongPassword, isValidEmail } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

const AdminSettings = () => {
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [siteName, setSiteName] = useState('EcoChoice');
  const [siteDescription, setSiteDescription] = useState('AI-powered sustainable product recommendations');
  const [contactEmail, setContactEmail] = useState('admin@ecochoice.com');
  const [contactEmailError, setContactEmailError] = useState('');
  const [adminCurrentPassword, setAdminCurrentPassword] = useState('');
  const [adminNewPassword, setAdminNewPassword] = useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');
  const [adminPasswordError, setAdminPasswordError] = useState('');
  const [adminConfirmError, setAdminConfirmError] = useState('');
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(contactEmail)) {
      setContactEmailError('Please enter a valid email (example: user@gmail.com).');
      return;
    } else {
      setContactEmailError('');
    }
    toast({ title: 'Settings saved', description: 'System settings updated (mock).' });
  };

  const handleAdminPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!isStrongPassword(adminNewPassword)) {
      setAdminPasswordError(
        'Password must be at least 8 characters and include upper, lower, number, and special character.'
      );
      return;
    } else {
      setAdminPasswordError('');
    }

    if (adminNewPassword !== adminConfirmPassword) {
      setAdminConfirmError('Passwords do not match.');
      return;
    } else {
      setAdminConfirmError('');
    }

    setAdminCurrentPassword('');
    setAdminNewPassword('');
    setAdminConfirmPassword('');
    toast({ title: 'Admin password updated', description: 'Password changed in this demo security panel.' });
  };

  return (
    <div className="min-h-screen bg-background">
      <AdminSidebar />

      <main className="ml-20 lg:ml-64 transition-all duration-300">
        <div className="p-6 lg:p-8 max-w-3xl space-y-8">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10">
              <Settings className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-foreground">
                System Settings
              </h1>
              <p className="text-muted-foreground text-sm md:text-base">
                Configure basic options for this demo admin panel.
              </p>
            </div>
          </div>

          <Tabs defaultValue="general" className="space-y-6">
            <TabsList>
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="security">Security</TabsTrigger>
              <TabsTrigger value="notifications">Notifications</TabsTrigger>
              <TabsTrigger value="backup">Backup</TabsTrigger>
            </TabsList>

            <TabsContent value="general">
              <Card className="shadow-soft">
                <CardHeader>
                  <CardTitle className="text-base md:text-lg">General settings</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-3">
                      <div className="space-y-2">
                        <Label htmlFor="siteName">Site Name</Label>
                        <Input id="siteName" value={siteName} onChange={(e) => setSiteName(e.target.value)} />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="siteDescription">Site Description</Label>
                        <Input id="siteDescription" value={siteDescription} onChange={(e) => setSiteDescription(e.target.value)} />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="contactEmail">Contact Email</Label>
                        <Input id="contactEmail" type="email" value={contactEmail} onChange={(e) => {
                          setContactEmail(e.target.value);
                          if (contactEmailError && isValidEmail(e.target.value)) setContactEmailError('');
                        }} />
                        {contactEmailError && <p className="text-destructive text-sm mt-1">{contactEmailError}</p>}
                      </div>

                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <Label>Maintenance Mode</Label>
                          <p className="text-xs text-muted-foreground">Toggle maintenance mode for the site.</p>
                        </div>
                        <div className="inline-flex items-center gap-3">
                          <label className="inline-flex items-center gap-2">
                            <input type="radio" name="maintenance" checked={maintenanceMode === true} onChange={() => setMaintenanceMode(true)} /> Enabled
                          </label>
                          <label className="inline-flex items-center gap-2">
                            <input type="radio" name="maintenance" checked={maintenanceMode === false} onChange={() => setMaintenanceMode(false)} /> Disabled
                          </label>
                        </div>
                      </div>

                      <div className="pt-2">
                        <Button type="submit">Save Changes</Button>
                      </div>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="security">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base md:text-lg">Security</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <Label>Admin Password</Label>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="sm">Change Password</Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Change Admin Password</DialogTitle>
                            <DialogDescription>
                              Update the admin password. This is a demo-only flow and does not persist to a real backend.
                            </DialogDescription>
                          </DialogHeader>
                          <form onSubmit={handleAdminPasswordSubmit} className="space-y-3">
                            <div>
                              <Label htmlFor="adminCurrentPassword">Current password</Label>
                              <Input
                                id="adminCurrentPassword"
                                type="password"
                                value={adminCurrentPassword}
                                onChange={(e) => setAdminCurrentPassword(e.target.value)}
                              />
                            </div>
                            <div>
                              <Label htmlFor="adminNewPassword">New password</Label>
                              <Input
                                id="adminNewPassword"
                                type="password"
                                value={adminNewPassword}
                                onChange={(e) => setAdminNewPassword(e.target.value)}
                              />
                              {adminPasswordError && (
                                <p className="text-destructive text-sm mt-1">{adminPasswordError}</p>
                              )}
                              <p className="text-xs text-muted-foreground mt-1">
                                Must be at least 8 characters and include uppercase, lowercase, number, and special
                                character.
                              </p>
                            </div>
                            <div>
                              <Label htmlFor="adminConfirmPassword">Confirm new password</Label>
                              <Input
                                id="adminConfirmPassword"
                                type="password"
                                value={adminConfirmPassword}
                                onChange={(e) => setAdminConfirmPassword(e.target.value)}
                              />
                              {adminConfirmError && (
                                <p className="text-destructive text-sm mt-1">{adminConfirmError}</p>
                              )}
                            </div>
                            <DialogFooter>
                              <Button type="submit">Update password</Button>
                            </DialogFooter>
                          </form>
                        </DialogContent>
                      </Dialog>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Two-Factor Authentication</Label>
                        <p className="text-xs text-muted-foreground">
                          When enabled, admins must enter a one-time code from an authenticator app in addition to
                          their password.
                        </p>
                      </div>
                      <Switch
                        checked={twoFactorEnabled}
                        onCheckedChange={(val) => setTwoFactorEnabled(!!val)}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      This demo does not send real codes. In a production system you would store a per-user secret,
                      generate time-based one-time passwords (TOTP), and verify the code during login.
                    </p>
                    <div>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                          >
                            Learn how 2FA works
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>How Two-Factor Authentication works</DialogTitle>
                            <DialogDescription>
                              This demo explains how you would wire 2FA in a real system using time-based one-time passwords (TOTP).
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-2 text-sm text-muted-foreground">
                            <p>1. Generate a unique secret for each admin account and store it securely on the server.</p>
                            <p>2. Show a QR code or secret key that the admin scans with an authenticator app (Google Authenticator, Authy, etc.).</p>
                            <p>3. On login, after verifying the password, prompt for the 6-digit code from the app.</p>
                            <p>4. Validate the code server-side using a TOTP library and only then create the session.</p>
                            <p className="text-xs">
                              In this demo, toggling the 2FA switch only changes UI state and does not contact a backend.
                            </p>
                          </div>
                          <DialogFooter>
                            <Button type="button">Got it</Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </div>

                    <div className="space-y-1">
                      <Label>Session Timeout</Label>
                      <select className="bg-card border border-border rounded-md px-2 py-1">
                        <option>15 minutes</option>
                        <option selected>30 minutes</option>
                        <option>60 minutes</option>
                      </select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notifications">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base md:text-lg">Notifications</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="p-4 rounded-xl border border-border bg-muted/40 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-medium">New user registrations</p>
                          <p className="text-xs text-muted-foreground">
                            Email the admin when a new user signs up.
                          </p>
                        </div>
                        <input type="checkbox" defaultChecked className="h-4 w-4" />
                      </div>
                    </div>
                    <div className="p-4 rounded-xl border border-border bg-muted/40 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-medium">System errors</p>
                          <p className="text-xs text-muted-foreground">
                            Send alerts for critical system issues.
                          </p>
                        </div>
                        <input type="checkbox" defaultChecked className="h-4 w-4" />
                      </div>
                    </div>
                    <div className="p-4 rounded-xl border border-border bg-muted/40 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-medium">Daily summary reports</p>
                          <p className="text-xs text-muted-foreground">
                            Receive a daily email with key metrics.
                          </p>
                        </div>
                        <input type="checkbox" className="h-4 w-4" />
                      </div>
                    </div>
                    <div className="p-4 rounded-xl border border-border bg-muted/40 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-medium">Weekly analytics</p>
                          <p className="text-xs text-muted-foreground">
                            Get a weekly overview of eco-impact and usage.
                          </p>
                        </div>
                        <input type="checkbox" className="h-4 w-4" />
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 space-y-2">
                    <Label>Admin Email</Label>
                    <Input value="admin@ecochoice.com" readOnly />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="backup">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base md:text-lg">Backup</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <p className="text-sm">Database Backup: Last Backup: Yesterday 11:30 PM</p>
                    <p className="text-sm">Backup Size: 2.5 GB</p>
                    <div className="flex gap-2">
                      <Button>Create Backup Now</Button>
                      <Button variant="ghost">Save Backup Settings</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
};

export default AdminSettings;

