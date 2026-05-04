# CrediPlus

Sistema web para la gestion de creditos otorgados por prestamistas informales en Colombia. Implementa el MVP definido en `Contexto.docx`: autenticacion por roles, gestion de clientes, otorgamiento de creditos con cronograma automatico, registro de pagos con desglose interes/capital y reportes financieros.

Es un monolito JavaScript: **React (Vite)** en el frontend y **Express + SQLite** en el backend, dentro del mismo repositorio (`workspaces`). SQLite fue elegido para cumplir el requisito no funcional **RNF03** (operacion local sin conexion a internet).

---

## Stack

| Capa     | Tecnologia                              |
|----------|------------------------------------------|
| Frontend | React 18, Vite, React Router v6          |
| Backend  | Node.js 18+, Express 4                   |
| BD       | SQLite (better-sqlite3)                  |
| Auth     | JWT (jsonwebtoken) + bcryptjs            |

---

## Roles del sistema

- **Prestamista** (`prestamista`): administrador. Crea agentes (cobradores), aprueba creditos, ve reportes financieros globales.
- **Cobrador / Personal Cartera** (`cobrador`): registra clientes, registra creditos, registra pagos, consulta historial.

Reglas de negocio implementadas (subset MVP):
- RN02, RN03 — un credito requiere un cliente registrado con datos completos.
- RN04, RN05 — monto y tasa validados (>0, no negativa).
- RN06, RN07 — cronograma generado automaticamente con desglose capital/interes por cuota.
- RN08 — pago aplicado primero a interes y luego a capital.
- RN09 — saldo actualizado tras cada pago.
- RN10 — pagos negativos o cero rechazados.
- RN12 — credito marcado como cancelado cuando saldo = 0.
- RN13, RN15 — pagos y creditos historicos no se eliminan.
- RN14 — solo el Prestamista accede a reportes financieros globales.
- RN19 — fecha de pago no puede ser futura.

---

## Como ejecutar

```bash
# 1. Instalar dependencias (raiz + server + client)
npm run install:all

# 2. Crear esquema y poblar con datos colombianos ficticios
npm run db:reset       # equivale a db:init && db:seed

# 3. Levantar backend (4000) y frontend (5173) en paralelo
npm run dev
```

Abrir `http://localhost:5173`.

### Credenciales de prueba (cargadas por el seed)

| Rol         | Email                       | Password    |
|-------------|-----------------------------|-------------|
| Prestamista | `prestamista@crediplus.co`  | `Admin123!` |
| Cobrador    | `cobrador1@crediplus.co`    | `Cobrador1!`|
| Cobrador    | `cobrador2@crediplus.co`    | `Cobrador2!`|

---

## Patrones de diseno aplicados

Se eligieron **5 patrones de diseno**, **uno por cada necesidad concreta del MVP**, cubriendo las tres categorias clasicas (Creacional, Estructural, Comportamiento). Se evito sobreingenieria: cada patron resuelve un problema real y existente del alcance, no una hipotetica extension futura.

### 1. Singleton — Conexion a la base de datos `(Creacional)`

| | |
|---|---|
| **Modulo** | `server/src/config/database.js` |
| **Aplica a** | Acceso transversal a SQLite desde repositorios, servicios, scripts de seed y tests. |
| **Necesidad** | El pool/conexion a SQLite (`better-sqlite3`) debe ser unico por proceso: abrir multiples conexiones a un archivo SQLite causa locks de escritura. Se requiere ademas que cualquier modulo (`UserRepository`, `CreditRepository`, observers, etc.) trabaje sobre **la misma transaccion subyacente** y la misma instancia. |
| **Justificacion (no sobreingenieria)** | better-sqlite3 ya provee una clase `Database` por archivo; envolverla en un Singleton anade una sola responsabilidad: garantizar la unicidad y exponer un punto controlado donde se aplican `pragma`s (foreign_keys, journal_mode). Sin Singleton tendriamos que pasar la instancia por argumento a todas las capas o usar variables globales sueltas. |

### 2. Factory Method — Generacion de reportes `(Creacional)`

| | |
|---|---|
| **Modulo** | `server/src/patterns/factory/` (`ReportFactory.js`, `FinancialSummaryReport.js`, `OverduePortfolioReport.js`, `RecentPaymentsReport.js`) |
| **Aplica a** | Endpoint `GET /api/reports/:type` consumido por la pantalla **Informes** y el dashboard de **Pagos Recientes**. |
| **Necesidad** | Las HU10 y HU15 piden distintos tipos de reporte (resumen financiero, cartera vencida) con la misma "forma": metadatos + datos + totales. La pantalla Home tambien consume un reporte (pagos recientes). El frontend debe poder pedir cualquier reporte por nombre. |
| **Justificacion (no sobreingenieria)** | Sin Factory tendriamos un `if/else` largo en el controller (`if type==='financial'... else if type==='overdue'...`). El Factory unifica la creacion bajo una interfaz `Report.generate()` y permite agregar el reporte de cartera vencida (HU15, planeado) tocando solo una clase nueva. Solo hay 3 reportes: el patron es proporcional. |

### 3. Facade — Creacion de creditos `(Estructural)`

| | |
|---|---|
| **Modulo** | `server/src/patterns/facade/CreditFacade.js` |
| **Aplica a** | Casos de uso HU06, HU07, HU08 (crear credito + definir terminos + calcular cuotas). |
| **Necesidad** | Crear un credito implica: (1) validar que el cliente exista y tenga datos completos (RN02, RN03), (2) validar parametros del credito (RN04, RN05), (3) elegir y ejecutar la estrategia de interes para generar el cronograma (RN06, RN07), (4) persistir credito + N cuotas en una sola **transaccion**, (5) emitir evento `credit.created` para auditoria. |
| **Justificacion (no sobreingenieria)** | El controller HTTP no debe conocer estrategias, ni transacciones, ni eventos. El Facade expone un solo metodo `createCredit(input)` que ya engloba ese subsistema. Sin Facade, la logica se filtraria a controllers o se duplicaria entre el endpoint REST y el script de seed. |

### 4. Strategy — Calculo de interes y cronograma `(Comportamiento)`

| | |
|---|---|
| **Modulo** | `server/src/patterns/strategy/` (`InterestStrategy.js` interfaz, `FlatInterestStrategy.js`, `FrenchAmortizationStrategy.js`) |
| **Aplica a** | Generacion del cronograma de pagos al crear un credito y al recalcular saldos. |
| **Necesidad** | El prestamista informal colombiano usa habitualmente **interes plano** ("gota a gota": cuota = (capital + capital*tasa*plazo) / plazo). Pero algunos creditos siguen el **sistema frances** (cuota fija con saldo decreciente, comun en formales). El sistema debe soportar ambos sin que el resto del codigo cambie. |
| **Justificacion (no sobreingenieria)** | Es exactamente el caso de Strategy: misma operacion (`buildSchedule(monto, tasa, plazo, fechaInicio)`), comportamiento intercambiable. Si en el futuro entra "interes vencido sobre saldo", se agrega una clase mas. Cero ramas if/else en `CreditFacade`. |

### 5. Observer — Eventos de pagos y auditoria `(Comportamiento)`

| | |
|---|---|
| **Modulo** | `server/src/patterns/observer/` (`EventBus.js`, `PaymentAppliedListener.js`, `AuditLogListener.js`) |
| **Aplica a** | HU09 (registrar pago) y trazabilidad de RN13, RN15. |
| **Necesidad** | Cuando se registra un pago, varios efectos secundarios deben dispararse: (a) marcar las cuotas cubiertas como pagadas, (b) actualizar el saldo del credito (RN09) y eventualmente cambiar su estado a `cancelado` (RN12), (c) escribir un registro de auditoria que no se pueda borrar (RN13). Cuando se crea un credito tambien se audita. |
| **Justificacion (no sobreingenieria)** | Si el `PaymentService` hiciera todo eso en linea, mezclaria responsabilidades (SRP) y romperia OCP cada vez que el negocio quiera agregar un efecto (ej: enviar SMS, RU posterior). El bus de eventos local (no es Pub/Sub distribuido, es un `EventEmitter` envuelto) es proporcional al MVP. |

---

## Principios SOLID

- **SRP** — Repositorios solo persisten, servicios contienen la regla de negocio, controllers solo traducen HTTP, patrones encapsulan colaboraciones especificas.
- **OCP** — Agregar una nueva estrategia de interes o un nuevo reporte no obliga a tocar `CreditFacade` ni el controller de reportes.
- **LSP** — Las clases concretas de `InterestStrategy` y `Report` son intercambiables porque cumplen la misma interfaz.
- **ISP** — Repositorios separados por entidad (`ClientRepository`, `CreditRepository`, etc.) en vez de un mega-repositorio.
- **DIP** — `CreditFacade` recibe una `InterestStrategy` por inyeccion (no instancia una clase concreta), y los listeners se registran en el `EventBus` desde un solo punto de bootstrap.

---

## Modelo de datos (cambios respecto al modelo conceptual)

Se anadieron columnas y una tabla nueva, justificadas:

- `usuarios` — se anadieron `apellido, telefono, direccion, ciudad, pais, codigo_postal, identificacion` para soportar el formulario "Registrar Nuevo Agente" del prototipo.
- `clientes` — se anadieron `apellido, email, estado_civil, ocupacion, ingresos_mensuales` para soportar "Nuevo Cliente" del prototipo.
- `creditos` — se anadio `estrategia` (varchar) para indicar que `Strategy` se uso al construir el cronograma.
- `cuotas` — tabla nueva (no estaba en el modelo conceptual). Necesaria para cumplir RN06/RN07: cada credito tiene N cuotas con desglose `capital`/`interes`/`total`/`fecha_vencimiento`/`pagada`.
- `pagos` — se anadio `metodo_pago` ("efectivo", "transferencia") porque el prototipo de "Registrar Pago" lo pide.
- `audit_log` — tabla nueva para que el Observer escriba sin contaminar tablas de negocio.

Diagrama relacional:

```
usuarios 1---* clientes 1---* creditos 1---* cuotas
                                   |
                                   +---* pagos
audit_log (eventos, JSON)
```

---

## Estructura del proyecto

```
crediplus/
  package.json                workspace root
  server/
    package.json
    db/
      schema.sql              DDL completo
      seed.js                 datos colombianos ficticios
    src/
      index.js                bootstrap Express
      config/database.js      <- Singleton
      patterns/
        strategy/             <- Strategy
        factory/              <- Factory Method
        facade/               <- Facade
        observer/             <- Observer
      repositories/           SRP de persistencia
      services/               reglas de negocio
      controllers/            HTTP
      routes/                 Express routers
      middleware/             auth + rol guard
  client/
    package.json
    vite.config.js
    index.html
    src/
      main.jsx, App.jsx
      api/client.js
      context/AuthContext.jsx
      components/             Navbar, ProtectedRoute, etc
      pages/                  Login, Home, Clients, ...
      styles.css
```

---

## Datos de seed (contexto Colombia)

El script `server/db/seed.js` carga:

- 1 prestamista, 2 cobradores (con cedulas, telefonos +57, ciudades de Antioquia/Cundinamarca).
- 12 clientes con nombres comunes en Colombia, cedulas validas en formato y barrios reales (Medellin, Bello, Itagui, Bogota).
- ~10 creditos con montos en COP entre 200.000 y 3.000.000, plazos diarios/semanales/quincenales/mensuales, mezcla de estrategia plana y francesa.
- Cronogramas generados por las estrategias reales (no hardcoded).
- Pagos parciales y totales con fechas pasadas, generando algunos creditos cancelados y otros con saldos vivos.

---

## Endpoints principales

```
POST   /api/auth/login                                login (email + password)
GET    /api/auth/me                                   sesion actual
POST   /api/users                                     crear cobrador (solo prestamista)
GET    /api/users
GET    /api/clients
POST   /api/clients
GET    /api/clients/:id
GET    /api/credits
POST   /api/credits                                   <- usa CreditFacade + Strategy
GET    /api/credits/:id                               incluye cronograma
GET    /api/credits/:id/payments                      historial pagos
POST   /api/payments                                  <- emite evento Observer
GET    /api/reports/:type                             <- usa ReportFactory
                                                       (financial-summary | overdue-portfolio | recent-payments)
```
