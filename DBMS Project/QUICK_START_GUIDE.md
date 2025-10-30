# 🚀 Quick Start Guide - DBMS Learning Platform

## For Developers: Using the New Design System

### 1. Using Design System Variables

```css
/* Instead of hardcoded values */
.my-component {
  color: #667eea;                    /* ❌ Don't */
  padding: 16px;                     /* ❌ Don't */
  border-radius: 12px;               /* ❌ Don't */
}

/* Use design system variables */
.my-component {
  color: var(--color-primary);       /* ✅ Do */
  padding: var(--spacing-md);        /* ✅ Do */
  border-radius: var(--radius-lg);   /* ✅ Do */
}
```

### 2. Using LoadingSpinner

```jsx
import LoadingSpinner from './components/LoadingSpinner';

function MyComponent() {
  const [loading, setLoading] = useState(false);
  
  if (loading) {
    return <LoadingSpinner fullScreen message="Loading data..." />;
  }
  
  // Or inline
  return (
    <div>
      {loading ? (
        <LoadingSpinner size="medium" />
      ) : (
        <YourContent />
      )}
    </div>
  );
}
```

### 3. Using Toast Notifications

```jsx
import { useToast } from './components/ToastContainer';

function MyComponent() {
  const { showSuccess, showError, showWarning, showInfo } = useToast();
  
  const handleSave = async () => {
    try {
      await saveData();
      showSuccess('Data saved successfully!');
    } catch (error) {
      showError('Failed to save data');
    }
  };
  
  const handleWarning = () => {
    showWarning('Please review your input');
  };
  
  const handleInfo = () => {
    showInfo('New feature available!', 5000); // 5 seconds
  };
}
```

### 4. Using Utility Classes

```jsx
// Spacing
<div className="mt-3 mb-4 p-2">Content</div>

// Typography
<h1 className="text-center font-bold text-primary">Title</h1>

// Layout
<div className="flex items-center justify-between gap-3">
  <span>Left</span>
  <span>Right</span>
</div>

// Visual
<div className="rounded-lg shadow-md transition">Card</div>
```

### 5. Using Button Styles

```jsx
// Primary action
<button className="btn btn-primary">Save</button>

// Secondary action
<button className="btn btn-secondary">Cancel</button>

// Sizes
<button className="btn btn-primary btn-sm">Small</button>
<button className="btn btn-primary btn-lg">Large</button>

// States
<button className="btn btn-success">Success</button>
<button className="btn btn-warning">Warning</button>
<button className="btn btn-error">Delete</button>
```

### 6. Using Card Components

```jsx
<div className="card">
  <div className="card-header">
    <h3 className="card-title">Card Title</h3>
    <p className="card-subtitle">Optional subtitle</p>
  </div>
  <div className="card-body">
    Card content goes here
  </div>
</div>
```

### 7. Using Badges

```jsx
<span className="badge badge-success">Active</span>
<span className="badge badge-warning">Pending</span>
<span className="badge badge-error">Failed</span>
<span className="badge badge-info">New</span>
```

---

## Common Patterns

### Loading State Pattern
```jsx
function DataComponent() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showError } = useToast();
  
  useEffect(() => {
    fetchData()
      .then(setData)
      .catch(err => showError('Failed to load data'))
      .finally(() => setLoading(false));
  }, []);
  
  if (loading) {
    return <LoadingSpinner message="Loading data..." />;
  }
  
  return <div>{/* Render data */}</div>;
}
```

### Form Submission Pattern
```jsx
function FormComponent() {
  const [submitting, setSubmitting] = useState(false);
  const { showSuccess, showError } = useToast();
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      await submitForm(formData);
      showSuccess('Form submitted successfully!');
    } catch (error) {
      showError(error.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };
  
  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      <button 
        type="submit" 
        className="btn btn-primary"
        disabled={submitting}
      >
        {submitting ? 'Submitting...' : 'Submit'}
      </button>
    </form>
  );
}
```

### Async Action Pattern
```jsx
function ActionComponent() {
  const [loading, setLoading] = useState(false);
  const { showSuccess, showError } = useToast();
  
  const handleAction = async () => {
    setLoading(true);
    
    try {
      await performAction();
      showSuccess('Action completed!');
    } catch (error) {
      showError('Action failed');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <button 
      onClick={handleAction}
      disabled={loading}
      className="btn btn-primary"
    >
      {loading ? <LoadingSpinner size="small" /> : 'Perform Action'}
    </button>
  );
}
```

---

## Design System Cheat Sheet

### Colors
```css
/* Primary */
var(--color-primary)
var(--color-secondary)
var(--color-primary-gradient)

/* Semantic */
var(--color-success)
var(--color-warning)
var(--color-error)
var(--color-info)

/* Grays */
var(--color-gray-50) to var(--color-gray-900)

/* Text */
var(--color-text-primary)
var(--color-text-secondary)
var(--color-text-tertiary)
```

### Spacing
```css
var(--spacing-xs)   /* 4px */
var(--spacing-sm)   /* 8px */
var(--spacing-md)   /* 16px */
var(--spacing-lg)   /* 24px */
var(--spacing-xl)   /* 32px */
var(--spacing-2xl)  /* 48px */
var(--spacing-3xl)  /* 64px */
```

### Typography
```css
var(--font-size-xs)   /* 12px */
var(--font-size-sm)   /* 14px */
var(--font-size-base) /* 16px */
var(--font-size-lg)   /* 18px */
var(--font-size-xl)   /* 20px */
var(--font-size-2xl)  /* 24px */
var(--font-size-3xl)  /* 30px */
var(--font-size-4xl)  /* 36px */
var(--font-size-5xl)  /* 48px */
```

### Shadows
```css
var(--shadow-sm)
var(--shadow-md)
var(--shadow-lg)
var(--shadow-xl)
var(--shadow-2xl)
```

### Border Radius
```css
var(--radius-sm)    /* 6px */
var(--radius-md)    /* 8px */
var(--radius-lg)    /* 12px */
var(--radius-xl)    /* 16px */
var(--radius-2xl)   /* 24px */
var(--radius-full)  /* 9999px */
```

---

## Responsive Breakpoints

```css
/* Mobile first approach */
@media (max-width: 640px) {  /* Mobile */
  /* Styles */
}

@media (max-width: 768px) {  /* Tablet */
  /* Styles */
}

@media (max-width: 1024px) { /* Desktop */
  /* Styles */
}

@media (max-width: 1280px) { /* Large Desktop */
  /* Styles */
}
```

---

## Animation Examples

### Fade In
```css
.fade-in {
  animation: fadeIn 0.5s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
```

### Slide Up
```css
.slide-up {
  animation: slideUp 0.5s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

### Hover Effect
```css
.hover-lift {
  transition: transform var(--transition-base);
}

.hover-lift:hover {
  transform: translateY(-4px);
}
```

---

## Common Issues & Solutions

### Issue: Toast not appearing
**Solution**: Make sure `ToastProvider` wraps your app in `App.js`

### Issue: Design variables not working
**Solution**: Import `theme.css` in your `App.css`

### Issue: LoadingSpinner not showing
**Solution**: Check that the component is imported correctly

### Issue: Animations not smooth
**Solution**: Use `transform` and `opacity` for GPU acceleration

---

## Best Practices

### ✅ DO
- Use design system variables
- Add loading states
- Provide user feedback
- Test on mobile
- Follow accessibility guidelines
- Use semantic HTML
- Add proper ARIA labels

### ❌ DON'T
- Hardcode colors or spacing
- Skip loading states
- Ignore error handling
- Over-animate
- Use inline styles
- Forget mobile users
- Skip accessibility

---

## Quick Commands

### Start Development
```bash
cd frontend
npm start
```

### Build for Production
```bash
npm run build
```

### Run Tests
```bash
npm test
```

---

## Resources

- **Full Documentation**: `DESIGN_IMPROVEMENTS.md`
- **Complete Summary**: `FRONTEND_REFINEMENT_COMPLETE.md`
- **Previous Features**: `UPGRADE_SUMMARY.md`

---

**Happy Coding! 🚀**
