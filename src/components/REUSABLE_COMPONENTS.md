# Reusable Components Guide

## Overview
This project now includes reusable components for consistent UI across all pages. These components reduce code duplication and make it easier to maintain a consistent design.

## Available Components

### 1. **PageHeader**
A flexible header component that displays the logo, title, and squadron badge.

**Location:** `src/components/PageHeader.tsx`

**Props:**
```typescript
interface PageHeaderProps {
  title: string;
  centerContent?: React.ReactNode;
  showLogo?: boolean;
  showBadge?: boolean;
  variant?: "default" | "compact";
}
```

**Usage Example:**
```tsx
import PageHeader from "@/components/PageHeader";

// Compact variant (for policy/about pages)
<PageHeader
  title="NO 07 HELICOPTER SQUADRON"
  variant="compact"
/>

// Default variant (for home page with full header)
<PageHeader
  title="ATTENDANCE & TOOL MANAGEMENT"
  variant="default"
/>
```

---

### 2. **NavigationTabs**
A navigation component with dynamic active state detection.

**Location:** `src/components/NavigationTabs.tsx`

**Props:**
```typescript
interface NavigationTabsProps {
  links: NavLink[];
  variant?: "default" | "horizontal" | "minimal";
  className?: string;
}

interface NavLink {
  label: string;
  href: string;
  icon?: React.ReactNode;
}
```

**Usage Example:**
```tsx
import NavigationTabs from "@/components/NavigationTabs";

const navLinks = [
  { label: "POLICY", href: "/policy" },
  { label: "ABOUT US", href: "/about" },
];

<NavigationTabs links={navLinks} variant="minimal" />
```

---

### 3. **Footer**
A customizable footer with links and company information.

**Location:** `src/components/Footer.tsx`

**Props:**
```typescript
interface FooterProps {
  compact?: boolean;
  className?: string;
}
```

**Usage Example:**
```tsx
import Footer from "@/components/Footer";

// Compact footer
<Footer compact={true} />

// Full footer
<Footer />
```

---

### 4. **PageLayout** (Recommended)
A wrapper component that combines header, navigation, content, and footer for a complete page structure.

**Location:** `src/components/PageLayout.tsx`

**Props:**
```typescript
interface PageLayoutProps {
  headerProps?: Omit<PageHeaderProps, "children">;
  navLinks?: NavLink[];
  showFooter?: boolean;
  footerProps?: FooterProps;
  children: React.ReactNode;
  className?: string;
}
```

**Usage Example:**
```tsx
import PageLayout from "@/components/PageLayout";

const navLinks = [
  { label: "HOME", href: "/" },
  { label: "ABOUT", href: "/about" },
];

export default function MyPage() {
  return (
    <PageLayout
      headerProps={{
        title: "My Page Title",
        variant: "compact",
      }}
      navLinks={navLinks}
      showFooter={true}
    >
      {/* Your page content here */}
    </PageLayout>
  );
}
```

---

## Refactoring Guidelines

### For Simple Pages (Like Policy/About)
Use the individual components:

```tsx
"use client";

import PageHeader from "@/components/PageHeader";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function PolicyPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <PageHeader title="SLAF Policy" variant="compact" />
      
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-blue-700 hover:text-blue-900"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Home
        </Link>
      </div>
      
      {/* Page content */}
    </div>
  );
}
```

### For Complex Pages (With Navigation & Footer)
Use PageLayout wrapper:

```tsx
"use client";

import PageLayout from "@/components/PageLayout";

const navLinks = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Reports", href: "/reports" },
];

export default function DashboardPage() {
  return (
    <PageLayout
      headerProps={{ title: "Dashboard", variant: "compact" }}
      navLinks={navLinks}
      showFooter={true}
    >
      {/* Your dashboard content */}
    </PageLayout>
  );
}
```

---

### 5. **SectionHeader**
An internal section header component for use within pages (e.g., dashboard sections, modal headers).

**Location:** `src/components/SectionHeader.tsx`

**Props:**
```typescript
interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  gradient?: string;
  className?: string;
}
```

**Usage Example:**
```tsx
import SectionHeader from "@/components/SectionHeader";
import { UserCheck } from "lucide-react";

<SectionHeader
  title="Attendance Management"
  subtitle="Check in or out to track your work hours"
  icon={<UserCheck className="w-6 h-6 text-white" />}
  gradient="from-blue-600 to-indigo-600"
/>
```

---

### 6. **Card**
A flexible card wrapper for consistent content containers.

**Location:** `src/components/Card.tsx`

**Props:**
```typescript
interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  shadow?: "sm" | "md" | "lg" | "xl";
}
```

**Usage Example:**
```tsx
import Card from "@/components/Card";

<Card hover={true} shadow="lg">
  <div className="p-6">
    {/* Your content */}
  </div>
</Card>
```

---

### 7. **StatCard**
A specialized card for displaying metrics and statistics.

**Location:** `src/components/StatCard.tsx`

**Props:**
```typescript
interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  gradient: string;
  className?: string;
}
```

**Usage Example:**
```tsx
import StatCard from "@/components/StatCard";
import { UserCheck } from "lucide-react";

<StatCard
  title="Total Check-ins"
  value={142}
  icon={<UserCheck className="w-6 h-6 text-white" />}
  gradient="from-blue-500 to-blue-600"
/>
```

---

## Already Refactored Pages
- ✅ `src/app/page.tsx` (Home)
- ✅ `src/app/policy/page.tsx` (Policy)
- ✅ `src/app/about/page.tsx` (About)

## Example: Refactoring a Feature Page

### Before (Duplicated Headers)
```tsx
// CheckInPage.tsx
export default function CheckInPage() {
  return (
    <div>
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6">
        <div className="flex items-center justify-center space-x-3">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
            <UserCheck className="w-6 h-6 text-white" />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-white">
              Attendance Management
            </h1>
            <p className="text-blue-100 text-sm">
              Check in or out to track your work hours
            </p>
          </div>
        </div>
      </div>
      {/* Content */}
    </div>
  );
}
```

### After (Using SectionHeader)
```tsx
import SectionHeader from "@/components/SectionHeader";
import { UserCheck } from "lucide-react";

export default function CheckInPage() {
  return (
    <div>
      <SectionHeader
        title="Attendance Management"
        subtitle="Check in or out to track your work hours"
        icon={<UserCheck className="w-6 h-6 text-white" />}
        gradient="from-blue-600 to-indigo-600"
      />
      {/* Content */}
    </div>
  );
}
```

---

## Example: Using StatCard in Dashboard

```tsx
import StatCard from "@/components/StatCard";
import { BarChart3, UserCheck, Wrench } from "lucide-react";

export default function Dashboard() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <StatCard
        title="Total Check-ins"
        value={142}
        icon={<UserCheck className="w-6 h-6 text-white" />}
        gradient="from-blue-500 to-blue-600"
      />
      
      <StatCard
        title="Tools Available"
        value={89}
        icon={<Wrench className="w-6 h-6 text-white" />}
        gradient="from-orange-500 to-orange-600"
      />

      <StatCard
        title="Active Sessions"
        value={12}
        icon={<BarChart3 className="w-6 h-6 text-white" />}
        gradient="from-purple-500 to-purple-600"
      />
    </div>
  );
}
```

---

## Benefits
1. **Reduced Code Duplication** - Headers are no longer repeated in every page
2. **Consistent Design** - All pages use the same styling and layout
3. **Easier Maintenance** - Update header/footer in one place → affects all pages
4. **Better Performance** - Shared component logic
5. **Flexibility** - Multiple variants for different page types

## Next Steps
- Apply these components to remaining feature pages
- Consider creating additional components for common sections (dashboard headers, modal titles, etc.)
