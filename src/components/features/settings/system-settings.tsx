import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Globe, Clock, Map } from "lucide-react";

export function SystemSettings() {
  return (
    <div className="space-y-4">
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">System Preferences</h3>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Language</p>
              <p className="text-sm text-muted-foreground">
                Choose your preferred language
              </p>
            </div>
            <Select defaultValue="en">
              <SelectTrigger className="w-[180px]">
                <div className="flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  <SelectValue placeholder="Select language" />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="es">Spanish</SelectItem>
                <SelectItem value="fr">French</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Time Zone</p>
              <p className="text-sm text-muted-foreground">
                Set your timezone for accurate reporting
              </p>
            </div>
            <Select defaultValue="utc">
              <SelectTrigger className="w-[180px]">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  <SelectValue placeholder="Select timezone" />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="utc">UTC</SelectItem>
                <SelectItem value="est">EST</SelectItem>
                <SelectItem value="pst">PST</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Location Format</p>
              <p className="text-sm text-muted-foreground">
                Choose your preferred location format
              </p>
            </div>
            <Select defaultValue="decimal">
              <SelectTrigger className="w-[180px]">
                <div className="flex items-center gap-2">
                  <Map className="h-4 w-4" />
                  <SelectValue placeholder="Select format" />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="decimal">Decimal Degrees</SelectItem>
                <SelectItem value="dms">Degrees Minutes Seconds</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Theme Preferences</h3>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Color Scheme</p>
              <p className="text-sm text-muted-foreground">
                Select your preferred theme
              </p>
            </div>
            <Select defaultValue="system">
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select theme" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="light">Light</SelectItem>
                <SelectItem value="dark">Dark</SelectItem>
                <SelectItem value="system">System</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Data Management</h3>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Manage your data and export options
          </p>
          <div className="flex gap-2">
            <Button variant="outline">Export Data</Button>
            <Button variant="outline" className="text-destructive">
              Clear Cache
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
