# Migration: GOFF → Flipt

## Infrastruktur

| | GOFF | Flipt |
|---|---|---|
| Docker Image | `gofeatureflag/go-feature-flag:latest` | `flipt/flipt:latest` |
| Ports | 1031 (Relay Proxy API) | 8080 (UI + REST + OFREP), 9000 (gRPC) |
| Flag-Datei | `flags.goff.yaml` (custom GOFF-Format) | `features.yml` (Flipt declarative Format) |
| Server-Config | `goff-proxy-config.yaml` (Polling-Intervall, Retriever) | Environment-Variablen (`FLIPT_STORAGE_TYPE`, `FLIPT_STORAGE_LOCAL_PATH`) |
| UI | Keine (Custom Toggle Admin) | Built-in UI auf Port 8080 (read-only) + Custom Toggle Admin |
| Polling-Intervall | 1s | 10s (Flipt Default) |
| CORS | Nicht konfiguriert | `FLIPT_CORS_ENABLED=true` |

## Flag-Konfiguration

**GOFF** — Targeting Rules mit Query-Syntax:

```yaml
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
```

**Flipt** — Segments mit Constraints und Rollouts:

```yaml
flags:
  - key: revenue-forecast_2026-03_release
    type: BOOLEAN_FLAG_TYPE
    enabled: false
    rollouts:
      - segment:
          key: dev-environment
          value: true

segments:
  - key: dev-environment
    match_type: ALL_MATCH_TYPE
    constraints:
      - type: STRING_COMPARISON_TYPE
        property: env
        operator: eq
        value: dev
```

**Go-Live-Mechanismus:**
- GOFF: `defaultRule.variation: disabled` → `enabled`
- Flipt: `enabled: false` → `true`

## npm-Pakete

| Entfernt | Hinzugefuegt |
|----------|--------------|
| `@openfeature/go-feature-flag-provider` | `@openfeature/flipt-provider` |
| `@openfeature/go-feature-flag-web-provider` | `@openfeature/flipt-web-provider` |

## Geaenderte Dateien

### Provider-Setup (FLIPT-SPECIFIC)

| Datei | Aenderung |
|-------|-----------|
| `apps/api/src/app/feature-flag/feature-flag.module.ts` | `GoFeatureFlagProvider({endpoint})` → `FliptProvider('default', {url})` |
| `apps/dashboard/src/app/feature-flag/feature-flag-initializer.ts` | `GoFeatureFlagWebProvider({endpoint})` → `FliptWebProvider('default', {url})` |
| `apps/dashboard/src/environments/environment.ts` | `goffEndpoint: 'http://localhost:1031'` → `fliptEndpoint: 'http://localhost:8080'` |
| `apps/dashboard/src/environments/environment.development.ts` | Gleiche Aenderung |

### Toggle Admin

| Datei | Aenderung |
|-------|-----------|
| `goff-relay-client.ts` → `flipt-evaluation-client.ts` | `GoffRelayClient` → `FliptEvaluationClient`, OFREP-Basis `/goff-api/` → `/flipt-api/` |
| `toggle-overview/toggle-overview.ts` | Import-Pfad aktualisiert |
| `toggle-overview/toggle-overview.html` | Subtitle: "GOFF Relay Proxy" → "Flipt" |
| `proxy.conf.json` | `/goff-api` → `/flipt-api`, Target-Port 1031 → 8080 |

### Infrastruktur

| Datei | Aenderung |
|-------|-----------|
| `docker-compose.yml` | GOFF-Service → Flipt-Service |
| `flags.goff.yaml` | Geloescht |
| `goff-proxy-config.yaml` | Geloescht |
| `features.yml` | Neu (Flipt-Format) |

### Dokumentation

| Datei | Aenderung |
|-------|-----------|
| `GOFF_SETUP.md` | Geloescht |
| `FLIPT_SETUP.md` | Neu |

## Unveraendert (OPENFEATURE-STANDARD)

Diese Dateien blieben vollstaendig unveraendert — sie demonstrieren die Provider-Swap-Faehigkeit von OpenFeature:

- `apps/api/src/app/feature-flag/feature-flag-evaluator.ts`
- `apps/api/src/app/feature-flag/revenue-forecast-toggle.guard.ts`
- `apps/api/src/app/feature-flag/toggle-names.ts`
- `apps/api/src/app/controllers/forecast.controller.ts`
- `apps/dashboard/src/app/feature-flag/feature-flag-evaluator.ts`
- `apps/dashboard/src/app/feature-flag/revenue-forecast-toggle.guard.ts`
- `apps/dashboard/src/app/feature-flag/toggle-names.ts`
- `apps/dashboard/src/app/app.routes.ts`
- `apps/dashboard/src/app/app.ts` + `app.html`
- Gesamte `apps/billing/` App

## Metriken

| Metrik | Wert |
|--------|------|
| Dateien geaendert | 12 |
| Dateien geloescht | 4 (`flags.goff.yaml`, `goff-proxy-config.yaml`, `GOFF_SETUP.md`, `goff-relay-client.ts`) |
| Dateien neu | 3 (`features.yml`, `FLIPT_SETUP.md`, `flipt-evaluation-client.ts`) |
| OpenFeature-Standard-Code geaendert | 0 Zeilen |
