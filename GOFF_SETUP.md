# GOFF Setup Guide — Branch `feature/goff`

GO Feature Flag + Custom UI. OpenFeature pur, kein Vendor-Lock-in, UI selbst gebaut.

---

## Voraussetzungen

| Tool | Version |
|------|---------|
| Node.js | >= 20.x |
| Docker + Docker Compose | latest |
| npm | >= 10.x |

---

## 1. GOFF Relay Proxy starten

```bash
docker compose up -d
```

Verifizieren:

```bash
curl http://localhost:1031/health
```

Erwartung: `200 OK` mit Health-Status.

Flag-Konfiguration liegt in `flags.goff.yaml`. Aenderungen werden automatisch per Polling (1s) uebernommen — kein Neustart noetig.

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

> **Hinweis:** `FEATURE_FLAG_ENV=dev` ist eine Environment-Variable, die dem Befehl vorangestellt wird — kein eigenstaendiger Befehl. Die Syntax ist `VARIABLE=wert befehl`.

Optional — Custom Toggle UI (Port 4202):

```bash
# Terminal 4 — Toggle Admin
npx nx serve toggle-admin
```

---

## 4. Ports

| App | Port | URL |
|-----|------|-----|
| GOFF Relay Proxy | 1031 | http://localhost:1031 |
| NestJS API | 3333 | http://localhost:3333/api |
| Dashboard | 4200 | http://localhost:4200 |
| Billing | 4201 | http://localhost:4201 |
| Toggle Admin UI | 4202 | http://localhost:4202 |

---

## 5. Umgebung konfigurieren

**Backend:** Umgebung per Environment-Variable (`FEATURE_FLAG_ENV`) setzen. Die Variable wird dem Befehl als Praefix vorangestellt — **nicht** als separater Befehl.

```bash
# DEV — Forecast sichtbar
FEATURE_FLAG_ENV=dev npx nx serve api

# Staging — Forecast sichtbar
FEATURE_FLAG_ENV=staging npx nx serve api

# Production (Default) — Forecast versteckt
npx nx serve api
```

> **Achtung:** `dev npx nx serve api` (ohne `FEATURE_FLAG_ENV=`) funktioniert nicht — die Shell interpretiert `dev` als Befehl.

**Frontend:** Das Dashboard nutzt `environment.ts` / `environment.development.ts`. Im Dev-Server (`nx serve dashboard`) wird automatisch die Development-Umgebung mit `featureFlagEnv: 'dev'` verwendet. Im Production-Build gilt `featureFlagEnv: 'production'`.

---

## 6. Szenario-Verifizierung

### S1: Patch-Day-Deploy (Full-Stack)

**Kernfrage:** Toggle schuetzt unfertiges Feature auf Produktion.

**Schritte:**

1. GOFF starten: `docker compose up -d`
2. API im Production-Modus starten: `npx nx serve api` (FEATURE_FLAG_ENV nicht gesetzt = production)
3. Dashboard im Production-Modus starten: `npx nx serve dashboard --configuration=production` (nutzt `environment.ts` mit `featureFlagEnv: 'production'`)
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

> **Wichtig:** Dashboard und API muessen im gleichen Modus laufen. Das Dashboard steuert die Sidebar-Sichtbarkeit ueber den GOFF Web-Provider (`featureFlagEnv`), die API schuetzt die Endpunkte ueber den GOFF Server-Provider (`FEATURE_FLAG_ENV`). Laufen beide auf unterschiedlichen Umgebungen, kann die Sidebar einen Link anzeigen, der auf der API 404 liefert.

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
3. `flags.goff.yaml` bearbeiten — neue Targeting-Rule hinzufuegen:

```yaml
revenue-forecast_2026-03_release:
  variations:
    enabled: true
    disabled: false
  defaultRule:
    variation: enabled     # <-- von "disabled" auf "enabled" aendern
  targeting:
    - name: dev-environment
      query: env eq "dev"
      variation: enabled
    - name: staging-environment
      query: env eq "staging"
      variation: enabled
```

4. Warten (max 1s Polling-Intervall)

**Verifizierung:**

| Pruefpunkt | Erwartung |
|------------|-----------|
| API Forecast | `200` + JSON (ohne Restart) |
| Dashboard | "Prognose"-Link erscheint (nach Page-Refresh) |

5. Aenderung zuruecksetzen: `defaultRule.variation: disabled`

---

### S3: Kill-Switch

**Kernfrage:** Feature sofort abschalten bei Bug.

**Schritte:**

1. Feature ist ON (defaultRule: enabled)
2. Verifizieren: Forecast sichtbar
3. `flags.goff.yaml` bearbeiten: `defaultRule.variation: disabled`
4. Warten (max 1s)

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

1. GOFF stoppen: `docker compose down`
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

**Dann GOFF wieder starten:**

```bash
docker compose up -d
```

| Pruefpunkt | Erwartung |
|------------|-----------|
| API Forecast (DEV) | Toggle wird nach Reconnect ausgewertet |

---

### S5: Laufzeit-Ausfall

**Kernfrage:** Toggle-Service faellt im Betrieb aus — Cache?

**Schritte:**

1. Alles laeuft, Feature ist ON (DEV-Modus)
2. Verifizieren: Forecast sichtbar
3. GOFF stoppen: `docker compose down`
4. Sofort testen (nicht neu starten!)

**Verifizierung:**

| Pruefpunkt | Erwartung |
|------------|-----------|
| API Forecast | Ergebnis haengt vom Provider-Cache ab |
| Dashboard | Letzter bekannter Flag-Status wird verwendet |

**Beobachten:**
- Wie lange bleibt der gecachte Wert?
- Faellt die Evaluation auf Default (OFF) zurueck?
- Gibt es Fehlermeldungen im Log?

5. GOFF wieder starten: `docker compose up -d`

---

### S6: Provider-Swap

**Kernfrage:** OpenFeature-Provider austauschen, Application-Code bleibt gleich.

**Vorgehen:** Grep nach `[GOFF-SPECIFIC]` im Code.

```bash
grep -r "\[GOFF-SPECIFIC\]" apps/
```

Nur diese Stellen aendern sich bei einem Provider-Swap:

| Datei | Was aendern |
|-------|-------------|
| `apps/api/src/app/feature-flag/feature-flag.module.ts` | `GoFeatureFlagProvider` durch anderen Provider ersetzen |
| `apps/dashboard/src/app/feature-flag/feature-flag-initializer.ts` | `GoFeatureFlagWebProvider` durch anderen Provider ersetzen |
| `apps/dashboard/src/app/app.config.ts` | Keine Aenderung (nutzt nur `initializeFeatureFlags`) |
| `apps/api/src/app/app.module.ts` | Keine Aenderung (nutzt nur `FeatureFlagModule`) |

Alles mit `[OPENFEATURE-STANDARD]` bleibt unveraendert.

```bash
grep -r "\[OPENFEATURE-STANDARD\]" apps/
```

**Metrik:** Anzahl geaenderter Zeilen bei Provider-Swap.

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
| Status-Spalte | Aktiv oder STALE (abhaengig vom aktuellen Datum) |
| Aktualisieren-Button | Laedt Status neu vom GOFF Relay Proxy |

---

## 8. Muss-Anforderungen Checkliste

| # | Anforderung | Status | Nachweis |
|---|-------------|--------|----------|
| M1 | Feature auf Produktion nicht sichtbar | Pruefen | S1: API=404, Sidebar=versteckt, Route=Redirect |
| M2 | Feature auf DEV/Staging sichtbar | Pruefen | S1 DEV-Modus: API=200, Sidebar=sichtbar |
| M3 | Derselbe Toggle steuert FE + BE | Pruefen | `revenue-forecast_2026-03_release` in beiden |
| M4 | Toggle-Umschaltung ohne Restart | Pruefen | S2: YAML aendern, max 1s warten |
| M5 | OpenFeature SDK Integration | Pruefen | `grep -r "openfeature" apps/` |
| M6 | Toggle-Status pro Stage sichtbar | Pruefen | Toggle Admin UI auf Port 4202 |
| M7 | Definierter Lebenszyklus | Pruefen | Stale-Erkennung in Toggle Admin UI |
| M8 | Billing zeigt keine Forecast-Artefakte | Pruefen | `grep -r "forecast\|toggle\|feature-flag" apps/billing/src/` |

---

## 9. Aufaeumen

```bash
docker compose down
```
