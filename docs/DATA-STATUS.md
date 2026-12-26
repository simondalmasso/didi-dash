## Capturas DiDi verificadas — corte 2026-12-26 04:28 (hora Argentina)

**Evidencia:** tres capturas de DiDi Conductor recibidas el 26/12: resumen mensual, semanal 21–27/12 y diario 26/12. Los importes son agregados visibles de la app; se guardan por separado y no se convierten en viajes sintéticos.

| Período | Total DiDi | Efectivo | En línea |
|---|---:|---:|---:|
| Diciembre, corte al 26/12 | **ARS 1.695.519** | ARS 55.500 | ARS 1.640.019 |
| 21–27/12 (semana parcial al 26/12) | **ARS 401.900** | ARS 0 | ARS 401.900 |
| 26/12 (incluido en la semana y el mes) | **ARS 43.900** | ARS 0 | ARS 43.900 |

**Desglose mensual:** tarifa ARS 1.613.300; recompensa ARS 72.700; propina ARS 3.800; reembolso DiDi ARS 5.719; otro ARS 0. La suma es ARS 1.695.519.

**Desglose semanal 21–27/12:** tarifa ARS 387.900; recompensa ARS 11.000; propina ARS 0; reembolso DiDi ARS 3.000; otro ARS 0. La suma es ARS 401.900.

**Detalle diario 26/12:** tarifa ARS 41.900 y reembolso DiDi ARS 2.000; total ARS 43.900. Este valor está incluido en los totales semanal y mensual, no se suma de nuevo.

### Conciliación contra producción

Export fresco del Worker: `2026-12-26T07:35:51.139Z` (04:35:51 hora Argentina), schema 3; health `ok=true`, storage `kv`; las cinco colecciones informan `truncated=false`.

| Colección / período | Registros | Importe |
|---|---:|---:|
| Viajes totales del ledger | 786 | — |
| Viajes de diciembre | **286** | **ARS 1.430.500** |
| Recompensas de diciembre en ledger | 0 | ARS 0 |
| Combustible fechado en diciembre | 8 | ARS 260.000,10 |
| Combustible sin fecha (histórico) | 3 | ARS 90.000 |

El último viaje de diciembre presente en el export es del **22/12**. No hay viajes individuales del 23 al 26/12 en la exportación revisada. La diferencia entre el total mensual mostrado por DiDi y el bruto de viajes del ledger es **ARS 265.019**. Dentro de ella, la tarifa del resumen DiDi supera al bruto de viajes registrado por **ARS 182.800**; los restantes ARS 82.219 son recompensas, propinas y reembolsos reportados por la app. La diferencia no se atribuye a viajes individuales sin tarjetas/IDs/horas correspondientes.

Para la semana 21–27/12, el ledger contiene 19 viajes del 21 y 22/12 por ARS 178.500; diferencia contra el agregado semanal DiDi: **ARS 223.400**. El día 26/12 figura en DiDi por ARS 43.900, pero no hay viaje individual del 26/12 en el export.

**Implementación:** se agregó el 26/12 por ARS 43.900 a `REPORTED_DAILY_EARNINGS` para que el histórico y la actividad diaria utilicen el importe observado. Los totales mensual y semanal se registran en `REPORTED_PERIOD_EARNINGS` y se muestran en `/ganancias-semanales.html`. Los agregados no alteran el total de viajes, no se agregan como recompensas/combustible y no se escriben en KV.

**Estado de escritura:** no se ejecutó `POST /api/ingest`; no se modificó `ledger:v1`. Solo se actualizaron el repositorio, la vista de reportes y los agregados de evidencia para visualización. El neto de caja registrado continúa calculándose con los viajes y gastos fechados del ledger, no con el total mensual agregado de DiDi.

---

## Snapshot vigente — producción verificada el 2026-12-22 07:10 UTC

**Fuente canónica:** GET /api/health y GET /api/export del Worker público. Ambos respondieron HTTP 200. Health: ok=true, service=didi-dash, storage=kv. Export fresco: 2026-12-22T07:10:03.027Z, schema_version=3. Las cinco colecciones informan truncated=false.

| Colección / métrica | Valor |
|---|---:|
| Viajes | **537 / ARS 2.104.166** |
| Recompensas | **7 / ARS 109.300** |
| Combustible | **20 / ARS 655.000,06** |
| Sesiones sincronizadas | 0 |
| Retiros | 0 |

Rango de fechas de los viajes exportados: 03/11/2026–03/12/2026. Las sesiones sincronizadas en cero indican que no hay sesiones importadas en esa colección; no equivalen a cero horas trabajadas.

### Integridad comparada contra el respaldo PRE del 22/12

El export vigente se comparó por ID y contenido con `C:\Users\Simon\Documents\didi-dash-backups\20261222-pre\ledger-pre.json`:

- Viajes: 537/537 idénticos; 0 agregados, 0 modificados y 0 faltantes.
- Recompensas: 7/7 idénticas; 0 agregadas, 0 modificadas y 0 faltantes.
- Combustible: 20/20 idénticos; 0 agregados, 0 modificados y 0 faltantes.
- Sesiones: 0/0; retiros: 0/0.
- Las cinco colecciones permanecen completas (`truncated=false`).

**Alcance:** lectura de producción y actualización de documentación/clasificador TIRÓN. No se ejecutó POST /api/ingest ni se escribió KV; no se añadieron viajes ni se modificaron registros financieros.

---

## Capturas semanales de DiDi — corte 2026-12-13

**Fuentes:** dos capturas aportadas por el usuario desde DiDi Conductor. Se conservan como evidencia de agregados semanales; no contienen identificadores, horas ni detalle individual suficiente para crear viajes.

### 7–13 de diciembre de 2026

| Concepto | Importe |
|---|---:|
| Total reportado | **ARS 469.000** |
| Efectivo | ARS 22.900 |
| En línea | ARS 446.100 |
| Tarifa del viaje | ARS 418.600 |
| Recompensa | ARS 48.700 |
| Propina | ARS 800 |
| Reembolso de DiDi | ARS 900 |
| Otro | ARS 0 |

| Día | Importe |
|---|---:|
| 2026-12-07 | ARS 44.600 |
| 2026-12-08 | ARS 53.400 |
| 2026-12-09 | ARS 92.400 |
| 2026-12-10 | ARS 0 |
| 2026-12-11 | ARS 278.600 |
| 2026-12-12 | ARS 0 |
| 2026-12-13 | ARS 0 |

El total diario, el desglose de conceptos y el split efectivo/en línea suman ARS 469.000.

### 30 de noviembre–6 de diciembre de 2026

| Concepto | Importe |
|---|---:|
| Total reportado | **ARS 353.800** |
| Efectivo | ARS 30.400 |
| En línea | ARS 323.400 |
| Tarifa del viaje | ARS 352.000 |
| Recompensa | ARS 0 |
| Propina | ARS 0 |
| Reembolso de DiDi | ARS 1.800 |
| Otro | ARS 0 |

| Día | Importe de captura | Viajes en export | Diferencia |
|---|---:|---:|---:|
| 2026-11-30 | ARS 74.900 | ARS 74.900 | ARS 0 |
| 2026-12-01 | ARS 62.600 | ARS 62.600 | ARS 0 |
| 2026-12-02 | ARS 69.900 | ARS 69.900 | ARS 0 |
| 2026-12-03 | ARS 41.000 | ARS 40.100 | ARS 900 |
| 2026-12-04 | ARS 40.500 | ARS 0 | ARS 40.500 |
| 2026-12-05 | ARS 0 | ARS 0 | ARS 0 |
| 2026-12-06 | ARS 64.900 | ARS 0 | ARS 64.900 |
| **Total** | **ARS 353.800** | **ARS 247.500** | **ARS 106.300** |

El desglose semanal incluye ARS 1.800 como reembolsos, pero la captura no asigna cada reembolso a una fecha. El ledger tiene viajes por ARS 247.500 en el período; no se inventaron viajes para explicar las diferencias del 3, 4 y 6 de diciembre. El faltante entre el total reportado por DiDi y los viajes del ledger es ARS 106.300; de ese importe, ARS 1.800 figura en la captura como reembolso y no como tarifa.

### Export de producción y criterio de actualización

Export fresco: `2026-12-13T11:41:43.536Z` (08:41:43, hora Argentina). Health: `ok=true`, storage `kv`. Conteos: **537 viajes, 7 recompensas, 16 combustibles, 0 sesiones y 0 retiros**; las cinco colecciones devolvieron `truncated=false`. El export muestra cero viajes y cero recompensas del 7 al 13/12.

**No se ejecutó `POST /api/ingest` y KV no fue modificado.** Se publicó una vista complementaria en `/ganancias-semanales.html` para preservar los agregados visibles de DiDi sin fabricar registros individuales ni mezclar importes de reembolso con viajes. La navegación principal incluye el enlace **Ganancias**.


# Estado de datos — Didi Dash

## Histórico — snapshot verificado el 2026-12-05 09:06 UTC

**Fuente canónica:** GET /api/health y GET /api/export del Worker público. Export: 2026-12-05T09:06:02.907Z, schema 3. Health: ok=true, storage=kv. Las cinco colecciones informan truncated=false.

| Colección / métrica | Valor POST |
|---|---:|
| Viajes | **537** |
| Bruto de viajes | **ARS 2.104.166** |
| Recompensas | **7 / ARS 109.300** |
| Combustible | **16 / ARS 530.000,06** |
| Sesiones sincronizadas | 0 |
| Retiros | 0 |

La caja registrada tras combustible (viajes + recompensas − compras de combustible) es **ARS 1.683.465,94**. Es flujo de caja registrado, no utilidad ni beneficio neto operativo.

### 16 viajes A22/TIRÓN incorporados el 2026-12-05

La captura del A22 cubrió 63 frames enmascarados entre el 27/11 y el 03/12. El stitching clasificó 126 tarjetas: 109 duplicadas y 17 candidatas nuevas; 16 eran viajes DiDi Express verificados y se incorporaron por **ARS 78.200**. La candidata restante era un reembolso de DiDi por ARS 900, excluido de viajes/recompensas. Quedan 50 filas UI sin parsear en evidencia local, no importadas. El resumen de stitching informa cero tarjetas ambiguas o para revisar y cero descartadas en las 126 ya clasificadas.

| Fecha | Viajes nuevos | Bruto nuevo | Total diario tras ingesta |
|---|---:|---:|---:|
| 2026-12-01 | 2 | ARS 10.300 | **15 / ARS 62.600** |
| 2026-12-02 | 5 | ARS 27.800 | **13 / ARS 69.900** |
| 2026-12-03 | 9 | ARS 40.100 | **9 / ARS 40.100** |
| **Total nuevo** | **16** | **ARS 78.200** | |

Los totales del 01/12 y 02/12 reconcilian con los resúmenes de la app suministrados (ARS 62.600 y ARS 69.900). El 03/12 la app muestra ARS 41.000, que incluye el reembolso de ARS 900; por eso el bruto de viajes importado permanece en ARS 40.100. No se contabilizó ese reembolso como viaje ni recompensa.

Los 16 registros conservan km=null, km_source=unknown; min=0 es únicamente el placeholder de esquema y no una duración observada. No se enviaron nombres, teléfonos, direcciones, ubicaciones ni OCR crudo.

### Compra de combustible incorporada

Se agregó una compra declarada por el usuario: **2026-12-02 21:30, YPF Súper, ARS 30.000**. Litros, odómetro y precio por litro permanecen null; full_tank=0. El usuario informó pago presencial en estación, pero el esquema no tiene payment_method, por lo que ese dato no se persistió como campo. La compra descuenta caja y no se usa para medir consumo tanque-a-tanque.

### Preview, commit y verificación PRE/POST

- Preview autenticado: HTTP 200, dry_run=true; 16 viajes + 1 combustible insertables, 0 updates, 0 duplicados y 0 ambiguos.
- Commit autenticado: HTTP 201, dry_run=false; 16 viajes y 1 combustible insertados; 0 updates, 0 duplicados y 0 ambiguos (17 altas en total).
- Export POST: 537 viajes / ARS 2.104.166; recompensas 7 / ARS 109.300; combustible 16 / ARS 530.000,06; 0 sesiones; 0 retiros; las cinco colecciones completas.
- Comparación registro por registro contra PRE: se preservaron sin cambios los 521 viajes, 7 recompensas y 15 combustibles existentes; 0 filas PRE desaparecidas y 0 modificadas. Las colecciones de sesiones y retiros permanecen sin cambios.
- Backup PRE externo: C:\Users\Simon\Documents\didi-dash-backups\20261203-pre\ledger-pre.json; SHA-256 ac2e008cb4ea8a73f0f659e4a03ced8a7c9ce3880c61b3fa996cc42bc37690fe.
- Backup POST externo: C:\Users\Simon\Documents\didi-dash-backups\20261205-post\ledger-post.json; SHA-256 f15bbe2a9a67fbc87c762fd5a9c4041f13b9935334d5b39c5cb651c3b91d38ec.
- Reconciliación detallada y recibos PREVIEW/COMMIT: C:\Users\Simon\Documents\didi-dash-backups\20261205-post\ (reconciliation.json, preview.json, commit.json). Payload SHA-256 785944eb130cfea73af987fe64f5cfda9a0f5a7c3163ad981a660b7e9023ec67.
- TIRON/Handoff sanitizado: C:\Users\Simon\Documents\didi-dash-backups\20261203-tiron\. No se guardó ni expuso el token de ingesta.

**Privacidad y alcance:** la ingesta incluyó fecha, hora, importe, plataforma y procedencia; no incluyó datos identificatorios ni ubicación. Los 50 registros sin parsear y el reembolso de ARS 900 quedaron fuera. No se estimaron kilómetros, duración, litros, odómetro ni método de pago persistido.

---

## Histórico — snapshot verificado el 2026-12-02 07:16 UTC

**Fuente canónica:** GET /api/health y GET /api/export del Worker público. Export fresco: 2026-12-02T07:16:35.067Z, schema 3. Health: ok=true, storage=kv. Las cinco colecciones informan truncated=false.

| Colección / métrica | Valor POST |
|---|---:|
| Viajes | **513** |
| Bruto de viajes | **ARS 1.983.866** |
| Recompensas | **7 / ARS 109.300** |
| Combustible | **15 / ARS 500.000,06** |
| Sesiones sincronizadas | 0 |
| Retiros | 0 |

La caja tras combustible registrado, incluyendo recompensas, es **ARS 1.593.165,94**. Es efectivo registrado después de cargas de combustible, no utilidad ni beneficio neto operativo.

### Cuatro viajes nocturnos del 01/12 incorporados el 2026-12-02

La corrida delegada de ingesta reportó cuatro tarjetas del historial de DiDi del 01/12 por ARS 16.700, dentro del flujo del ADR-2026-11-21. Confirm HTTP 201: 4 insertados, 0 actualizaciones, 0 duplicados y 0 ambiguos.

| Fecha | Hora | Plataforma | Importe |
|---|---:|---|---:|
| 2026-12-01 | 22:35 | DiDi Express | ARS 3.500 |
| 2026-12-01 | 22:53 | DiDi Express | ARS 5.000 |
| 2026-12-01 | 23:09 | DiDi Express | ARS 5.000 |
| 2026-12-01 | 23:33 | DiDi Express | ARS 3.200 |
| **Total** | | **4 viajes** | **ARS 16.700** |

Las cuatro filas se almacenaron con source=didi_history y modalidad observada Express (modality=Express; service_type queda null hasta evidencia de detalle). km=null, km_source=unknown; min=0 es solo el placeholder de esquema, no una duración observada. No se enviaron datos de pasajeros ni ubicación.

### Verificación independiente posterior

- Export POST: 513 viajes / ARS 1.983.866; recompensas 7 / ARS 109.300; combustible 15 / ARS 500.000,06; 0 sesiones; 0 retiros; truncated=false en las cinco colecciones.
- Los 509 viajes de la captura PRE (2026-12-02T06:13:32.845Z) se compararon registro por registro: idénticos por ID/contenido, 0 desaparecidos, 0 modificados y 0 duplicados exactos. Recompensas y combustible idénticos al PRE.
- 01/12 completo: 13 viajes / ARS 52.300 (9 de madrugada ya registrados por ARS 35.600 + 4 nocturnos nuevos por ARS 16.700).
- La única misma fecha+hora con importes distintos sigue siendo el par A22 del 25/11 21:43 (ARS 3.400 / ARS 2.700), documentado en el histórico.
- Récord horario sin cambios: 21:00-21:59 con ARS 306.800 / 81 viajes. Mejor día sin cambios: 28/11 con ARS 165.100.
- Conciliación 02/11–01/12: 27 de 30 días siguen coincidiendo y la brecha de evidencia permanece en ARS 56.000 (07/11 ARS 500; 10/11 ARS 3.300; 24/11 ARS 52.200). El listado del usuario registró el 01/12 parcial de la madrugada (ARS 35.600, coincidente); con los cuatro viajes nocturnos el día cerró en ARS 52.300 y el ingreso observado del período sube a ARS 2.090.066. La diferencia restante contra el listado original (ARS 39.300) corresponde a los ARS 16.700 del 01/12 posteriores a la confección de la lista; el cierre exacto del 01/12 queda pendiente del resumen final de la app.
- Respaldo POST externo informado por el operador: C:\Users\Simon\Documents\didi-dash-backups\a22-20261202-ingest-post\ledger-20261202-071116.json (513 viajes, 7 recompensas, 15 combustibles).

**Privacidad y alcance:** la ingesta siguió el flujo autenticado delegado con fecha, hora, importe y modalidad por tarjeta; sin datos de pasajeros ni ubicación. No se modificó el código del Worker ni se crearon viajes para cubrir diferencias sin evidencia individual.

---


## Histórico — snapshot verificado el 2026-12-01 14:20 UTC

**Fuente canónica:** GET /api/health y GET /api/export del Worker público. Export POST independiente: 2026-12-01T14:20:26.807Z, schema 3. Health: ok=true, storage=kv. Las cinco colecciones informan truncated=false.

| Colección / métrica | Valor POST |
|---|---:|
| Viajes | **509** |
| Bruto de viajes | **ARS 1.967.166** |
| Recompensas | **7 / ARS 109.300** |
| Combustible | **15 / ARS 500.000,06** |
| Sesiones sincronizadas | 0 |
| Retiros | 0 |

La caja tras combustible registrado, incluyendo recompensas, es **ARS 1.576.465,94**. Es efectivo registrado después de cargas de combustible, no utilidad ni beneficio neto operativo.

### Conciliación de los 30 importes diarios suministrados (02/11–01/12)

Se compararon los 30 importes diarios contra el export completo de producción. Para ingresos diarios se suman viajes y recompensas que no estén marcadas como reembolso. Los registros etiquetados como Reembolso de DiDi se excluyen de ingresos, aunque permanezcan en la colección de recompensas/caja.

- **27 de 30 días coinciden exactamente.**
- **23/11 cerrado:** 28 viajes por ARS 100.500, exactamente el total informado.
- **07/11 pendiente:** ARS 81.800 en viajes + ARS 1.200 de Recompensa = ARS 83.000; el resumen indica ARS 83.500. Diferencia: ARS 500.
- **10/11 pendiente:** ARS 65.600 en viajes; existe aparte un registro de ARS 1.100 etiquetado Reembolso de DiDi, excluido de ingresos. El resumen indica ARS 68.900. Diferencia: ARS 3.300.
- **24/11 pendiente:** el resumen indica ARS 52.200, pero el ledger no contiene viajes ni recompensas de esa fecha. Las capturas A22 disponibles no contienen tarjetas fechadas el 24/11.
- **11/11 y 13/11:** los viajes sí coinciden con el resumen diario; las recompensas de ARS 900 y ARS 1.100 son reembolsos y no se computan como ingresos.

El total de los 30 días suministrado suma ARS 2.129.366; el ingreso observado (viajes + recompensas no clasificadas como reembolso) suma ARS 2.073.366. Diferencia pendiente: **ARS 56.000** (ARS 500 + ARS 3.300 + ARS 52.200). No se crearon viajes agregados para cubrir diferencias sin fecha/hora/tarjeta individual.

### 14 viajes A22 adicionales incorporados el 23/11/2026

Una segunda captura A22 de 8 frames contenía 18 tarjetas del 23/11 por ARS 70.800. Cuatro ya existían en el ledger/primer barrido (20:30 ARS 4.000; 20:17 ARS 2.600; 20:05 ARS 3.300; 19:49 ARS 3.500), por ARS 13.400. Las otras 14 fueron nuevas por ARS 57.400, con confianza OCR de 0,976 a 1,000.

| Origen | Viajes | Importe |
|---|---:|---:|
| Primer barrido ya cargado | 14 | ARS 43.100 |
| Segundo barrido: repetidos | 4 | ARS 13.400 |
| Segundo barrido: nuevos | 14 | ARS 57.400 |
| **Unión sin duplicados** | **28** | **ARS 100.500** |

Las 14 nuevas filas conservan fecha, hora, importe y tipo de servicio (Express / Pone Tu Precio). km=null y km_source=unknown; min=0 es solo un placeholder de esquema, no duración observada. No se enviaron datos de pasajeros ni ubicación.

### Preview, commit, reconciliación y respaldos

- Workflow de GitHub Actions: run 46665632401, One-time Nov 23 remaining trips ingest.
- Preview: HTTP 200; 14 inserciones previstas, 0 actualizaciones, 0 duplicados y 0 ambiguos; no escribió KV.
- Commit: HTTP 201; 14 insertadas, 0 actualizadas, 0 duplicadas y 0 ambiguas.
- POST: viajes 495 → **509**; bruto de viajes ARS 1.909.766 → **ARS 1.967.166**.
- 23/11: 14 viajes / ARS 43.100 → **28 viajes / ARS 100.500** (+14 / +ARS 57.400).
- Las 495 filas PRE siguen idénticas por ID/contenido. Recompensas, combustible, sesiones y retiros son idénticos al PRE. Las cinco colecciones informan truncated=false.
- Backup PRE externo: ledger-pre.json; SHA-256 fa063123c5cb7ee97d9857ade52d66bcdb2cd04c5a2c54304dbebb86324c4d50.
- Backup POST externo: ledger-post.json; SHA-256 1e088dd9b049f7d3ff93f1f6785ebe993cb4dbe93182164c69bf18e41936e856.
- Recibo PREVIEW SHA-256: 4700a552853ebdaf03df796e371f8c8a87c4ca148cab705aba2ac3372998baf8. Recibo COMMIT SHA-256: 432691e7aaf31ed409f0e3f38a581d0029dcd4e8d675b33bdc1f7eb6c05999df.
- Payload SHA-256: 9d127d6703a65dea1539e8bc9a6bd177ea2955ff004c69a0dbd23172cae93a42.
- Los cinco archivos y SHA256-MANIFEST.json se guardaron fuera del repositorio en C:\Users\Simon\Documents\didi-dash-backups\a22-nov23-additional-14.

**Privacidad y seguridad:** el workflow leyó INGEST_TOKEN desde GitHub Actions; la credencial local vencida no se rotó ni se imprimió. El workflow y script de uso único fueron retirados del repositorio inmediatamente después de esta operación; los respaldos PRE/POST y recibos permanecen fuera del repositorio.

---


## Histórico — snapshot anterior verificado el 2026-12-01 13:25 UTC

**Fuente canónica:** GET /api/health y GET /api/export del Worker público. Export independiente posterior al commit: 2026-12-01T13:25:36.151Z, schema 3. Health: ok=true, storage=kv. Las cinco colecciones informan truncated=false.

| Colección / métrica | Valor POST |
|---|---:|
| Viajes | **495** |
| Bruto de viajes | **ARS 1.909.766** |
| Recompensas | **7 / ARS 109.300** |
| Combustible | **15 / ARS 500.000,06** |
| Sesiones sincronizadas | 0 |
| Retiros | 0 |

La caja tras combustible registrado, incluyendo recompensas, es **ARS 1.519.065,94** (viajes + recompensas − compras de combustible registradas). **No es utilidad ni beneficio neto.**

### Dos tarjetas A22 incorporadas el 2026-12-01

La captura del Samsung Galaxy A22 del 25/11/2026 muestra dos tarjetas consecutivas DiDi Express a las 9:43 pm, convertidas a hora local 21:43. Evidencia OCR: frame_0062.json (ARS 3.400, confianza 0,998) y frame_0063.json (ARS 2.700, confianza 0,985). El PRE tenía 19 viajes por ARS 68.000 ese día y ninguna fila DiDi en el slot 21:43.

| Fecha | Hora | Plataforma | Importe |
|---|---:|---|---:|
| 2026-11-25 | 21:43 | DiDi Express | ARS 3.400 |
| 2026-11-25 | 21:43 | DiDi Express | ARS 2.700 |
| **Total** | | **2 viajes** | **ARS 6.100** |

Los dos registros se almacenan con source=a22_same_minute_pair, km=null, km_source=unknown y min=0. Ese cero es un placeholder de captura, no una duración medida ni horas conectadas. No se asignaron kilómetros ni datos de pasajeros.

### Preview, commit, reconciliación y respaldos

- Workflow de GitHub Actions: run 46655835891, One-time A22 dual-card ingest.
- Preview: HTTP 200, dry_run=true; 2 nuevas, 0 actualizadas, 0 duplicadas y 0 ambiguas. No escribió KV.
- Commit: HTTP 201, dry_run=false; 2 insertadas, 0 actualizadas, 0 duplicadas y 0 ambiguas.
- Delta diario: 25/11 pasa de 19 viajes / ARS 68.000 a 21 viajes / ARS 74.100 (+2 / +ARS 6.100).
- Export POST: 495 viajes; el bruto total sube de ARS 1.903.666 a ARS 1.909.766. Los 493 viajes preexistentes permanecen idénticos por ID/contenido.
- Recompensas, combustible, sesiones y retiros son idénticos al PRE. Las cinco colecciones informan truncated=false.
- Backup PRE externo: ledger-20261201-132353-pre.json; SHA-256 4d3a7d7ef8c48cf811bbd5d8bfdff5114f08fd07954b73472b21cacfc96f05a1.
- Backup POST externo: ledger-20261201-132353-post.json; SHA-256 f79d51e00b0589678846bea974c38e9b5d505c19e86560bc0561394cc8ad5993.
- Recibo PREVIEW SHA-256: 0df6400d5031afa8ed777b6ca1889ecd35ebfeb7956f8eee95e6f7ce31990879. Recibo COMMIT SHA-256: 0a44c1d969e045578d32cf5ed9bb9f7a99ed66fecb30016a84c56407819130dd.
- Los respaldos y recibos se guardaron fuera del repositorio en C:\Users\Simon\Documents\didi-dash-backups\a22-pair-20261201.

**Privacidad y alcance:** el payload incluyó solo fecha, hora, importe, plataforma, procedencia y campos desconocidos explícitos. No incluyó datos de pasajeros ni ubicación. La excepción de identidad del par A22 solo opera cuando ambas filas llevan la marca de procedencia específica; si comparte slot con una fila sin esa marca, el Worker devuelve ambiguous y no inserta. El workflow de un solo uso y su script fueron eliminados del repositorio tras completar esta única operación; los respaldos y recibos permanecen fuera del repositorio.

---

## Histórico — snapshot PRE/POST anterior verificado el 2026-12-01 09:44 UTC

**Fuente canónica:** `GET /api/health` y `GET /api/export` del Worker público, después de la ingesta YPF reconciliada. Export: `2026-12-01T09:44:15.462Z`, schema 3. Health: `ok=true`, `storage=kv`. Las cinco colecciones informan `truncated=false`.

| Colección / métrica | Valor POST |
|---|---:|
| Viajes | **493** |
| Bruto de viajes | **ARS 1.903.666** |
| Recompensas | **7 / ARS 109.300** |
| Combustible | **15 / ARS 500.000,06** |
| Sesiones sincronizadas | 0 |
| Retiros | 0 |

La caja tras combustible registrado, incluyendo recompensas, es **ARS 1.512.965,94** (viajes + recompensas − compras de combustible registradas). **No es utilidad ni beneficio neto.** No se alteraron viajes, recompensas, sesiones ni retiros existentes.

### Compras YPF incorporadas el 2026-12-01

| Fecha | Hora | Estación / tipo declarado | Importe |
|---|---:|---|---:|
| 2026-11-30 | 22:58 | YPF Súper | ARS 40.000,00 |
| 2026-11-28 | 22:37 | YPF Súper | ARS 40.000,03 |
| 2026-11-28 | 03:47 | YPF Súper | ARS 40.000,03 |
| **Total** | | **3 compras** | **ARS 120.000,06** |

Los tres registros conservan la fecha, hora, estación e importe informados. `liters=null`, `odometer_km=null` y `full_tank=0`: no se inventaron litros, kilometraje ni cargas a tanque lleno.

### Preview, commit y respaldo

- Preview del Worker: HTTP 200, `dry_run=true`; **3 nuevas, 0 duplicadas y 0 ambiguas**. No escribió KV.
- Commit autenticado con el Bearer `INGEST_TOKEN` ya existente: HTTP 201; **3 insertadas, 0 duplicadas y 0 ambiguas**. El secreto no se rotó ni se imprimió.
- Export POST conciliado: 493 viajes, 7 recompensas, 15 combustibles, 0 sesiones y 0 retiros; todas las colecciones completas y sin truncamiento.
- Las 12 compras de combustible previas se compararon por ID y permanecen idénticas. Las colecciones de viajes, recompensas, sesiones y retiros también permanecen idénticas al PRE.
- Backup PRE externo: `ledger-20261201-093307.json`; SHA-256 `4fec60614a014214a028bbb5be09a8ce401e75d61579ff2c568caf9f86821d48`.
- Backup POST externo: `ledger-20261201-094416.json`; SHA-256 `112ee37796408ed918d0ddf292336b57f9ca76d3a849420a1ff4b411fdebed71`.
- Ambos respaldos se guardaron en `C:\\Users\\Simon\\Documents\\didi-dash-backups`, fuera del repositorio público.

**Privacidad y alcance:** se utilizó exclusivamente `POST /api/ingest` con el Bearer vigente. El payload incluyó únicamente las tres compras de combustible; no incluyó viajes ni datos de pasajeros. El flujo temporal de GitHub Actions se retiró del repositorio después de completar y conciliar la operación.

---

## Histórico — snapshot de producción verificado el 2026-11-24

**Fuente canónica:** `GET /api/health` y `GET /api/export` del Worker de producción, después de Confirm. Export: `2026-11-24T04:50:52.396Z`, schema 3. Health: `ok=true`, `storage=kv`. Las cinco colecciones informan `truncated=false`.

| Colección / métrica | Antes (PRE) | Después (POST) | Delta |
|---|---:|---:|---:|
| Viajes | 342 | **356** | +14 |
| Bruto de viajes | ARS 1.308.566 | **ARS 1.351.666** | +ARS 43.100 |
| Recompensas | 7 / ARS 109.300 | 7 / ARS 109.300 | 0 |
| Combustibles | 11 / ARS 340.000 | **12 / ARS 380.000** | +1 / +ARS 40.000 |
| Sesiones sincronizadas | 0 | 0 | 0 |
| Retiros | 0 | 0 | 0 |

La caja tras combustible registrado es ARS 1.080.966 (viajes + recompensas − compras de combustible registradas). **No es utilidad ni beneficio neto.** No se crearon sesiones, recompensas ni retiros.

### Extracción A22 — TIRÓN (2026-11-24)

**Fuente:** Samsung Galaxy A22 SM-A225M, DiDi Conductor; ADB + TIRÓN/RapidOCR/ONNX local. Muestra previa de 8 frames: 18 tarjetas reconocidas y validación del layout. Captura completa: **54 frames**; TIRÓN detectó tres frames consecutivos sin cambios y terminó al final del historial. Los frames persistidos fueron redactados; no se conservaron capturas originales ni OCR libre.

| Resultado del cruce UI vs export PRE | Cantidad |
|---|---:|
| Tarjetas reconstruidas por TIRÓN | 104 |
| Duplicadas contra producción | 90 |
| Nuevas clasificadas `nuevo` | **14** |
| Discrepancias | 0 |
| Ambiguas | 0 |
| Fragmentos sin parsear, excluidos | 49 |

Distribución de las 104 tarjetas reconstruidas: 23/11: 14; 22/11: 1; 21/11: 25; 20/11: 19; 19/11: 32; 18/11: 13. El delta de producción mostró 252 viajes no visibles en la captura; no son faltantes confirmados porque el historial visible no cubre todas las fechas del ledger. Los 49 fragmentos sin parsear no se reconstruyeron ni se importaron.

Los 14 viajes nuevos tienen fecha confiable, hora válida, modalidad observada **Express** y confianza OCR entre 0,999 y 1,000. Todos carecen de kilometraje y duración observados: se almacenan con `km=null`, `km_source=unknown` y `min=0` únicamente porque el validador actual del Worker exige el campo `min`; ese cero **no es una duración medida**. No se asignaron kilómetros, minutos ni desglose de tarifa por inferencia.

| Fecha | Hora | Tipo observado | Importe |
|---|---:|---|---:|
| 2026-11-23 | 20:30 | Express | ARS 4.000 |
| 2026-11-23 | 20:17 | Express | ARS 2.600 |
| 2026-11-23 | 20:05 | Express | ARS 3.300 |
| 2026-11-23 | 19:49 | Express | ARS 3.500 |
| 2026-11-23 | 19:36 | Express | ARS 2.700 |
| 2026-11-23 | 19:23 | Express | ARS 3.600 |
| 2026-11-23 | 19:06 | Express | ARS 4.700 |
| 2026-11-23 | 18:58 | Express | ARS 2.600 |
| 2026-11-23 | 18:51 | Express | ARS 2.200 |
| 2026-11-23 | 18:39 | Express | ARS 2.300 |
| 2026-11-23 | 18:26 | Express | ARS 2.800 |
| 2026-11-23 | 18:11 | Express | ARS 3.600 |
| 2026-11-23 | 18:02 | Express | ARS 3.000 |
| 2026-11-23 | 17:52 | Express | ARS 2.200 |
| **Total** | **14 viajes** | | **ARS 43.100** |

### Compra YPF informada por el usuario

Se incorporó una compra por **ARS 40.000**, el **23/11/2026 a las 17:50**, estación **YPF**. El usuario indicó nafta Súper y pago en tienda física. El esquema del ledger solo tiene un campo de estación; no dispone de campos separados para grado de combustible ni medio de pago. Por ello el registro conserva `station=YPF`; el grado Súper y la modalidad de pago quedan como procedencia declarada en este documento, no como campos estructurados. Litros y odómetro permanecen `null`; tanque lleno no se marcó.

### Preview, Confirm y respaldo

- Preview autenticado: HTTP 200, `dry_run=true`; 14 viajes + 1 combustible insertables; 0 updates, duplicados o ambiguos.
- Confirm autenticado: HTTP 201; 14 viajes + 1 combustible insertados; 0 updates, duplicados o ambiguos.
- Se usó el mismo payload en Preview y Confirm: SHA-256 `effa426c700d887db7670a70100b3e34a63ddece35171de85376648a45361843`.
- Antes de Confirm se compararon las cinco colecciones del export PRE contra el backup: contenido idéntico, Health/KV correcto y todas las banderas de truncamiento en false.
- Export POST reconciliado: SHA-256 `f3ffcee89aa1fc4f07cb81f8df287bd592e44d103e02c6bdefb755a931623d1f`.
- Backup PRE externo: `ledger-20261124-044733.json`; SHA-256 `36aba9b9175ad012505364cdc6d2a80ef1433eb0e658413dcc6910e7bf040d53`.
- Backup POST externo: `ledger-20261124-045107.json`; SHA-256 `2e912758d96fc9521671771c46a9a345fff8de981784f6fe1c747ac5f468e8d7`.
- Los 342 viajes preexistentes y las colecciones de recompensas, combustible, sesiones y retiros previas permanecieron sin modificaciones o pérdidas. Solo se insertaron los 15 registros previstos.

**Watermark:** avanzado después de Confirm y export reconciliado al último viaje incorporado, 2026-11-23 20:30, ARS 4.000. Se conserva una ventana de lookback para eventos tardíos.

**Privacidad y alcance:** payload, export PRE/POST, recibos y evidencia TIRÓN se guardan fuera del repositorio. No se guardaron nombres, teléfonos, direcciones, coordenadas ni OCR libre. No se modificó directamente KV, no se rotó ni imprimió `INGEST_TOKEN`, y la escritura se hizo exclusivamente por el endpoint autenticado `POST /api/ingest`. La ingesta de datos no cambió el código del Worker.

---

## Histórico — snapshot A22 del 2026-11-21

**Producción verificada:** `GET /api/export`, `2026-11-21T03:46:38.430Z`; 209 viajes (ARS 800.900), 7 recompensas, 7 combustibles, 0 sesiones y 0 retiros. Las cinco colecciones devuelven `truncated=false`. `GET /api/health` confirma `storage=kv`.

## Captura A22 2026-11-21 — pendiente de ingestión

**Fuente:** Samsung Galaxy A22 SM-A225M, DiDi Conductor; ADB + TIRÓN/RapidOCR local. 54 frames procesados; solo tokens OCR de campos permitidos persistidos; no se conservaron screenshots originales ni OCR libre. El rango visible fue 15/11–21/11 y se capturaron viajes de 16–20/11. Se añadieron al envelope dos viajes del 11/11 y 13/11 que ya estaban en el envelope local anterior, aún sin importar.

| Fecha | Viajes | Bruto |
|---|---:|---:|
| 2026-11-11 | 1 | ARS 900 |
| 2026-11-13 | 1 | ARS 1.100 |
| 2026-11-16 | 21 | ARS 62.266 |
| 2026-11-17 | 19 | ARS 71.200 |
| 2026-11-18 | 13 | ARS 41.300 |
| 2026-11-19 | 32 | ARS 101.200 |
| 2026-11-20 | 20 | ARS 115.600 |
| **Total** | **107** | **ARS 393.566** |

Los 107 registros tienen firmas únicas. No coinciden en fecha/hora con los 209 viajes del snapshot de producción. Hay 6 viajes con kilometraje real (73,68 km combinados) y 101 sin kilometraje real. No se capturaron duraciones; por tanto `min=0` en estos registros representa el placeholder histórico de adquisición, no una duración observada. Solo 1 modalidad se pudo confirmar: DiDi Express.

Detalle selectivo observado: viaje del 20/11 a las 17:29, ARS 38.300 finales, DiDi Express, 54,5 km. La pantalla indica ajuste desde ARS 34.600. Una línea adicional de ARS 2.400 no quedó etiquetada con certeza y no se asigna a ningún concepto de Data Fina; el desglose permanece sin verificar (`detail_verified=false`).

**Envelope de Preview:** `C:\Temp\didi-dash-evidence\a22-2026-11-21-import-107-ypf-confirmed-2.json`. SHA-256 `c5ea6f5bfe6da5845a1c11cd28dab1c16e4fa5ca5e16b87211c739e964e69f50` (UTF-8, 31.543 bytes). Incluye 107 viajes con 107 IDs deterministas únicos (ARS 393.566), 101 km explícitamente `null` + `km_source=unknown`, 6 km reales, 0 estimados; dos compras YPF (ARS 70.000); 0 recompensas, 0 sesiones y 0 retiros. No se guardan capturas ni OCR libre en el repositorio.

## Compras YPF informadas por el usuario — pendientes de Preview

| Fecha | Hora | Importe | Estado |
|---|---:|---:|---|
| 2026-11-20 | 17:48 | ARS 40.000 | Preparada para importar; YPF Súper |
| 2026-11-19 | 20:49 | ARS 30.000 | Preparada para importar; YPF Súper |
| 2026-11-17 | 22:34 | **INDET** | No importada: el importe fue escrito `$30.0000`; requiere confirmar ARS 30.000 o ARS 300.000 |

No se asignan litros, odómetro ni tanque lleno porque no se aportaron esos datos. Los tres registros antiguos sin fecha (ARS 90.000) permanecen intactos y sin reasignar.

**Recompensas:** la pasada A22 no produjo ninguna fila tipada como recompensa; los 105 registros de la captura del 21/11 quedaron `desconocido` y suman ARS 391.566. No hay evidencia admisible para pasar de 7 a 8. Se mantiene delta 0 hasta evidencia específica.

**Estado operativo al redactar:** todavía no se ejecutó `POST /api/ingest`; el KV de producción permanece sin cambios. Se requiere Preview autenticado (`?dry=1`) desde el diálogo del dashboard y revisión de conteos/ambigüedades antes del commit. Después del commit: export fresco, verificación de delta y `npm run backup` fuera del repositorio.

---
# Data status — 2026-11-14 DiDi journey enrichment

**Production snapshot verified:** 2026-11-15 04:11:08 UTC
**Worker version deployed at this snapshot:** `1043c288-d1c9-4704-aa6d-fa516f54beda`
**Source device:** Samsung Galaxy A22 SM-A225M, DiDi Conductor, trip history filtered to 14/11/2026
**Evidence method:** ADB screen capture + local RapidOCR 3.10, then per-trip detail inspection. Only sanitized operational fields were persisted.

## Production ledger after the authorized import

Fresh `GET /api/export` returned:

| Collection / metric | Production value |
|---|---:|
| Trips, all dates | 209 |
| Trips dated 2026-11-14 | 18 |
| Gross trip earnings, 2026-11-14 | ARS 106,400 |
| Actual passenger kilometres, 2026-11-14 | 96.0 km |
| Reported trip duration, 2026-11-14 | 14,135 s (235m35s) |
| Fare breakdown reconciled | 17 / 18 |
| Fuel records, all dates | 7 |
| Fuel dated 2026-11-14 | ARS 30,000 |
| Fuel records still undated | 3 / ARS 90,000 |
| Synced work sessions | 0 |
| Truncated collections | None |

The import receipt reported **18 trips inserted + 1 fuel record inserted**, zero updates, duplicates or ambiguities. A fresh export confirms that all 18 trips and the dated fuel purchase persisted.

The fuel entry is exactly what was authorized: date 2026-11-14, total ARS 30,000. Station, litres and odometer remain unknown/null; none were inferred. The three pre-existing undated ARS 30,000 entries were not reassigned or modified.

## Sanitized trip evidence

Every trip in this table was opened in DiDi detail. All 18 list amounts were reconciled with the final detail amount. Durations are exact seconds and kilometres are actual values shown by DiDi.

| Start | Driver amount | Actual km | Duration | Fare detail |
|---|---:|---:|---:|---|
| 17:44 | ARS 6,000 | 6.7 | 14m52s | Reconciled |
| 18:02 | ARS 6,400 | 7.0 | 18m37s | Reconciled; final amount adjusted from ARS 6,600 |
| 18:27 | ARS 9,500 | 13.2 | 20m48s | Reconciled |
| 18:58 | ARS 11,300 | 12.1 | 19m25s | Reconciled |
| 19:19 | ARS 6,900 | 8.3 | 19m40s | Reconciled |
| 19:44 | ARS 3,500 | 3.3 | 9m43s | Reconciled |
| 19:56 | ARS 7,600 | 7.6 | 22m32s | Reconciled; includes ARS 200 wait fare |
| 20:33 | ARS 5,300 | 4.8 | 12m30s | Reconciled |
| 20:37 | ARS 3,500 | 2.5 | 8m25s | Reconciled |
| 20:54 | ARS 3,900 | 1.2 | 6m57s | Reconciled; adjusted from ARS 3,600 |
| 21:05 | ARS 8,500 | 5.8 | 18m04s | Reconciled |
| 21:26 | ARS 6,600 | 3.2 | 8m23s | Reconciled; adjusted from ARS 8,500 |
| 21:43 | ARS 4,400 | 2.9 | 7m24s | Reconciled; includes wait fare and tariff reimbursement |
| 21:53 | ARS 5,800 | 4.3 | 13m15s | Reconciled |
| 22:15 | ARS 3,900 | 2.9 | 6m55s | Reconciled |
| 22:25 | ARS 6,400 | 4.8 | 11m55s | **Partial**: visible components total ARS 5,500; ARS 900 remains unexplained |
| 22:52 | ARS 2,100 | 1.4 | 4m31s | Reconciled |
| 23:00 | ARS 4,800 | 4.0 | 11m39s | Reconciled; includes ARS 100 wait fare |

All 18 service types were DiDi Express. The 22:25 trip is stored with `detail_verified=false`, its visible components and the final fare total; the missing ARS 900 is not assigned to a fabricated component.

### Derived operational rates

- Average gross per trip: ARS 5,911.11.
- Gross per actual passenger kilometre: ARS 1,108.33/km.
- Gross per reported trip-time hour: approximately ARS 27,099/hour.

The hourly figure is **per time spent inside reported trips**, not per connected hour. It must not be presented as connected-shift productivity because the production ledger contains zero synced work sessions.

## Timeline interpretation

The dashboard timeline derives approximate trip end times from exact reported durations. It shows the fare components and a reconciliation state per trip. Gaps between trip events remain **unclassified**; they are not labelled as waiting, break time or online/connected time without a recorded session.

No passenger names, phone numbers, addresses, coordinates or raw OCR text were stored in the ledger or this snapshot.

## Known acquisition limitation

The remote ZIP link supplied for TIRÓN still returned the older v1 package during this run, not the claimed v2. The 14/11 capture was therefore completed with the local ADB/RapidOCR path and a sanitized per-trip result. The TIRÓN v2 changes are **not yet verified or integrated into this repository**. Do not treat a synthetic 46/46 OCR test as production evidence for another screen layout.


## Current live ledger snapshot — 2026-11-15

**Export timestamp:** 2026-11-15T04:31:46.695Z (UTC)
**Worker version at snapshot:** 29beb7cb-8d42-4c34-b44c-5e65d0fe4943
**Truncation:** no collection was truncated.

| Metric | Live value |
|---|---:|
| Trips | 209 |
| Trip gross | ARS 800,900 |
| Rewards | ARS 109,300 |
| Fuel purchases recorded | ARS 200,000 |
| Cash after recorded fuel purchases | ARS 710,200 |
| Actual passenger km | 668.2 km |
| Reported trip time | 109,811 seconds (30h30m11s) |
| Gross per reported passenger-travel hour | ARS 26,256/hour |
| Gross per actual passenger km | ARS 1,199/km |
| Trips in prime reference bands (07–09, 17–22) | ARS 695,700 (86.9% of trip gross) |
| Best start hour | 18:00 (ARS 159,800) |
| Active dates with trips | 10 |
| Active dates reaching ARS 80,000 gross | 5 / 10 |
| Synchronized work sessions | 0 |

Cash net is trips + rewards - recorded fuel purchases. The fuel total includes ARS 90,000 from three undated records; those remain unassigned to any day/month. The hourly value divides trip gross by time spent inside reported trips, not connected-shift hours. The prime bands are a display convention, not evidence of an online shift.

### Actual fare allocation observed in the ledger

Only the 17 reconciled detail screens from 2026-11-14 contribute to component totals. Together they sum to ARS 100,000. One further trip (22:25, ARS 6,400) has a visible subtotal of ARS 5,500; ARS 900 remain unexplained and are unallocated. The other 191 trips have no real component breakdown in the ledger.

| Component | Reconciled total | Trips where present |
|---|---:|---:|
| Distance | ARS 39,300 | 17 |
| Time | ARS 28,400 | 17 |
| Dynamic base | ARS 19,200 | 17 |
| Differential price | ARS 12,100 | 10 |
| Waiting | ARS 500 | 4 |
| Tariff reimbursement | ARS 500 | 3 |

Total verified component allocation: **ARS 100,000**. Total gross not assigned to a verified component: **ARS 700,900** (one partial ride at ARS 6,400 plus 191 trips without real component detail). No component amounts were generated for those trips.

The data-fina page calculates these numbers from the live export through public/data-fina.mjs; it does not load the old GLM static prototype's illustrative breakdowns. The GLM prototype's earlier snapshot (191 trips / ARS 694,500 / six pending 14/11 candidates) is obsolete and must not be used as a current data source.


## Live production snapshot — 2026-11-15 23:42:53 UTC

**Source:** fresh `GET /api/export` via the public production Worker. **Schema:** 3. **Truncation:** all exported collections reported `false`. This snapshot supersedes older count tables above; prior per-trip evidence remains historical evidence for the 14-Nov detail reconciliation.

| Collection / metric | Live value |
|---|---:|
| Trips | 209 |
| Rewards | 7 / ARS 109,300 |
| Fuel purchases | 7 / ARS 200,000 |
| Withdrawals | 0 records observed |
| Synchronized sessions | 0 records observed |
| Trip gross | ARS 800,900 |
| Cash after recorded fuel purchases (rewards included) | ARS 710,200 |
| Actual passenger kilometres | 668.2 km |
| Trips with actual km and positive duration | 182 / 209 |
| Reported passenger-trip time | 109,811 seconds (30h30m11s) |
| Active dates | 10 |

Daily coverage: 03-Nov 3/30; 05-Nov 16/16; 06-Nov 16/16; 07-Nov 22/22; 08-Nov 17/17; 10-Nov 19/19; 11-Nov 25/25; 12-Nov 23/23; 13-Nov 23/23; 14-Nov 18/18 (km and duration). The 03-Nov day remains partial; do not treat missing distances or durations as zero.

Fuel records: three existing undated ARS 30,000 purchases remain undated (ARS 90,000 total); 11-Nov ARS 30,000 Super; 12-Nov ARS 30,000 nafta super; 14-Nov ARS 30,000 with station, litres and odometer unknown; 10-Nov ARS 20,000 YPF Super (9.18 L). The full fuel total is a cash-purchase amount, not measured fuel consumption.

There are no withdrawal records in this export. This means no withdrawal activity is recorded in the ledger; it does not prove that no withdrawals occurred. Fee total remains unknown until observed and reconciled evidence is stored. Zero synced sessions likewise means connected hours remain unknown, not zero hours worked.

The new operational time-band signal is computed on each dashboard load from the live trip records. Its rate numerator and denominator are both restricted to trips with positive observed duration; coverage is displayed alongside the result. Ranking requires at least 5 trips, 2 active dates and 90% duration coverage. A band below the coverage threshold remains visible but is not ranked.


## A22 — captura y conciliación nueva (2026-11-17, pendiente de ingestión)

**Fuente:** Samsung Galaxy A22 SM-A225M, DiDi Conductor 7.10.70, filtro Historial/TODO.
**Método:** ADB + TIRÓN/RapidOCR local. Captura completa: 54 frames redactados; ningún frame original ni texto OCR libre fue persistido.
**Export de producción usado para el delta:** `GET /api/export`, 2026-11-17T06:51:04.846Z. Este corte devolvió 209 viajes (ARS 800.900), 7 recompensas, 7 registros de combustible, 0 sesiones y 0 retiros; las cinco colecciones informaron `truncated=false`.

### Resultado de adquisición y conciliación

TIRÓN reconoció 115 tarjetas. El cruce inicial clasificó 89 como duplicadas y 26 como nuevas, sin colisiones ambiguas ni discrepancias de OCR reportadas por el clasificador. La revisión adicional de evidencia de detalle dejó **25 viajes confirmados** y aisló **1 movimiento no clasificable**:

| Fecha | Viajes confirmados | Importe |
|---|---:|---:|
| 2026-11-11 | 1 | ARS 900 |
| 2026-11-13 | 1 | ARS 1.100 |
| 2026-11-16 | 21 | ARS 62.266 |
| 2026-11-17 | 2 | ARS 8.200 |
| **Total candidato confirmado** | **25** | **ARS 72.466** |

El archivo A22 preparado anteriormente contenía 22 viajes y ARS 68.466 para el 16–17/11. La captura nueva confirma esos 22 registros y añade el viaje del 16/11 a las 19:34 por ARS 2.000, que no estaba en el archivo anterior.

Se revisaron en la pantalla de detalle cinco viajes sin kilometraje previo: 11/11 16:05 (ARS 900, 2,9 km), 13/11 21:12 (ARS 1.100, 0,94 km), 16/11 18:24 (ARS 966, 6,47 km), 16/11 20:08 (ARS 1.100, 4,86 km) y 16/11 20:13 (ARS 900, 4,01 km). Estos son los únicos kilómetros que se incorporan como `km_source=actual`. Los otros 20 viajes conservan kilometraje desconocido (`km=0`, `km_source=unknown`). No se obtuvieron duraciones ni modalidades confirmadas en detalle para el conjunto; por ello no se asignan minutos ni `service_type`.

El candidato del 12/11 a las 20:10 por ARS 35.000 permanece **sin clasificar**: el detalle volvió a mostrar el importe, pero no aportó fecha/hora legible ni kilometraje/duración que permitan confirmar que sea un viaje. No se incorpora como viaje ni recompensa.

Además, quedaron 24 fragmentos OCR incompletos (13 sin hora y 11 sin importe). Se excluyen del envelope; no se reconstruyen por inferencia. La captura observó actividad en 11, 12, 13, 14, 16 y 17/11, pero no prueba cobertura completa de los días ausentes ni del historial anterior al 11/11.

### Envelope preparado — todavía no enviado

Archivo temporal, fuera del repositorio: `C:\Temp\didi-dash-evidence\a22-2026-11-17-import-25.json`.
SHA-256: `fb017898eb313b5b66641997026cf6d4f1e9aa132af3497fe28c9313059ec64e`.

Validación local con `parseImportJson`, `buildImportPayload` y `normaliseTrip`:
- 25 viajes normalizados; ARS 72.466; 25 IDs deterministas únicos.
- 5 kilómetros reales y 20 kilometrajes desconocidos; 25 duraciones desconocidas.
- 0 `service_type`/modalidades; 0 recompensas, 0 combustible, 0 sesiones y 0 retiros.
- El candidato ARS 35.000 está excluido.

**Estado operativo:** este envelope aún no se envió al Worker. No se ejecutó `POST /api/ingest` ni se modificó KV. El próximo paso es el Preview autenticado desde el diálogo del dashboard, con `INGEST_TOKEN` introducido por el usuario en el campo protegido. Solo podrá confirmarse si el Preview devuelve 25 viajes nuevos y cero duplicados/ambiguos; cualquier otra clasificación requiere detener y reconciliar. Después de una ingestión autorizada se exige export fresco, comparación del delta, `npm run backup` y copia secundaria fuera de este PC.


## A22 — importe YPF confirmado y envelope final (2026-11-21)

El usuario confirmó que la compra del 2026-11-17 a las 22:34 fue ARS 30.000. El envelope final conserva los 107 viajes (ARS 393.566), 101 km desconocidos y 6 km reales; agrega tres cargas YPF por ARS 100.000 (20/11 17:48 ARS 40.000; 19/11 20:49 ARS 30.000; 17/11 22:34 ARS 30.000). Recompensas, sesiones y retiros nuevos: 0.

Archivo final: `C:\Temp\didi-dash-evidence\a22-2026-11-21-import-107-ypf-confirmed-2.json`.
SHA-256 UTF-8: `386ddef68af23d9a0e3d8039125d78a29fc65cb8c00c8b5b8df9124f9c2b263d` (31.776 bytes).
Validación local: parser/whitelist y normalización pasaron para 107 viajes y 3 combustibles; 107 IDs de viaje únicos. Export fresco de producción HTTP 200: 209 viajes, 7 recompensas, 7 combustibles; todas las colecciones `truncated=false`. Colisiones contra producción: 0 IDs de viaje, 0 firmas fecha/hora/importe y 0 compras de combustible por fecha/hora/importe.

**Estado:** envelope listo; aún no se ejecutó Preview ni POST de commit. No se modificó KV. Próximo paso obligatorio: importar este JSON en el dashboard, ingresar `INGEST_TOKEN` en el campo protegido y revisar `POST /api/ingest?dry=1`. Solo confirmar si el Preview clasifica exactamente 107 viajes nuevos + 3 combustibles nuevos, 0 duplicados y 0 ambiguos. Luego export fresco, conciliación y backup externo.


## Producción vigente — corrida incremental A22 y Confirm (2026-11-22)

**Este corte supersede los estados operativos anteriores de este documento, incluido el bloque del 2026-11-21 que describía el envelope de 107 viajes como pendiente.** Las secciones anteriores se conservan como historial; no describen el estado vigente.

**Fuente canónica:** export fresco del Worker de producción, obtenido después del Confirm el 2026-11-22. HTTP 200; las cinco colecciones devolvieron `truncated=false`. Health HTTP 200, `ok=true`, storage `kv`.

| Colección / métrica | Producción vigente |
|---|---:|
| Viajes | 342 |
| Recompensas | 7 / ARS 109.300 |
| Combustibles | 11 / ARS 340.000 |
| Sesiones sincronizadas | 0 |
| Retiros registrados | 0 |
| Bruto de viajes | ARS 1.308.566 |
| Viajes + recompensas | ARS 1.417.866 |
| Caja tras combustible registrado | ARS 1.077.866 |

La caja tras combustible es viajes + recompensas − compras de combustible registradas. No representa utilidad operativa. Las tres compras sin fecha por ARS 90.000 continúan sin asignación temporal.

### Corrida incremental A22

**Dispositivo:** Samsung Galaxy A22 SM-A225M, ADB serial `R58R84BRDXP`, DiDi Conductor, pantalla Historial de viajes, filtro 16/11–22/11/2026.
**Adquisición:** TIRÓN + RapidOCR/ONNX local. Se capturaron 67 frames; la política de persistencia fue `opaque_mask_allowlisted_fields_only`; no se persistieron capturas originales ni OCR libre. El proceso se detuvo al detectar tres frames consecutivos sin cambios.

| Resultado del cruce UI vs export | Cantidad |
|---|---:|
| Tarjetas reconocidas | 131 |
| Duplicadas contra producción | 105 |
| Nuevas confirmadas por Preview | 26 |
| Discrepancias | 0 |
| Ambiguas | 0 |
| Filas parciales sin hora, excluidas | 10 |

Los 26 viajes nuevos suman **ARS 114.100**: 25 del 2026-11-21 por ARS 111.100 y 1 del 2026-11-22 por ARS 3.000. Todos tienen fecha confiable, hora válida y confianza OCR registrada de al menos 0,95. En 19 se reconoció modalidad Express; en 7 la modalidad quedó desconocida y no se infirió. Ninguno tiene kilometraje o duración de viaje medidos en esta captura: kilometraje se conserva como `null` con `km_source=unknown`. Las diez filas parciales sin hora no se incorporaron.

El delta mostró 211 registros del export no visibles en la UI; corresponden a fechas anteriores al filtro 16/11–22/11 y no se clasificaron como pérdidas.

### Confirm y comprobación posterior

El Preview autenticado devolvió HTTP 200 y exactamente 27 registros insertables: 26 viajes + 1 combustible; 0 actualizaciones, duplicados o ambigüedades. El export posterior al Preview conservó el baseline 316/7/10/0/0 y ARS 300.000, demostrando que Preview no mutó el ledger.

El Confirm autenticado devolvió **HTTP 201**, con 26 viajes insertados y 1 combustible insertado, 0 actualizaciones, 0 duplicados y 0 ambiguos. Un export fresco posterior verificó exactamente 342/7/11/0/0, combustible ARS 340.000, colecciones completas y health/KV operativo.

La compra de combustible agregada es YPF, 2026-11-21, ARS 40.000, hora `null`; litros y odómetro también permanecen desconocidos. ID canónico: `fuel-ypf-20261121-40000-time-unknown`.

### Evidencia, payload y recuperación

- Sesión TIRÓN: `C:\Temp\didi-dash-evidence\a22-incremental-20261122\`.
- Manifiesto saneado por registro: `evidence-manifest.json`; SHA-256 `9afd8aedced7eae4f1f3e2394c976b76e87dd574e2589c65b7e9007d8240d1c1`.
- Payload confirmado: `payload-26-trips-plus-ypf.json`; SHA-256 `878c2e085e01a1f2bf18200931cf3f01969bababa70aea8c9e3a69d31604fafd`.
- Backup PRE: `ledger-pre-confirm-20261122.json`; SHA-256 `ad4732410560794096ff6040893501193c964279d88c0a4b18c517b2d5be2d71`.
- Backup POST: `ledger-post-confirm-20261122.json`; SHA-256 `f184d722f7b8cb2a765b28a11e95941ecff910ab8001fecdcd8fe2f292abb0a9`.
- Recibo: `commit-receipt.json`; SHA-256 `7acc13f998b721037fdc9563ab548004f697a459b554b422617ef59ea2abd207`.

Los backups PRE/POST y el payload se verificaron por hash. El token se leyó de Windows Credential Manager en memoria durante Preview y Confirm; nunca fue impreso, persistido en archivos ni rotado.

### Cobertura de kilometraje y pendientes

El export vigente contiene 188 viajes con `km_source=actual` y 154 sin kilometraje real: 127 `km=null` y 27 registros antiguos con `km=0` y `km_source=unknown`. Los 26 viajes recién insertados forman parte de los 127 nulos. Los 27 ceros antiguos siguen siendo desconocidos; no se reinterpretan como distancia real.

**Backfill pendiente:** priorizar los 101 viajes nulos del envelope de 16–20/11; los otros nulos y los 27 antiguos se mantienen separados para investigación. Actualizar únicamente desde pantallas de detalle con evidencia saneada y hash, Preview, backup y reconciliación posterior. No estimar kilómetros ni duración.

**Estado operativo:** la extracción y la ingesta del 2026-11-22 están completas. La automatización diaria `Didi Daily Ingest` está creada y habilitada para las 08:00 locales con recurrencia diaria, pero el entorno figura como heredado/no asignado a la PC y aún no hay una primera corrida autónoma verificada. Por lo tanto, no afirmar que GPT ya ejecuta el flujo solo. El watermark de adquisición pasa a **2026-11-22 00:14**; la próxima inspección debe empezar desde ese viaje e incluir llegadas tardías posteriores.

**Sin cambios:** lógica del Worker, dependencias, deploy, CLEAN1, PR #31/Helio y backlog Horas permanecen fuera de esta corrida.


## sxc_DAILY4 — cierre auditado y formalización operativa (2026-11-22)

Este addendum mantiene el historial anterior. El estado productivo vigente sigue siendo el corte de 342/7/11/0/0 verificado en el apartado anterior.

### Watermark persistido

El watermark de adquisición está escrito fuera del repositorio en `C:\Temp\didi-dash-evidence\state\watermark.json`. Apunta al último viaje de la corrida confirmada: **2026-11-22 00:14**, importe ARS 3.000, ID `17e150e0b9c6584b0ade6d5a913b29e79f7f0a1b1c007d047e3da758e5e6878f`. La corrida futura debe incluir una ventana de lookback para llegadas tardías y solo avanzar este watermark después de un Confirm más export reconciliado.

### Digesto número 2 — control sin cambios

**Fecha local:** 2026-11-22 01:21. Este es un control read-only posterior a la corrida 1; no se ejecutó una segunda captura ADB ni una segunda ingesta.

| Métrica | Antes (corrida 1) | Después (digest 2) |
|---|---:|---:|
| Viajes | 342 | 342 |
| Recompensas | 7 | 7 |
| Combustibles | 11 | 11 |
| Sesiones | 0 | 0 |
| Retiros | 0 | 0 |
| Bruto viajes | ARS 1.308.566 | ARS 1.308.566 |
| Recompensas ARS | ARS 109.300 | ARS 109.300 |
| Combustible ARS | ARS 340.000 | ARS 340.000 |

Las cinco colecciones se compararon registro por registro con el backup POST de la corrida 1: **sin cambios**. Export HTTP 200, todas las colecciones `truncated=false`; Health HTTP 200, KV activo. Nuevos viajes, recompensas, combustible, sesiones y retiros desde corrida 1: **0**. No se generó backup nuevo porque no hubo mutación; se conserva el backup POST SHA-256 `f184d722f7b8cb2a765b28a11e95941ecff910ab8001fecdcd8fe2f292abb0a9`.

Archivo del digest: `C:\Temp\didi-dash-evidence\a22-incremental-20261122\daily-digest-02.json`. SHA-256 `d60bc9168d862ed6cd1457f0958ed6905b2c73c48654d84ff08e516de0be2e16`.

### Triaje de los 10 fragmentos excluidos

Los diez fragmentos están clasificados por TIRÓN como `sin_hora`. La inspección de las cajas allowlisted de cada frame muestra que el primer renglón visible contiene modalidad/importe, pero no la cabecera de fecha/hora asociada: es la continuación superior de una tarjeta cuyo timestamp quedó fuera del viewport al costurar el scroll. No hay dato suficiente para reconstruir su hora. Ninguno entra en el payload.

| Frame | Y | Causa observada | Resolución |
|---|---:|---|---|
| frame_0003.png | 322 | Renglón modalidad/importe visible; timestamp no capturado | Excluido |
| frame_0015.png | 352 | Renglón modalidad/importe visible; timestamp no capturado | Excluido |
| frame_0016.png | 296 | Renglón modalidad/importe visible; timestamp no capturado | Excluido |
| frame_0033.png | 358 | Renglón modalidad/importe visible; timestamp no capturado | Excluido |
| frame_0034.png | 301 | Renglón modalidad/importe visible; timestamp no capturado | Excluido |
| frame_0046.png | 356 | Renglón modalidad/importe visible; timestamp no capturado | Excluido |
| frame_0047.png | 299 | Renglón modalidad/importe visible; timestamp no capturado | Excluido |
| frame_0056.png | 352 | Renglón modalidad/importe visible; timestamp no capturado | Excluido |
| frame_0057.png | 301 | Renglón modalidad/importe visible; timestamp no capturado | Excluido |
| frame_0063.png | 348 | Renglón modalidad/importe visible; timestamp no capturado | Excluido |

Fuente de clasificación: `out/filas_sin_parsear.csv` y sondeo `tiron.py rows` sobre los diez frames. Los PNG son saneados; no se conserva OCR libre.

### Split exacto de kilometraje del export

Export fresco posterior a la corrida 1:

| Estado de km | Viajes |
|---|---:|
| Reales (`km_source=actual`, km positivo) | 188 |
| Nulos (`km=null`, `km_source=unknown`) | 127 |
| — prioritarios del envelope 16–20/11 | 101 |
| — recién incorporados 21–22/11 | 26 |
| Ceros antiguos (`km=0`, `km_source=unknown`) | 27 |

Los 101 del 16–20/11 siguen siendo el objetivo prioritario del backfill. Los 26 nuevos quedan en una cola posterior. Los 27 ceros antiguos del 03/11 son una población separada y no se alteran. `null` no equivale a cero.

### Credencial y custodia

El 2026-11-22 se releyó el tamaño de `didi-dash/INGEST_TOKEN` desde Windows Credential Manager y se obtuvo **43 caracteres**. Solo se emitió el número; el valor del secreto no fue mostrado ni escrito en archivos, logs o mensajes. No hubo rotación.

### Horario y automatización

Hora operativa elegida: **08:00, America/Argentina/Cordoba**, desde el 2026-11-23. La automatización de ChatGPT solo admite recurrencia flexible: 08:00 es el objetivo de ejecución, no una garantía de minuto exacto. En el registro visible, `Didi Daily Ingest` figura habilitada pero con entorno `inherited` y sin equipo explícitamente asignado; el primer run autónomo no está probado. La actualización de esa tarea respondió literalmente `This task is no longer available.`; no se creó una segunda tarea para evitar duplicados. Por eso la programación no se declara todavía como reloj autónomo fiable.

### Confirm directo y control de herramientas

El endpoint canónico `POST /api/ingest` fue ejecutado directamente por proceso autenticado, sin interfaz del dashboard ni click de Confirm dentro de la aplicación. Sin embargo, el lanzamiento del proceso fue detenido por el control de herramientas de OpenAI con el mensaje exacto: `Los controles de seguridad de OpenAI bloquearon esta llamada a la herramienta. Verifica nuevamente lo que estás intentando enviar.` La llamada se aprobó mediante el panel de revisión de Desktop Commander y luego completó HTTP 201. Por lo tanto, el endpoint no necesitó un click del dashboard, pero la ausencia de intervención humana ante una revisión de seguridad **no está demostrada** para futuras corridas.

### Frontera Git / SentinelX

Regla permanente: las operaciones Git se realizan únicamente desde la sesión Desktop Commander del usuario propietario del checkout, verificada como `DESKTOP-DPH3941\Simon`. SentinelX ejecuta como `NT AUTHORITY\SYSTEM`: puede apoyar ADB/OCR/observación, pero no operar Git sobre este checkout. No configurar `safe.directory` para SYSTEM ni cambiar propiedad del repositorio para habilitarlo.


### Alta de la automatización sxc_DAILY4

El 2026-11-22 se creó una tarea diaria nueva en este hilo: **Didi Daily Ingest — sxc_DAILY4**, con primer objetivo 2026-11-23 a las 08:00 (America/Argentina/Cordoba), recurrencia flexible. La tarea contiene el watermark persistido, el baseline post-Confirm 342/7/11/0/0, los gates de Preview/Confirm, el split de kilometraje y la regla de detenerse si la PC/A22 o el entorno remoto no están accesibles. El entorno se conserva como heredado y no tiene un vínculo explícito al equipo; por ello la primera corrida debe demostrar acceso real antes de que la rutina se considere autónoma. El horario es objetivo flexible, no garantía de minuto exacto.

## Control cruzado de importes diarios aportados por el usuario — 2026-12-01

**Fuente de comparación:** lista diaria aportada en esta conversación (02/11/2026–01/12/2026), contrastada contra un GET /api/export fresco del Worker público a las **2026-12-01T10:10:20.383Z**. GET /api/health: ok=true, storage=kv. Colecciones completas: 493 viajes, 7 recompensas, 15 compras de combustible, 0 sesiones, 0 retiros; todas las banderas truncated=false.

El listado del usuario suma **ARS 2.129.366**. El ledger suma **ARS 1.903.666** en viajes y **ARS 109.300** en recompensas, total combinado **ARS 2.012.966**. La diferencia neta del período es **ARS 116.400** a favor del listado del usuario. **23 de 30 importes diarios coinciden exactamente** al comparar los importes de usuario con viajes + recompensas del ledger.

| Fecha | Listado del usuario | Viajes | Recompensas | Ledger combinado | Diferencia usuario − ledger |
|---|---:|---:|---:|---:|---:|
| 2026-11-07 | 83.500 | 81.800 | 1.200 | 83.000 | **+500** |
| 2026-11-10 | 68.900 | 65.600 | 1.100 | 66.700 | **+2.200** |
| 2026-11-11 | 84.100 | 84.100 | 900 | 85.000 | **−900** |
| 2026-11-13 | 96.800 | 96.800 | 1.100 | 97.900 | **−1.100** |
| 2026-11-23 | 100.500 | 43.100 | 0 | 43.100 | **+57.400** |
| 2026-11-24 | 52.200 | 0 | 0 | 0 | **+52.200** |
| 2026-11-25 | 74.100 | 68.000 | 0 | 68.000 | **+6.100** |

Las recompensas del 10/11 (ARS 1.100), 11/11 (ARS 900) y 13/11 (ARS 1.100) están etiquetadas en el ledger como “Reembolso de DiDi”, no como viajes ni las recompensas de ARS 35.000 de los días 03, 06 y 12/11. En 11/11 y 13/11 el importe del usuario coincide exactamente con el bruto de viajes sin sumar esos reembolsos; por eso se muestran separados en la conciliación, sin reclasificarlos.

**Pendiente de evidencia:** los días 23–25/11 concentran ARS 115.700 de diferencia bruta frente al listado: el 23/11 hay 14 viajes registrados por ARS 43.100, el 24/11 no hay viajes ni recompensas en el export, y el 25/11 hay ARS 68.000 en viajes. También quedan diferencias de ARS 500 el 07/11 y ARS 2.200 el 10/11. El total neto de diferencias, incluidos los reembolsos de 10, 11 y 13/11, es ARS 116.400.

**Integridad:** no se importaron montos diarios agregados ni se fabricaron viajes. Una lista por día no contiene los identificadores, horarios y evidencia individual suficientes para crear los viajes ausentes de forma segura. El ledger de producción se mantuvo sin cambios; este control registra exclusivamente la comparación y sus diferencias. El export completo se respaldó fuera del repositorio en C:\Users\Simon\Documents\didi-dash-backups\ledger-live-check-20261201-071022.json.


## Compras de combustible adicionales — 2026-12-04 a 2026-12-11

**Fuente:** importes y fechas informados explícitamente por el usuario el 2026-12-13. Hora, estación, litros y odómetro no informados; permanecen null. `full_tank=0` significa que no se informó una carga completa.

| Fecha | Total ARS |
|---|---:|
| 2026-12-04 | 30.000 |
| 2026-12-07 | 30.000 |
| 2026-12-09 | 25.000 |
| 2026-12-11 | 40.000 |
| **Total incorporado** | **125.000** |

La exportación inmediatamente anterior a la ingesta (`2026-12-13T11:54:48.051Z`) contenía 537 viajes, 7 recompensas y 16 cargas de combustible: viajes ARS 2.104.166, recompensas ARS 109.300, combustible ARS 530.000,06. Tres registros antiguos de combustible por ARS 30.000 cada uno tienen fecha null; no se asumió que correspondan a estas compras fechadas.

La ingesta se ejecuta mediante GitHub Actions con previsualización estricta: requiere exactamente cuatro inserciones, cero duplicados y cero ambigüedades antes de hacer commit. La verificación posterior requiere 20 registros de combustible y total ARS 655.000,06. Caja registrada esperada después de la ingesta: ARS 1.558.465,94 (viajes + recompensas − combustible). No se modifican viajes ni recompensas.


## Compras de combustible adicionales — 2026-12-04 a 2026-12-11

**Fuente:** importes y fechas informados explícitamente por el usuario el 2026-12-13. Hora, estación, litros y odómetro no informados; permanecen null. `full_tank=0` significa que no se informó una carga completa.

| Fecha | Total ARS |
|---|---:|
| 2026-12-04 | 30.000 |
| 2026-12-07 | 30.000 |
| 2026-12-09 | 25.000 |
| 2026-12-11 | 40.000 |
| **Total adicional** | **125.000** |

Export previo a la ingesta: `2026-12-13T11:54:48.051Z`; 537 viajes, 7 recompensas y 16 combustibles; viajes ARS 2.104.166, recompensas ARS 109.300 y combustible ARS 530.000,06. Tres registros históricos de combustible por ARS 30.000 cada uno tienen fecha null; no se asumió que correspondan a estas compras fechadas.

La ingesta exige un dry-run con exactamente cuatro inserciones, cero duplicados y cero ambigüedades. La verificación posterior requiere 20 registros de combustible, total ARS 655.000,06 y caja registrada ARS 1.558.465,94. Viajes y recompensas permanecen sin cambios.


## Verificación posterior — combustible importado y Worker desplegado (2026-12-13 12:00 UTC)

GitHub Actions run **#174** (commit `0b634d128f4d8b02ab2a4e84d26456a44080cf16`) completó correctamente los tests, el dry-run, el commit de ingesta, la verificación del export y el despliegue Cloudflare.

- Dry-run: 4 recibidos, 4 insertables, 0 duplicados, 0 ambiguos.
- Commit: 4 insertados; viajes y recompensas recibieron 0 cambios.
- Fechas/importes: 2026-12-04 ARS 30.000; 2026-12-07 ARS 30.000; 2026-12-09 ARS 25.000; 2026-12-11 ARS 40.000.
- Export post-ingesta: `2026-12-13T12:00:35.334Z`; 537 viajes, 7 recompensas, 20 combustibles; todas las colecciones no truncadas.
- Bruto viajes: ARS 2.104.166. Recompensas: ARS 109.300. Combustible: **ARS 655.000,06**.
- Caja registrada tras combustible: **ARS 1.558.465,94**.
- Worker desplegado: versión `2d6304a8-9a3a-47b0-8d1e-36c6658dcb93`.

Los cuatro nuevos registros mantienen estación, hora, litros y odómetro como null porque no fueron informados. Tres registros históricos de ARS 30.000 con fecha null se conservaron sin cambios.


## Récord diario histórico: resúmenes semanales DiDi (2026-12-13)

El indicador **Día con mayor ganancia registrada** ahora consume también los totales diarios transcritos desde las dos capturas semanales. Para las fechas cubiertas por una captura, el total diario DiDi reemplaza (no se suma a) la suma de viajes y recompensas del ledger para este único indicador; así no se duplica la misma facturación. Para fechas sin captura, continúa usando viajes + recompensas del ledger. Los indicadores por hora, viaje individual, kilómetros y turnos siguen usando sus fuentes específicas del ledger.

Con los datos actuales, el máximo es **2026-12-11 — ARS 278.600**, según el resumen semanal DiDi del 7–13/12. El récord previo calculado solo desde el ledger era 2026-11-28 — ARS 165.100. El valor de 2026-12-11 es un agregado diario de la app, no un conjunto de viajes importados.

Fuente mantenida en `public/didi-weekly-reports.mjs`; los próximos resúmenes/capturas deben incorporarse allí para actualizar este récord si superan el máximo. No se modifica el ledger contable ni se crean registros individuales ficticios.


## Ingesta A22 y conciliación de diciembre — 2026-12-22

**Fuente:** extracción TIRÓN saneada del Samsung A22, sesión `20261222-tiron-recent`, más las capturas aportadas por el usuario de los resúmenes mensuales DiDi y consumos YPF. No se persisten capturas originales, OCR libre, datos de pasajeros ni direcciones.

### Backup previo, Preview y Confirm

- Export PRE: `2026-12-22T08:16:26.121Z`; schema 3; 537 viajes, 7 recompensas, 20 combustibles, 0 sesiones y 0 retiros; las cinco colecciones con `truncated=false`.
- Backup PRE externo: `ledger-pre-ingest-20261222-081626.json`; SHA-256 `5c7b961674cea090882be16df6ea4ba6076471e4818ee20b6ed4ec041598c37e`.
- Preview autenticado del mismo envelope: 252 recibidos; 252 insertables; 0 duplicados; 0 actualizados; 0 ambiguos.
- Confirm autenticado: HTTP 201; 249 viajes insertados y 3 combustibles insertados; 0 actualizados, 0 duplicados y 0 ambiguos.
- La credencial se leyó del Windows Credential Manager y se mantuvo en memoria del proceso; no se imprimió, pasó al chat ni se persistió en archivos. La autenticación del Worker no se deshabilitó.

### Clasificación de la extracción A22

| Clasificación | Registros | Importe ARS |
|---|---:|---:|
| Viajes nuevos en estado `ok` insertados | 249 | 1.257.900 |
| Duplicados existentes | 37 | 172.600 |
| En revisión, excluidos del envelope | 10 | 37.219 |
| **Tarjetas capturadas** | **296** | **1.467.719** |

Los 10 registros en revisión corresponden a cinco pares de tarjetas con misma fecha/hora y distinto importe en 04/12, 11/12, 18/12 y 20/12. Se inspeccionaron los frames saneados asociados; se preservan fuera de producción hasta resolver cada par con evidencia suficiente. Los 37 duplicados son los viajes del 01–03/12 ya presentes en el ledger.

De los 249 viajes insertados, 198 tienen modalidad explícita `Express` y 51 permanecen sin modalidad. No se infirió modalidad ni duración. Los 249 conservan `km=null`, `km_source=unknown` y `min=0`, siguiendo el contrato histórico de viajes de lista sin detalle.

TIRÓN clasificó también 262 filas OCR sin parsear (205 sin importe y 57 sin hora); no se transformaron en viajes. El archivo provisional `candidatos.csv` no se usó como envelope porque su generación posterior a los CSV del delta lo dejó con 286 registros `sin_comparar` y 10 `revisar`. Se armó un envelope saneado separado y se preservaron los originales.

### Combustible YPF incorporado

Se agregaron tres consumos que aparecen en el resumen bancario YPF del 1–22/12:

| Fecha | Hora | Total ARS | Estación |
|---|---|---:|---|
| 2026-12-14 | 22:08 | 35.000,10 | YPF |
| 2026-12-16 | 00:57 | 30.000,00 | YPF |
| 2026-12-18 | 19:29 | 40.000,00 | YPF |
| **Total incorporado** | | **105.000,10** | |

Litros y odómetro permanecen null; `full_tank=0` indica que no se informó carga completa. No se modificaron los registros previos del 07/12 y 11/12: las capturas bancarias muestran ARS 30.000,05 y ARS 40.000,03, mientras el ledger existente conserva ARS 30.000 y ARS 40.000. La diferencia de centavos (ARS 0,08) queda pendiente de conciliación, sin actualizar importes sin un procedimiento de corrección validado. Las compras previas del 02, 04 y 09/12 no se reclasifican como efectivo: la ausencia en el resumen bancario mostrado no demuestra el medio de pago.

### Estado posterior de producción

Export POST: `2026-12-22T08:18:04.218Z`; schema 3; todas las colecciones completas:

| Colección | PRE | POST |
|---|---:|---:|
| Viajes | 537 | 786 |
| Recompensas | 7 | 7 |
| Combustibles | 20 | 23 |
| Sesiones | 0 | 0 |
| Retiros | 0 | 0 |

Control mensual posterior:
- Noviembre 2026: 500 viajes, bruto ARS 1.931.566.
- Diciembre 2026: 286 viajes, bruto ARS 1.430.500.
- Recompensas fechadas en diciembre: 0.
- Combustible fechado en diciembre: 8 registros, ARS 260.000,10.
- Combustible total del ledger (incluye registros históricos sin fecha): ARS 760.000,16.

Backup POST generado mediante `npm run backup`: `ledger-20261222-081910.json`; export `2026-12-22T08:19:09.967Z`; SHA-256 `080f7371aa0cdef4432f8c6cefeae1e44edd0231ab605fd2de7da5bdc50a49ff`. El archivo de `backups/` fue copiado fuera del repositorio a una segunda ubicación de resguardo. No se subieron backups al repositorio público.

### Conciliación pendiente con agregados de la app

Las capturas mensuales DiDi son agregados y no constituyen viajes/recompensas individuales importables:

| Mes | Total app | Desglose app | Ledger correspondiente |
|---|---:|---|---|
| Noviembre | ARS 2.093.766 | Tarifa 1.973.400; recompensa 110.100; reembolso 10.266 | Viajes 1.931.566; recompensas 109.300 |
| Diciembre | ARS 1.472.119 | Tarifa 1.403.100; recompensa 61.700; propina 1.600; reembolso 5.719 | Viajes 1.430.500; recompensas 0 |

En noviembre, viajes + recompensas del ledger suman ARS 2.040.866; la diferencia aritmética contra el total app es ARS 52.900, compuesta por diferencias en las categorías observadas. En diciembre, viajes + recompensas del ledger suman ARS 1.430.500; la diferencia aritmética contra el total app es ARS 41.619. Además, el bruto de viajes registrado supera en ARS 27.400 la línea `Tarifa del viaje` del resumen mensual. No se fuerza una equivalencia entre agregados y viajes individuales.

El resumen bancario YPF muestra cinco consumos por ARS 175.000,18. Tres se incorporaron arriba; los dos anteriores del 07/12 y 11/12 permanecen registrados con redondeo de ARS 0,08 en total. La diferencia y las categorías de recompensa, propina y reembolso de diciembre siguen pendientes de conciliación individual. No se importaron agregados mensuales ni se inventaron recompensas.

### Verificación de servicio

Después del Confirm, `GET /api/health` respondió `ok=true, storage=kv`; `GET /` y `GET /finance.mjs` respondieron HTTP 200. El módulo público contiene la lógica de apertura por mes local actual, ya desplegada previamente por PR #53. Estos checks verifican el Worker y los assets públicos; la revisión visual automatizada del navegador quedó sin ejecutar por falta de saldo en la herramienta de navegador.