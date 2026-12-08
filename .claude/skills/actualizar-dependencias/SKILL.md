---
name: actualizar-dependencias
description: Actualiza dependencias de Pigmento Studio, verifica los paquetes que entran y clasifica el riesgo del cambio antes de integrarlo. Usar cuando se pida "actualiza dependencias", "revisa deps", "cierra las alertas de Dependabot", "sube Next/Payload/React/Carbon", "pnpm outdated", "pnpm audit", o antes de un deploy a produccion.
---

# Actualizar dependencias

Portada de la skill de Atom Academy (2026-12-08) y adaptada a este repo. Fundamento y
fuentes: `~/.cache/atom-academy-investigacion/reports/Actualización segura de dependencias.md`.

Medido con pnpm 10.33.0 (`packageManager` de `package.json`). Si `pnpm -v` da otra major,
comprueba cada flag con `--help` antes de usarlo.

## Lo que no se negocia

- Instalar, quitar o subir dependencias necesita el OK de Karen (regla global). Esta skill
  prepara el cambio y lo justifica; no lo integra sola.
- Un cambio de dependencias por rama y por commit, nunca mezclado con una funcion. Rama
  `fix/...` si cierra alertas, `chore/...` si no. PR con `gh pr merge --auto --rebase` (el
  repo solo admite rebase).
- Todos los `@payloadcms/*` y `payload` suben juntos a la misma version. Antes de subir
  `next`: `npm view @payloadcms/next@<version> peerDependencies`.
- Los `@carbon/*` suben juntos: comparten tokens y un desfase rompe el tema en silencio.
- Una major no entra sin aprobacion explicita de Karen.
- Nunca `--no-verify`, nunca `pnpm approve-builds` en lote, nunca `pnpm audit --fix`
  (escribe overrides sin acotar).
- `ignoredBuiltDependencies` de `pnpm-workspace.yaml` bloquea la telemetria de `@carbon/*` y
  `@ibm/*` a proposito. Un paquete nuevo de esas familias entra a esa lista, no a
  `onlyBuiltDependencies`.
- Ninguna version con menos de 72 horas publicada entra al lockfile, ni directa ni
  transitiva (decision de Karen, 2026-12-08). Unica excepcion: la correccion de una
  vulnerabilidad en explotacion (KEV), y se anota en el CHANGELOG.

## 1. Inventario

```sh
gh api 'repos/PigmentoStudioDev/Pigmento_Studio/dependabot/alerts?state=open&per_page=100' \
  --jq '.[]|"\(.number) \(.security_advisory.severity) \(.dependency.package.name) \(.dependency.relationship) fix=\(.security_vulnerability.first_patched_version.identifier)"'
pnpm outdated
pnpm audit --prod --audit-level high
```

Si la API responde 403/404, Dependabot no esta activo o el token no alcanza: dilo, no lo
des por vacio. Para cada paquete con alerta: `pnpm why <paquete>` dice quien lo trae y si
llega a produccion.

## 2. Ordenar por urgencia

La severidad CVSS no es el riesgo. Sube de prioridad lo que cumple, en este orden:

1. Esta en el catalogo KEV de CISA (explotacion confirmada).
2. Llega a produccion (`pnpm audit --prod` lo lista) y el codigo vulnerable es alcanzable
   desde la app: el sitio publico, el panel de Payload o la API de Payload que usa el MCP.
3. EPSS alto (`https://api.first.org/data/v1/epss?cve=<CVE>`).
4. Solo desarrollo: baja de rango, no desaparece. Corre en la maquina que firma commits y
   despliega.

## 3. Elegir el arreglo, de menos a mas deuda

1. Subir la dependencia directa dentro de su major.
2. Subir el padre que trae la transitiva (`pnpm why`).
3. `pnpm update <paquete>` si el rango del padre ya admite la version corregida.
4. Override en `pnpm.overrides` de `package.json` con el selector mas estrecho que sirva:
   `"paquete@<rango vulnerable>": "^corregida"` o `"padre>paquete"`. Global solo si todas
   las versiones presentes son vulnerables.
5. Aceptar el riesgo: se anota en el CHANGELOG con el GHSA, por que no es alcanzable y
   fecha de revision.

Cada override es deuda. Al entrar a esta skill, revisa los existentes y quita los que el
arbol ya resuelve solo (se quita, `pnpm install`, `pnpm audit`).

## 4. Verificar lo que entra

Para cada paquete nuevo, cada major y cada version que un override fuerza:

```sh
npm view <paquete>@<version> time.<version> maintainers dist.integrity
npm audit signatures
```

- **Edad (72 horas minimo):** se hace cumplir con `minimumReleaseAge: 4320` en
  `pnpm-workspace.yaml`. Compruebalo antes de empezar con `pnpm config get minimumReleaseAge`;
  si responde `undefined`, la regla no esta activa y hay que medir a mano.
- **Medir a mano:** la edad se mide sobre todo lo que entra al lockfile, no solo sobre lo
  que se pidio. `pnpm update --latest` arrastra transitivas recien publicadas (en Academy,
  16 directas metieron 207 versiones nuevas, 95 con menos de 3 dias). Para cada
  `nombre@version` nuevo del diff de `pnpm-lock.yaml`: `npm view <nombre>@<version> time.<version>`.
- **Scripts de instalacion:** pnpm los bloquea salvo los de `onlyBuiltDependencies`. Si un
  paquete pide entrar, se lee su script antes.
- **Procedencia:** `https://api.deps.dev/v3/systems/npm/packages/<paquete>/versions/<version>`
  trae `slsaProvenances`. Que desaparezca en una version nueva de un paquete que la tenia es
  senal de alarma.
- **Nombre:** se copia del manifiesto del padre o de la doc oficial, nunca de memoria.

## 5. Clasificar el riesgo del cambio

Los umbrales son criterio del proyecto, no de una fuente externa.

| Nivel | Cuando | Verificacion minima |
|---|---|---|
| Rutina | Parche o menor de desarrollo; override de una transitiva de herramientas | Diff del lockfile leido, `scripts/gates.sh` |
| Medio | Menor de algo que corre en produccion: `next`, `react`, `payload`, `@payloadcms/*`, `@carbon/*`, `gsap`, `lenis`, `@libsql/*` | Ademas: notas de version leidas, preview de Vercel y recorrido a mano de home, un caso, /nosotros, el panel de Payload y el preloader (`?preloader`) |
| Alto | Cualquier major; cliente de base (`@libsql/*`, adaptador de Payload); script de instalacion nuevo; migracion de esquema | Ademas: guia de migracion y codemod oficial, aprobacion de Karen, plan de vuelta atras escrito antes de desplegar |

Lee siempre el diff del lockfile: cuantos paquetes entran, salen y cambian. Un parche que
mueve cientos de transitivas no es rutina.

## 6. Probar

```sh
./scripts/gates.sh
pnpm conformance
```

Contra una base local, nunca contra Turso de produccion (`.env.local` apunta a prod: pasa
`DATABASE_URI=file:<copia local>` y `DATABASE_AUTH_TOKEN=` en el entorno). Un build verde no
basta: tras subir `next`, `gsap` o `@carbon/*`, recorre la home y un caso en el navegador,
en escritorio y en movil tactil. Patron visto en Academy (Next 16.5.1): una menor anadio un
`role="status"` solo en `next dev`; si algo falla solo en dev, mira primero eso.

## 7. Integrar y desplegar

- Linea en `CHANGELOG.md` bajo `Unreleased` → `Security` (cierra alertas) o `Changed`.
- PR con auto-merge por rebase; CI (`.github/workflows/ci.yml`) es el gate.
- El build de Vercel corre `pnpm payload migrate && pnpm build`: una subida de Payload que
  trae migraciones toca la base de produccion en el deploy. Eso es nivel alto.
- El deploy a produccion lo decide Karen.
- Vuelta atras: revertir el commit y redesplegar. No revierte migraciones.

## 8. Entrega

Reporta a Karen, en este orden: alertas cerradas y las que quedan con su motivo; paquetes
subidos y nivel de riesgo; overrides anadidos y cuando se pueden quitar; majors pendientes
de su decision; lo que no se pudo verificar.
