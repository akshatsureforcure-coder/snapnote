---
name: Warm Minimalism
colors:
  surface: '#fff8ef'
  surface-dim: '#dfd9d0'
  surface-bright: '#fff8ef'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f9f3ea'
  surface-container: '#f3ede4'
  surface-container-high: '#ede7de'
  surface-container-highest: '#e8e2d9'
  on-surface: '#1d1b16'
  on-surface-variant: '#53433d'
  inverse-surface: '#33302a'
  inverse-on-surface: '#f6f0e7'
  outline: '#86736c'
  outline-variant: '#d9c2b9'
  surface-tint: '#8f4c2f'
  primary: '#8c4a2d'
  on-primary: '#ffffff'
  primary-container: '#aa6243'
  on-primary-container: '#fffbff'
  inverse-primary: '#ffb597'
  secondary: '#5f5e5b'
  on-secondary: '#ffffff'
  secondary-container: '#e5e2dd'
  on-secondary-container: '#656461'
  tertiary: '#5c5c5c'
  on-tertiary: '#ffffff'
  tertiary-container: '#757474'
  on-tertiary-container: '#fffcfb'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdbcd'
  primary-fixed-dim: '#ffb597'
  on-primary-fixed: '#360f00'
  on-primary-fixed-variant: '#72351a'
  secondary-fixed: '#e5e2dd'
  secondary-fixed-dim: '#c8c6c2'
  on-secondary-fixed: '#1c1c19'
  on-secondary-fixed-variant: '#474743'
  tertiary-fixed: '#e4e2e1'
  tertiary-fixed-dim: '#c8c6c5'
  on-tertiary-fixed: '#1b1c1c'
  on-tertiary-fixed-variant: '#474746'
  background: '#fff8ef'
  on-background: '#1d1b16'
  surface-variant: '#e8e2d9'
typography:
  display:
    fontFamily: Inter
    fontSize: 40px
    fontWeight: '600'
    lineHeight: 48px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '500'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  xs: 4px
  sm: 12px
  md: 24px
  lg: 40px
  xl: 64px
  gutter: 16px
  margin-mobile: 20px
  margin-desktop: auto
  max-width-content: 1200px
---

## Brand & Style

The design system focuses on creating a calm, digital sanctuary for personal memories and visual notes. The brand personality is intimate, reflective, and unobtrusive, moving away from corporate rigidity toward a warm, editorial feel. 

The aesthetic is rooted in **Minimalism** with a **Tactile** lean. It prioritizes generous negative space to let photography breathe, using a soft color palette to reduce cognitive load. The emotional goal is to evoke the feeling of a high-quality physical paper journal—reliable, quiet, and deeply personal.

## Colors

The palette is anchored by a warm, off-white "Cream" base to eliminate the sterile feel of pure white. 

- **Primary (Terracotta):** Used sparingly for meaningful actions (FAB, active states, highlights). It provides warmth without being aggressive.
- **Background (Cream):** The primary canvas for the entire application.
- **Text (Charcoal):** Provides high legibility while remaining softer than pure black.
- **Neutral (Sand):** Used for subtle dividers, borders, and secondary surfaces that require slight separation from the background.

## Typography

This design system utilizes **Inter** exclusively to maintain a clean, contemporary rhythm. The type scale relies on subtle weight changes and tight letter-spacing for headlines to create a sophisticated, modern-journal appearance. 

Body text is set with generous line heights to ensure long-form entries are comfortable to read. Labels use slightly increased tracking (letter-spacing) to maintain clarity at smaller sizes.

## Layout & Spacing

The layout follows a **Fluid Grid** on mobile and a **Centered Fixed Grid** on desktop. 

- **Mobile:** Uses a 4-column system with 20px side margins and 16px gutters.
- **Desktop:** Uses a 12-column system capped at 1200px.
- **Rhythm:** Spacing follows an 8px base unit. Vertical rhythm should be generous—favoring `lg` (40px) or `xl` (64px) spacing between major sections to prevent the UI from feeling "crowded" or "app-like."

## Elevation & Depth

Hierarchy is established through **Ambient Shadows** and **Tonal Layers**. Instead of harsh lines, depth is created by placing elements on slightly elevated surfaces.

- **Level 0 (Base):** Background color (`#FAF7F2`).
- **Level 1 (Cards/Inputs):** Pure white or a 1px `Neutral` border with a very soft, large-radius shadow (Color: `Charcoal`, Opacity: 4%, Y: 4px, Blur: 20px).
- **Level 2 (FAB/Modals):** A more pronounced shadow to indicate interactivity and "float" (Color: `Charcoal`, Opacity: 8%, Y: 8px, Blur: 30px).

Avoid using inner shadows or heavy bevels. The goal is a light, airy stacking order.

## Shapes

The shape language is consistently **Rounded**, reinforcing the friendly and approachable nature of a personal journal. 

Standard components (Cards, Input fields) use `12px` or `16px` radii. Buttons and Chips should lean towards the higher end of the rounding scale to feel "touchable." This softness helps differentiate the product from more rigid, square-cornered utility or productivity apps.

## Components

- **Cards:** The primary container for journal entries. Cards should feature a top-aligned thumbnail with the `rounded-lg` (16px) corner radius. Content within the card should have padding of at least 20px.
- **Floating Action Button (FAB):** The central interaction point for adding a new note. It should be circular, using the `Primary` color with a white icon and Level 2 elevation.
- **Tag Chips:** Small, pill-shaped elements with a light `Neutral` background and `Label-sm` typography. When active, they switch to the `Primary` color with white text.
- **Input Fields:** Minimalist design—only a bottom border or a very light `Neutral` background. Focus states are indicated by a 2px `Primary` color underline or subtle glow.
- **Bottom Navigation:** A clean, fixed bar with a slight blur background effect (glassmorphism). Icons should be thin-stroke (2pt) to match the Inter typeface weight.
- **Lists:** Use `8px` spacing between list items, with no dividers between elements if possible; use whitespace to define the separation instead.