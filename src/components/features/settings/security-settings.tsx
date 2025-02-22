/* eslint-disable react/no-unescaped-entities */
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock } from "lucide-react";

export function SecuritySettings() {
  return (
    <div className="space-y-4">
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Change Password</h3>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Current Password</Label>
            <Input type="password" />
          </div>

          <div className="space-y-2">
            <Label>New Password</Label>
            <Input type="password" />
          </div>

          <div className="space-y-2">
            <Label>Confirm New Password</Label>
            <Input type="password" />
          </div>

          <div className="flex justify-end">
            <Button>Update Password</Button>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">
          Two-Factor Authentication
        </h3>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Add an extra layer of security to your account by enabling
            two-factor authentication. We'll send you a verification code via
            SMS when you sign in from a new device.
          </p>
          <Button variant="outline" className="flex items-center gap-2">
            <Lock className="h-4 w-4" />
            Enable 2FA
          </Button>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Login History</h3>
        <div className="space-y-4">
          <div className="space-y-2">
            {[
              {
                device: "Chrome on Windows",
                location: "London, UK",
                time: "2 hours ago",
                status: "Current session",
              },
              {
                device: "Mobile App on iPhone",
                location: "London, UK",
                time: "Yesterday",
                status: "Successful login",
              },
            ].map((session, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-accent rounded-lg"
              >
                <div>
                  <p className="font-medium">{session.device}</p>
                  <p className="text-sm text-muted-foreground">
                    {session.location} • {session.time}
                  </p>
                </div>
                <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                  {session.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}
