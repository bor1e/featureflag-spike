# Flipt Setup Guide — Branch `feature/migrate-to-flipt`

Flipt + OpenFeature SDK. Declarative YAML flags, built-in UI, OFREP support.

---

## Voraussetzungen

| Tool | Version |
|------|---------|
| Node.js | >= 20.x |
| Docker + Docker Compose | latest |
| npm | >= 10.x |

---

## 1. Flipt starten

```bash
docker compose up -d
```

Verifizieren:

```bash
curl http://localhost:8080/health
```

Erwartung: `200 OK` mit Health-Status.

Flipt UI: http://localhost:8080 — Built-in UI fuer Flag-Management (read-only im local-Storage-Modus).

Flag-Konfiguration liegt in `features.yml`. Aenderungen werden automatisch per Polling (10s) uebernommen — kein Neustart noetig.

---

## 2. Dependencies installieren

```bash
npm install
```

---

## 3. Apps starten

Drei separate Terminals:

```bash
# Terminal 1 — Backend API (Port 3333)
# Production-Modus (Default — Forecast versteckt):
npx nx serve api
# Oder DEV-Modus (Forecast sichtbar):
FEATURE_FLAG_ENV=dev npx nx serve api

# Terminal 2 — Dashboard (Port 4200)
npx nx serve dashboard

# Terminal 3 — Billing (Port 4201)
npx nx serve billing
```

> **Hinweis:** `FEATURE_FLAG_ENV=dev` ist eine Environment-Variable, die dem Befehl vorangestellt wird — kein eigenstaendiger Befehl.

Optional — Custom Toggle UI (Port 4202):

```bash
# Terminal 4 — Toggle Admin
npx nx serve toggle-admin
```

---

## 4. Ports

| App | Port | URL |
|-----|------|-----|
| Flipt (UI + REST + OFREP) | 8080 | http://localhost:8080 |
| Flipt gRPC | 9000 | — |
| NestJS API | 3333 | http://localhost:3333/api |
| Dashboard | 4200 | http://localhost:4200 |
| Billing | 4201 | http://localhost:4201 |
| Toggle Admin UI | 4202 | http://localhost:4202 |

---

## 5. Umgebung konfigurieren

**Backend:** Umgebung per Environment-Variable (`FEATURE_FLAG_ENV`) setzen.

```bash
# DEV — Forecast sichtbar
FEATURE_FLAG_ENV=dev npx nx serve api

# Staging — Forecast sichtbar
FEATURE_FLAG_ENV=staging npx nx serve api

# Production (Default) — Forecast versteckt
npx nx serve api
```

**Frontend:** Das Dashboard nutzt `environment.ts` / `environment.development.ts`. Im Dev-Server (`nx serve dashboard`) wird automatisch die Development-Umgebung mit `featureFlagEnv: 'dev'` verwendet. Im Production-Build gilt `featureFlagEnv: 'production'`.

---

## 6. Szenario-Verifizierung

### S1: Patch-Day-Deploy (Full-Stack)

**Kernfrage:** Toggle schuetzt unfertiges Feature auf Produktion.

**Schritte:**

1. Flipt starten: `docker compose up -d`
2. API im Production-Modus starten: `npx nx serve api`
3. Dashboard im Production-Modus starten: `npx nx serve dashboard --configuration=production`
4. Billing starten: `npx nx serve billing`

**Verifizierung:**

| Pruefpunkt | Erwartung | Befehl |
|------------|-----------|--------|
| API Forecast | `404 Not Found` | `curl -s -o /dev/null -w "%{http_code}" http://localhost:3333/api/forecast` |
| API Forecast Generate | `404 Not Found` | `curl -s -o /dev/null -w "%{http_code}" -X POST http://localhost:3333/api/forecast/generate` |
| API Health | `200` + JSON | `curl http://localhost:3333/api/health` |
| API KPIs | `200` + JSON | `curl http://localhost:3333/api/kpis` |
| Dashboard Sidebar | Kein "Prognose"-Link | Browser: http://localhost:4200 |
| Dashboard /forecast Route | Redirect auf /dashboard | Browser: http://localhost:4200/dashboard/forecast |
| Billing | Keine Forecast-Artefakte | Browser: http://localhost:4201 |

> **Wichtig:** Dashboard und API muessen im gleichen Modus laufen. Das Dashboard steuert die Sidebar-Sichtbarkeit ueber den Flipt Web-Provider (`featureFlagEnv`), die API schuetzt die Endpunkte ueber den Flipt Server-Provider (`FEATURE_FLAG_ENV`).

**Dann im DEV-Modus testen:**

```bash
# Terminal 1 — API mit DEV-Toggle
FEATURE_FLAG_ENV=dev npx nx serve api

# Terminal 2 — Dashboard (serve nutzt standardmaessig development-Konfiguration)
npx nx serve dashboard
```

| Pruefpunkt | Erwartung | Befehl |
|------------|-----------|--------|
| API Forecast | `200` + Forecast-JSON | `curl http://localhost:3333/api/forecast` |
| Dashboard Sidebar | "Prognose"-Link sichtbar | Browser: http://localhost:4200 |
| Dashboard /forecast | Revenue Forecast Seite laedt Daten vom Backend | Browser: http://localhost:4200/dashboard/forecast |

---

### S2: Feature Go-Live ohne Deployment

**Kernfrage:** Toggle auf Produktion ON, kein Restart.

**Schritte:**

1. Alle Apps laufen im Production-Modus
2. Verifizieren: Forecast ist unsichtbar (wie S1)
3. `features.yml` bearbeiten — `enabled` auf `true` setzen:

```yaml
flags:
  - key: revenue-forecast_2026-03_release
    name: Revenue Forecast Release Toggle
    type: BOOLEAN_FLAG_TYPE
    enabled: true    # <-- von false auf true aendern
    # ... rest bleibt gleich
```

4. Warten (max 10s Polling-Intervall)

**Verifizierung:**

| Pruefpunkt | Erwartung |
|------------|-----------|
| API Forecast | `200` + JSON (ohne Restart) |
| Dashboard | "Prognose"-Link erscheint (nach Page-Refresh) |

5. Aenderung zuruecksetzen: `enabled: false`

---

### S3: Kill-Switch

**Kernfrage:** Feature sofort abschalten bei Bug.

**Schritte:**

1. Feature ist ON (`enabled: true`)
2. Verifizieren: Forecast sichtbar
3. `features.yml` bearbeiten: `enabled: false`
4. Warten (max 10s)

**Verifizierung:**

| Pruefpunkt | Erwartung |
|------------|-----------|
| API Forecast | `404` (ohne Restart) |
| Dashboard | "Prognose"-Link verschwindet (nach Refresh) |

**Zeitmessung:** Vom Speichern der YAML bis zur Aenderung im API-Response.

---

### S4: Cold Start bei Service-Ausfall

**Kernfrage:** App startet ohne Toggle-Service — was passiert?

**Schritte:**

1. Flipt stoppen: `docker compose down`
2. API neu starten: `npx nx serve api`
3. Dashboard neu laden

**Verifizierung:**

| Pruefpunkt | Erwartung |
|------------|-----------|
| API startet | Ja — Fehler wird geloggt, App laeuft weiter |
| API Forecast | `404` (Default: OFF) |
| Dashboard | Kein "Prognose"-Link (Default: OFF) |
| API Health | `200` — Kernfunktion nicht beeintraechtigt |
| Billing | Funktioniert normal |

**Dann Flipt wieder starten:**

```bash
docker compose up -d
```

---

### S5: Laufzeit-Ausfall

**Kernfrage:** Toggle-Service faellt im Betrieb aus — Cache?

**Schritte:**

1. Alles laeuft, Feature ist ON (DEV-Modus)
2. Verifizieren: Forecast sichtbar
3. Flipt stoppen: `docker compose down`
4. Sofort testen (nicht neu starten!)

**Verifizierung:**

| Pruefpunkt | Erwartung |
|------------|-----------|
| API Forecast | Ergebnis haengt vom Provider-Cache ab |
| Dashboard | Letzter bekannter Flag-Status wird verwendet |

5. Flipt wieder starten: `docker compose up -d`

---

### S6: Provider-Swap

**Vorgehen:** Grep nach `[FLIPT-SPECIFIC]` im Code.

```bash
grep -r "\[FLIPT-SPECIFIC\]" apps/
```

Nur diese Stellen aendern sich bei einem Provider-Swap:

| Datei | Was aendern |
|-------|-------------|
| `apps/api/src/app/feature-flag/feature-flag.module.ts` | `FliptProvider` durch anderen Provider ersetzen |
| `apps/dashboard/src/app/feature-flag/feature-flag-initializer.ts` | `FliptWebProvider` durch anderen Provider ersetzen |
| `apps/dashboard/src/app/app.config.ts` | Keine Aenderung (nutzt nur `initializeFeatureFlags`) |
| `apps/api/src/app/app.module.ts` | Keine Aenderung (nutzt nur `FeatureFlagModule`) |

Alles mit `[OPENFEATURE-STANDARD]` bleibt unveraendert.

```bash
grep -r "\[OPENFEATURE-STANDARD\]" apps/
```

---

## 7. Toggle Admin UI verifizieren

```bash
npx nx serve toggle-admin
```

Browser: http://localhost:4202

| Pruefpunkt | Erwartung |
|------------|-----------|
| Tabelle wird geladen | Flag `revenue-forecast_2026-03_release` sichtbar |
| DEV-Spalte | ON (gruen) |
| Staging-Spalte | ON (gruen) |
| Prod-Spalte | OFF (rot) |
| Erstellt-Spalte | 2026-03 |
| Status-Spalte | Aktiv oder STALE |
| Aktualisieren-Button | Laedt Status neu von Flipt |

---

## 8. Muss-Anforderungen Checkliste

| # | Anforderung | Status | Nachweis |
|---|-------------|--------|----------|
| M1 | Feature auf Produktion nicht sichtbar | Pruefen | S1: API=404, Sidebar=versteckt, Route=Redirect |
| M2 | Feature auf DEV/Staging sichtbar | Pruefen | S1 DEV-Modus: API=200, Sidebar=sichtbar |
| M3 | Derselbe Toggle steuert FE + BE | Pruefen | `revenue-forecast_2026-03_release` in beiden |
| M4 | Toggle-Umschaltung ohne Restart | Pruefen | S2: YAML aendern, max 10s warten |
| M5 | OpenFeature SDK Integration | Pruefen | `grep -r "openfeature" apps/` |
| M6 | Toggle-Status pro Stage sichtbar | Pruefen | Toggle Admin UI auf Port 4202 |
| M7 | Definierter Lebenszyklus | Pruefen | Stale-Erkennung in Toggle Admin UI |
| M8 | Billing zeigt keine Forecast-Artefakte | Pruefen | `grep -r "forecast\|toggle\|feature-flag" apps/billing/src/` |

---

## 9. Aufaeumen

```bash
docker compose down
```
