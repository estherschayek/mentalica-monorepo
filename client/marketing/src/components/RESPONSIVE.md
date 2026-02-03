# ChatbotPopup - Responsive Design Documentation

## Overview
The ChatbotPopup component is fully responsive and optimized for mobile devices, tablets, and desktops.

## Breakpoints

### Desktop (Default)
- Width: 380px fixed
- Position: Bottom-right corner (20px from edges)
- Max height: 600px

### Tablet (≤768px)
- Width: calc(100% - 32px) - spans almost full width
- Position: 16px from edges
- Max height: calc(100vh - 100px) - adapts to viewport
- Reduced padding and font sizes for better fit
- Larger touch targets (44px minimum)

### Mobile (≤480px)
- Width: calc(100% - 20px) - nearly full width
- Position: 10px from edges  
- Max height: calc(100vh - 80px) - maximizes usable space
- Single column topic grid
- Optimized button and text sizes
- iOS-friendly font size (16px) to prevent zoom

### Extra Small Mobile (≤360px)
- Width: calc(100% - 16px)
- Position: 8px from edges
- Further reduced padding and font sizes
- Maintains usability on very small screens

## Mobile-Specific Optimizations

### Touch Interactions
- **Minimum touch target size**: 44px × 44px (iOS/Android guideline)
- **Tap highlight removal**: `-webkit-tap-highlight-color: transparent`
- **Active states**: Visual feedback on tap/touch
- **Smooth scrolling**: `-webkit-overflow-scrolling: touch`

### iOS-Specific
- **Font size**: 16px minimum on inputs (prevents auto-zoom)
- **Appearance**: Native appearance removed for consistent styling
- **Viewport handling**: `overscroll-behavior: contain`

### Form Inputs
- **Touch-friendly padding**: Adequate spacing for finger input
- **Clear focus states**: 2px border change on focus
- **Auto-complete compatible**: Native appearance preserved where needed

### Buttons
- **Minimum height**: 44px for all interactive elements
- **Clear active states**: Visual feedback on press
- **Full width on mobile**: Easier to tap
- **Adequate spacing**: 10px+ between buttons

### Layout Adaptations

#### Topic Grid
- **Desktop**: 2 columns
- **Mobile**: 1 column (easier selection)

#### Content Padding
- **Desktop**: 20px
- **Tablet**: 16px
- **Mobile**: 14px
- **Extra small**: 12px

#### Header
- **Responsive text sizes**: Scales with screen size
- **Icon sizes**: Adjusted for smaller screens
- **Button sizes**: Larger touch targets on mobile

## Accessibility Features

### Focus Management
- **Visible focus outlines**: 2px solid color
- **Focus offset**: 2px for clarity
- **Keyboard navigation**: Full support

### Visual Feedback
- **Loading states**: Spinner with descriptive text
- **Error messages**: High contrast, clear messaging
- **Button states**: Disabled states clearly indicated

### Color Contrast
- **WCAG AA compliant**: All text meets standards
- **High contrast errors**: Red background with dark text
- **Clear button states**: Gradient with sufficient contrast

## Performance Optimizations

### CSS
- **Hardware acceleration**: Transform properties for animations
- **Efficient transitions**: Only transform and opacity
- **Minimal repaints**: Absolute positioning

### Scroll Performance
- **Contained scrolling**: `overscroll-behavior: contain`
- **Smooth iOS scroll**: `-webkit-overflow-scrolling: touch`
- **Custom scrollbar**: Styled but not performance-heavy

## Browser Support

### Modern Browsers
- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ iOS Safari (12+)
- ✅ Android Chrome (latest)

### Features with Fallbacks
- **CSS Grid**: Graceful degradation to flexbox
- **CSS Custom Properties**: Not used (better support)
- **Backdrop filter**: Not used (broader support)

## Testing Checklist

### Devices to Test
- [ ] iPhone SE (375px width)
- [ ] iPhone 12/13 (390px width)
- [ ] iPhone 14 Pro Max (430px width)
- [ ] Samsung Galaxy S21 (360px width)
- [ ] iPad Mini (768px width)
- [ ] iPad Pro (1024px width)
- [ ] Desktop (1920px width)

### Scenarios to Verify
- [ ] Popup appears and is fully visible
- [ ] All touch targets are easily tappable (44px+)
- [ ] Text is readable without zooming
- [ ] Form inputs don't trigger zoom on focus
- [ ] Topic buttons are easily selectable
- [ ] Scrolling is smooth and natural
- [ ] Minimize/close buttons work reliably
- [ ] Multi-step flow works on small screens
- [ ] Loading states display correctly
- [ ] Error messages are visible and readable

### Orientations
- [ ] Portrait mode (primary)
- [ ] Landscape mode (should still be usable)

## Known Limitations

1. **Very small screens (<320px)**: May have cramped layout but remains functional
2. **Landscape on small phones**: Reduced vertical space, content may scroll more
3. **iOS zoom**: Prevented with 16px font size, but may affect some users

## Future Enhancements

- [ ] Swipe-to-dismiss gesture
- [ ] Drag-to-reposition on tablets
- [ ] Progressive Web App (PWA) integration
- [ ] Dark mode support
- [ ] Haptic feedback on actions
- [ ] Reduced motion support (prefers-reduced-motion)
