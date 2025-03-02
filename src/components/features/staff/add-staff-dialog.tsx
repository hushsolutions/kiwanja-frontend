/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import { useAppDispatch, useAppSelector} from "@/redux/hooks";
import { createStaffMember } from "@/redux/thunks/staffThunks";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Loader2 } from "lucide-react";
import { fetchProjects } from "@/redux/thunks/projectThunks";
import { selectAllProjects } from "@/redux/selectors/projectSelectors";
interface AddStaffDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddStaffDialog({ open, onOpenChange }: AddStaffDialogProps) {
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("individual");

  // Form state
  const [department, setDepartment] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [projectId, setProjectId] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");

  // Fetch all projects
  useEffect(() => {
    dispatch(fetchProjects({}));
  }, [dispatch]);
  const projects = useAppSelector(selectAllProjects);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      setError(null);
      
      // Prepare the data according to the API documentation
      const staffData = {
        full_name: fullName,
        email: email,
        contact_info: contactInfo,
        department: department,
        role: role,
        project_id: projectId
      };
      
      // Call the createStaffMember thunk which uses the API
      await dispatch(createStaffMember(staffData)).unwrap();
      
      // Reset form after successful creation
      setFullName("");
      setEmail("");
      setContactInfo("");
      setDepartment("");
      setProjectId("");
      
      // Close the dialog
      onOpenChange(false);
      
    } catch (err: any) {
      setError(err.message || "Failed to create staff member");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Add New Staff</DialogTitle>
          <DialogDescription>
            Add a new staff member to your team.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="individual">Individual</TabsTrigger>
            <TabsTrigger value="bulk">Bulk Upload</TabsTrigger>
          </TabsList>

          <TabsContent value="individual">
            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            
            {/* full_name, email, contact_info, role, department, project_id */}
            <form onSubmit={handleSubmit} className="space-y-4 py-4">
              <div className="grid gap-4">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input 
                    required 
                    placeholder="Enter full name" 
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    The full name of the staff member
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input 
                    required 
                    placeholder="Enter email" 
                    value={email}
                    type="email"
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Role</Label>
                  <Select value={role} onValueChange={setRole}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="project_manager">Manager</SelectItem>
                      <SelectItem value="field_staff">Field Staff</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Contact Information</Label>
                  <Input 
                    placeholder="Enter contact information" 
                    value={contactInfo}
                    type="tel"
                    onChange={(e) => setContactInfo(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Initial Project Assignment</Label>
                  <Select value={projectId} onValueChange={setProjectId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select project" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No Project</SelectItem>
                      {projects.map((project: any) => (
                        <SelectItem key={project.id} value={project.id}>
                          {project.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Adding...
                    </>
                  ) : (
                    "Add Staff Member"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </TabsContent>

          <TabsContent value="bulk">
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Upload CSV File</Label>
                <div className="border-2 border-dashed rounded-lg p-6 text-center">
                  <div className="space-y-2">
                    <div className="text-muted-foreground">
                      Drag and drop your CSV file here, or click to browse
                    </div>
                    <Button variant="outline">Choose File</Button>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  Download the CSV template to ensure correct format
                </p>
              </div>

              <DialogFooter>
                <Button variant="outline">Download Template</Button>
                <Button disabled={loading}>
                  {loading ? "Uploading..." : "Upload and Process"}
                </Button>
              </DialogFooter>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}