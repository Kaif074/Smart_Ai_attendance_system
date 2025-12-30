# Student Attendance Management System

## System Overview

A comprehensive web-based student attendance management system with strict role-based access control. The system features two distinct user roles (Administrator and Student) with separate dashboards and permissions.

## Key Features

### 🔐 Authentication System
- **Secure Login**: Username and password authentication
- **Fixed Administrator Account**:
  - Username: `admin`
  - Password: `admin@123`
  - Immutable and pre-configured
- **Student Registration**: New students can create their own accounts

### 👨‍💼 Administrator Dashboard & Privileges

**Access**: Restricted to the `admin` user only

**Core Administrative Modules**:

1. **Manage Students**
   - Full CRUD (Create, Read, Update, Delete) capabilities
   - Add students with:
     - Student ID (unique identifier)
     - Full Name
     - Age
     - Branch (e.g., Computer Science)
     - Section (e.g., A, B, C)
     - Year (1-5)
   - Edit existing student records
   - Delete student records
   - View all students in a comprehensive table

2. **Attendance History**
   - View complete attendance log for all students
   - Advanced filtering options:
     - Date range (start date to end date)
     - Branch
     - Year
     - Section
   - Export functionality:
     - CSV format
     - Excel format
   - Comprehensive attendance statistics

### 👨‍🎓 Student-Facing Features

1. **Public Live Attendance Widget** (No Login Required)
   - Prominent "Live Attendance" card on the login page
   - Accessible without authentication
   - **Process**:
     - Click "Live Attendance" button
     - Enter Student ID in the dialog
     - System marks attendance for current day
     - Success confirmation displayed
   - **Validation**:
     - Student ID must exist in system
     - Prevents duplicate attendance on same day
     - Clear error messages for invalid IDs

2. **Student Dashboard** (After Login)
   - **Profile Information**:
     - View personal details (read-only)
     - Student ID, Name, Age, Branch, Section, Year
   - **Personal Attendance History**:
     - View own attendance records
     - Read-only access
     - Attendance statistics:
       - Total days present
       - Attendance rate percentage
       - Status indicator (Good Standing / Below Requirement)
   - **Restrictions**:
     - Cannot access admin panels
     - Cannot manage other students
     - Cannot see other students' attendance
     - Cannot modify attendance records

## Access Control Summary

| Feature | Administrator | Student |
|---------|--------------|---------|
| Login | ✅ (admin/admin@123) | ✅ (own credentials) |
| Register Account | ❌ (pre-configured) | ✅ |
| Mark Attendance (Public) | ✅ | ✅ |
| View Own Profile | ✅ | ✅ |
| View Own Attendance | ✅ | ✅ |
| Manage Students | ✅ | ❌ |
| View All Attendance | ✅ | ❌ |
| Export Attendance | ✅ | ❌ |
| Edit/Delete Records | ✅ | ❌ |

## Database Schema

### Tables

#### 1. **profiles**
```sql
- id (UUID, Primary Key)
- email (TEXT)
- username (TEXT, Unique)
- role (ENUM: 'admin' | 'student')
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

#### 2. **students**
```sql
- id (UUID, Primary Key)
- user_id (UUID, Foreign Key → profiles.id, Nullable)
- student_id (TEXT, Unique, Required)
- full_name (TEXT, Required)
- age (INTEGER, Required)
- branch (TEXT, Required)
- section (TEXT, Required)
- year (INTEGER, Required)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

#### 3. **attendance**
```sql
- id (UUID, Primary Key)
- student_id (UUID, Foreign Key → students.id)
- date (DATE, Required)
- time (TIME, Required)
- created_at (TIMESTAMP)
- UNIQUE CONSTRAINT (student_id, date)
```

### Relationships
- `students.user_id` → `profiles.id` (Optional, for students with accounts)
- `attendance.student_id` → `students.id` (Required)

## User Interface Wireframes

### 1. Login Page

```
┌─────────────────────────────────────────┐
│                                         │
│  ┌───────────────────────────────────┐  │
│  │  📷 Live Attendance               │  │
│  │  Mark your attendance now      →  │  │
│  └───────────────────────────────────┘  │
│                                         │
│  ┌───────────────────────────────────┐  │
│  │   🎓 Welcome Back                 │  │
│  │                                   │  │
│  │   Username: [____________]        │  │
│  │   Password: [____________]        │  │
│  │                                   │  │
│  │   [      Sign In      ]           │  │
│  │                                   │  │
│  │   Don't have an account? Sign Up  │  │
│  └───────────────────────────────────┘  │
│                                         │
└─────────────────────────────────────────┘
```

### 2. Admin Dashboard - Manage Students

```
┌─────────────────────────────────────────────────────────┐
│  Manage Students                    [+ Add Student]     │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌───────────────────────────────────────────────────┐ │
│  │ Student ID │ Name │ Age │ Branch │ Section │ Year │ │
│  ├───────────────────────────────────────────────────┤ │
│  │ STU001     │ John │ 20  │ CS     │ A       │ 2    │ │
│  │ STU002     │ Jane │ 19  │ IT     │ B       │ 1    │ │
│  │ ...                                               │ │
│  └───────────────────────────────────────────────────┘ │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### 3. Admin Dashboard - Attendance History

```
┌─────────────────────────────────────────────────────────┐
│  Attendance History    [Export CSV] [Export Excel]      │
├─────────────────────────────────────────────────────────┤
│  Filters:                                               │
│  Start Date: [____] End Date: [____]                    │
│  Branch: [All ▼] Year: [All ▼] Section: [All ▼]        │
├─────────────────────────────────────────────────────────┤
│  ┌───────────────────────────────────────────────────┐ │
│  │ Date       │ Time  │ Student │ Branch │ Status   │ │
│  ├───────────────────────────────────────────────────┤ │
│  │ 2025-12-30 │ 09:15 │ John    │ CS     │ Present  │ │
│  │ 2025-12-30 │ 09:20 │ Jane    │ IT     │ Present  │ │
│  │ ...                                               │ │
│  └───────────────────────────────────────────────────┘ │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### 4. Student Dashboard

```
┌─────────────────────────────────────────────────────────┐
│  My Dashboard                                           │
├─────────────────────────────────────────────────────────┤
│  Profile Information                                    │
│  ┌─────────────────────────────────────────────────┐   │
│  │ Name: John Doe          Student ID: STU001      │   │
│  │ Age: 20                 Branch: Computer Science│   │
│  │ Section: A              Year: 2                 │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  Attendance Statistics                                  │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐               │
│  │ Total    │ │ Rate     │ │ Status   │               │
│  │ 25 days  │ │ 83%      │ │ Good ✓   │               │
│  └──────────┘ └──────────┘ └──────────┘               │
│                                                         │
│  My Attendance History (Read-Only)                      │
│  ┌─────────────────────────────────────────────────┐   │
│  │ Date       │ Time  │ Status                     │   │
│  ├─────────────────────────────────────────────────┤   │
│  │ 2025-12-30 │ 09:15 │ Present ✓                  │   │
│  │ 2025-12-29 │ 09:10 │ Present ✓                  │   │
│  │ ...                                             │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

## Attendance Marking Process Logic Flow

### Public Attendance Marking (No Login Required)

```
┌─────────────────────────────────────────────────────────┐
│                    START                                │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│  User clicks "Live Attendance" on login page            │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│  Dialog opens: "Enter your Student ID"                  │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│  User enters Student ID (e.g., "STU001")                │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│  System validates Student ID                            │
└────────────────────┬────────────────────────────────────┘
                     │
         ┌───────────┴───────────┐
         │                       │
         ▼                       ▼
    [Invalid]               [Valid]
         │                       │
         ▼                       ▼
┌─────────────────┐   ┌─────────────────────────────────┐
│ Show Error:     │   │ Check if already marked today   │
│ "Student not    │   └────────────┬────────────────────┘
│  found"         │                │
└─────────────────┘    ┌───────────┴───────────┐
                       │                       │
                       ▼                       ▼
                  [Already Marked]        [Not Marked]
                       │                       │
                       ▼                       ▼
            ┌─────────────────┐   ┌─────────────────────┐
            │ Show Error:     │   │ Mark attendance:    │
            │ "Already marked │   │ - Save date         │
            │  for today"     │   │ - Save time         │
            └─────────────────┘   │ - Link to student   │
                                  └──────────┬──────────┘
                                             │
                                             ▼
                                  ┌─────────────────────┐
                                  │ Show Success:       │
                                  │ "Attendance Marked  │
                                  │  Successfully!"     │
                                  └──────────┬──────────┘
                                             │
                                             ▼
                                  ┌─────────────────────┐
                                  │ Close dialog after  │
                                  │ 2 seconds           │
                                  └──────────┬──────────┘
                                             │
                                             ▼
                                        [END]
```

### Key Validation Rules

1. **Student ID Validation**:
   - Must exist in the students table
   - Case-sensitive matching

2. **Duplicate Prevention**:
   - Check attendance table for (student_id, date) combination
   - Only one attendance record per student per day

3. **Timestamp Recording**:
   - Date: Current date (YYYY-MM-DD)
   - Time: Current time (HH:MM:SS)

4. **Error Handling**:
   - Invalid Student ID → "Student not found"
   - Already marked → "Attendance already marked for today"
   - System error → "Failed to mark attendance"

## Technical Stack

- **Frontend**: React + TypeScript + Vite
- **UI Framework**: shadcn/ui + Tailwind CSS
- **Backend**: Supabase (Authentication, Database, Storage)
- **Database**: PostgreSQL with Row Level Security
- **Authentication**: Username/Password via Supabase Auth

## Security Features

- **Row Level Security (RLS)**: Database policies ensure users can only access authorized data
- **Role-based Access Control**: Admin and Student roles with different permissions
- **Fixed Admin Account**: Immutable administrator credentials
- **Secure Authentication**: Password hashing via Supabase
- **Input Validation**: All user inputs are validated before processing

## Getting Started

### Administrator First Login

1. Navigate to the login page
2. Enter credentials:
   - Username: `admin`
   - Password: `admin@123`
3. Access admin dashboard with full system privileges

### Student Registration

1. Go to login page
2. Click "Sign Up"
3. Enter desired username and password
4. After registration, students need to be added to the students table by admin with their Student ID

### Marking Attendance (Public)

1. On login page, click "Live Attendance" card
2. Enter your Student ID
3. Click "Mark Attendance"
4. Receive confirmation

### Student Dashboard Access

1. Login with student credentials
2. View personal profile and attendance history
3. Check attendance statistics and status

## System Design Highlights

### Color Scheme
- **Primary**: Deep Blue (#2C5F9E) - Professional and trustworthy
- **Accent**: Fresh Green (#4CAF50) - Energetic and positive
- **Design**: Clean, card-based layout with subtle shadows

### Responsive Design
- Fully responsive UI compatible with desktop, tablet, and mobile devices
- Adaptive navigation (sidebar on desktop, hamburger menu on mobile)

### User Experience
- Clear visual hierarchy
- Intuitive navigation
- Immediate feedback for all actions
- Error messages are user-friendly and actionable

## Important Notes

1. **Fixed Admin Account**: The admin account (admin/admin@123) is pre-configured and cannot be changed through the UI
2. **Student ID Requirement**: Students must have a Student ID assigned by admin to mark attendance
3. **One Attendance Per Day**: System prevents duplicate attendance marking on the same day
4. **Read-Only Student Access**: Students can only view their own data, cannot modify anything
5. **Public Attendance**: Anyone can mark attendance using a valid Student ID without logging in

---

© 2025 Student Attendance Management System. All rights reserved.
