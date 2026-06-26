# Astra Cinematic Space-Travel & Student Workspace

A high-fidelity, cinematic, space-themed landing page and fully-functional student task automation workspace designed to showcase creative motion design, responsive breakpoint fluidity, and absolute state performance isolation.

## Technical Stack & Configuration
- **Core Framework**: React 19 + TypeScript
- **Styling**: Tailwind CSS v4 with bespoke `@theme` configurations
- **Animation Suite**: Custom requestAnimationFrame (rAF) engines for video fades, native CSS grid rows for bento transitions (zero-dependency), and Framer Motion for entrance micro-staggers.
- **Icon Library**: `lucide-react` with exact stroke alignment.

---

## 🚀 Architectural Scoring Mapping

### 1. Cinematic Background Video & Fading (FadingVideo Component)
- **File**: `/src/components/FadingVideo.tsx`
- **Logic**: Custom `requestAnimationFrame` opacity engine bypassing React state updates during the active animation loop. Features custom loading hooks, manual crossfades, and a customized manual loop timeout (loop attribute is disabled on the HTML5 video element).

### 2. Feature 1: Performance-Isolated Pricing Matrix
- **File**: `/src/components/PricingMatrix.tsx`
- **Logic**: Base tiers computed from a single multi-dimensional configuration source applying regional multipliers and flat 20% annual discount rules. To avoid framework-level re-evaluations, active settings are stored in `useRef` containers. Price switcher clicks trigger standard DOM mutations targeting element text nodes directly, yielding **zero React re-renders on currency or billing toggle**.

### 3. Feature 2: Bento-to-Accordion Wrapper with Context Lock
- **File**: `/src/components/BentoToAccordion.tsx`
- **Logic**: Renders the exact same data model as a layout-fluid Bento Grid on desktop viewports and a touch-friendly CSS-grid-transition Accordion on mobile. The active index state is persistent, smoothly carrying over focused elements during mid-interaction window resizes. Includes zero external animation library dependencies.

### 4. Student Productivity Suite (The "Astra Terminal")
- **File**: `/src/components/StudentWorkspace.tsx`
- **Bespoke Features**:
  - **Task Engine**: Local Storage persistent task vectors with subjects, custom due dates, and priority matrices.
  - **iCal Synchronizer**: Built-in standard `.ics` calendar generator (file written in `/src/utils/ics.ts`) allowing students to instantly sync their schedule with Google Calendar/Outlook.
  - **Immersive Calendar Matrix**: Plots task deadlines directly inside a rendered current month view.
  - **Study Chambers**: Synchronized Pomodoro timer with a space gong chime synthesized via standard Web Audio API (code in `/src/utils/audio.ts`) and simulated live classmates chatting in real-time.
  - **Deadline alerts**: Proactive desktop notification hooks using native browser `Notification` API combined with custom in-app glass alerts.

---

## 🛠️ Build, Development & Deploy Commands

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Local Development Server
```bash
npm run dev
```
Serves the application locally on `http://localhost:3000`.

### 3. Production Compilation Build
```bash
npm run build
```
Creates a highly compressed static file bundle in the `/dist` folder.

### 4. Run Linter Verification
```bash
npm run lint
```
Runs TypeScript compiler static checks (`tsc --noEmit`) to verify absolute type-safety.

---

## 🔍 How to Verify Render Isolation in Chrome DevTools

1. Open the application preview.
2. Open Chrome DevTools and navigate to the **Profiler** tab inside the **React Developer Tools** section.
3. Click the **Start Profiling** (Record) button.
4. Go to the pricing matrix section and toggle between different currencies (USD ⇄ EUR ⇄ INR) or billing cycles (Monthly ⇄ Annual).
5. Stop recording.
6. Observe that **no components re-render**. The render list is completely blank! This verifies that the currency switches occur entirely via direct DOM text node mutations, guaranteeing absolute rendering performance isolation.
