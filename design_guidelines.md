# Design Guidelines: Real Estate Project Management Tool

## Design Approach

**Selected Framework**: Productivity-focused design inspired by Linear and Notion
**Justification**: Information-dense business tool requiring efficiency, clarity, and professional presentation. Real estate agents need quick access to financial data and resource insights.

**Core Principles**:
- Data clarity over decoration
- Efficient navigation with minimal clicks
- Professional, trustworthy aesthetic
- Responsive tables and charts optimized for desktop workflows

---

## Typography

**Font Stack**: Inter (via Google Fonts CDN)

**Hierarchy**:
- **Page Headers**: text-2xl font-semibold (Dashboard titles, section headers)
- **Card/Panel Headers**: text-lg font-medium (Project names, budget categories)
- **Data Labels**: text-sm font-medium text-gray-700 (Table headers, form labels)
- **Body Text**: text-base (Regular content, descriptions)
- **Data Values**: text-sm tabular-nums (Numbers, currency, percentages)
- **Meta/Secondary**: text-xs text-gray-500 (Timestamps, helper text)

---

## Layout System

**Container Structure**:
- Main dashboard: Full viewport with fixed sidebar (w-64), fluid content area
- Content padding: p-6 for main areas, p-4 for cards/panels
- Card spacing: gap-6 for major sections, gap-4 for related items

**Spacing Primitives** (Tailwind units):
- **Primary scale**: 2, 4, 6, 8 (p-4, mt-6, gap-8)
- **Micro adjustments**: 1, 3 for fine-tuning
- **Generous sections**: 12, 16 for vertical section separation

**Grid System**:
- Dashboard widgets: grid-cols-1 lg:grid-cols-3 (stats cards)
- Data displays: grid-cols-1 lg:grid-cols-2 (budget vs. actual comparison)
- Resource allocation: Single column tables with horizontal scroll on mobile

---

## Component Library

### Navigation
**Sidebar Navigation** (Fixed, dark treatment):
- Logo/brand at top (h-16)
- Navigation items with icons (Heroicons - outline style)
- Active state: subtle border-l indicator
- Sections: Projects, Budgets, Resources, API Docs
- User profile/settings at bottom

**Top Bar**:
- Breadcrumb navigation (text-sm with slash separators)
- Search input (w-80, pill shape)
- Quick actions: Add Project, Notifications, Profile (right-aligned)

### Dashboard Components

**Stat Cards** (3-column grid on desktop):
- Large number display (text-3xl font-bold)
- Label below (text-sm uppercase tracking-wide)
- Trend indicator with icon and percentage
- Subtle border, not heavy shadows

**Data Tables**:
- Zebra striping for rows (even rows with subtle background)
- Sticky header on scroll
- Right-aligned numeric columns
- Row actions menu (three-dot icon, right-aligned)
- Sortable columns with arrow indicators
- Empty states with helpful messaging

**Budget Visualization**:
- Horizontal stacked bar charts showing budget utilization
- Color-coded segments (no specific colors mentioned, but distinct segments)
- Percentage labels inside bars
- Legend below chart
- Donut chart for expense category breakdown

**Resource Allocation Panel**:
- Avatar + name + role in left column
- Project assignments as pills/tags
- Availability percentage or hours remaining
- Visual capacity indicator (progress bar style)

### Forms & Inputs

**Input Fields**:
- Consistent height (h-10)
- Border with focus ring
- Label above input (text-sm font-medium mb-2)
- Helper text below (text-xs)
- Error states with icon and red accent

**Buttons**:
- Primary action: font-medium px-4 py-2
- Secondary: similar sizing with alternate treatment
- Icon + text combinations aligned
- Disabled states clearly indicated

**Select Dropdowns**:
- Custom styled matching input heights
- Chevron icon indicator
- Multi-select with checkbox options

### API Documentation Section

**Documentation Layout**:
- Two-column split: sidebar menu + content area
- Code examples in panels with syntax highlighting placeholder
- Request/Response tabs
- Copy-to-clipboard buttons for code snippets
- Endpoint cards with method badge (GET, POST, PUT, DELETE)
- Parameter tables with type, required/optional, description columns

### Modals & Overlays

**Modal Structure**:
- Centered, max-w-2xl
- Header with title and close X
- Body with scrollable content if needed
- Footer with action buttons (right-aligned)
- Backdrop overlay

**Toast Notifications**:
- Top-right positioned
- Success/error/info variants
- Auto-dismiss with progress bar
- Icon + message + close button

---

## Interactions & Animations

**Minimal Animation Strategy**:
- Smooth transitions on hover states (transition-colors duration-150)
- Fade-in for modals/dropdowns (transition-opacity)
- NO scroll animations, parallax, or decorative motion
- Loading states: simple spinner, skeleton screens for tables

---

## Responsive Behavior

**Breakpoints**:
- Mobile: Collapsible sidebar to hamburger menu
- Tablet (md): 2-column layouts where appropriate
- Desktop (lg+): Full multi-column dashboards

**Mobile Optimizations**:
- Stack stat cards vertically
- Horizontal scroll for wide tables
- Bottom navigation bar for key actions
- Simplified charts (single metric focus)

---

## Images

**No hero images** - This is a dashboard application focused on data and functionality.

**Icon Usage**: Heroicons (outline style) via CDN for:
- Navigation items
- Action buttons
- Empty states
- Status indicators