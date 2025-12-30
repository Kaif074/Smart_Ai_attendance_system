# AI Attendance System Requirements Document

## 1. Application Overview

### 1.1 Application Name
AI Attendance System

### 1.2 Application Description
A comprehensive web-based intelligent attendance management system for colleges that combines secure role-based authentication with camera-based face recognition technology. The system supports two distinct user roles (Administrator and Student) with separate dashboards and permissions, enabling automated attendance tracking, student management, and comprehensive data access control.

### 1.3 Core Objective
Provide a secure, role-based attendance management platform where administrators can manage students and view all attendance records, while students can register accounts, mark their own attendance via face recognition, and view their personal attendance history.

## 2. User Roles & Access Control

### 2.1 Administrator Role
- Pre-configured immutable account credentials:\n  - Username: admin
  - Password: admin@123
- Full system access privileges:\n  - Manage Students (CRUD operations)
  - View all attendance history with filtering options
  - Access all system features and data
\n### 2.2 Student Role
- Can register for new account via student registration form
- Limited access privileges:
  - Mark own attendance via public Live Attendance widget (no login required)
  - View personal profile information (after login)
  - View personal attendance history only (read-only)
- Cannot access admin panels or other students' data

## 3. Authentication System

### 3.1 Login Page
- Secure login interface with username and password fields
- Sign In button for authentication
- Link to Student Registration form for new accounts
- Prominent Live Attendance button/card accessible without login

### 3.2 Student Registration\n- Registration form for new student accounts with fields:
  - Username
  - Password
  - Full Name
  - Age
  - Branch
  - Section
  - Year
  - Student ID or Registration Number (unique identifier)
- Camera access for capturing face images (5-10 photos automatically)\n- Submit to create account and store face data securely

### 3.3 Access Control Logic
- Redirect users to appropriate dashboard based on role after login
- Enforce strict permission checks on all administrative functions
- Prevent students from accessing admin-only features
\n## 4. Main Features

### 4.1 Live Attendance Widget (Public Access)
- Accessible from login page without authentication
- Function: Capture student attendance for current day/session
- Process flow:
  - Student presses Live Attendance button
  - System prompts for unique identifier (Student ID or Registration Number)
  - Student enters identifier\n  - Camera activates for face recognition
  - System matches face with registered student data
  - Attendance marked if match successful
  - Confirmation message displayed

### 4.2 Administrator Dashboard
\n#### 4.2.1 Manage Students Module
- Full CRUD capabilities:\n  - Create: Add new student with details and face photos
  - Read: View complete student roster\n  - Update: Edit student information and photos
  - Delete: Remove student records
- Student information fields:
  - Full Name
  - Age
  - Branch
  - Section
  - Year
  - Student ID/Registration Number
  - Face embeddings (linked photos)
\n#### 4.2.2 Attendance History Module
- View comprehensive log of all student attendance records
- Filtering options:
  - By date range
  - By student name
  - By branch
  - By section
  - By year
- Export attendance data (CSV/Excel format)
- Display attendance details:\n  - Student name and ID
  - Date and time
  - Attendance status
\n### 4.3 Student Dashboard\n
#### 4.3.1 Profile View
- Display personal information:
  - Name
  - Age
  - Branch
  - Section\n  - Year
  - Student ID\n\n#### 4.3.2 Personal Attendance History
- View own attendance records only (read-only)
- Filter by date range
- Display:\n  - Date
  - Time
  - Attendance status\n\n### 4.4 Face Recognition Attendance System
- Continuous camera scanning for faces
- Automatic face recognition when registered student appears
- Mark student as Present with timestamp
- Save attendance record with:\n  - Date\n  - Time
  - Student details
- Prevent duplicate attendance on the same day
- Handle multiple faces in frame simultaneously
- Display recognition status messages:\n  - 'Face Recognized – Attendance Marked'
  - 'New Face Detected – Please Register'
\n## 5. Technical Requirements

### 5.1 Authentication & Security
- Secure password storage (hashed)\n- Session management for logged-in users
- Role-based access control enforcement
- Secure data storage for face embeddings and personal information
- Require explicit camera permission from users

### 5.2 AI & Recognition
- Implement face recognition AI (browser-based or cloud-supported)
- Store face embeddings securely\n- Real-time face matching with high accuracy
- Handle multiple faces in frame simultaneously
\n### 5.3 Database Schema
- Users table: username, password (hashed), role (admin/student), student_id\n- Students table: student_id, name, age, branch, section, year, face_embeddings
- Attendance table: attendance_id, student_id, date, time, status
- Implement proper relationships and constraints

### 5.4 Responsiveness
- Fully responsive UI compatible with laptop, tablet, and mobile devices
\n## 6. User Interface Design

### 6.1 Design Style
- Clean, college-friendly interface with professional academic aesthetic
- Primary color scheme: Deep blue (#2C5F9E) paired with fresh green (#4CAF50) accents
- Card-based layout with subtle shadows (0 2px 8px rgba(0,0,0,0.1))
- Rounded corners (8px border-radius) for modern appearance
- Clear outlined iconography for intuitive navigation

### 6.2 Login Page Elements
- Centered login card with system logo
- Username and password input fields with icons
- Sign In button (primary blue)
- Link to Student Registration\n- Prominent Live Attendance button/card (green accent)

### 6.3 Dashboard Elements
- Navigation menu with role-appropriate options
- Admin dashboard:\n  - Manage Students button
  - Attendance History button
  - Live camera feed area
- Student dashboard:
  - Profile information card
  - Personal attendance history table
- Status messages and confirmation dialogs
- Real-time recognition feedback

### 6.4 Reference Interface Screenshots
- screenshot.png: Shows the Live Attendance interface with camera feed area
- screenshot-2.png: Shows the login page with authentication form
\n## 7. System Logic Flow

### 7.1 Attendance Marking Process (Live Attendance Widget)
1. Student clicks Live Attendance button on login page
2. System prompts for Student ID/Registration Number
3. Student enters unique identifier
4. System requests camera permission
5. Camera activates and captures face\n6. Face recognition algorithm processes image
7. System matches face against registered student database
8. If match found and identifier matches:\n   - Check if attendance already marked for current day
   - If not marked: Save attendance record with timestamp
   - Display success message
9. If no match or identifier mismatch:
   - Display error message
   - Prompt to try again or register\n
### 7.2 Admin Student Management Flow
1. Admin logs in with credentials (admin/admin@123)
2. Navigates to Manage Students module
3. Can perform:\n   - Add: Fill form with student details, upload photos, save
   - View: Browse student list with search/filter\n   - Edit: Select student, modify details, update\n   - Delete: Select student, confirm deletion, remove record
\n### 7.3 Student Dashboard Access Flow
1. Student logs in with registered credentials
2. System verifies role and redirects to student dashboard
3. Student can:\n   - View profile information
   - Browse personal attendance history
   - Filter records by date\n4. All data is read-only for student role

## 8. Important Constraints
- Administrator account (admin/admin@123) is immutable and cannot be modified
- Students cannot access administrative functions or other students' data
- Attendance cannot be marked without successful face match and valid identifier
- Duplicate attendance entries for same student on same day must be prevented
- Camera permission is required for all face recognition operations
- All personal data and face embeddings must be stored securely
- Role-based access control must be strictly enforced throughout the system