/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { fetchStaffList, bulkAssignStaff } from "@/redux/thunks/staffThunks";
import { selectAllStaff, selectStaffLoading, selectStaffError } from "@/redux/selectors/staffSelectors";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Loader2, Search, Users, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Project } from "@/types/project";

interface BulkAssignStaffDialogProps {
  project: Project;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function BulkAssignStaffDialog({
  project,
  open,
  onOpenChange,
  onSuccess,
}: BulkAssignStaffDialogProps) {
  const dispatch = useAppDispatch();
  const staff = useAppSelector(selectAllStaff);
  const loading = useAppSelector(selectStaffLoading);
  const error = useAppSelector(selectStaffError);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStaff, setSelectedStaff] = useState<string[]>([]);
  const [assignLoading, setAssignLoading] = useState(false);
  const [assignError, setAssignError] = useState<string | null>(null);

  // Fetch staff when dialog opens
  useEffect(() => {
    if (open) {
      dispatch(fetchStaffList({}));
    }
  }, [dispatch, open]);

  // Filter staff based on search term
  const filteredStaff = staff.filter((member) => {
    if (!searchTerm) return true;
    
    const term = searchTerm.toLowerCase();
    return (
      member.user_name?.toLowerCase().includes(term) ||
      member.user_email?.toLowerCase().includes(term) ||
      member.department?.toLowerCase().includes(term)
    );
  });

  // Handle staff selection
  const toggleStaffSelection = (staffId: string) => {
    if (selectedStaff.includes(staffId)) {
      setSelectedStaff(selectedStaff.filter(id => id !== staffId));
    } else {
      setSelectedStaff([...selectedStaff, staffId]);
    }
  };

  // Handle select all
  const toggleSelectAll = () => {
    if (selectedStaff.length === filteredStaff.length) {
      setSelectedStaff([]);
    } else {
      setSelectedStaff(filteredStaff.map(member => member.id));
    }
  };

  // Handle bulk assignment
  const handleAssign = async () => {
    if (selectedStaff.length === 0) {
      setAssignError("Please select at least one staff member");
      return;
    }

    try {
      setAssignLoading(true);
      setAssignError(null);
      
      await dispatch(bulkAssignStaff({
        project_id: project.id,
        staff_ids: selectedStaff
      })).unwrap();
      
      onOpenChange(false);
      if (onSuccess) onSuccess();
    } catch (error: any) {
      setAssignError(error.message || "Failed to assign staff");
    } finally {
      setAssignLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Assign Staff to Project</DialogTitle>
          <DialogDescription>
            Select staff members to assign to {project.name}
          </DialogDescription>
        </DialogHeader>

        {/* Search and filters */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search staff..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Error message */}
        {(error || assignError) && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {error || assignError}
            </AlertDescription>
          </Alert>
        )}

        {/* Staff list */}
        <div className="space-y-2">
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : filteredStaff.length > 0 ? (
            <>
              {/* Select all option */}
              <div className="flex items-center gap-2 p-3 border rounded-lg mb-2">
                <Checkbox
                  id="select-all"
                  checked={selectedStaff.length === filteredStaff.length && filteredStaff.length > 0}
                  onCheckedChange={toggleSelectAll}
                />
                <label htmlFor="select-all" className="text-sm font-medium cursor-pointer">
                  Select All ({filteredStaff.length})
                </label>
              </div>

              {/* Staff list */}
              <div className="max-h-[400px] overflow-y-auto space-y-2 pr-2">
                {filteredStaff.map((member) => (
                  <Card key={member.id} className="p-3">
                    <div className="flex items-center gap-3">
                      <Checkbox
                        id={`staff-${member.id}`}
                        checked={selectedStaff.includes(member.id)}
                        onCheckedChange={() => toggleStaffSelection(member.id)}
                      />
                      <div className="flex items-center gap-3 flex-1">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <Users className="h-4 w-4 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm">{member.user_name}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {member.department} • {member.user_email}
                          </p>
                        </div>
                        {member.current_project && (
                          <div className="text-xs text-muted-foreground whitespace-nowrap">
                            Assigned to: {member.current_project}
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No staff members found</p>
            </div>
          )}

          <div className="pt-2 text-sm text-muted-foreground">
            {selectedStaff.length} staff members selected
          </div>
        </div>

        <DialogFooter className="mt-4">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={assignLoading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleAssign}
            disabled={assignLoading || selectedStaff.length === 0}
          >
            {assignLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Assigning...
              </>
            ) : (
              "Assign Staff"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}