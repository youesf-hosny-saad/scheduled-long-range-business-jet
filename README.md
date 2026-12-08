# AeroConcept Studio — Three-Surface Long-Range Business Jet

**Owner & Lead Developer:** Eng. Yousef Hosny Saad  
**Reference Basis:** *Project Study: Scheduled Long-Range Business Jet* (Jenkinson et al., *Aircraft Design Projects*, Chapter 4)

AeroConcept Studio is an interactive, parametric 3D aircraft conceptual design and preliminary engineering analysis workstation. Rather than acting as a static 3D viewer, it couples procedural 3D airframe geometry, component mass buildup, aerodynamics, propulsion sizing, cabin layout, three-surface longitudinal stability, flight performance, fuel tankage integration, operating economics, and KaTeX-rendered engineering equations in real time.

---

## Key Capabilities

### 1. Interactive 3D Three-Surface Aircraft CAD Viewport
- **Parametric Airframe Assembly (`Three.js`)**: Procedurally lofted `BufferGeometry` airfoils and fuselage stations that rebuild immediately whenever design parameters change:
  - Aerodynamic pressurized fuselage with 6-pane cockpit glazing, belly fairing, and instanced cabin windows
  - Swept cranked main wing with blended winglets, inboard/outboard flaps, and ailerons
  - Forward canard with adjustable area, longitudinal station, and incidence angle
  - Rear T-tail horizontal stabilizer with elevators and vertical fin with dorsal fillet and rudder
  - Twin rear-mounted high-bypass turbofan nacelles (lathed cowl, inlet lip, spinner, 18-blade fan, exhaust cone, and pylons; or wing-mounted when switching configurations)
  - Grounded retractable tricycle landing gear (`y = 0`) scaled dynamically to wheelbase and track
- **Visualization & Inspection Tools**:
  - Orbit, zoom, pan, camera reset, and 6 orthographic/isometric camera presets (`Iso`, `Front`, `Side`, `Top`, `Bottom`, `Rear`)
  - 3 render modes: **Solid PBR**, **Wireframe**, and **Technical CAD** (edge-highlighted engineering view)
  - Raycast click-to-inspect for every major component (showing live dimensions, reference/wetted area, coordinates, materials, linked parameters, and governing equations)
  - Component isolation and per-part visibility controls
  - Engineering overlays: **Grid & Axes**, **3D Dimension Callouts**, **CG & MAC Markers**, **Translucent Wing + Integral Fuel Tanks**, and **Fuselage Cabin Cutaway**
  - High-resolution PNG snapshot capture embedded into exported PDF engineering reports

### 2. Unified Parametric Engineering Dashboard (13 Modules)

| Workspace / Module | Engineering Scope |
|---|---|
| **Overview** | Executive KPI summary, mission compliance matrix, validation notices, initial vs. refined vs. live comparison table, and interactive 3D preview |
| **3D Aircraft Model** | Full-screen CAD workspace with collapsible live parameter tuning sidebar (`Wingspan`, `Area`, `Sweep`, `Taper`, `t/c`, `Canard`, `Tail`, `Fuselage`, `Engines`, `Configuration`) |
| **A · Mission Requirements** | Editable mission targets (passengers, design range, cruise Mach, altitude, runway limit, engine count, airframe layout) and compliance checks |
| **B · Mass Estimation** | Coupled component buildup (structure, propulsion, fixed equipment, crew, services, payload) and iterative Breguet fuel mass closure |
| **C · Wing Design** | Planform geometry (`S`, `b`, `AR`, `λ`, `Λ`, `t/c`, incidence, dihedral), interactive SVG starboard planform + MAC diagram, and wing mass estimation |
| **D · Aerodynamics** | ISA cruise atmosphere, Reynolds number, wetted-area-scaled `CD0`, induced drag factor `k`, Korn `Mcrit` estimate, drag polar, `CL-α`, `L/D` vs. speed, and drag breakdown charts |
| **E · Propulsion** | Static and cruise thrust sizing, lapse rate, SFC, bypass ratio, cruise/climb throttle margin, OEI thrust, and nacelle dimensions |
| **F · Cabin Layout** | Cabin cross-section and 3-zone floorplan SVG, presets (`Executive 4-Abreast 80 PAX`, `Mixed 109 PAX`, `Economy 120 PAX`, `Charter 150 PAX`), and 3D cutaway toggle |
| **G · Stability & Control** | Three-surface longitudinal trim (`Lc`, `Lw`, `Lt`), neutral point, static margin (`% MAC`), volume coefficients, and interactive moment-arm diagram |
| **H · Flight Performance** | Breguet still-air range (ESAR), mission altitude/speed & fuel burn profiles, payload-range envelope, takeoff/landing field distance vs. mass, `Vapp`, and 2nd-segment OEI climb gradient |
| **I · Fuel System** | Simpson's rule wing torsion-box tank integration (`A1`, `Amid`, `A2`, span `L`), required vs. integral tank capacity comparison, and center/aux tank shortfall detection |
| **J · Trade Studies** | 4 × 4 parametric sensitivity matrix (`W/S` from `400–550 kg/m²` × `AR` from `8–14`), interactive sensitivity curves, and Direct Operating Cost (DOC) / Seat-Mile Cost economics |
| **K · Reports & Export** | Multi-section PDF engineering report (with 3D image), full CSV calculation dump, JSON parameter import/export, and named LocalStorage configuration snapshots |

### 3. Live KaTeX Mathematics & Unit System
- **Live Formula Substitution**: Every governing equation renders via **KaTeX** displaying the equation reference number, symbolic expression, live numerical substitution, computed result, variable definitions, and conceptual derivation notes.
- **SI / Imperial Switching**: Global header switch converts masses, lengths, areas, forces, speeds, wing loadings, volumes, and ranges cleanly across modules.
- **Baseline Traceability**: Distinguishes user inputs, reference PDF study values, and engineering assumptions (`(Assumed)`), with a one-click **Restore Reference** action.

---

## Application Feature Showcase

### 1. Executive Overview & Mission Compliance Dashboard
Live KPI summary, validation alerts, interactive 3D preview with dimension callouts, and automated 8-point mission requirement compliance checks.

![Executive Overview & Mission Compliance Dashboard](docs/screenshots/01-overview-dashboard.png)

### 2. Full 3D CAD Workspace & Component Inspector
Real-time Three.js parametric three-surface model with click-to-inspect component telemetry, KaTeX governing equations, isolation controls, CG/MAC markers, and live geometry sliders.

![Full 3D CAD Workspace & Component Inspector](docs/screenshots/02-3d-cad-inspector.png)

### 3. Fuselage Cabin Cutaway & Integral Wing Fuel Tanks
Interactive structural cutaway revealing the 4-abreast executive seating cabin and flight deck alongside translucent main wings displaying the integral torsion-box fuel tanks.

![Fuselage Cabin Cutaway & Integral Wing Fuel Tanks](docs/screenshots/03-3d-cutaway-fuel-tanks.png)

### 4. Main Wing Planform & Aerodynamic Chord Design (Module C)
Parametric planform controls coupled directly to an interactive starboard wing & Mean Aerodynamic Chord (MAC) technical diagram and integral fuel box overlay.

![Main Wing Planform & Aerodynamic Chord Design](docs/screenshots/04-wing-planform-design.png)

### 5. Aerodynamic Drag Polar, Lift Curves & Efficiency (Module D)
ISA cruise atmosphere evaluation and coupled aerodynamic charts covering the parabolic drag polar, clean/takeoff/landing lift curves, `L/D` vs. true airspeed, and drag force breakdown.

![Aerodynamic Drag Polar, Lift Curves & Efficiency](docs/screenshots/05-aerodynamics-analysis.png)

### 6. Cabin Architecture, Family Layouts & Cross-Section (Module F)
Switchable cabin configurations (`80 PAX` executive through `150 PAX` charter) with a 3-zone floorplan diagram, fuselage cross-section, and synchronized 3D preview.

![Cabin Architecture, Family Layouts & Cross-Section](docs/screenshots/06-cabin-layout-interior.png)

### 7. Flight Performance, Mission Profile & Field Length (Module H)
Breguet still-air range, mission altitude/speed and fuel burn profiles, payload-range envelope, and takeoff/landing field distance compliance against the 1,800 m runway limit.

![Flight Performance, Mission Profile & Field Length](docs/screenshots/07-flight-performance-profiles.png)

### 8. Parametric Trade Studies & Operating Economics (Module J)
Interactive 4 × 4 Wing Loading (`W/S`) × Aspect Ratio (`AR`) sensitivity matrix, sweep charts, Direct Operating Cost (DOC), and Seat-Mile Cost estimation with one-click design application.

![Parametric Trade Studies & Operating Economics](docs/screenshots/08-trade-studies-economics.png)

---

## Baseline Aircraft Specification (Refined Three-Surface Study)

| Parameter | Baseline Input / Target | Live Model Output (Refined Baseline) |
|---|---|---|
| **Airframe Configuration** | Three-Surface (Canard + Wing + T-Tail) | Three-Surface |
| **Passenger Capacity** | 80 PAX (4-abreast executive) | 80 PAX |
| **Design Range / ESAR** | 7,000 nm / 7,988 nm ESAR | ~8,137 nm still-air Breguet range |
| **Cruise Condition** | Mach 0.85 @ 36,000 ft | 488 kt TAS (`q` ≈ 11.46 kPa) |
| **Runway Field Limit** | ≤ 1,800 m | ~1,792 m TOD / ~1,595 m Landing |
| **Overall Length / Height** | 43.0 m / 13.0 m | 43.0 m / 13.1 m |
| **Wingspan / Wing Area** | 48.0 m / 216 m² | `AR` = 10.67 geometric (10 nominal in PDF) |
| **Wing Sweep / Taper / t/c** | 22° LE / 0.30 / 11% | `MAC` = 4.65 m (`Cr` 6.92 m, `Ct` 2.08 m) |
| **Empennage & Canard Areas** | H-Tail 20.0 m² · V-Fin 15.5 m² · Canard 7.0 m² | Static Margin ~8.3% MAC |
| **Total Take-Off Thrust** | 317.8 kN (2 × 158.9 kN) | `T/W` = 0.300 |
| **Maximum Take-Off Mass** | 108,000 kg (study ref) | ~108,085 kg (`OEM` ~53,155 kg) |

---

## Technology Stack

- **Frontend Framework:** React 19, TypeScript, Vite 8
- **3D Graphics:** Three.js (`OrbitControls`, `RoomEnvironment`, procedural `BufferGeometry` & `InstancedMesh`)
- **State Management:** Zustand (`useAircraftStore` with LocalStorage persistence)
- **Mathematics Rendering:** KaTeX (`katex`)
- **Engineering Visualization:** Recharts & custom parametric SVG technical diagrams
- **Styling & Icons:** Tailwind CSS v4, Lucide React
- **Reporting:** jsPDF (multi-section PDF generation), CSV & JSON exporters

---

## Project Structure

```text
/
├── index.html
├── metadata.json
├── package.json
├── tsconfig.json
├── vite.config.ts
├── docs/
│   └── screenshots/                             # Feature showcase PNGs referenced in README.md
└── src/
    ├── App.tsx                                  # Main shell, header controls, and 13-module sidebar navigation
    ├── index.css                                # Tailwind v4 theme, tabular numerals, and KaTeX styling
    ├── main.tsx
    ├── aircraft/
    │   ├── components/buildAircraftModel.ts     # Parametric 3-surface Three.js assembly & overlays
    │   ├── geometry/airfoilLoft.ts              # Supercritical airfoil & cutaway fuselage loft generators
    │   └── materials/aircraftMaterials.ts       # Calibrated PBR, wireframe, technical & translucent materials
    ├── calculations/
    │   ├── constants/isa.ts                     # Standard atmosphere (ISA) & Sutherland viscosity
    │   ├── formulas/
    │   │   ├── aircraftEngine.ts                # Coupled sizing, aero, propulsion, stability, performance & economics solver
    │   │   └── aircraftEngine.test.ts           # Node unit tests verifying baseline convergence & sensitivities
    │   └── unitConversions/units.ts             # SI <-> Imperial formatting utilities
    ├── components/
    │   ├── AircraftViewer/
    │   │   ├── AircraftViewport.tsx             # Isolated Three.js viewport, raycasting, camera presets & CAD dock
    │   │   └── ComponentInspector.tsx           # Click-to-inspect component dimensions, equations & isolation controls
    │   ├── EquationRenderer/EquationCard.tsx    # KaTeX symbolic + live substituted equation cards
    │   ├── ParameterControls/
    │   │   ├── ParamSlider.tsx                  # Synchronized slider + numeric input with baseline reference markers
    │   │   └── QuickParamSidebar.tsx            # Collapsible parameter drawer for the 3D CAD workspace
    │   └── TechnicalTables/StatusBadge.tsx      # MetricCell KPI cards and semantic PASS/WARN/FAIL status indicators
    ├── data/referenceDesign.ts                  # Baseline parameters, PDF reference targets, cabin presets & competitor data
    ├── pages/
    │   ├── Overview.tsx                         # Executive summary & live 3D preview
    │   ├── Aircraft3D.tsx                       # Full 3D CAD workspace
    │   ├── MissionRequirements.tsx              # Module A
    │   ├── MassEstimation.tsx                   # Module B
    │   ├── WingDesign.tsx                       # Module C
    │   ├── Aerodynamics.tsx                     # Module D
    │   ├── Propulsion.tsx                       # Module E
    │   ├── CabinLayout.tsx                      # Module F
    │   ├── StabilityControl.tsx                 # Module G
    │   ├── FlightPerformance.tsx                # Module H
    │   ├── FuelSystem.tsx                       # Module I
    │   ├── TradeStudies.tsx                     # Module J
    │   └── ReportsExport.tsx                    # Module K
    ├── reports/
    │   ├── csvExport.ts                         # Engineering calculations CSV exporter
    │   └── pdfExport.ts                         # Multi-section jsPDF report generator
    └── state/aircraftStore.ts                   # Centralized Zustand store & LocalStorage persistence
```

---

## Getting Started

### Prerequisites
- **Node.js** (v20+ recommended)
- **npm**

### Installation & Local Development

```bash
# Install dependencies
npm install

# Start the development server on http://localhost:3000
npm run dev
```

### Verification & Build Commands

```bash
# Run engineering calculation unit tests
npx tsx --test src/calculations/formulas/aircraftEngine.test.ts

# Type-check the TypeScript codebase
npm run lint

# Build production bundle
npm run build
```

---

## Engineering Scope & Disclaimer

This platform implements preliminary conceptual aircraft sizing, empirical component mass scaling, parabolic drag polars, linear three-surface pitch trim relations, Simpson's rule fuel volume integration, and operating cost models derived from academic literature. Results are intended for conceptual design exploration, trade-off visualization, and engineering education—they do not replace high-fidelity CFD, finite-element structural analysis, wind-tunnel testing, or formal airworthiness certification.

---

## Author & Ownership

**Eng. Yousef Hosny Saad**  
Owner & Developer — AeroConcept Studio
