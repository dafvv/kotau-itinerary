---
name: High-Performance Modernism
colors:
  surface: '#f9f9f9'
  surface-dim: '#dadada'
  surface-bright: '#f9f9f9'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f3f3'
  surface-container: '#eeeeee'
  surface-container-high: '#e8e8e8'
  surface-container-highest: '#e2e2e2'
  on-surface: '#1a1c1c'
  on-surface-variant: '#424753'
  inverse-surface: '#2f3131'
  inverse-on-surface: '#f1f1f1'
  outline: '#737784'
  outline-variant: '#c2c6d5'
  surface-tint: '#0d59c4'
  primary: '#003f92'
  on-primary: '#ffffff'
  primary-container: '#0055c0'
  on-primary-container: '#c1d2ff'
  inverse-primary: '#afc6ff'
  secondary: '#bc0100'
  on-secondary: '#ffffff'
  secondary-container: '#eb0000'
  on-secondary-container: '#fffbff'
  tertiary: '#752c00'
  on-tertiary: '#ffffff'
  tertiary-container: '#9b3d00'
  on-tertiary-container: '#ffc6ad'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d9e2ff'
  primary-fixed-dim: '#afc6ff'
  on-primary-fixed: '#001944'
  on-primary-fixed-variant: '#004299'
  secondary-fixed: '#ffdad4'
  secondary-fixed-dim: '#ffb4a8'
  on-secondary-fixed: '#410000'
  on-secondary-fixed-variant: '#930100'
  tertiary-fixed: '#ffdbcc'
  tertiary-fixed-dim: '#ffb694'
  on-tertiary-fixed: '#351000'
  on-tertiary-fixed-variant: '#7b2f00'
  background: '#f9f9f9'
  on-background: '#1a1c1c'
  surface-variant: '#e2e2e2'
typography:
  display-lg:
    fontFamily: Montserrat
    fontSize: 64px
    fontWeight: '800'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Montserrat
    fontSize: 40px
    fontWeight: '800'
    lineHeight: '1.2'
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Montserrat
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Montserrat
    fontSize: 24px
    fontWeight: '700'
    lineHeight: '1.3'
  body-lg:
    fontFamily: Montserrat
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Montserrat
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.5'
  label-lg:
    fontFamily: Montserrat
    fontSize: 14px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Montserrat
    fontSize: 12px
    fontWeight: '600'
    lineHeight: '1.2'
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 8px
  xs: 4px
  sm: 12px
  md: 24px
  lg: 48px
  xl: 80px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 64px
  max-width: 1280px
---

## Brand & Style

The design system is engineered for high-impact visual communication, blending the precision of Swiss modernism with the energy of contemporary marketing. It targets an audience that values efficiency, speed, and bold brand presence. 

The aesthetic is **High-Contrast / Bold**, utilizing massive typography and a vibrant color palette to create an authoritative and confident atmosphere. The interface is characterized by clear hierarchies, intentional whitespace, and a structural rigor that ensures clarity even at high speeds of interaction. It evokes a sense of reliability and modern sophistication through clean lines and a disciplined layout.

## Colors

The palette is anchored by a deep primary blue (#0055C0) and a high-energy secondary red (#FE0000). These are supported by a functional tertiary orange (#E87031) and a vivid yellow accent (#FFD400) for critical calls to action or highlights. 

The background and surface environments have been updated to a clean, neutral gray (#F5F5F5), replacing warmer tones to provide a more industrial and professional foundation. This neutral base allows the primary colors to pop with maximum vibrance. Color usage should follow a 60-30-10 rule, with #F5F5F5 serving as the primary canvas, #0055C0 providing structural brand presence, and #FE0000 or #FFD400 used sparingly for high-priority interactive elements.

## Typography

This design system uses Montserrat exclusively to maintain a cohesive, geometric, and energetic feel. The type scale is aggressive, prioritizing "Display" sizes for impactful messaging. 

Headlines use heavy weights (Bold and ExtraBold) to command attention and emphasize the bold brand personality. For body text, Regular weight is used with generous line heights to ensure readability against the high-contrast color palette. All labels and secondary identifiers utilize uppercase styling with slight letter spacing to create a technical, "wayfinding" aesthetic.

## Layout & Spacing

The layout is built on a **Fluid Grid** system that transitions into a centered **Fixed Grid** at 1280px. A strict 8px spatial rhythm governs all internal spacing and component dimensions.

- **Desktop (1024px+):** 12-column grid with 24px gutters and 64px outer margins.
- **Tablet (768px - 1023px):** 8-column grid with 24px gutters and 32px outer margins.
- **Mobile (<768px):** 4-column grid with 16px gutters and 16px outer margins.

Vertical rhythm is maintained by using the "lg" (48px) and "xl" (80px) tokens for section spacing to ensure the design feels airy and expansive despite the bold visual elements.

## Elevation & Depth

To maintain the clean, modernist aesthetic, this design system avoids heavy shadows. Instead, it utilizes **Tonal Layers** and **Low-contrast outlines**.

Depth is communicated through the layering of surfaces:
1. **Level 0 (Background):** #F5F5F5.
2. **Level 1 (Cards/Containers):** #FFFFFF with a 1px solid border in #E5E5E5.
3. **Level 2 (Popovers/Modals):** #FFFFFF with a subtle, 16px blur ambient shadow at 5% opacity.

Interactive elements do not "lift" off the page; instead, they change color or increase border thickness to indicate state, maintaining a grounded, architectural feel.

## Shapes

The shape language is "Soft" (0.25rem), providing just enough rounding to make the interface feel approachable without sacrificing the precision of the geometric layout. 

Standard components (buttons, inputs) use the base 4px radius. Larger containers like cards use 8px (rounded-lg). This subtle rounding contrasts beautifully with the very circular, geometric nature of the Montserrat typeface, creating a balanced and harmonious visual language.

## Components

- **Buttons:** Primary buttons are #0055C0 with white text, Bold weight. High-priority "Buy" or "Alert" buttons use #FE0000. All buttons feature 4px rounded corners and 16px horizontal padding.
- **Input Fields:** Fields use a #FFFFFF background with a 1px #E5E5E5 border. On focus, the border shifts to 2px #0055C0.
- **Cards:** Cards are pure white (#FFFFFF) with a 1px border. No shadows are applied unless the card is a floating element.
- **Chips/Badges:** Use the accent color #FFD400 for promotional tags and #F5F5F5 for neutral categorizations. Text is always uppercase Label-sm.
- **Lists:** Items are separated by 1px #E5E5E5 dividers with 16px of vertical padding to ensure high touch-target visibility.
- **Checkboxes/Radios:** These use the primary blue #0055C0 for active states, featuring sharp 2px rounding for checkboxes to match the geometric theme.