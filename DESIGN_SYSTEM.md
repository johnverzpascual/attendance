# Mnemosyne Design System

## Overview
This document outlines the comprehensive design system for the Mnemosyne QR Attendance System. All components, pages, and UI elements follow these consistent patterns for a cohesive user experience.

## Color Palette

### Primary Colors
- **Navy Blue (Primary)**: `#0B3060` - Main brand color used for navigation, buttons, and primary actions
- **Gold (Secondary)**: `#F7B34C` - Accent color for highlights, active states, and important UI elements

### Semantic Colors
- **Success**: `#16A34A` - Green for successful operations, present status
- **Warning**: `#F59E0B` - Amber for warnings, pending states, late status
- **Danger**: `#DC2626` - Red for errors, absent status, destructive actions
- **Info**: `#3B82F6` - Blue for informational messages

### Neutral Scale
- **Gray 50-900**: Used for text, borders, and backgrounds
- **Background**: `#F3F4F6` - Light gray for page backgrounds
- **Foreground**: `#1F2937` - Dark gray for primary text

## Typography

### Font Families
- **UI Text**: Inter - Used for all interface elements, body text, and controls
- **Branding**: Playfair Display - Used in the Logo component only

### Typography Scale
```css
--text-xs: 0.75rem (12px)
--text-sm: 0.875rem (14px)
--text-base: 1rem (16px)
--text-lg: 1.125rem (18px)
--text-xl: 1.25rem (20px)
--text-2xl: 1.5rem (24px)
--text-3xl: 1.875rem (30px)
--text-4xl: 2.25rem (36px)
```

## Spacing System

### Spacing Scale
```css
--space-xs: 0.25rem (4px)
--space-sm: 0.5rem (8px)
--space-md: 1rem (16px)
--space-lg: 1.5rem (24px)
--space-xl: 2rem (32px)
--space-2xl: 3rem (48px)
--space-3xl: 4rem (64px)
```

## Shadow System

### Elevation Levels
- **sm**: Subtle shadow for slight elevation
- **base**: Standard card shadow
- **md**: Medium elevation for interactive elements
- **lg**: High elevation for modals and popovers
- **xl**: Extra high for floating elements
- **2xl**: Maximum elevation for critical overlays

## Component Library

### Cards

**Card Component** - Base container with variants:
- `default`: White background with subtle border
- `elevated`: White background with shadow
- `bordered`: White with emphasized border
- `accent`: Gradient background from primary/secondary

**Usage:**
```tsx
<Card 
  title="Card Title" 
  icon={<Icon />} 
  variant="elevated"
  padding="md"
  headerActions={<button>Action</button>}
>
  Content
</Card>
```

### StatCard

**Purpose**: Display key metrics and statistics
**Variants**: default, primary, success, warning, danger, info

**Usage:**
```tsx
<StatCard
  title="Total Employees"
  value={150}
  icon={Users}
  variant="primary"
  subtitle="Active today"
  trend={{ value: 5, isPositive: true }}
/>
```

### StatusBadge

**Purpose**: Show status indicators with color coding
**Statuses**: present, late, absent, day-off, on-leave, pending, approved, rejected, no-schedule
**Sizes**: sm, md, lg

**Usage:**
```tsx
<StatusBadge status="present" size="md" />
```

### PageHeader

**Purpose**: Consistent page headers with breadcrumbs and actions

**Usage:**
```tsx
<PageHeader
  title="Dashboard"
  subtitle="Overview of your attendance"
  icon={LayoutDashboard}
  breadcrumbs={[
    { label: 'Home', href: '/' },
    { label: 'Dashboard' }
  ]}
  actions={<Button>Action</Button>}
/>
```

### FormInput

**Purpose**: Consistent form inputs with icons, labels, and validation

**Usage:**
```tsx
<FormInput
  label="Email"
  icon={Mail}
  type="email"
  placeholder="Enter your email"
  helperText="We'll never share your email"
  error="Invalid email format"
  required
/>
```

### AuthLayout

**Purpose**: Consistent authentication page layout for all login screens

**Usage:**
```tsx
<AuthLayout
  title="Employee Portal"
  subtitle="Sign in to access your dashboard"
  icon={Users}
>
  {/* Form content */}
</AuthLayout>
```

### EmptyState

**Purpose**: Consistent empty states for lists and data

**Usage:**
```tsx
<EmptyState
  icon={Users}
  title="No employees found"
  description="Get started by adding your first employee"
  action={{
    label: "Add Employee",
    onClick: () => navigate('/register')
  }}
/>
```

### LoadingSpinner

**Purpose**: Consistent loading states

**Usage:**
```tsx
<LoadingSpinner size="md" text="Loading..." fullScreen />
```

## Layout Components

### Sidebar
- Fixed width: 256px (64 in Tailwind)
- Gradient background from primary to primary-dark
- Active state: white/15 background with secondary text
- Hover state: white/10 background
- Mobile: Slide-in drawer with overlay

### Header
- Fixed height: 64px (16 in Tailwind)
- Gradient background from primary to primary-dark
- Notification badges with count
- User profile dropdown with avatar
- Consistent across all portals

## Design Patterns

### Buttons
Use the `Button` component from `ui/button.tsx` with these variants:
- `default`: Primary navy blue
- `secondary`: Gold accent color
- `outline`: Bordered without background
- `destructive`: Red for dangerous actions
- `ghost`: Transparent with hover effect

### Form Layouts
1. Use consistent spacing (space-y-5 for form fields)
2. Labels above inputs with consistent styling
3. Helper text below inputs for guidance
4. Error messages in red with icon
5. Required fields marked with asterisk

### Card Layouts
1. Consistent padding (p-6 for content)
2. Card titles with icons in header
3. Border-b separator between header and content
4. Hover effects for interactive cards

### Login Pages
All login pages use the AuthLayout component with:
1. Centered card on gradient background
2. Decorative background elements
3. Logo and portal icon
4. Form with FormInput components
5. Footer with copyright
6. Back button to home

### Dashboard Pages
1. PageHeader at top
2. StatCards in grid layout
3. Data cards below stats
4. Consistent spacing and padding
5. Responsive grid layouts

## Responsive Design

### Breakpoints
- **Mobile**: < 640px
- **Tablet**: 640px - 1024px  
- **Desktop**: > 1024px

### Mobile Considerations
- Sidebar becomes drawer
- Stats stack vertically
- Table columns reduced
- Touch-friendly button sizes (min 44x44px)

## Accessibility

### Color Contrast
- All text meets WCAG AA standards (4.5:1 for normal text)
- Interactive elements have sufficient contrast
- Status colors remain distinguishable for color-blind users

### Focus States
- Visible focus rings on all interactive elements
- Consistent ring color (primary)
- Skip navigation links where appropriate

### ARIA Labels
- Icons include sr-only text
- Form inputs properly labeled
- Interactive elements have roles

## Best Practices

### Do's
✅ Use CSS variables for colors  
✅ Follow the spacing scale  
✅ Use provided components  
✅ Maintain consistent padding/margins  
✅ Test on mobile devices  
✅ Use semantic HTML  

### Don'ts
❌ Hardcode color values  
❌ Create custom spacing  
❌ Mix design patterns  
❌ Skip responsive testing  
❌ Ignore accessibility  
❌ Redefine component styles inline  

## Implementation Notes

### CSS Variables
All design tokens are defined in `/src/styles/theme.css` as CSS variables. Always use these variables instead of hardcoded values.

### Component Organization
```
/src/app/components/
  ├── AuthLayout.tsx        # Login page wrapper
  ├── Card.tsx              # Base card component
  ├── StatCard.tsx          # Metric display
  ├── PageHeader.tsx        # Page title header
  ├── FormInput.tsx         # Form input field
  ├── EmptyState.tsx        # Empty list state
  ├── LoadingSpinner.tsx    # Loading indicator
  ├── StatusBadge.tsx       # Status indicator
  ├── Sidebar.tsx           # Navigation sidebar
  ├── Header.tsx            # Top header bar
  └── ui/                   # shadcn/ui components
```

### Theme Customization
To modify the theme, update the CSS variables in `/src/styles/theme.css`. Changes will propagate throughout the entire application.

## Maintenance

### Adding New Components
1. Follow existing component patterns
2. Use TypeScript interfaces for props
3. Include size/variant options when appropriate
4. Document usage with examples
5. Ensure responsive behavior
6. Test accessibility

### Updating Colors
1. Update CSS variables in theme.css
2. Test all components with new colors
3. Verify contrast ratios
4. Update documentation

---

**Last Updated**: March 28, 2026  
**Version**: 1.0.0
