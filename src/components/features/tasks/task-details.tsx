/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Clock,
  Users,
  Edit,
  Loader2,
  Phone,
  Camera,
  Plus,
  X,
  Check,
} from "lucide-react";
import { useAppDispatch } from "@/redux/hooks";
import {
  updateTask,
  addTaskComment,
  fetchTaskById,
  completeTask,
} from "@/redux/thunks/taskThunk";
import { formatDistanceToNow } from "date-fns";
import api from "@/lib/utils/api";

interface TaskDetailsProps {
  task: any; // Replace with proper type
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TaskDetails({ task, open, onOpenChange }: TaskDetailsProps) {
  const dispatch = useAppDispatch();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentContent, setCommentContent] = useState("");
  const [showCompletionForm, setShowCompletionForm] = useState(false);
  const [editedTask, setEditedTask] = useState({
    title: task?.title || "",
    description: task?.description || "",
    status: task?.status || "pending",
    priority: task?.priority || "medium",
  });

  // States for task completion
  const [contacts, setContacts] = useState<
    { name: string; phone_number: string }[]
  >([{ name: "", phone_number: "" }]);
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch task details, comments, and photos when the dialog opens
  useEffect(() => {
    if (open && task?.id) {
      fetchTaskDetails();
    }
  }, [open, task?.id]);

  // Show completion form when status changes to completed
  useEffect(() => {
    if (task?.status === "completed") {
      setShowCompletionForm(false); // Don't show completion form for already completed tasks
    } else if (editedTask.status === "completed" && !showCompletionForm) {
      setShowCompletionForm(true);
    }
  }, [editedTask.status]);

  const fetchTaskDetails = async () => {
    if (!task?.id) return;

    try {
      setCommentsLoading(true);

      // Fetch task details to get the latest data
      await dispatch(fetchTaskById(task.id)).unwrap();

      // Fetch comments
      const commentsResponse = await api.get(
        `/api/v1/tasks/${task.id}/comments`,
      );
      console.log("commentsResponse", commentsResponse.data);
      if (commentsResponse.data) {
        setComments(commentsResponse.data);
      }
    } catch (error) {
      console.error("Failed to fetch task details:", error);
    } finally {
      setCommentsLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // If status is being changed to completed, show completion form instead
      if (editedTask.status === "completed" && task.status !== "completed") {
        setShowCompletionForm(true);
        setLoading(false);
        return;
      }

      // Dispatch update task action
      await dispatch(
        updateTask({
          id: task.id,
          ...editedTask,
        }),
      ).unwrap();

      // Refresh task data
      await dispatch(fetchTaskById(task.id)).unwrap();

      setIsEditing(false);
    } catch (error) {
      console.error("Failed to update task:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!commentContent.trim() || !task?.id) return;

    try {
      setLoading(true);

      // Dispatch add comment action
      await dispatch(
        addTaskComment({
          taskId: task.id,
          content: commentContent,
        }),
      ).unwrap();

      // Clear comment input
      setCommentContent("");

      // Refresh task details
      fetchTaskDetails();
    } catch (error) {
      console.error("Failed to add comment:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddContact = () => {
    setContacts([...contacts, { name: "", phone_number: "" }]);
  };

  const handleRemoveContact = (index: number) => {
    if (contacts.length === 1) {
      // Always keep at least one contact field
      setContacts([{ name: "", phone_number: "" }]);
      return;
    }

    const newContacts = [...contacts];
    newContacts.splice(index, 1);
    setContacts(newContacts);
  };

  const handleContactChange = (
    index: number,
    field: "name" | "phone_number",
    value: string,
  ) => {
    const newContacts = [...contacts];
    newContacts[index][field] = value;
    setContacts(newContacts);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files);
      setPhotos([...photos, ...newFiles]);

      // Create URLs for preview
      const newUrls = newFiles.map((file) => URL.createObjectURL(file));
      setPhotoUrls([...photoUrls, ...newUrls]);
    }
  };

  const handleRemovePhoto = (index: number) => {
    const newPhotos = [...photos];
    newPhotos.splice(index, 1);
    setPhotos(newPhotos);

    // Revoke the URL to prevent memory leaks
    URL.revokeObjectURL(photoUrls[index]);

    const newUrls = [...photoUrls];
    newUrls.splice(index, 1);
    setPhotoUrls(newUrls);
  };

  const handleSubmitCompletion = async () => {
    if (!task?.id) return;

    try {
      setLoading(true);

      // Filter out empty contacts
      const validContacts = contacts.filter(
        (contact) =>
          contact.name.trim() !== "" || contact.phone_number.trim() !== "",
      );

      // Create form data for the request
      const formData = new FormData();

      // Add comment
      formData.append("comment", commentContent);

      // Add contacts as JSON
      formData.append("contacts", JSON.stringify(validContacts));

      // Add photos
      photos.forEach((photo) => {
        formData.append("photos", photo);
      });

      // Dispatch complete task action
      await dispatch(
        completeTask({
          taskId: task.id,
          formData,
        }),
      ).unwrap();

      // Reset form fields
      setCommentContent("");
      setContacts([{ name: "", phone_number: "" }]);
      setPhotos([]);
      setPhotoUrls([]);
      setShowCompletionForm(false);

      // Refresh task data
      fetchTaskDetails();

      // Reset edited task status
      setEditedTask({
        ...editedTask,
        status: "completed",
      });
    } catch (error) {
      console.error("Failed to complete task:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      completed: "bg-green-500/10 text-green-500",
      in_progress: "bg-blue-500/10 text-blue-500",
      pending: "bg-yellow-500/10 text-yellow-500",
      blocked: "bg-red-500/10 text-red-500",
    };
    return (
      colors[status as keyof typeof colors] || "bg-gray-500/10 text-gray-500"
    );
  };

  const formatDate = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true });
    } catch (e) {
      return dateString;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle>Task Details</DialogTitle>
            {!showCompletionForm && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  if (!isEditing) {
                    // Initialize edit form with current values
                    setEditedTask({
                      title: task?.title || "",
                      description: task?.description || "",
                      status: task?.status || "pending",
                      priority: task?.priority || "medium",
                    });
                  }
                  setIsEditing(!isEditing);
                }}
              >
                <Edit className="h-4 w-4" />
              </Button>
            )}
          </div>
        </DialogHeader>

        {isEditing && !showCompletionForm ? (
          <form onSubmit={handleUpdate} className="space-y-4 py-4">
            <div className="grid gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Task Title</label>
                <Input
                  required
                  value={editedTask.title}
                  onChange={(e) =>
                    setEditedTask({ ...editedTask, title: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <Textarea
                  value={editedTask.description}
                  onChange={(e) =>
                    setEditedTask({
                      ...editedTask,
                      description: e.target.value,
                    })
                  }
                  className="min-h-[100px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Status</label>
                  <Select
                    value={editedTask.status}
                    onValueChange={(value) =>
                      setEditedTask({ ...editedTask, status: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="blocked">Blocked</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Priority</label>
                  <Select
                    value={editedTask.priority}
                    onValueChange={(value) =>
                      setEditedTask({ ...editedTask, priority: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </Button>
              </div>
            </div>
          </form>
        ) : showCompletionForm ? (
          <div className="space-y-6 py-4">
            <div>
              <h3 className="font-medium text-lg mb-4">Complete Task</h3>

              {/* Contacts Section */}
              <div className="mb-6">
                <h4 className="text-sm font-medium mb-2">
                  Contacts (Optional)
                </h4>
                {contacts.map((contact, index) => (
                  <div
                    key={index}
                    className="bg-slate-50 dark:bg-slate-900 p-3 rounded-md mb-2"
                  >
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">
                        Contact #{index + 1}
                      </span>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleRemoveContact(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="grid gap-2">
                      <Input
                        placeholder="Contact Name"
                        value={contact.name}
                        onChange={(e) =>
                          handleContactChange(index, "name", e.target.value)
                        }
                      />
                      <Input
                        placeholder="Phone Number"
                        value={contact.phone_number}
                        onChange={(e) =>
                          handleContactChange(
                            index,
                            "phone_number",
                            e.target.value,
                          )
                        }
                      />
                    </div>
                  </div>
                ))}
                <Button
                  variant="outline"
                  className="w-full mt-2"
                  onClick={handleAddContact}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Contact
                </Button>
              </div>

              {/* Photos Section */}
              <div className="mb-6">
                <h4 className="text-sm font-medium mb-2">Photos (Optional)</h4>

                <div className="grid grid-cols-3 gap-2 mb-2">
                  {photoUrls.map((url, index) => (
                    <div
                      key={index}
                      className="relative rounded-md overflow-hidden aspect-square"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={url}
                        alt={`Evidence ${index}`}
                        className="w-full h-full object-cover"
                      />
                      <Button
                        size="icon"
                        variant="destructive"
                        className="absolute top-1 right-1 h-6 w-6 rounded-full"
                        onClick={() => handleRemovePhoto(index)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>

                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handlePhotoChange}
                  className="hidden"
                  accept="image/*"
                  multiple
                />

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Camera className="h-4 w-4 mr-2" />
                  Upload Photos
                </Button>
              </div>

              {/* Comment/Notes Section */}
              <div className="mb-6">
                <h4 className="text-sm font-medium mb-2">
                  Completion Notes (Optional)
                </h4>
                <Textarea
                  placeholder="Add notes about task completion..."
                  className="min-h-[100px]"
                  value={commentContent}
                  onChange={(e) => setCommentContent(e.target.value)}
                />
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowCompletionForm(false);
                    // Reset status in edited task
                    setEditedTask({
                      ...editedTask,
                      status: task?.status || "pending",
                    });
                  }}
                >
                  Cancel
                </Button>
                <Button onClick={handleSubmitCompletion} disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4 mr-2" />
                      Complete Task
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Task Details View */}
            <div>
              <h3 className="font-medium text-lg">{task?.title}</h3>
              <p className="text-muted-foreground mt-2">{task?.description}</p>
            </div>

            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">
                  Due{" "}
                  {task?.due_date
                    ? new Date(task.due_date).toLocaleDateString()
                    : "Not set"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">
                  {task?.assignees?.length || 0} assignees
                </span>
              </div>
              <span
                className={`text-xs px-2 py-1 rounded-full capitalize ${getStatusColor(
                  task?.status,
                )}`}
              >
                {task?.status?.replace("_", " ")}
              </span>
            </div>

            {/* Contacts Section */}
            {task?.contacts && task.contacts.length > 0 && (
              <Card className="p-4">
                <h4 className="font-medium mb-4">Contacts</h4>
                <div className="space-y-3">
                  {task.contacts.map((contact: any, index: number) => (
                    <div key={index} className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-blue-500/10 flex items-center justify-center">
                        <Phone className="h-4 w-4 text-blue-500" />
                      </div>
                      <div>
                        <div className="font-medium text-sm">
                          {contact.name}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {contact.phone_number}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Photos Section */}
            {task?.photos && task.photos.length > 0 && (
              <Card className="p-4">
                <h4 className="font-medium mb-4">Photos</h4>
                <div className="grid grid-cols-3 gap-2">
                  {task.photos.map((photo: any, index: number) => (
                    <a
                      key={index}
                      href={photo.image_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block rounded-md overflow-hidden aspect-square"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.image_url}
                        alt={`Task photo ${index}`}
                        className="w-full h-full object-cover"
                      />
                    </a>
                  ))}
                </div>
              </Card>
            )}

            {/* Comments Section */}
            <Card className="p-4">
              <h4 className="font-medium mb-4">Comments</h4>
              <div className="space-y-4">
                {commentsLoading ? (
                  <div className="flex justify-center py-4">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                ) : comments.length > 0 ? (
                  comments.map((comment) => (
                    <div key={comment.id} className="flex gap-4">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <Users className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">
                            {comment.user_name}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatDate(comment.created_at)}
                          </span>
                        </div>
                        <p className="text-sm mt-1">{comment.content}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground py-2">
                    No comments yet. Be the first to comment!
                  </p>
                )}
              </div>
            </Card>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
