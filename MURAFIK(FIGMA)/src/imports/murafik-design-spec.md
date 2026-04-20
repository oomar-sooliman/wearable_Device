Design a modern, medical-grade UI/UX system for a cloud-based healthcare monitoring application called MURAFIK.

MURAFIK is an IoT Cloud-Based System for Secure Real-Time Monitoring of Chronic Diseases (Diabetes, Epilepsy, Hypertension, Heart conditions). The system collects real-time data from ESP32-based medical sensors (ECG, Heart Rate, SpO2, Temperature, Glucose, Fall Detection) via MQTT and displays it in role-based dashboards.

The application must support four different user roles, and the interface must dynamically change depending on the logged-in user:

Patient

Doctor

Caregiver / Family Member

Administrator

🔐 Authentication & Role-Based Access

Design:

Professional login page

Registration page

Secure authentication flow

Role selection logic (Dashboard auto-adjusts based on role)

Clean medical branding

Trust-building visuals

Style:

Medical-grade color palette (soft blues, greens, white, light gray)

Clear typography

Accessible UI (WCAG friendly)

Minimal and professional

🧑‍⚕️ Doctor Dashboard

Features:

Overview of assigned patients

Real-time vital signs monitoring (ECG live graph, Heart Rate, SpO2, Glucose, Temperature)

Alert panel (Critical / Warning / Normal)

Patient risk indicators

Historical data charts

Search and filter patients

Alert history log

Notification center

Patient profile view

Layout:

Sidebar navigation

Top summary cards

Real-time graph section

Alert status indicators (color-coded)

Clean data tables

🧑‍🦽 Patient Dashboard

Features:

Personal vitals overview

Live ECG simulation graph

Glucose level tracking

Heart rate and oxygen monitoring

Medication reminders

Alert history

Device status (battery, connection)

Emergency button (Call doctor / caregiver)

Design tone:

Reassuring

Simple

Easy to read

Large numbers for vitals

Friendly but professional

👨‍👩‍👧 Caregiver Dashboard

Features:

Monitor one or multiple patients

Real-time vitals summary

Emergency alert notifications

Quick call button

Location (optional placeholder)

Activity and fall detection log

Alert history timeline

Design tone:

Fast readability

Priority alerts visible immediately

Color-coded risk levels

🛠 Administrator Dashboard

Features:

User management (Doctors, Patients, Caregivers)

Assign patients to doctors

System health monitoring

Device management

MQTT topic overview

Alert configuration (threshold settings)

Database status

Logs & analytics

Role permissions management

Layout:

Data tables

System status widgets

Admin control panel style

📊 Real-Time Monitoring Components

Design reusable components for:

Live ECG SVG/Canvas graph

Vital sign cards (with status indicator)

Alert badge system (Critical = Red, Warning = Orange, Normal = Green)

Historical charts

Data logs table

Notification dropdown

Device connection indicator

🎨 UI System Requirements

Responsive design (Desktop first, Tablet secondary)

Component-based design system

Auto layout enabled

Design tokens (colors, spacing, typography)

Medical SaaS style

Clean dashboard aesthetic

Subtle shadows and card-based layout

Single Page Application feel

📱 Additional Screens

Alert History Page

Patient Profile Page

Device Management Page

Settings Page

404 / Empty States

Loading States

Error States

🔮 Design Style Direction

Think:

Healthcare SaaS

IoT Monitoring Platform

Clean data visualization

Modern hospital system

Calm but urgent when necessary

Avoid:

Overly colorful UI

Clutter

Gamified style

Dark theme (unless as optional mode)

Generate:

Full dashboard wireframes

High-fidelity UI

Component library

Design system foundation

Sample interactive flow between roles