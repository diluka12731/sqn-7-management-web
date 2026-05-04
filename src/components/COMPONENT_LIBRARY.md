# Complete Component Library Guide

## Overview

This guide covers all reusable components created for your attendance and tool management system. These components are designed to eliminate code duplication and ensure consistency across your application.

---

## Layout Components

### PageHeader
[View component](./PageHeader.tsx)

**Description:** Full page header with logo, title, and squadron badge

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

**Usage:**
```tsx
import PageHeader from "@/components/PageHeader";

<PageHeader title="Dashboard" variant="compact" />
```

---

### PageLayout
[View component](./PageLayout.tsx)

**Description:** Complete page wrapper combining header, navigation, content, and footer

**Props:**
```typescript
interface PageLayoutProps {
  headerProps?: PageHeaderProps;
  navLinks?: NavLink[];
  showFooter?: boolean;
  footerProps?: FooterProps;
  children: React.ReactNode;
  className?: string;
}
```

**Usage:**
```tsx
import PageLayout from "@/components/PageLayout";

<PageLayout
  headerProps={{ title: "Dashboard" }}
  navLinks={[{ label: "Home", href: "/" }]}
  showFooter={true}
>
  {/* Content */}
</PageLayout>
```

---

### NavigationTabs
[View component](./NavigationTabs.tsx)

**Description:** Smart navigation with active state detection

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

**Usage:**
```tsx
import NavigationTabs from "@/components/NavigationTabs";

<NavigationTabs
  links={[
    { label: "Home", href: "/" },
    { label: "Dashboard", href: "/dashboard" }
  ]}
  variant="minimal"
/>
```

---

### Footer
[View component](./Footer.tsx)

**Description:** Customizable footer with links and information

**Props:**
```typescript
interface FooterProps {
  compact?: boolean;
  className?: string;
}
```

**Usage:**
```tsx
import Footer from "@/components/Footer";

<Footer compact={true} />
```

---

## Card & Container Components

### Card
[View component](./Card.tsx)

**Description:** Flexible card wrapper for consistent content containers

**Props:**
```typescript
interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  shadow?: "sm" | "md" | "lg" | "xl";
}
```

**Usage:**
```tsx
import Card from "@/components/Card";

<Card hover={true} shadow="lg">
  <div className="p-6">Content</div>
</Card>
```

---

### StatCard
[View component](./StatCard.tsx)

**Description:** Specialized card for displaying metrics and statistics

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

**Usage:**
```tsx
import StatCard from "@/components/StatCard";
import { Users } from "lucide-react";

<StatCard
  title="Total Users"
  value={142}
  icon={<Users className="w-6 h-6 text-white" />}
  gradient="from-blue-500 to-blue-600"
/>
```

---

### SectionHeader
[View component](./SectionHeader.tsx)

**Description:** Section header component for internal page sections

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

**Usage:**
```tsx
import SectionHeader from "@/components/SectionHeader";

<SectionHeader
  title="Personnel List"
  subtitle="Manage squadron personnel"
  icon={<Users className="w-6 h-6 text-white" />}
/>
```

---

### ApprovalCard
[View component](./ApprovalCard.tsx)

**Description:** Card component for displaying approval requests

**Props:**
```typescript
interface ApprovalCardProps {
  id: string;
  type: "personnel" | "tool" | "training";
  title: string;
  description?: string;
  details: Array<{ label: string; value: string }>;
  status?: "pending" | "approved" | "rejected";
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  loading?: boolean;
  className?: string;
}
```

**Usage:**
```tsx
import ApprovalCard from "@/components/ApprovalCard";

<ApprovalCard
  id="1"
  type="personnel"
  title="New Personnel Addition"
  details={[
    { label: "Name", value: "John Doe" },
    { label: "Rank", value: "Pilot" }
  ]}
  onApprove={(id) => handleApprove(id)}
  onReject={(id) => handleReject(id)}
/>
```

---

## Form Components

### Button
[View component](./Button.tsx)

**Description:** Reusable button component with multiple variants

**Props:**
```typescript
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "success" | "warning";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  icon?: React.ReactNode;
  fullWidth?: boolean;
  disabled?: boolean;
}
```

**Usage:**
```tsx
import Button from "@/components/Button";
import { Plus } from "lucide-react";

<Button
  variant="primary"
  size="md"
  icon={<Plus className="w-4 h-4" />}
  onClick={() => handleAdd()}
>
  Add Item
</Button>

<Button variant="danger" loading={isLoading}>
  Delete
</Button>
```

---

### Input
[View component](./Input.tsx)

**Description:** Text input component with validation

**Props:**
```typescript
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  helperText?: string;
  fullWidth?: boolean;
}
```

**Usage:**
```tsx
import Input from "@/components/Input";
import { Mail } from "lucide-react";

<Input
  label="Email"
  type="email"
  placeholder="user@example.com"
  icon={<Mail className="w-4 h-4" />}
  error={emailError}
  onChange={(e) => setEmail(e.target.value)}
/>
```

---

### Textarea
[View component](./Textarea.tsx)

**Description:** Textarea component with validation

**Props:**
```typescript
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  fullWidth?: boolean;
  rows?: number;
}
```

**Usage:**
```tsx
import Textarea from "@/components/Textarea";

<Textarea
  label="Comments"
  placeholder="Enter your comments..."
  rows={4}
  onChange={(e) => setComments(e.target.value)}
/>
```

---

### Select
[View component](./Select.tsx)

**Description:** Dropdown select component with search capability

**Props:**
```typescript
interface SelectProps {
  label?: string;
  options: SelectOption[];
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  searchable?: boolean;
  error?: string;
  fullWidth?: boolean;
  disabled?: boolean;
}

interface SelectOption {
  label: string;
  value: string;
  icon?: React.ReactNode;
}
```

**Usage:**
```tsx
import Select from "@/components/Select";

<Select
  label="Department"
  options={[
    { label: "Engineering", value: "eng" },
    { label: "Administration", value: "admin" }
  ]}
  value={department}
  onChange={(value) => setDepartment(value)}
  searchable={true}
/>
```

---

## Modals & Dialogs

### Modal
[View component](./Modal.tsx)

**Description:** Reusable modal dialog component

**Props:**
```typescript
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}
```

**Usage:**
```tsx
import Modal from "@/components/Modal";

<Modal
  isOpen={showModal}
  onClose={() => setShowModal(false)}
  title="Confirm Action"
  subtitle="Are you sure?"
  size="md"
>
  <p>This action cannot be undone.</p>
  <div className="mt-6 flex gap-3">
    <button>Cancel</button>
    <button>Confirm</button>
  </div>
</Modal>
```

---

## Data Display Components

### Table
[View component](./Table.tsx)

**Description:** Reusable data table with sorting and interactions

**Props:**
```typescript
interface TableProps {
  columns: Array<{
    key: string;
    label: string;
    width?: string;
    align?: "left" | "center" | "right";
  }>;
  data: Array<Record<string, any>>;
  onRowClick?: (row: Record<string, any>, rowIdx: number) => void;
  loading?: boolean;
  emptyMessage?: string;
  striped?: boolean;
  hover?: boolean;
  className?: string;
}
```

**Usage:**
```tsx
import Table from "@/components/Table";

<Table
  columns={[
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "status", label: "Status", align: "center" }
  ]}
  data={[
    { name: "John", email: "john@example.com", status: "Active" }
  ]}
  onRowClick={() => {}}
/>
```

---

### Badge
[View component](./Badge.tsx)

**Description:** Status indicator badges

**Props:**
```typescript
interface BadgeProps {
  variant?: "default" | "success" | "danger" | "warning" | "info";
  size?: "sm" | "md" | "lg";
  icon?: boolean;
  icon2?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  animate?: boolean;
}
```

**Usage:**
```tsx
import Badge from "@/components/Badge";

<Badge variant="success" animate={false}>
  Active
</Badge>

<Badge variant="danger" size="sm">
  Inactive
</Badge>
```

---

## Navigation Components

### Tabs
[View component](./Tabs.tsx)

**Description:** Tab navigation component with multiple variants

**Props:**
```typescript
interface TabsProps {
  tabs: Array<{
    label: string;
    id: string;
    icon?: React.ReactNode;
  }>;
  activeTab: string;
  onTabChange: (tabId: string) => void;
  variant?: "default" | "pills" | "underline";
  className?: string;
}
```

**Usage:**
```tsx
import Tabs from "@/components/Tabs";
import { Users, Wrench } from "lucide-react";

const [activeTab, setActiveTab] = useState("personnel");

<Tabs
  tabs={[
    { id: "personnel", label: "Personnel", icon: <Users /> },
    { id: "tools", label: "Tools", icon: <Wrench /> }
  ]}
  activeTab={activeTab}
  onTabChange={setActiveTab}
  variant="pills"
/>
```

---

## Feedback Components

### Alert
[View component](./Alert.tsx)

**Description:** Alert messages for user feedback

**Props:**
```typescript
interface AlertProps {
  type?: "success" | "error" | "warning" | "info";
  title?: string;
  message: string;
  dismissible?: boolean;
  onDismiss?: () => void;
  className?: string;
}
```

**Usage:**
```tsx
import Alert from "@/components/Alert";

<Alert
  type="success"
  title="Success!"
  message="Report has been generated."
  dismissible={true}
/>

<Alert
  type="error"
  title="Error"
  message="Failed to save changes."
/>
```

---

### LoadingSpinner
[View component](./LoadingSpinner.tsx)

**Description:** Loading indicator component

**Props:**
```typescript
interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  text?: string;
  fullScreen?: boolean;
}
```

**Usage:**
```tsx
import LoadingSpinner from "@/components/LoadingSpinner";

<LoadingSpinner size="md" text="Loading..." />

<LoadingSpinner fullScreen={true} />
```

---

### EmptyState
[View component](./EmptyState.tsx)

**Description:** Empty state display when no data available

**Props:**
```typescript
interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}
```

**Usage:**
```tsx
import EmptyState from "@/components/EmptyState";
import { Package } from "lucide-react";

<EmptyState
  icon={<Package className="w-16 h-16" />}
  title="No Tools Found"
  description="Start by adding your first tool to the system."
  action={{
    label: "Add Tool",
    onClick: () => handleAddTool()
  }}
/>
```

---

## Other Components

### Avatar
[View component](./Avatar.tsx)

**Description:** User avatar display with online status

**Props:**
```typescript
interface AvatarProps {
  src?: string;
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
  status?: "online" | "offline" | "away";
  className?: string;
}
```

**Usage:**
```tsx
import Avatar from "@/components/Avatar";

<Avatar
  name="John Doe"
  size="md"
  status="online"
/>

<Avatar
  src="/path/to/photo.jpg"
  name="Jane Doe"
  size="lg"
/>
```

---

## Complete Example

Here's a complete page example using multiple components:

```tsx
"use client";

import React, { useState } from "react";
import PageLayout from "@/components/PageLayout";
import SectionHeader from "@/components/SectionHeader";
import Card from "@/components/Card";
import StatCard from "@/components/StatCard";
import Table from "@/components/Table";
import Button from "@/components/Button";
import Modal from "@/components/Modal";
import Input from "@/components/Input";
import Alert from "@/components/Alert";
import { Users, Plus } from "lucide-react";

export default function DashboardPage() {
  const [showModal, setShowModal] = useState(false);
  const [alert, setAlert] = useState(null);

  const handleAddUser = () => {
    setShowModal(false);
    setAlert({
      type: "success",
      title: "Success",
      message: "User added successfully!"
    });
  };

  const tableData = [
    { name: "John Doe", email: "john@example.com", status: "Active" },
    { name: "Jane Smith", email: "jane@example.com", status: "Active" }
  ];

  return (
    <PageLayout
      headerProps={{ title: "Dashboard" }}
      navLinks={[
        { label: "Home", href: "/" },
        { label: "Dashboard", href: "/dashboard" }
      ]}
      showFooter={true}
    >
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {alert && (
          <Alert
            type={alert.type}
            title={alert.title}
            message={alert.message}
            onDismiss={() => setAlert(null)}
          />
        )}

        {/* Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard
            title="Total Users"
            value={142}
            icon={<Users className="w-6 h-6 text-white" />}
            gradient="from-blue-500 to-blue-600"
          />
        </div>

        {/* Data Table */}
        <Card>
          <SectionHeader
            title="Personnel"
            icon={<Users className="w-6 h-6 text-white" />}
          />
          <div className="p-6">
            <Button
              variant="primary"
              icon={<Plus className="w-4 h-4" />}
              onClick={() => setShowModal(true)}
              className="mb-6"
            >
              Add User
            </Button>
            <Table
              columns={[
                { key: "name", label: "Name" },
                { key: "email", label: "Email" },
                { key: "status", label: "Status", align: "center" }
              ]}
              data={tableData}
            />
          </div>
        </Card>

        {/* Modal */}
        <Modal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          title="Add New User"
          size="md"
        >
          <div className="space-y-4">
            <Input
              label="Name"
              placeholder="Enter user name"
              fullWidth
            />
            <Input
              label="Email"
              type="email"
              placeholder="Enter email address"
              fullWidth
            />
            <div className="flex gap-3 pt-4">
              <Button
                variant="secondary"
                fullWidth
                onClick={() => setShowModal(false)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                fullWidth
                onClick={handleAddUser}
              >
                Add User
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </PageLayout>
  );
}
```

---

## Best Practices

1. **Import what you need** - Only import the components your page uses
2. **Use consistent spacing** - Use Tailwind's spacing utilities for consistency
3. **Leverage variants** - Use component variants (primary, danger, etc.) instead of custom styling
4. **Accessible** - All components follow accessibility best practices
5. **Responsive** - Components adapt to different screen sizes
6. **Type-safe** - Full TypeScript support for all components

---

## Migration Guide

When replacing old code with new components:

### Before (Duplicated Code)
```tsx
<button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
  Click Me
</button>

<div style={{ border: "1px solid #e5e7eb", borderRadius: "8px", padding: "16px" }}>
  Content
</div>
```

### After (Using Components)
```tsx
<Button variant="primary" onClick={handleClick}>
  Click Me
</Button>

<Card>
  Content
</Card>
```

---

## Component Status

- ✅ PageHeader - Complete & in use
- ✅ NavigationTabs - Complete & in use
- ✅ Footer - Complete & in use
- ✅ PageLayout - Complete & in use
- ✅ Card - Complete
- ✅ StatCard - Complete
- ✅ SectionHeader - Complete
- ✅ Button - Complete
- ✅ Input - Complete
- ✅ Textarea - Complete
- ✅ Select - Complete
- ✅ Modal - Complete
- ✅ Table - Complete
- ✅ Badge - Complete
- ✅ Tabs - Complete
- ✅ Alert - Complete
- ✅ LoadingSpinner - Complete
- ✅ EmptyState - Complete
- ✅ Avatar - Complete
- ✅ ApprovalCard - Complete

---

## Next Steps

1. Start using these components in new feature pages
2. Gradually refactor existing pages to use these components
3. Track component adoption in the codebase
4. Add additional components as needed
