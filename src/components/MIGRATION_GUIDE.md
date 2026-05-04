# Component Migration Guide

Step-by-step instructions for migrating your feature pages to use the new reusable components.

---

## Phase 1: Simple Pages (Easiest)

### Step 1: Migrate Policy Page
**File:** `src/app/policy/page.tsx`
**Already Done:** ✅ Already using PageHeader

### Step 2: Migrate About Page  
**File:** `src/app/about/page.tsx`
**Already Done:** ✅ Already using PageHeader

---

## Phase 2: Form Pages (Medium Difficulty)

### Step 3: Migrate CheckIn Page
**File:** `src/features/checkin/CheckInPage.tsx`

**Changes Needed:**
```tsx
// BEFORE: Custom button styling
className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100"

// AFTER: Use Button component
<Button variant="primary" size="md">
  Check In
</Button>
```

**Replace:**
- Custom section headers → `<SectionHeader />`
- Form inputs → `<Input />` / `<Select />`
- Custom buttons → `<Button />`
- Loading states → `<LoadingSpinner />`
- Alert messages → `<Alert />`

---

### Step 4: Migrate Training Page
**File:** `src/features/training/TrainingPage.tsx`

**Changes:**
- Replace custom modal → `<Modal />`
- Replace form inputs → `<Input />` / `<Select />`
- Replace buttons → `<Button />`
- Replace status displays → `<Badge />`

---

### Step 5: Migrate Tool Store Page
**File:** `src/features/toolstore/ToolStorePage_new.tsx`

**Changes:**
- Replace modals → `<Modal />`
- Replace form inputs → `<Input />` / `<Select />` / `<Textarea />`
- Replace buttons → `<Button />`
- Replace tables → `<Table />`

---

## Phase 3: Dashboard Pages (Complex)

### Step 6: Migrate Admin Dashboard
**File:** `src/features/admin/AdminDashboard.tsx`

**Major Changes:**
```tsx
// Stat cards - BEFORE: Custom JSX
<div className="bg-white rounded-2xl shadow-lg p-6">
  <div className="flex items-center">
    <div className="w-12 h-12 bg-gradient-to-br ...">
      {icon}
    </div>
    <div>
      <p className="text-sm font-medium">{title}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  </div>
</div>

// AFTER: Use StatCard
<StatCard
  title={title}
  value={value}
  icon={icon}
  gradient="from-blue-500 to-blue-600"
/>
```

**Section Headers - BEFORE: Custom styling**
```tsx
<div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6">
  <div className="flex items-center justify-center space-x-3">
    <div className="w-12 h-12 bg-white/20 rounded-xl">
      {icon}
    </div>
    <div className="text-center">
      <h1 className="text-2xl font-bold text-white">{title}</h1>
      {subtitle && <p className="text-blue-100 text-sm">{subtitle}</p>}
    </div>
  </div>
</div>
```

**AFTER: Use SectionHeader**
```tsx
<SectionHeader
  title={title}
  subtitle={subtitle}
  icon={icon}
  gradient="from-blue-600 to-indigo-600"
/>
```

**Replace:**
- Stat cards → `<StatCard />`
- Section headers → `<SectionHeader />`
- Dialog modals → `<Modal />`
- Alert messages → `<Alert />`
- Tab navigation → `<Tabs />`
- Loading states → `<LoadingSpinner />`

---

## Phase 4: Other Features (As Needed)

### Step 7: Migrate Production Control
**File:** `src/features/production-control/ProductionControl.tsx`

### Step 8: Migrate Crew Chief Control
**File:** `src/features/crew-chief/CrewChiefControl.tsx`

### Step 9: Migrate Duty Desk
**File:** `src/features/duty-desk/DutyJNCODesk.tsx`

### Step 10: Migrate Duty Engineer
**File:** `src/features/duty-engineer/DutyEngineerDashboard.tsx`

---

## Migration Checklist Template

Use this for each page migration:

```
Page: _____________
File: _____________
Status: [ ] Not Started [ ] In Progress [ ] Complete

Required Changes:
- [ ] Replace PageHeader usage
- [ ] Replace buttons
- [ ] Replace inputs  
- [ ] Replace modals
- [ ] Replace alerts
- [ ] Replace tables
- [ ] Replace badges
- [ ] Replace section headers
- [ ] Replace stat cards
- [ ] Replace tabs
- [ ] Replace loading states
- [ ] Replace empty states
- [ ] Test all functionality
- [ ] Fix styling if needed

Notes:
```

---

## Common Migration Patterns

### Pattern 1: Form Input → Input Component

**BEFORE:**
```tsx
<div className="mb-6">
  <label className="block text-sm font-semibold text-gray-700 mb-3">
    Select Personnel
  </label>
  <input
    type="text"
    placeholder="Search..."
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl 
              focus:ring-2 focus:ring-blue-500 focus:border-transparent"
  />
</div>
```

**AFTER:**
```tsx
import Input from "@/components/Input";
import { Search } from "lucide-react";

<Input
  label="Select Personnel"
  placeholder="Search..."
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  icon={<Search className="w-4 h-4" />}
  fullWidth
/>
```

---

### Pattern 2: Custom Button → Button Component

**BEFORE:**
```tsx
<button
  onClick={handleClick}
  className="flex items-center gap-2 px-4 py-2 rounded-lg 
            bg-blue-50 text-blue-600 hover:bg-blue-100 
            font-semibold transition-all duration-200"
>
  <Plus className="w-5 h-5" />
  Add Item
</button>
```

**AFTER:**
```tsx
import Button from "@/components/Button";
import { Plus } from "lucide-react";

<Button
  variant="primary"
  icon={<Plus className="w-5 h-5" />}
  onClick={handleClick}
>
  Add Item
</Button>
```

---

### Pattern 3: Modal Dialog → Modal Component

**BEFORE:**
```tsx
{showModal && (
  <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm">
    <div className="fixed inset-0 flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-2xl w-96">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold">{title}</h2>
          <button onClick={onClose} className="...">×</button>
        </div>
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  </div>
)}
```

**AFTER:**
```tsx
import Modal from "@/components/Modal";

<Modal
  isOpen={showModal}
  onClose={() => setShowModal(false)}
  title={title}
>
  {children}
</Modal>
```

---

### Pattern 4: Custom Badge → Badge Component

**BEFORE:**
```tsx
<span className="px-3 py-1 text-xs font-medium 
              bg-green-100 text-green-800 rounded-full">
  Active
</span>
```

**AFTER:**
```tsx
import Badge from "@/components/Badge";

<Badge variant="success" size="sm">
  Active
</Badge>
```

---

### Pattern 5: Status Cards → ApprovalCard Component

**BEFORE:**
```tsx
<div className="border-2 border-gray-200 rounded-lg p-6">
  <div className="flex justify-between items-start mb-4">
    <div>
      <h3 className="text-lg font-bold">{title}</h3>
      <span className="px-3 py-1 rounded-full text-xs bg-yellow-100">
        Pending
      </span>
    </div>
  </div>
  <div className="flex gap-3">
    <button onClick={() => handleApprove(id)}>Approve</button>
    <button onClick={() => handleReject(id)}>Reject</button>
  </div>
</div>
```

**AFTER:**
```tsx
import ApprovalCard from "@/components/ApprovalCard";

<ApprovalCard
  id={id}
  type="personnel"
  title={title}
  details={[{ label: "Name", value: name }]}
  onApprove={handleApprove}
  onReject={handleReject}
/>
```

---

## Step-by-Step Migration Example

### Example: Migrating a Simple Feature Page

**Original File:** `src/features/test/TestPage.tsx`

```tsx
// BEFORE
"use client";
import { Users, LogOut } from "lucide-react";

export default function TestPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [status, setStatus] = useState("active");

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-black p-4">
        <h1 className="text-2xl font-bold text-white">Test Page</h1>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto py-8 px-4">
        {/* Form */}
        <div className="bg-white rounded-lg p-6 mb-6">
          <h2 className="text-xl font-bold mb-4">Add User</h2>
          
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-2">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>

          <button
            onClick={() => setIsOpen(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Submit
          </button>
        </div>

        {/* Modal */}
        {isOpen && (
          <div className="fixed inset-0 bg-black/60">
            <div className="flex items-center justify-center h-screen">
              <div className="bg-white p-6 rounded-lg">
                <p>Are you sure?</p>
                <button onClick={() => setIsOpen(false)}>Close</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
```

**AFTER Migration:**
```tsx
// AFTER
"use client";
import { useState } from "react";
import { Users } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Card from "@/components/Card";
import Input from "@/components/Input";
import Button from "@/components/Button";
import Modal from "@/components/Modal";

export default function TestPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <PageHeader title="Test Page" variant="compact" />

      {/* Content */}
      <div className="max-w-4xl mx-auto py-8 px-4">
        {/* Form Card */}
        <Card>
          <div className="p-6">
            <h2 className="text-xl font-bold mb-4">Add User</h2>
            
            <Input
              label="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter name"
              fullWidth
            />

            <Button
              variant="primary"
              onClick={() => setIsOpen(true)}
              className="mt-6"
            >
              Submit
            </Button>
          </div>
        </Card>

        {/* Modal */}
        <Modal
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          title="Confirmation"
        >
          <p className="mb-6">Are you sure you want to proceed?</p>
          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={() => setIsOpen(false)}
              fullWidth
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => setIsOpen(false)}
              fullWidth
            >
              Confirm
            </Button>
          </div>
        </Modal>
      </div>
    </div>
  );
}
```

**Changes Summary:**
- ✅ Removed custom CSS classes
- ✅ Used PageHeader instead of custom header
- ✅ Used Card for container
- ✅ Used Input component for form
- ✅ Used Button component
- ✅ Used Modal component
- ✅ Cleaner, more maintainable code

---

## Troubleshooting

### Issue: Button not working
**Solution:** Check if `onClick` handler is passed correctly
```tsx
<Button onClick={() => handleClick()}>Click</Button>
```

### Issue: Input value not updating
**Solution:** Make sure `onChange` is connected to state
```tsx
<Input value={name} onChange={(e) => setName(e.target.value)} />
```

### Issue: Modal not opening
**Solution:** Verify `isOpen` state is being updated
```tsx
<Modal isOpen={showModal} onClose={() => setShowModal(false)}>
```

### Issue: Styling looks different
**Solution:** Check if Tailwind CSS is properly imported
```tsx
// At top of component file
"use client";
```

---

## Performance Tips During Migration

1. **Test incrementally** - Migrate one section at a time
2. **Keep old code** - Comment out instead of deleting
3. **Run tests** - Check functionality after each change
4. **Use git branches** - Create separate branch for each page
5. **Monitor bundle size** - Check if size decreases

---

## Rollback Plan

If something breaks:

```bash
# Revert to previous version
git checkout previous-commit -- filename

# Or use git reset
git reset HEAD~1 filename
```

---

## Success Criteria

After migration, your page should:
- ✅ Look identical or better
- ✅ Have same functionality
- ✅ Use 50-70% less code
- ✅ Be more readable
- ✅ Have better TypeScript support
- ✅ Feel more responsive
- ✅ Have consistent styling

---

## Estimated Time

- Simple page: 15-30 minutes
- Medium page: 30-60 minutes
- Complex page: 1-2 hours
- Dashboard: 2-3 hours

---

Ready to start? Pick a page and begin migration!
