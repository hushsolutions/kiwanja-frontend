# Kiwanja Backend API Documentation

This document provides a comprehensive guide to the Kiwanja backend API endpoints, payloads, and responses for integrating with frontend applications built with React Native and Next.js.

## Table of Contents

1. [Introduction](#introduction)
2. [Authentication](#authentication)
3. [Projects API](#projects-api)
4. [Tasks API](#tasks-api)
5. [Staff API](#staff-api)
6. [Location API](#location-api)
7. [Notifications API](#notifications-api)
8. [WebSocket API](#websocket-api)
9. [Error Handling](#error-handling)

## Introduction

The Kiwanja API is a RESTful API built with FastAPI that provides functionality for project management, task tracking, staff management, real-time location tracking, and notifications. This API supports real-time tracking through WebSockets for location updates, task management, and notifications.

### Key Features

- **Role-Based Permissions**: The API implements a role-based access control system with three main roles:
  - **Admin**: Full access to all system features
  - **Project Manager**: Manages projects, tasks, and can track field staff assigned to their projects
  - **Field Staff**: Updates task status, submits task completion details, and sends location updates

- **Real-Time Location Tracking**: Field staff locations are tracked in real-time with:
  - Live updates via WebSockets 
  - Online/offline status tracking
  - Geofence violation alerts

- **Task Management**: Comprehensive task tracking system with:
  - Task assignment
  - Status updates
  - Task comments and photos
  - Contact information for task completion

- **Notifications**: Real-time notification system for:
  - Task updates
  - Geofence alerts
  - System messages

### Base URL

```
https://api.example.com/api/v1
```

Replace `api.example.com` with your actual API domain.

### Common Headers

All API requests require the following headers:

| Header          | Value                    | Description                     |
|-----------------|--------------------------|----------------------------------|
| Content-Type    | application/json         | Format of request payload        |
| Authorization   | Bearer {access_token}    | JWT access token for authentication |

## Authentication

### Register a New User

```
POST /auth/register
```

Create a new user account.

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "securepassword",
  "full_name": "John Doe",
  "role": "field_staff",
  "department": "Maintenance"
}
```

**Response:**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "user@example.com",
  "full_name": "John Doe",
  "role": "field_staff",
  "department": "Maintenance",
  "contact_info": null,
  "is_active": true,
  "created_at": "2025-03-30T14:28:23.382Z",
  "updated_at": "2025-03-30T14:28:23.382Z"
}
```

**Errors:**
- `400 Bad Request` - Invalid input or email already exists

### Login

```
POST /auth/login
```

Authenticate a user and receive access token.

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "securepassword"
}
```

**Response:**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "full_name": "John Doe",
    "role": "field_staff",
    "department": "Maintenance",
    "contact_info": null,
    "is_active": true,
    "created_at": "2025-03-30T14:28:23.382Z",
    "updated_at": "2025-03-30T14:28:23.382Z"
  }
}
```

**Errors:**
- `401 Unauthorized` - Invalid credentials

### Refresh Token

```
POST /auth/refresh
```

Get a new access token using a refresh token.

**Request Header:**
- `Authorization: Bearer {refresh_token}`

**Response:**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

**Errors:**
- `401 Unauthorized` - Invalid or expired refresh token

### Get Current User

```
GET /auth/me
```

Get the authenticated user's profile.

**Response:**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "user@example.com",
  "full_name": "John Doe",
  "role": "field_staff",
  "department": "Maintenance",
  "contact_info": null
}
```

**Errors:**
- `401 Unauthorized` - Not authenticated

## Projects API

### Create Project

```
POST /projects/
```

Create a new project (requires project_manager or admin role).

**Request Body:**

```json
{
  "name": "New Project",
  "description": "Project description",
  "status": "active",
  "priority": "high",
  "start_date": "2025-04-01",
  "end_date": "2025-06-30",
  "location": "City Center"
}
```

**Response:**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "New Project",
  "description": "Project description",
  "status": "active",
  "priority": "high",
  "location": "City Center",
  "start_date": "2025-04-01",
  "end_date": "2025-06-30",
  "manager_id": "550e8400-e29b-41d4-a716-446655440001",
  "members": [],
  "progress": 0.0,
  "created_at": "2025-03-30T14:28:23.382Z",
  "updated_at": "2025-03-30T14:28:23.382Z"
}
```

**Errors:**
- `400 Bad Request` - Invalid input
- `403 Forbidden` - Not a project manager or admin

### List Projects

```
GET /projects/
```

List all projects (filtered by project manager's access).

**Query Parameters:**
- `status` (optional) - Filter by status (active, on_hold, completed, delayed)
- `priority` (optional) - Filter by priority (high, medium, low)
- `search` (optional) - Search by name or description
- `sort_by` (optional) - Sort field (default: created_at)
- `skip` (optional) - Pagination offset
- `limit` (optional) - Pagination limit (default: 100)

**Response:**

```json
{
  "items": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "Project 1",
      "description": "Description 1",
      "status": "active",
      "priority": "high",
      "location": "Location 1",
      "start_date": "2025-04-01",
      "end_date": "2025-06-30",
      "manager_id": "550e8400-e29b-41d4-a716-446655440001",
      "members": [
        {
          "id": "550e8400-e29b-41d4-a716-446655440002",
          "full_name": "John Doe",
          "email": "john@example.com"
        }
      ],
      "progress": 25.0,
      "created_at": "2025-03-30T14:28:23.382Z",
      "updated_at": "2025-03-30T14:28:23.382Z"
    }
  ],
  "total": 10,
  "skip": 0,
  "limit": 100
}
```

**Errors:**
- `403 Forbidden` - Not a project manager or admin

### Get Project

```
GET /projects/{project_id}
```

Get a specific project by ID.

**Response:**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Project 1",
  "description": "Description 1",
  "status": "active",
  "priority": "high",
  "location": "Location 1",
  "start_date": "2025-04-01",
  "end_date": "2025-06-30",
  "manager_id": "550e8400-e29b-41d4-a716-446655440001",
  "members": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440002",
      "full_name": "John Doe",
      "email": "john@example.com"
    }
  ],
  "progress": 25.0,
  "created_at": "2025-03-30T14:28:23.382Z",
  "updated_at": "2025-03-30T14:28:23.382Z"
}
```

**Errors:**
- `403 Forbidden` - Not authorized
- `404 Not Found` - Project not found

### Update Project

```
PUT /projects/{project_id}
```

Update a project.

**Request Body:**

```json
{
  "name": "Updated Project",
  "description": "Updated description",
  "status": "on_hold",
  "priority": "medium",
  "start_date": "2025-04-01",
  "end_date": "2025-07-31",
  "location": "Updated Location",
  "progress": 35.5
}
```

**Response:**

Same as Get Project response, with updated values.

**Errors:**
- `403 Forbidden` - Not authorized
- `404 Not Found` - Project not found

### Delete Project

```
DELETE /projects/{project_id}
```

Delete a project (only project managers who own the project).

**Response:**
- `204 No Content` on success

**Errors:**
- `403 Forbidden` - Not authorized to delete this project
- `404 Not Found` - Project not found

### Add Project Member

```
POST /projects/{project_id}/members/{staff_id}
```

Add a staff member to a project.

**Response:**

Same as Get Project response, with updated members.

**Errors:**
- `403 Forbidden` - Not authorized to add members
- `404 Not Found` - Project or staff not found

### Remove Project Member

```
DELETE /projects/{project_id}/members/{staff_id}
```

Remove a staff member from a project.

**Response:**

Same as Get Project response, with updated members.

**Errors:**
- `403 Forbidden` - Not authorized to remove members
- `404 Not Found` - Project or member not found

## Tasks API

### Create Task

```
POST /tasks/
```

Create a new task (requires project_manager or admin role).

**Request Body:**

```json
{
  "title": "New Task",
  "description": "Task description",
  "status": "pending",
  "priority": "high",
  "due_date": "2025-04-30",
  "project_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Response:**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "New Task",
  "description": "Task description",
  "status": "pending",
  "priority": "high",
  "due_date": "2025-04-30",
  "project_id": "550e8400-e29b-41d4-a716-446655440000",
  "created_at": "2025-03-30T14:28:23.382Z",
  "updated_at": "2025-03-30T14:28:23.382Z",
  "assignees": [],
  "comments": [],
  "contacts": [],
  "photos": []
}
```

**Errors:**
- `400 Bad Request` - Invalid input
- `403 Forbidden` - Not a project manager or admin

### List Tasks

```
GET /tasks/
```

List tasks with filtering options.

**Query Parameters:**
- `search` (optional) - Search by title or description
- `status` (optional) - Filter by status (pending, in_progress, completed, blocked)
- `priority` (optional) - Filter by priority (high, medium, low)
- `due_date` (optional) - Filter by due date
- `project_id` (optional) - Filter by project
- `assigned_to` (optional) - Filter by assignee
- `skip` (optional) - Pagination offset
- `limit` (optional) - Pagination limit

**Response:**

```json
{
  "items": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "Task 1",
      "description": "Description 1",
      "status": "pending",
      "priority": "high",
      "due_date": "2025-04-30",
      "project_id": "550e8400-e29b-41d4-a716-446655440000",
      "created_at": "2025-03-30T14:28:23.382Z",
      "updated_at": "2025-03-30T14:28:23.382Z",
      "assignees": [
        {
          "user_id": "550e8400-e29b-41d4-a716-446655440001",
          "user_name": "John Doe",
          "user_email": "john@example.com",
          "assigned_at": "2025-03-30T14:28:23.382Z"
        }
      ],
      "comments": [],
      "photos": [],
      "contacts": []
    }
  ],
  "total": 25,
  "page": 1,
  "page_size": 10
}
```

**Errors:**
- None specific. Results filtered by role-based access.

### Get Task

```
GET /tasks/{task_id}
```

Get a specific task by ID.

**Response:**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Task 1",
  "description": "Description 1",
  "status": "pending",
  "priority": "high",
  "due_date": "2025-04-30",
  "project_id": "550e8400-e29b-41d4-a716-446655440000",
  "created_at": "2025-03-30T14:28:23.382Z",
  "updated_at": "2025-03-30T14:28:23.382Z",
  "assignees": [
    {
      "user_id": "550e8400-e29b-41d4-a716-446655440001",
      "user_name": "John Doe",
      "user_email": "john@example.com",
      "assigned_at": "2025-03-30T14:28:23.382Z"
    }
  ],
  "comments": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440002",
      "task_id": "550e8400-e29b-41d4-a716-446655440000",
      "user_id": "550e8400-e29b-41d4-a716-446655440001",
      "created_at": "2025-03-30T14:28:23.382Z",
      "user_name": "John Doe",
      "content": "This is a comment"
    }
  ],
  "photos": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440003",
      "task_id": "550e8400-e29b-41d4-a716-446655440000",
      "image_url": "/uploads/tasks/550e8400-e29b-41d4-a716-446655440000/photo.jpg",
      "created_at": "2025-03-30T14:28:23.382Z"
    }
  ],
  "contacts": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440004",
      "task_id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "Contact Person",
      "phone_number": "+1234567890",
      "created_at": "2025-03-30T14:28:23.382Z"
    }
  ]
}
```

**Errors:**
- `403 Forbidden` - Not authorized to access this task
- `404 Not Found` - Task not found

### Update Task

```
PUT /tasks/{task_id}
```

Update a task.

**Request Body:**

```json
{
  "title": "Updated Task",
  "description": "Updated description",
  "status": "in_progress",
  "priority": "medium",
  "due_date": "2025-05-15"
}
```

**Response:**

Same as Get Task response, with updated values.

**Errors:**
- `403 Forbidden` - Not authorized to update this task
- `404 Not Found` - Task not found

### Complete Task

```
POST /tasks/{task_id}/complete
```

Mark a task as completed with additional information.

**Request Body (multipart/form-data):**
- `comment` (optional) - Comment text
- `contacts` (optional) - JSON string of contacts array
- `photos` (optional) - Array of photo files

Example contacts JSON:
```json
[
  {
    "name": "Contact Person",
    "phone_number": "+1234567890"
  }
]
```

**Response:**

Same as Get Task response, with task marked as completed.

**Errors:**
- `403 Forbidden` - Not authorized to complete this task
- `404 Not Found` - Task not found

### Delete Task

```
DELETE /tasks/{task_id}
```

Delete a task (only project managers or admins).

**Response:**
- `204 No Content` on success

**Errors:**
- `403 Forbidden` - Not authorized to delete this task
- `404 Not Found` - Task not found

### Add Task Comment

```
POST /tasks/{task_id}/comments
```

Add a comment to a task.

**Request Body:**

```json
{
  "content": "This is a comment"
}
```

**Response:**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "task_id": "550e8400-e29b-41d4-a716-446655440001",
  "user_id": "550e8400-e29b-41d4-a716-446655440002",
  "created_at": "2025-03-30T14:28:23.382Z",
  "user_name": "John Doe",
  "content": "This is a comment"
}
```

**Errors:**
- `403 Forbidden` - Not authorized to comment on this task
- `404 Not Found` - Task not found

### Add Task Photo

```
POST /tasks/{task_id}/photos
```

Add a photo to a task.

**Request Body (multipart/form-data):**
- `photo` - Photo file

**Response:**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "task_id": "550e8400-e29b-41d4-a716-446655440001",
  "image_url": "/uploads/tasks/550e8400-e29b-41d4-a716-446655440001/photo.jpg",
  "created_at": "2025-03-30T14:28:23.382Z"
}
```

**Errors:**
- `400 Bad Request` - Invalid file type
- `403 Forbidden` - Not authorized to add photos to this task
- `404 Not Found` - Task not found

### Get Task Photo

```
GET /tasks/{task_id}/photos/{filename}
```

Get a task photo by filename.

**Response:**
- The photo file

**Errors:**
- `403 Forbidden` - Not authorized to view this task's photos
- `404 Not Found` - Photo not found

### Add Task Contact

```
POST /tasks/{task_id}/contacts
```

Add a contact to a task.

**Request Body:**

```json
{
  "name": "Contact Person",
  "phone_number": "+1234567890"
}
```

**Response:**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "task_id": "550e8400-e29b-41d4-a716-446655440001",
  "name": "Contact Person",
  "phone_number": "+1234567890",
  "created_at": "2025-03-30T14:28:23.382Z"
}
```

**Errors:**
- `403 Forbidden` - Not authorized to add contacts to this task
- `404 Not Found` - Task not found

### Get Task Comments

```
GET /tasks/{task_id}/comments
```

Get all comments for a task.

**Response:**

```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "task_id": "550e8400-e29b-41d4-a716-446655440001",
    "user_id": "550e8400-e29b-41d4-a716-446655440002",
    "created_at": "2025-03-30T14:28:23.382Z",
    "user_name": "John Doe",
    "content": "This is a comment"
  }
]
```

**Errors:**
- `403 Forbidden` - Not authorized to view comments for this task
- `404 Not Found` - Task not found

### Assign User to Task

```
POST /tasks/{task_id}/assign/{user_id}
```

Assign a user to a task (Project Managers only).

**Response:**
- `204 No Content` on success

**Errors:**
- `400 Bad Request` - Assignment failed
- `403 Forbidden` - Not authorized to assign users to tasks

### Unassign User from Task

```
DELETE /tasks/{task_id}/assign/{user_id}
```

Remove a user from a task (Project Managers only).

**Response:**
- `204 No Content` on success

**Errors:**
- `403 Forbidden` - Not authorized to unassign users from tasks
- `404 Not Found` - Task assignment not found

### Get Task Statistics

```
GET /tasks/{task_id}/statistics
```

Get detailed statistics for a task.

**Response:**

```json
{
  "completion_rate": 75.0,
  "time_spent": 24.5,
  "updates_count": 5,
  "comments_count": 3,
  "days_open": 14,
  "days_till_due": 7,
  "assignee_count": 2,
  "activity_timeline": [
    {
      "action": "update",
      "timestamp": "2025-03-30T14:28:23.382Z",
      "user_id": "550e8400-e29b-41d4-a716-446655440000",
      "details": "Status changed from pending to in_progress"
    }
  ]
}
```

**Errors:**
- `403 Forbidden` - Not authorized to view statistics for this task
- `404 Not Found` - Task not found

## Staff API

### Create Staff Member

```
POST /staff/
```

Create a new staff member (requires project_manager or admin role).

**Request Body:**

```json
{
  "email": "staff@example.com",
  "password": "securepassword",
  "full_name": "Jane Doe",
  "role": "field_staff",
  "department": "Engineering",
  "contact_info": "+1234567890",
  "projects": ["550e8400-e29b-41d4-a716-446655440000"]
}
```

**Response:**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "active",
  "current_location": null,
  "department": "Engineering",
  "contact_info": "+1234567890",
  "created_at": "2025-03-30T14:28:23.382Z",
  "updated_at": "2025-03-30T14:28:23.382Z",
  "user_name": "Jane Doe",
  "user_email": "staff@example.com",
  "current_project": "Project Name"
}
```

**Errors:**
- `400 Bad Request` - Invalid input
- `403 Forbidden` - Not a project manager or admin

### List Staff

```
GET /staff/
```

Get a list of staff members.

**Query Parameters:**
- `search` (optional) - Search by name or email
- `status` (optional) - Filter by status
- `department` (optional) - Filter by department
- `project_id` (optional) - Filter by project
- `location_radius` (optional) - Filter by distance from location
- `location_center` (optional) - Center point for location filter
- `skip` (optional) - Pagination offset
- `limit` (optional) - Pagination limit

**Response:**

```json
{
  "items": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "user_id": "550e8400-e29b-41d4-a716-446655440000",
      "status": "active",
      "current_location": {
        "latitude": 37.7749,
        "longitude": -122.4194
      },
      "department": "Engineering",
      "contact_info": "+1234567890",
      "created_at": "2025-03-30T14:28:23.382Z",
      "updated_at": "2025-03-30T14:28:23.382Z",
      "user_name": "Jane Doe",
      "user_email": "staff@example.com",
      "current_project": "Project Name"
    }
  ],
  "total": 25,
  "page": 1,
  "page_size": 10
}
```

**Errors:**
- `403 Forbidden` - Not a project manager or admin

### Get Nearby Staff

```
GET /staff/nearby
```

Get staff members within a specific radius of a location.

**Query Parameters:**
- `latitude` (required) - Center latitude
- `longitude` (required) - Center longitude
- `radius` (required) - Radius in meters
- `project_id` (optional) - Filter by project

**Response:**

```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "user_id": "550e8400-e29b-41d4-a716-446655440000",
    "user_name": "Jane Doe",
    "user_email": "staff@example.com",
    "department": "Engineering",
    "status": "active",
    "current_location": {
      "latitude": 37.7749,
      "longitude": -122.4194,
      "accuracy": 10.5,
      "accuracy_level": "HIGH",
      "timestamp": "2025-03-30T14:28:23.382Z",
      "battery_level": 75
    },
    "distance": 345.6,
    "last_update": "2025-03-30T14:28:23.382Z",
    "current_project": "550e8400-e29b-41d4-a716-446655440001"
  }
]
```

**Errors:**
- `403 Forbidden` - Not a project manager or admin

### Get Staff Member

```
GET /staff/{staff_id}
```

Get a specific staff member by ID.

**Response:**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "active",
  "current_location": {
    "latitude": 37.7749,
    "longitude": -122.4194
  },
  "department": "Engineering",
  "contact_info": "+1234567890",
  "created_at": "2025-03-30T14:28:23.382Z",
  "updated_at": "2025-03-30T14:28:23.382Z",
  "user_name": "Jane Doe",
  "user_email": "staff@example.com",
  "current_project": "Project Name"
}
```

**Errors:**
- `404 Not Found` - Staff member not found

### Update Staff Member

```
PUT /staff/{staff_id}
```

Update a staff member.

**Request Body:**

```json
{
  "status": "on_leave",
  "department": "Updated Department",
  "contact_info": "+9876543210"
}
```

**Response:**

Same as Get Staff Member response, with updated values.

**Errors:**
- `403 Forbidden` - Not authorized to update other staff members
- `404 Not Found` - Staff member not found

### Update Staff Location

```
POST /staff/{staff_id}/location
```

Update a staff member's location.

**Request Body:**

```json
{
  "latitude": 37.7749,
  "longitude": -122.4194,
  "accuracy": 10.5,
  "accuracy_level": "HIGH",
  "timestamp": "2025-03-30T14:28:23.382Z",
  "battery_level": 75,
  "connection_status": "ONLINE",
  "speed": 0,
  "heading": 90,
  "altitude": 12,
  "is_moving": false
}
```

**Response:**

Same as Get Staff Member response, with updated location.

**Errors:**
- `403 Forbidden` - Not authorized to update other staff locations
- `404 Not Found` - Staff member not found

### Record Staff Attendance

```
POST /staff/{staff_id}/attendance
```

Record staff attendance.

**Request Body:**

```json
{
  "date": "2025-03-30",
  "check_in": "2025-03-30T09:00:00",
  "check_out": null,
  "status": "present",
  "notes": "On time"
}
```

**Response:**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "staff_id": "550e8400-e29b-41d4-a716-446655440001",
  "date": "2025-03-30",
  "check_in": "2025-03-30T09:00:00",
  "check_out": null,
  "status": "present",
  "location": {
    "latitude": 37.7749,
    "longitude": -122.4194,
    "accuracy": 10.5,
    "accuracy_level": "HIGH",
    "timestamp": "2025-03-30T09:00:00",
    "battery_level": 75
  },
  "notes": "On time"
}
```

**Errors:**
- `403 Forbidden` - Not authorized to record other staff attendance

### Update Attendance

```
PUT /staff/{staff_id}/attendance
```

Update attendance.

**Request Body:**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "date": "2025-03-30",
  "check_in": "2025-03-30T09:00:00",
  "check_out": "2025-03-30T17:00:00",
  "status": "present",
  "notes": "Full day"
}
```

**Response:**

Same as Record Staff Attendance response, with updated values.

**Errors:**
- `403 Forbidden` - Not authorized to update other staff attendance
- `404 Not Found` - Attendance record not found

### Get Attendance History

```
GET /staff/{staff_id}/attendance/history
```

Get staff attendance history.

**Query Parameters:**
- `start_date` (optional) - Filter by start date
- `end_date` (optional) - Filter by end date

**Response:**

```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "staff_id": "550e8400-e29b-41d4-a716-446655440001",
    "date": "2025-03-30",
    "check_in": "2025-03-30T09:00:00",
    "check_out": "2025-03-30T17:00:00",
    "status": "present",
    "location": {
      "latitude": 37.7749,
      "longitude": -122.4194,
      "accuracy": 10.5,
      "accuracy_level": "HIGH",
      "timestamp": "2025-03-30T09:00:00",
      "battery_level": 75
    },
    "notes": "Full day"
  }
]
```

**Errors:**
- `403 Forbidden` - Not authorized to view other staff attendance

### Get Staff Statistics

```
GET /staff/{staff_id}/stats
```

Get comprehensive staff statistics.

**Response:**

```json
{
  "tasks_assigned": 15,
  "tasks_completed": 10,
  "completion_rate": 66.7,
  "average_completion_time": 2.5,
  "field_time": 120.5,
  "attendance_rate": 95.0,
  "active_days": 30,
  "performance_score": 87.5
}
```

**Errors:**
- `403 Forbidden` - Not a project manager or admin
- `404 Not Found` - Staff member not found

### Bulk Assign Staff

```
POST /staff/bulk-assign
```

Assign multiple staff members to a project.

**Request Body:**

```json
{
  "project_id": "550e8400-e29b-41d4-a716-446655440000",
  "staff_ids": [
    "550e8400-e29b-41d4-a716-446655440001",
    "550e8400-e29b-41d4-a716-446655440002"
  ]
}
```

**Response:**

```json
{
  "success": true,
  "assigned_count": 2,
  "failed_count": 0,
  "failures": []
}
```

**Errors:**
- `403 Forbidden` - Not a project manager or admin

## Location API

### Role-Based Permissions

The location tracking system implements the following permission rules:

- **Field Staff** can only:
  - Update their own location
  - See geofences relevant to their assigned projects

- **Project Managers** can only:
  - View locations of field staff assigned to their managed projects
  - Create/update geofences for their projects
  - Receive online/offline status updates for field staff in their projects

- **Admins** can:
  - View all staff locations
  - Access all geofences

### Update Staff Location

```
POST /location/staff/{staff_id}/location
```

Update a staff member's location and check geofence violations.

**Request Body:**

```json
{
  "staff_id": "550e8400-e29b-41d4-a716-446655440000",
  "coordinates": {
    "latitude": 37.7749,
    "longitude": -122.4194
  },
  "metadata": {
    "accuracy": 10.5,
    "accuracy_level": "HIGH",
    "battery_level": 75,
    "connection_status": "ONLINE",
    "speed": 0,
    "heading": 90,
    "altitude": 12,
    "is_moving": false
  },
  "timestamp": "2025-03-30T14:28:23.382Z",
  "project_id": "550e8400-e29b-41d4-a716-446655440001"
}
```

**Response:**

```json
{
  "staff": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "role": "field_staff",
    "department": "Engineering",
    "status": "active"
  },
  "alerts": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440002",
      "geofence_id": "550e8400-e29b-41d4-a716-446655440003",
      "staff_id": "550e8400-e29b-41d4-a716-446655440000",
      "alert_type": "entry",
      "timestamp": "2025-03-30T14:28:23.382Z",
      "coordinates": {
        "latitude": 37.7749,
        "longitude": -122.4194
      },
      "metadata": {}
    }
  ],
  "updated_at": "2025-03-30T14:28:23.382Z"
}
```

**Errors:**
- `403 Forbidden` - Not authorized
- `404 Not Found` - Staff not found

### Create Geofence

```
POST /location/geofences
```

Create a new geofence area.

**Request Body:**

```json
{
  "name": "Work Site A",
  "type": "work_site",
  "description": "Main work location",
  "project_id": "550e8400-e29b-41d4-a716-446655440000",
  "coordinates": {
    "latitude": 37.7749,
    "longitude": -122.4194
  },
  "radius": 100,
  "alert_type": "entry_exit"
}
```

**Response:**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Work Site A",
  "description": "Main work location",
  "type": "work_site",
  "project_id": "550e8400-e29b-41d4-a716-446655440001",
  "coordinates": {
    "latitude": 37.7749,
    "longitude": -122.4194
  },
  "radius": 100,
  "is_active": true,
  "alert_type": "entry_exit",
  "created_at": "2025-03-30T14:28:23.382Z",
  "updated_at": "2025-03-30T14:28:23.382Z",
  "current_occupants": 0
}
```

**Errors:**
- `400 Bad Request` - Invalid input
- `403 Forbidden` - Not a project manager

### List Geofences

```
GET /location/geofences
```

List all geofences with optional filtering.

**Query Parameters:**
- `project_id` (optional) - Filter by project
- `type` (optional) - Filter by type
- `active_only` (optional, default: true) - Show only active geofences
- `skip` (optional) - Pagination offset
- `limit` (optional) - Pagination limit

**Response:**

```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Work Site A",
    "description": "Main work location",
    "type": "work_site",
    "project_id": "550e8400-e29b-41d4-a716-446655440001",
    "coordinates": {
      "latitude": 37.7749,
      "longitude": -122.4194
    },
    "radius": 100,
    "is_active": true,
    "alert_type": "entry_exit",
    "created_at": "2025-03-30T14:28:23.382Z",
    "updated_at": "2025-03-30T14:28:23.382Z",
    "current_occupants": 0
  }
]
```

### Get Staff Geofences

```
GET /location/geofences/staff
```

Get geofences associated with the current staff.

**Response:**

Same as List Geofences response, filtered by staff's projects.

**Errors:**
- `403 Forbidden` - Not a field staff

### Update Geofence

```
PUT /location/geofences/{geofence_id}
```

Update a geofence.

**Request Body:**

```json
{
  "name": "Updated Work Site",
  "description": "Updated description",
  "radius": 150,
  "is_active": true,
  "alert_type": "entry"
}
```

**Response:**

Same as Create Geofence response, with updated values.

**Errors:**
- `403 Forbidden` - Not a project manager
- `404 Not Found` - Geofence not found

### Get Staff Route

```
GET /location/staff/{staff_id}/route
```

Get staff member's route for a specific time period.

**Query Parameters:**
- `start_time` (required) - Start of time period
- `end_time` (required) - End of time period

**Response:**

```json
[
  {
    "timestamp": "2025-03-30T10:00:00.000Z",
    "location": {
      "latitude": 37.7749,
      "longitude": -122.4194
    }
  },
  {
    "timestamp": "2025-03-30T11:00:00.000Z",
    "location": {
      "latitude": 37.7750,
      "longitude": -122.4195
    }
  }
]
```

**Errors:**
- `403 Forbidden` - Not a project manager

## Notifications API

### WebSocket Connection

```
WebSocket /notifications/ws/notifications/{user_id}
```

WebSocket endpoint for real-time notifications.

**Response Events:**
- `notification` - New notification
- `notification_updated` - Notification updated

**Request Events:**
- `ack` - Acknowledge notification

```json
{
  "type": "ack",
  "notification_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

### Create Notification

```
POST /notifications/
```

Create a new notification.

**Request Body:**

```json
{
  "type": "TASK_UPDATE",
  "staff_id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Task Updated",
  "message": "Your task has been updated",
  "priority": "MEDIUM",
  "related_id": "550e8400-e29b-41d4-a716-446655440001",
  "related_type": "TASK"
}
```

**Response:**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "type": "TASK_UPDATE",
  "staff_id": "550e8400-e29b-41d4-a716-446655440001",
  "title": "Task Updated",
  "message": "Your task has been updated",
  "priority": "MEDIUM",
  "read": false,
  "archived": false,
  "related_id": "550e8400-e29b-41d4-a716-446655440002",
  "related_type": "TASK",
  "created_at": "2025-03-30T14:28:23.382Z"
}
```

### Get Notifications

```
GET /notifications/
```

Get notifications for the authenticated user.

**Query Parameters:**
- `unread_only` (optional, default: false) - Show only unread notifications
- `include_archived` (optional, default: false) - Include archived notifications
- `skip` (optional) - Pagination offset
- `limit` (optional) - Pagination limit

**Response:**

```json
{
  "items": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "type": "TASK_UPDATE",
      "staff_id": "550e8400-e29b-41d4-a716-446655440001",
      "title": "Task Updated",
      "message": "Your task has been updated",
      "priority": "MEDIUM",
      "read": false,
      "archived": false,
      "related_id": "550e8400-e29b-41d4-a716-446655440002",
      "related_type": "TASK",
      "created_at": "2025-03-30T14:28:23.382Z"
    }
  ],
  "total": 5,
  "unread_count": 3
}
```

### Update Notification

```
PATCH /notifications/{notification_id}
```

Update a notification (mark as read or archived).

**Request Body:**

```json
{
  "read": true,
  "archived": false
}
```

**Response:**

Same as notification object in Get Notifications response, with updated values.

**Errors:**
- `404 Not Found` - Notification not found

### Mark All Notifications Read

```
POST /notifications/mark-all-read
```

Mark all notifications as read for the authenticated user.

**Response:**

```json
{
  "marked_read": 5
}
```

### Delete Notification

```
DELETE /notifications/{notification_id}
```

Delete a notification.

**Response:**
- `204 No Content` on success

**Errors:**
- `404 Not Found` - Notification not found

## WebSocket API

### Location Tracking

```
WebSocket /ws/map/viewer
```

WebSocket endpoint for real-time location tracking. This endpoint respects role-based permissions:
- Project managers only see field staff from their managed projects
- Field staff can connect to broadcast their location
- When field staff connect, their online status and last known location are immediately broadcast

**Query Parameters:**
- `project_id` (optional) - Filter by project
- `latitude` (optional) - Center latitude
- `longitude` (optional) - Center longitude
- `radius` (optional) - Radius in meters
- `status` (optional) - Filter by status

**Authentication:**
- Pass token as a query parameter: `?token=your_access_token`
- Or in the WebSocket connection headers: `Authorization: Bearer your_access_token`

**Response Events:**

1. Initial Locations:
```json
{
  "type": "initial_locations",
  "locations": [
    {
      "staff_id": "550e8400-e29b-41d4-a716-446655440000",
      "user_id": "550e8400-e29b-41d4-a716-446655440001",
      "name": "John Doe",
      "location": {
        "latitude": 37.7749,
        "longitude": -122.4194,
        "accuracy": 10.5,
        "accuracy_level": "HIGH",
        "battery_level": 75,
        "is_moving": false
      },
      "status": "active",
      "project_id": "550e8400-e29b-41d4-a716-446655440002",
      "updated_at": "2025-03-30T14:28:23.382Z"
    }
  ]
}
```

2. Location Update:
```json
{
  "type": "location_update",
  "staff_id": "550e8400-e29b-41d4-a716-446655440000",
  "location": {
    "latitude": 37.7749,
    "longitude": -122.4194,
    "timestamp": "2025-03-30T14:28:23.382Z",
    "accuracy": 10.5,
    "accuracy_level": "HIGH",
    "battery_level": 75,
    "is_moving": false
  },
  "project_id": "550e8400-e29b-41d4-a716-446655440001",
  "alerts": []
}
```

3. Geofence Alert:
```json
{
  "type": "geofence_alert",
  "alert": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "geofence_id": "550e8400-e29b-41d4-a716-446655440001",
    "staff_id": "550e8400-e29b-41d4-a716-446655440002",
    "alert_type": "entry",
    "timestamp": "2025-03-30T14:28:23.382Z",
    "coordinates": {
      "latitude": 37.7749,
      "longitude": -122.4194
    },
    "metadata": {}
  },
  "timestamp": "2025-03-30T14:28:23.382Z"
}
```

4. Staff Status Update:
```json
{
  "type": "staff_status_update",
  "staff_id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "online", // or "offline"
  "timestamp": "2025-03-30T14:28:23.382Z"
}
```

**Request Events:**

1. Update Filters:
```json
{
  "type": "update_filters",
  "filters": {
    "project_id": "550e8400-e29b-41d4-a716-446655440000",
    "status": "active",
    "center": {
      "latitude": 37.7749,
      "longitude": -122.4194
    },
    "radius": 1000
  }
}
```

2. Location Update (for field staff):
```json
{
  "type": "location_update",
  "location": {
    "latitude": 37.7749,
    "longitude": -122.4194,
    "accuracy": 10.5,
    "accuracy_level": "HIGH",
    "battery_level": 75,
    "connection_status": "ONLINE",
    "speed": 0,
    "heading": 90,
    "altitude": 12,
    "is_moving": false
  },
  "project_id": "550e8400-e29b-41d4-a716-446655440001"
}
```

**Online/Offline Status Tracking:**
- When field staff connect to the WebSocket, their status is automatically set to "online" and broadcast to relevant project managers
- When they disconnect, their status is set to "offline" and broadcast to relevant project managers
- When field staff connect, their last known location is automatically broadcast to project managers

### Staff Location WebSocket

```
WebSocket /ws/location/staff/{staff_id}
```

WebSocket endpoint for tracking a specific staff member's location.

**Response Events:**
Same as `/ws/map/viewer`

**Request Events:**

Location Update:
```json
{
  "type": "location_update",
  "location": {
    "staff_id": "550e8400-e29b-41d4-a716-446655440000",
    "coordinates": {
      "latitude": 37.7749,
      "longitude": -122.4194
    },
    "metadata": {
      "accuracy": 10.5,
      "accuracy_level": "HIGH",
      "battery_level": 75,
      "connection_status": "ONLINE",
      "speed": 0,
      "heading": 90,
      "altitude": 12,
      "is_moving": false
    },
    "timestamp": "2025-03-30T14:28:23.382Z",
    "project_id": "550e8400-e29b-41d4-a716-446655440001"
  }
}
```

### Project Location WebSocket

```
WebSocket /ws/location/project/{project_id}
```

WebSocket endpoint for tracking all staff locations in a project.

**Response Events:**
Same as `/ws/map/viewer`, filtered by project

### Task WebSockets

#### Project Tasks WebSocket

```
WebSocket /ws/tasks/project/{project_id}
```

WebSocket endpoint for real-time updates on all tasks in a project.

**Response Events:**

1. Task Update:
```json
{
  "type": "task_update",
  "task_id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "in_progress",
  "updated_at": "2025-03-30T14:28:23.382Z"
}
```

2. Task Comment:
```json
{
  "type": "task_comment",
  "task_id": "550e8400-e29b-41d4-a716-446655440000",
  "comment": {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "task_id": "550e8400-e29b-41d4-a716-446655440000",
    "user_id": "550e8400-e29b-41d4-a716-446655440002",
    "created_at": "2025-03-30T14:28:23.382Z",
    "user_name": "John Doe",
    "content": "This is a comment"
  }
}
```

**Request Events:**

1. Status Update:
```json
{
  "type": "status_update",
  "task_id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "in_progress"
}
```

2. Comment:
```json
{
  "type": "comment",
  "task_id": "550e8400-e29b-41d4-a716-446655440000",
  "user_id": "550e8400-e29b-41d4-a716-446655440001",
  "content": "This is a comment"
}
```

#### Specific Task WebSocket

```
WebSocket /ws/tasks/{task_id}
```

WebSocket endpoint for real-time updates on a specific task.

**Response Events:**

1. Status Update:
```json
{
  "type": "status_update",
  "status": "in_progress",
  "updated_at": "2025-03-30T14:28:23.382Z"
}
```

2. Comment:
```json
{
  "type": "comment",
  "comment": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "task_id": "550e8400-e29b-41d4-a716-446655440001",
    "user_id": "550e8400-e29b-41d4-a716-446655440002",
    "created_at": "2025-03-30T14:28:23.382Z",
    "user_name": "John Doe",
    "content": "This is a comment"
  }
}
```

3. Assignment:
```json
{
  "type": "assignment",
  "user_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Request Events:**
Same as Project Tasks WebSocket

#### User Tasks WebSocket

```
WebSocket /ws/tasks/user/{user_id}
```

WebSocket endpoint for real-time updates on tasks assigned to a specific user.

**Response Events:**
Task updates, comments, and assignments related to the user's tasks.

**Request Events:**

Acknowledgment:
```json
{
  "type": "ack",
  "task_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

### Notifications WebSocket

```
WebSocket /ws/notifications/{user_id}
```

WebSocket endpoint for real-time notifications.

**Response Events:**

1. New Notification:
```json
{
  "type": "notification",
  "notification": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "type": "TASK_UPDATE",
    "title": "Task Updated",
    "message": "Your task has been updated",
    "staff_id": "550e8400-e29b-41d4-a716-446655440001",
    "priority": "MEDIUM",
    "read": false,
    "archived": false,
    "related_id": "550e8400-e29b-41d4-a716-446655440002",
    "related_type": "TASK",
    "created_at": "2025-03-30T14:28:23.382Z"
  }
}
```

2. Notification Updated:
```json
{
  "type": "notification_updated",
  "notification_id": "550e8400-e29b-41d4-a716-446655440000",
  "updates": {
    "read": true
  }
}
```

**Request Events:**

Notification Acknowledgment:
```json
{
  "type": "ack",
  "notification_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Notification Types:**
- `TASK_UPDATE`: Updates to tasks
- `GEOFENCE_ALERT`: Entry or exit from geofence areas
- `SYSTEM`: System notifications
- `ASSIGNMENT`: Task assignments

## Error Handling

The API uses standard HTTP status codes for error responses. Error responses have the following format:

```json
{
  "error": "Detailed error message"
}
```

### Common Error Codes

- `400 Bad Request` - Invalid input or request parameters
- `401 Unauthorized` - Missing or invalid authentication
- `403 Forbidden` - Not authorized to perform the action
- `404 Not Found` - Resource not found
- `422 Unprocessable Entity` - Validation error
- `500 Internal Server Error` - Server error