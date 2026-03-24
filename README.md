# featureflag-spike

Feature-Flag-Evaluierungs-Sandbox: NX-Monorepo (Angular 19 + NestJS) mit drei Tool-Branches.

**Zweck:** Hands-on-Vergleich von GOFF, Flipt und flagd anhand von 6 Szenarien aus `TEST_SZENARIO.md`. Der Code dient als Referenz-Implementierung fuer die Entwicklungsteams.

---

## Branch-Strategie

```
main                    Scaffold — Monorepo mit allen Apps, Revenue Forecast sichtbar, KEINE Toggles
feature/goff            GO Feature Flag + Custom UI
feature/flipt           Flipt Pro
feature/flagd           flagd (CNCF/OpenFeature-Referenzimplementierung)
```

Jeder Tool-Branch forkt von `main`. Teams koennen den Diff zwischen Branches vergleichen, um den Integrationsaufwand pro Tool zu sehen.

---

## Voraussetzungen

| Tool | Version | Zweck |
|------|---------|-------|
| Node.js | >= 20.x | Runtime |
| npm | >= 10.x | Package Manager |
| NX | latest (>= 20.x) | Monorepo-Tooling |
| Angular | 19.x | Frontend-Framework |
| NestJS | 11.x | Backend-Framework |
| Docker + Docker Compose | latest | Toggle-Services (Tool-Branches) |

---

## 1. Scaffold aufbauen (`main` Branch)

### 1.1 Workspace erstellen

```bash
npx create-nx-workspace@latest featureflag-spike \
  --preset=angular-monorepo \
  --appName=dashboard \
  --style=css \
  --ssr=false \
  --e2eTestRunner=none
```

### 1.2 Workspace-Struktur

```
featureflag-spike/
├── apps/
│   ├── dashboard/          # Angular: Internes Analyse-Dashboard
│   ├── billing/            # Angular: Rechnungsverwaltung
│   └── api/                # NestJS: Backend-API
├── libs/
│   └── shared-ui/          # Shared Angular UI-Komponenten
├── nx.json
├── tsconfig.base.json
└── package.json
```

### 1.3 Apps generieren

```bash
# Billing-App (zweite Angular-App)
npx nx g @nx/angular:app billing --style=css --routing=true --e2eTestRunner=none

# NestJS Backend
npm install -D @nx/nest
npx nx g @nx/nest:app api

# Shared UI Library
npx nx g @nx/angular:library shared-ui --buildable=false
```

### 1.4 Shared-UI-Komponenten

In `libs/shared-ui/` vier Komponenten erstellen:

| Komponente | Zweck | Status |
|------------|-------|--------|
| `DataTableComponent` | Sortierbare Tabelle | Fertig |
| `KpiCardComponent` | KPI-Kachel (Zahl + Label + Trend) | Fertig |
| `StatusBadgeComponent` | Status-Badge (farbcodiert) | Fertig |
| `TrendLineComponent` | Trendlinie (SVG oder Canvas) | Unfertig (gehoert zu Revenue Forecast) |

Alle Komponenten sind "dumb" — kein Feature-Flag-Service, kein HTTP, keine Logik. Die konsumierende App entscheidet, ob sie gerendert werden.

```bash
npx nx g @nx/angular:component DataTable --project=shared-ui --export
npx nx g @nx/angular:component KpiCard --project=shared-ui --export
npx nx g @nx/angular:component StatusBadge --project=shared-ui --export
npx nx g @nx/angular:component TrendLine --project=shared-ui --export
```

### 1.5 Frontend-App: `apps/dashboard`

#### Routen

```
/dashboard              Startseite mit KPI-Kacheln
/dashboard/reports      Berichtsuebersicht
/dashboard/settings     Benutzereinstellungen
/dashboard/forecast     Revenue Forecast (UNFERTIG — spaeter hinter Toggle)
```

#### Sidebar-Navigation

```html
<nav>
  <a routerLink="/dashboard">Dashboard</a>
  <a routerLink="/dashboard/reports">Berichte</a>
  <a routerLink="/dashboard/settings">Einstellungen</a>
  <a routerLink="/dashboard/forecast">Prognose</a>  <!-- spaeter hinter Toggle -->
</nav>
```

#### Seiten

**DashboardHomeComponent** — Startseite:
- 3-4 `KpiCardComponent`s mit hardkodierten Werten (Umsatz, Kunden, Bestellungen)
- `DataTableComponent` mit Mock-Daten

**ReportsComponent** — Berichtsuebersicht:
- Einfache Liste von Mock-Berichten

**SettingsComponent** — Einstellungen:
- Platzhalter-Formular (Name, E-Mail)

**ForecastPageComponent** — Revenue Forecast (UNFERTIG):
```html
<!-- Das ist alles — brutal simpel -->
<div style="border: 3px dashed red; padding: 2rem;">
  <h2>REVENUE FORECAST (DUMMY)</h2>
  <shared-ui-trend-line></shared-ui-trend-line>
  <div style="border: 2px solid orange; height: 200px;
              display: grid; place-items: center;">
    CHART PLACEHOLDER
  </div>
  <p>Forecast-Daten: {{ forecastData | json }}</p>
</div>
```

Die `ForecastPageComponent` ruft `ForecastService` auf, der `GET /api/forecast` aufruft und die Daten anzeigt.

#### ForecastService

```typescript
// apps/dashboard/src/app/services/forecast.service.ts
@Injectable({ providedIn: 'root' })
export class ForecastService {
  private http = inject(HttpClient);

  getForecast() {
    return this.http.get<ForecastData>('/api/forecast');
  }

  generateForecast() {
    return this.http.post<ForecastResult>('/api/forecast/generate', {});
  }
}
```

### 1.6 Frontend-App: `apps/billing`

#### Routen

```
/billing                Rechnungsliste
/billing/:id            Rechnungsdetail
/billing/create         Neue Rechnung erstellen
```

Nutzt `shared-ui` (DataTable, KpiCard, StatusBadge). Hat **keinen** Bezug zum Revenue Forecast. Kein ForecastService, keine Forecast-Route, kein TrendLine.

Dient als **Kontrollgruppe**: Toggles in Dashboard duerfen Billing nicht beeinflussen.

#### Seiten

**BillingListComponent** — Rechnungsliste:
- `DataTableComponent` mit Mock-Rechnungen (Nummer, Datum, Betrag, Status)
- `StatusBadgeComponent` fuer Rechnungsstatus (Offen, Bezahlt, Ueberfaellig)

**BillingDetailComponent** — Rechnungsdetail:
- Hardkodierte Rechnungsdaten basierend auf `:id`

**BillingCreateComponent** — Neue Rechnung:
- Einfaches Formular (Platzhalter, kein echtes Submit)

### 1.7 Backend-App: `apps/api`

#### Endpunkte

```
GET  /api/health                    Health-Check (immer aktiv)
GET  /api/kpis                      KPI-Daten (immer aktiv)
GET  /api/forecast                  Forecast-Daten (spaeter hinter Toggle)
POST /api/forecast/generate         Prognose berechnen (spaeter hinter Toggle)
```

#### Controller

**HealthController:**
```typescript
@Get('health')
getHealth() {
  return { status: 'ok', timestamp: new Date().toISOString() };
}
```

**KpisController:**
```typescript
@Get('kpis')
getKpis() {
  return {
    revenue: { value: 1_250_000, trend: 'up', change: 12.5 },
    customers: { value: 3_842, trend: 'up', change: 8.3 },
    orders: { value: 15_291, trend: 'stable', change: 0.2 },
  };
}
```

**ForecastController:**
```typescript
@Get('forecast')
getForecast() {
  // Spaeter: Toggle-Guard prueft hier
  return {
    data: [
      { month: '2026-04', revenue: 1_300_000 },
      { month: '2026-05', revenue: 1_350_000 },
      { month: '2026-06', revenue: 1_420_000 },
    ],
    generatedAt: new Date().toISOString(),
  };
}

@Post('forecast/generate')
generateForecast() {
  // Spaeter: Toggle-Guard prueft hier
  return {
    status: 'completed',
    forecast: [
      { month: '2026-07', revenue: 1_480_000 },
      { month: '2026-08', revenue: 1_510_000 },
    ],
    generatedAt: new Date().toISOString(),
  };
}
```

#### Proxy-Konfiguration

Frontend-Apps brauchen einen Proxy zu `/api` (NestJS laeuft auf einem anderen Port).

```json
// apps/dashboard/proxy.conf.json
{
  "/api": {
    "target": "http://localhost:3000",
    "secure": false
  }
}
```

Gleiche Proxy-Config fuer `apps/billing`, falls noetig.

### 1.8 Abhaengigkeiten zwischen Apps

```
apps/dashboard ──> libs/shared-ui  (DataTable, KpiCard, StatusBadge, TrendLine)
apps/billing   ──> libs/shared-ui  (DataTable, KpiCard, StatusBadge — KEIN TrendLine)
apps/api       (nutzt shared-ui nicht)
```

### 1.9 Starten und verifizieren

```bash
# Backend starten
npx nx serve api

# Dashboard starten (in separatem Terminal)
npx nx serve dashboard

# Billing starten (in separatem Terminal)
npx nx serve billing
```

#### Verifikation auf `main` (ohne Toggles)

| Route | Erwartung |
|-------|-----------|
| `http://localhost:4200/dashboard` | KPI-Kacheln sichtbar |
| `http://localhost:4200/dashboard/forecast` | Roter Dummy-Container sichtbar |
| `http://localhost:4200/dashboard` — Sidebar | Link "Prognose" sichtbar |
| `http://localhost:4201/billing` | Rechnungsliste sichtbar |
| `http://localhost:3000/api/health` | `{ "status": "ok" }` |
| `http://localhost:3000/api/kpis` | KPI-JSON |
| `http://localhost:3000/api/forecast` | Forecast-JSON (200) |

**Auf `main` ist ALLES sichtbar.** Das ist beabsichtigt — es simuliert den Zustand "unfertiges Feature auf dem Master-Branch" aus IST_SITUATION.

---

## 2. Tool-Branches

Jeder Branch forkt von `main` und fuegt die Toggle-Integration fuer ein Tool hinzu. Die Aufgabe ist fuer alle drei identisch:

> Integriere ein Feature-Flag-System, sodass ein Patch-Day-Deploy stattfinden koennte, ohne dass das unfertige "Revenue Forecast"-Feature — weder im Frontend noch im Backend — fuer Endnutzer sichtbar waere.

### Muss-Anforderungen (gelten fuer alle drei Branches)

| # | Anforderung |
|---|-------------|
| M1 | Feature auf Produktion **nicht sichtbar** — weder Route, Sidebar-Link, noch API-Endpunkt |
| M2 | Feature auf DEV/Staging **sichtbar** — Frontend und Backend |
| M3 | **Derselbe Toggle** steuert Frontend und Backend |
| M4 | Toggle-Umschaltung **ohne Deployment/Restart** |
| M5 | Integration ueber **OpenFeature SDK** (Frontend + Backend) |
| M6 | Toggle-Status **pro Stage sichtbar** in einer UI |
| M7 | Toggle hat einen **definierten Lebenszyklus** — Erstellung, Stale-Erkennung, Cleanup |
| M8 | `apps/billing` zeigt **keine** Forecast-Artefakte |

### Integrationspunkte im Code

An diesen Stellen wird in jedem Tool-Branch Code geaendert:

```
Frontend (apps/dashboard):
  a) Route /dashboard/forecast      --> Guard prueft Toggle
  b) Sidebar-Link "Prognose"        --> *ngIf / @if prueft Toggle
  c) ForecastPageComponent           --> wird nur bei Toggle ON geladen

Backend (apps/api):
  d) GET /api/forecast               --> Guard/Middleware prueft Toggle, 404 wenn OFF
  e) POST /api/forecast/generate     --> gleicher Guard

Provider-Setup:
  f) Angular: app.config.ts          --> OpenFeature-Provider initialisieren
  g) NestJS: app.module.ts           --> OpenFeature-Provider initialisieren
```

**Kommentare im Code** an den Integrationspunkten: Was ist tool-spezifisch vs. was ist OpenFeature-Standard.

### Toggle-Naming-Convention

```
revenue-forecast_2026-03_release
├── Feature ──┘      │       └── Typ
└── Erstelldatum ────┘
```

---

### 2.1 Branch `feature/goff` — GO Feature Flag + Custom UI

**Philosophie:** OpenFeature pur, kein Vendor, UI selbst gebaut.

#### Architektur

```
Config-File (flags.goff.yaml)
     │
     v
GOFF Relay Proxy  <── Polling ── Angular App (OpenFeature Web SDK)
     │
     └─────────── <── Polling ── NestJS App (OpenFeature Node SDK)

Custom UI ──> liest Relay-Proxy-API / Config-File
```

#### Setup

```bash
# OpenFeature SDKs
npm install @openfeature/web-sdk @openfeature/server-sdk

# GOFF Provider
npm install @openfeature/go-feature-flag-web-provider
npm install @openfeature/go-feature-flag-provider
```

**Docker Compose** fuer GOFF Relay Proxy:

```yaml
# docker-compose.yml
services:
  goff:
    image: gofeatureflag/go-feature-flag:latest
    ports:
      - "1031:1031"    # Relay Proxy API
    volumes:
      - ./flags.goff.yaml:/goff/flags.goff.yaml
    command: --config /goff/config.yaml
```

**Flag-Config** (`flags.goff.yaml`):

```yaml
# Drei Environments werden ueber Targeting Rules abgebildet
revenue-forecast_2026-03_release:
  variations:
    enabled: true
    disabled: false
  defaultRule:
    variation: disabled
  targeting:
    - name: dev-environment
      query: env eq "dev"
      variation: enabled
    - name: staging-environment
      query: env eq "staging"
      variation: enabled
```

**Custom UI:**
- Separate Angular-App oder einfache HTML-Seite
- Liest Toggle-Status via GOFF Relay Proxy API (`GET /v1/feature/...`)
- Zeigt Tabelle: Flag | DEV | Staging | Prod | Erstellt | Stale-Warnung
- Lesend reicht fuer die Stakeholder-Praesentation

#### Was dieser Branch testet (aus TEST_SZENARIO)
- Wie aufwaendig ist die Custom UI?
- Reicht eine selbstgebaute Loesung fuer M6?
- Ist GOFF der beste Provider-Swap-Kandidat?

---

### 2.2 Branch `feature/flipt` — Flipt Pro

**Philosophie:** Pragmatisch, Flat-Rate, minimales Ops.

#### Architektur

```
Flipt Server (Go-Binary, SQLite, 128 MB RAM)
     │
     ├──> gRPC/REST <── Angular App (OpenFeature Web SDK + Flipt Provider)
     │
     └──> gRPC/REST <── NestJS App (OpenFeature Node SDK + Flipt Provider)

Flipt UI (built-in, Port 8080) ──> Toggle-Management
```

#### Setup

```bash
# OpenFeature SDKs
npm install @openfeature/web-sdk @openfeature/server-sdk

# Flipt Provider
npm install @openfeature/flipt-web-provider
npm install @openfeature/flipt-provider
```

**Docker Compose:**

```yaml
# docker-compose.yml
services:
  flipt:
    image: flipt/flipt:latest
    ports:
      - "8080:8080"    # UI + REST API
      - "9000:9000"    # gRPC
    volumes:
      - flipt-data:/var/opt/flipt

volumes:
  flipt-data:
```

**Toggle-Setup in Flipt UI:**
1. Namespace/Environment fuer DEV, Staging, Produktion anlegen
2. Flag `revenue-forecast_2026-03_release` erstellen (Boolean)
3. DEV: ON, Staging: ON, Produktion: OFF

#### Was dieser Branch testet (aus TEST_SZENARIO)
- Reicht Flipts UI fuer den Fachbereich?
- DX ohne native Frontend-SDKs (nur OpenFeature-Provider)?
- Edge-Evaluation bei Cold Start?

---

### 2.3 Branch `feature/flagd` — flagd (CNCF/OpenFeature-Referenzimplementierung)

**Philosophie:** K8s-natives Feature-Flagging ohne Vendor. CNCF-Projekt, OpenFeature-Referenzimplementierung. Kein zusaetzlicher Dienst im Produktionsbetrieb auf OpenShift (dort uebernimmt der OpenFeature Operator die Injektion als Sidecar). Hier lokal per Docker Compose.

#### Architektur

```
Flag-Definitionen (flags.flagd.json)
     │  (File-Watch — Hot-Reload bei Aenderung)
     v
flagd (Go-Binary, kein DB, kein State)
     │
     ├──> gRPC (Port 8013)  <── NestJS App (OpenFeature Node SDK + flagd-provider)
     │
     └──> OFREP (Port 8016) <── Angular App (OpenFeature Web SDK + flagd-web-provider)

Keine UI. Flag-Definitionen werden per JSON-Datei verwaltet.
```

**K8s-Perspektive:** Dieselbe App-Integration (OpenFeature SDK + flagd-provider) funktioniert auf OpenShift mit dem OpenFeature Operator. Der Operator injiziert flagd als Sidecar und liest Flag-Definitionen aus `FeatureFlag`-CRDs statt aus einer JSON-Datei. Der Application-Code aendert sich nicht.

```
Lokal (Docker Compose):        OpenShift (Operator):
flags.flagd.json                FeatureFlag CRD (K8s-Ressource)
     │                               │
     v                               v
flagd Container                 flagd Sidecar (auto-injected)
     │                               │
     v                               v
OpenFeature SDK                 OpenFeature SDK  ← identischer Code
```

#### Setup

```bash
# OpenFeature SDKs
npm install @openfeature/web-sdk @openfeature/server-sdk

# flagd Provider
npm install @openfeature/flagd-web-provider    # Angular (connect/OFREP)
npm install @openfeature/flagd-provider         # NestJS (gRPC)
```

**Docker Compose:**

```yaml
# docker-compose.yml
services:
  flagd:
    image: ghcr.io/open-feature/flagd:latest
    command:
      - start
      - --uri
      - file:./etc/flagd/flags.flagd.json
      - --cors-origin
      - http://localhost:4200    # Angular Dashboard
    ports:
      - "8013:8013"    # gRPC + connect protocol (NestJS)
      - "8016:8016"    # OFREP (Angular)
    volumes:
      - ./flags.flagd.json:/etc/flagd/flags.flagd.json
```

**Flag-Definitionen** (`flags.flagd.json`):

```json
{
  "$schema": "https://flagd.dev/schema/v0/flags.json",
  "flags": {
    "revenue-forecast_2026-03_release": {
      "state": "ENABLED",
      "variants": {
        "on": true,
        "off": false
      },
      "defaultVariant": "off",
      "targeting": {
        "if": [
          { "==": [{ "var": "environment" }, "dev"] },
          "on",
          { "if": [
            { "==": [{ "var": "environment" }, "staging"] },
            "on",
            "off"
          ]}
        ]
      }
    }
  }
}
```

Targeting nutzt [JsonLogic](https://jsonlogic.com/). Die `environment`-Variable wird per Evaluation Context aus der App uebergeben:

```typescript
// NestJS — Evaluation Context setzt das Environment
const client = OpenFeature.getClient();
const enabled = await client.getBooleanValue(
  'revenue-forecast_2026-03_release',
  false,
  { environment: process.env.STAGE || 'dev' }
);
```

**Toggle-Aenderung ohne Restart:** flagd ueberwacht die JSON-Datei per File-Watch. Aenderung an `flags.flagd.json` → flagd laedt neu → SDKs erhalten Updates via Streaming. Kein Container-Restart, kein Deployment.

**Offline-Modus fuer lokale Entwicklung:**

```typescript
// NestJS — komplett ohne flagd-Container
import { FlagdProvider } from '@openfeature/flagd-provider';

OpenFeature.setProvider(new FlagdProvider({
  resolverType: 'in-process',
  offlineFlagSourcePath: './flags.flagd.json',   // liest direkt aus Datei
}));
```

#### Was dieser Branch testet (aus TEST_SZENARIO)
- flagd als OpenFeature-Referenzimplementierung — ist die DX naeher am Standard als GOFF/Flipt?
- Hot-Reload per File-Watch — reicht das fuer M4 (Toggle ohne Restart)?
- JsonLogic-Targeting — ist die Syntax fuer per-Environment-Regeln handhabbar?
- Offline-/In-Process-Modus — wie verhaelt sich Cold Start und Laufzeit-Ausfall (S4/S5)?
- K8s-Readiness — validiert diese lokale Integration den Pfad zum OpenFeature Operator auf OpenShift?
- Keine UI (wie GOFF) — aber: ist das akzeptabel wenn flagd auf OpenShift hinter GitOps-managed CRDs steht?

---

## 3. Szenarien

Die 6 Szenarien sind in `TEST_SZENARIO.md` (Abschnitt 7) vollstaendig beschrieben. Hier die Kurzuebersicht:

| # | Szenario | Kernfrage |
|---|----------|-----------|
| S1 | Patch-Day-Deploy (Full-Stack) | Toggle schuetzt unfertiges Feature auf Produktion |
| S2 | Feature Go-Live ohne Deployment | Toggle auf Produktion ON, kein Restart |
| S3 | Kill-Switch | Feature sofort abschalten bei Bug |
| S4 | Cold Start bei Service-Ausfall | App startet ohne Toggle-Service — was passiert? |
| S5 | Laufzeit-Ausfall | Toggle-Service faellt im Betrieb aus — Cache? |
| S6 | Provider-Swap | OpenFeature-Provider austauschen, Application-Code bleibt gleich |

3 Tools x 6 Szenarien = **18 Durchlaeufe**. Ergebnisse protokollieren fuer die Stakeholder-Praesentation.

---

## 4. Bewertungspunkte

Nach Abschluss der Szenarien pro Tool dokumentieren:

| # | Bewertungspunkt | Beobachtung |
|---|-----------------|-------------|
| B1 | Cross-Stack-Konsistenz | Selber Toggle, selber Zustand in FE + BE? |
| B2 | Cold-Start-Verhalten | Default-Strategie bei Service-Ausfall |
| B3 | Laufzeit-Resilienz | Cache-Verhalten bei Ausfall im Betrieb |
| B4 | Fachbereich-UI | Screenshots erstellen — versteht eine nicht-technische Person den Toggle-Status? |
| B5 | DX Frontend | Zeilen Code, Dateien, Schritte fuer neuen Toggle in Angular |
| B6 | DX Backend | Zeilen Code, Dateien, Schritte fuer neuen Toggle in NestJS |
| B7 | Ops-Aufwand | Was muss deployt und betrieben werden? |
| B8 | Provider-Swap | Wie viele Zeilen aendern sich? Wo bricht die Abstraktion? |
| B9 | Lifecycle-Support | Stale-Erkennung, Cleanup-Hinweise, Audit-Trail |
| B10 | Gesamtkosten | Tool-Lizenz + Infra + Eigenaufwand |

---

## 5. Ergebnisse

Nach der Evaluation entstehen:

- **Ergebnis-Protokoll:** 18 Durchlaeufe, bestanden / nicht bestanden / Einschraenkung
- **UI-Screenshots:** Pro Tool Toggle-Uebersicht, Environment-Ansicht
- **Code-Diff pro Tool:** `git diff main..feature/goff`, etc.
- **Empfehlung:** Begruendete Werkzeug-Empfehlung fuer den MADR
