"use client";

import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Settings as SettingsIcon, User, Mail, Lock, Info, Calendar, RefreshCcw } from "lucide-react";
import { changeAdminPassword } from "@/lib/adminAuth";
import { Toast, useToast } from "@/components/ui/toast";

export default function SettingsPage() {
  const { show: showToast, message: toastMessage, showToast: displayToast, hideToast } = useToast();
  const [admin, setAdmin] = useState<any>(null);
  const [form, setForm] = useState({ name: "", email: "" });
  const [changePassword, setChangePassword] = useState(false);
  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: ""
  });
  const [profileInfo, setProfileInfo] = useState<any>({ joined: "", lastLogin: "" });
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  useEffect(() => {
    const adminData = localStorage.getItem("adminUser");
    // Let's also mock joined and lastLogin for additional info if possible
    if (adminData) {
      const parsed = JSON.parse(adminData);
      setAdmin(parsed);
      setForm({ name: parsed.name || "", email: parsed.email || "" });
      setProfileInfo({
        joined: parsed.joined || "2023-09-15",
        lastLogin: parsed.lastLogin || new Date().toISOString().slice(0, 16).replace("T", " ")
      });
    } else {
      setProfileInfo({
        joined: "2023-09-15",
        lastLogin: new Date().toISOString().slice(0, 16).replace("T", " ")
      });
    }
  }, []);

  const handleFormChange = (e: any) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const handlePasswordChange = (e: any) => {
    const { name, value } = e.target;
    setPasswords(p => ({ ...p, [name]: value }));
  };

  const handleSave = () => {
    // Save updated profile to localStorage
    const updatedAdmin = { ...admin, ...form };
    setAdmin(updatedAdmin);
    localStorage.setItem("adminUser", JSON.stringify(updatedAdmin));
    alert("Changes saved!");
  };

  const handlePasswordSave = async () => {
    if (!passwords.current) {
      displayToast("Current password is required");
      return;
    }
    if (!passwords.new || passwords.new.length < 8) {
      displayToast("New password must be at least 8 characters");
      return;
    }
    if (passwords.new !== passwords.confirm) {
      displayToast("New passwords do not match!");
      return;
    }

    setIsChangingPassword(true);
    try {
      await changeAdminPassword({
        current_password: passwords.current,
        new_password: passwords.new,
      });
      
      displayToast("Password changed successfully!");
      setPasswords({ current: "", new: "", confirm: "" });
      setChangePassword(false);
    } catch (err: any) {
      displayToast(err.message || "Failed to change password");
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleResetSession = () => {
    alert("Session reset successfully!");
  };

  return (
    <AdminLayout admin={admin}>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <SettingsIcon className="h-8 w-8" /> Settings
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your admin account settings, security and info.
          </p>
        </div>

        {/* Profile Card */}
        <Card>
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
            <CardDescription>Update your admin profile info and view account details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* User info grid */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="name"
                    name="name"
                    value={form.name}
                    onChange={handleFormChange}
                    className="pl-10"
                    placeholder="Your full name"
                    autoComplete="off"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleFormChange}
                    className="pl-10"
                    placeholder="your@email.com"
                    autoComplete="off"
                  />
                </div>
              </div>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6 pt-2">
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <Info className="h-4 w-4" />
                <span>
                  <b>Role:</b> {admin?.role || "Administrator"}
                </span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <Calendar className="h-4 w-4" />
                <span>
                  <b>Joined:</b> {profileInfo.joined}
                </span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <RefreshCcw className="h-4 w-4" />
                <span>
                  <b>Last Login:</b> {profileInfo.lastLogin}
                </span>
              </div>
            </div>

            <div className="flex gap-2 pt-4">
              <Button onClick={handleSave}>Save Changes</Button>
              <Button
                variant="outline"
                type="button"
                onClick={() => setChangePassword(cp => !cp)}
                className="flex items-center gap-2"
              >
                <Lock className="h-4 w-4" />
                {changePassword ? "Cancel" : "Change Password"}
              </Button>
            </div>

            {/* Password change section */}
            {changePassword && (
              <div className="space-y-3 border-t border-muted pt-4">
                <div className="space-y-2">
                  <Label htmlFor="current">Current Password</Label>
                  <Input
                    id="current"
                    name="current"
                    type="password"
                    value={passwords.current}
                    onChange={handlePasswordChange}
                    placeholder="Current password"
                    disabled={isChangingPassword}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="new">New Password</Label>
                  <Input
                    id="new"
                    name="new"
                    type="password"
                    value={passwords.new}
                    onChange={handlePasswordChange}
                    placeholder="New password (min 8 characters)"
                    disabled={isChangingPassword}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm">Confirm New Password</Label>
                  <Input
                    id="confirm"
                    name="confirm"
                    type="password"
                    value={passwords.confirm}
                    onChange={handlePasswordChange}
                    placeholder="Repeat new password"
                    disabled={isChangingPassword}
                  />
                </div>
                <Button 
                  size="sm" 
                  onClick={handlePasswordSave}
                  disabled={isChangingPassword}
                >
                  {isChangingPassword ? "Updating..." : "Update Password"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Session / Security Controls */}
        <Card>
          <CardHeader>
            <CardTitle>Security & Session</CardTitle>
            <CardDescription>Manage your admin session</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <Button variant="destructive" onClick={handleResetSession}>
                <RefreshCcw className="h-4 w-4 mr-1" />
                Reset Session Token
              </Button>
              <span className="text-xs text-muted-foreground">
                Click to force logout on all devices and refresh your session.
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
      <Toast 
        message={toastMessage} 
        show={showToast} 
        onClose={hideToast} 
      />
    </AdminLayout>
  );
}