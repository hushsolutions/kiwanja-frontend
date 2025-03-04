/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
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
import { Clock, Users, Edit, Loader2 } from "lucide-react";
import { useAppDispatch } from "@/redux/hooks";
import { updateTask, addTaskComment, fetchTaskById } from "@/redux/thunks/taskThunk";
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
  const [editedTask, setEditedTask] = useState({
    title: task?.title || "",
    description: task?.description || "",
    status: task?.status || "pending",
    priority: task?.priority || "medium",
  });

  // Fetch comments when the dialog opens
  useEffect(() => {
    if (open && task?.id) {
      fetchComments();
    }
  }, [open, task?.id]);

  const fetchComments = async () => {
    if (!task?.id) return;
    
    try {
      setCommentsLoading(true);
      const response = await api.get(`/api/v1/tasks/${task.id}/comments`);
      if (response.data) {
        setComments(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch task comments:", error);
    } finally {
      setCommentsLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Dispatch update task action
      await dispatch(updateTask({
        id: task.id,
        ...editedTask
      })).unwrap();
      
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
      await dispatch(addTaskComment({
        taskId: task.id,
        content: commentContent
      })).unwrap();
      
      // Clear comment input
      setCommentContent("");
      
      // Refresh comments
      fetchComments();
    } catch (error) {
      console.error("Failed to add comment:", error);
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
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle>Task Details</DialogTitle>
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
          </div>
        </DialogHeader>

        {isEditing ? (
          <form onSubmit={handleUpdate} className="space-y-4 py-4">
            <div className="grid gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Task Title</label>
                <Input 
                  required 
                  value={editedTask.title} 
                  onChange={(e) => setEditedTask({...editedTask, title: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <Textarea
                  value={editedTask.description}
                  onChange={(e) => setEditedTask({...editedTask, description: e.target.value})}
                  className="min-h-[100px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Status</label>
                  <Select 
                    value={editedTask.status}
                    onValueChange={(value) => setEditedTask({...editedTask, status: value})}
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
                    onValueChange={(value) => setEditedTask({...editedTask, priority: value})}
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
                  Due {task?.due_date ? new Date(task.due_date).toLocaleDateString() : "Not set"}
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
                
                <div className="mt-6">
                  <Textarea
                    placeholder="Add your comment..."
                    className="min-h-[80px]"
                    value={commentContent}
                    onChange={(e) => setCommentContent(e.target.value)}
                  />
                  <Button 
                    className="mt-2" 
                    onClick={handleAddComment}
                    disabled={!commentContent.trim() || loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Adding...
                      </>
                    ) : (
                      "Add Comment"
                    )}
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}