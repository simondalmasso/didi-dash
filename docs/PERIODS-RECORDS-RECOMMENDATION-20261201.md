# Períodos, récords históricos y recomendación — 2026-12-01

## Filtros jerárquicos

Panel, Historial y Nafta comparten tres controles sincronizados: GLOBAL, AÑO, MES y DÍA. La selección afecta los KPIs, tablas y gráficos de la vista; cambiar de página conserva los parámetros. Los selectores son una selección pendiente: cambiar año, mes o día no modifica los datos ni la URL aplicada. El botón IR confirma el período y actualiza la vista y el enlace compartible. GLOBAL también se confirma con IR.

| Nivel | URL | Límites |
|---|---|---|
| GLOBAL | sin parámetros de período | todo el ledger disponible |
| Año | period=year, year=2026 | 1 de enero a 31 de diciembre; el año actual termina hoy |
| Mes | period=month, year=2026, month=11 | primer día a último día natural; el mes actual termina hoy |
| Día | period=day, year=2026, month=11, day=28 | día exacto e inclusivo |

Los enlaces históricos range=7, range=30 y range=YYYY-MM continúan siendo válidos. Los días del selector se generan según el calendario del año/mes elegidos, incluidos los años bisiestos. GLOBAL elimina todos los parámetros de período sin borrar otros parámetros ajenos a ese filtro.

Las compras de combustible sin fecha se conservan en el egreso de caja para cualquier período; nunca se adjudican a un mes/día ni se usan para consumo por distancia. Esto evita hacer desaparecer efectivo ya pagado, aunque significa que una caja filtrada puede incluir compras cuya fecha no se conoce.

## Récords globales

El módulo RÉCORDS HISTÓRICOS aparece en Historial y se calcula siempre sobre el ledger completo, no sobre el período seleccionado:

| Récord | Regla | Snapshot actual |
|---|---|---:|
| Día con mayor ganancia registrada | Viajes del día + recompensas observadas; se excluyen reembolsos | 28/11/2026 · ARS 165.100 · 34 viajes |
| Horario con mayor ingreso bruto | Hora de inicio del viaje; suma solo importes de viajes | 21:00–21:59 · ARS 306.800 · 81 viajes |
| Viaje mejor pago | Importe máximo de una fila de viaje | 20/11/2026 17:29 · ARS 38.300 |
| Viaje más largo | Máximo individual de kilómetros reales | 20/11/2026 17:29 · 54,5 km |
| Día con más horas conectado | Suma de sesiones/turnos cuya duración está registrada | INDETERMINADO: 0 sesiones sincronizadas |
| Día con más kilómetros reales | Suma de kilómetros reales por fecha | 14/11/2026 · 96 km · 18 viajes |

Los importes son brutos registrados, no beneficio neto. Kilómetros estimados no cuentan como récord real. Un cero de duración usado como placeholder no se considera tiempo conectado; sin sesiones registradas el máximo de horas queda desconocido, no cero.

## MOTOR DE RECOMENDACIÓN — versión descriptiva

La UI reúne los cálculos de distancia, día de semana y franjas de Data Fina; no inventa una demanda futura ni una ruta. Una banda solo puede entrar en el ranking de distancia cuando supera los mínimos de cantidad de viajes y cobertura de duración observada en los mismos viajes. La tasa es ingreso bruto por hora con pasajero, no una hora completa de turno ni ganancia neta.

| Banda observada | Viajes | Duración observada | Bruto / hora con pasajero | Estado |
|---|---:|---:|---:|---|
| Corto ≤3 km | 88 | 81/88 · 92,05% | ARS 25.763,29 | Elegible |
| Medio >3–8 km | 99 | 94/99 · 94,95% | ARS 22.132,25 | Elegible |
| Largo >8 km | 8 | 7/8 · 87,50% | ARS 24.791,18 en la muestra parcial | Excluida: cobertura menor al 90% |

Entre las dos bandas elegibles, la corta observa aproximadamente 16,4% más ingreso bruto por hora con pasajero que la media. Es una comparación histórica de esta muestra (11 fechas para cada una), no prueba causal ni garantía de futuras ganancias. Las bandas de día/horario que no cumplen el mínimo de fechas/cobertura permanecen NO RANKEADA; se muestran conteo y razón de exclusión.

## Caja global y centavos

El Worker conserva 15 compras de combustible por ARS 500.000,06: ARS 410.000,06 fechadas y ARS 90.000 correspondientes a tres compras antiguas sin fecha. El agregador ahora acepta importes con hasta dos decimales; antes el validador analítico rechazaba los dos importes de ARS 40.000,03. La caja GLOBAL se verifica como:

ARS 1.967.166,00 viajes + ARS 109.300,00 recompensas − ARS 500.000,06 combustible = ARS 1.576.465,94.

La caja es efectivo registrado después de compras de combustible, no beneficio operativo ni conciliación bancaria.

## UI y validación

- Las barras de período se sincronizan en Panel, Historial y Nafta y propagan el query string a Helio, Inputs, Nafta y Panel.
- Los récords se calculan con buildHistoricalRecords; las fechas globales no cambian al seleccionar un año/mes/día.
- La marca de moneda usa el SVG de 27 px sobre un fondo negro.
- La prueba visual se hizo a 1440 px y 390 px; a 390 px documentElement.scrollWidth quedó en 390 px, sin desborde.
- El código y el preview real del Worker se verificaron antes de preparar el despliegue.

## Ingesta A22 — pares redondeados al mismo minuto

La captura A22 del 25/11/2026 contiene dos tarjetas Express a las 21:43: ARS 3.400 (OCR 0,998) y ARS 2.700 (OCR 0,985). El export PRE consultado el 01/12 tiene 19 viajes de ese día (ARS 68.000) y ninguna fila en el slot 21:43. El importador solo permite separarlas si ambas filas llevan la procedencia explícita a22_same_minute_pair; si una fila existente no tiene esa procedencia y comparte el slot, el preview debe marcarlas ambiguas. No se cambia la regla general de deduplicación.

**Conciliación completada:** workflow run 46655835891. Preview HTTP 200 y commit HTTP 201; ambos clasificaron exactamente 2 inserts, 0 updates, 0 duplicates y 0 ambiguous. El POST confirmó 21 viajes / ARS 74.100 el 25/11 (delta ARS 6.100), 495 viajes y ARS 1.909.766 de bruto total. Los 493 viajes PRE y las otras cuatro colecciones permanecieron idénticos; todas las colecciones quedaron sin truncar. PRE/POST y recibos están respaldados fuera del repositorio; hashes y ubicación constan en docs/DATA-STATUS.md. El workflow y script temporales fueron retirados inmediatamente después de la importación.


## Conciliación diaria suministrada — 02/11 al 01/12

Se compararon los 30 importes diarios con el ledger POST, usando viajes + recompensas que no estén clasificadas como reembolso. Coinciden 27 de 30 días.

| Fecha | Total suministrado | Ingreso observado | Diferencia |
|---|---:|---:|---:|
| 07/11 | ARS 83.500 | ARS 81.800 viajes + ARS 1.200 recompensa = ARS 83.000 | -ARS 500 |
| 10/11 | ARS 68.900 | ARS 65.600 viajes; ARS 1.100 aparte es reembolso y no se computa | -ARS 3.300 |
| 24/11 | ARS 52.200 | Sin viajes ni recompensas registradas; sin tarjetas A22 fechadas ese día | -ARS 52.200 |

Los días 11/11 y 13/11 coinciden con el importe diario de viajes; las recompensas de ARS 900 y ARS 1.100 son reembolsos y se excluyen como ingreso. El total suministrado de los 30 días suma ARS 2.129.366; el ingreso observado suma ARS 2.073.366; diferencia pendiente ARS 56.000. No se agregaron viajes agregados sin evidencia individual.

## Ingesta complementaria A22 — 23/11/2026

Una segunda captura contenía 18 tarjetas por ARS 70.800; cuatro ya aparecían en el primer barrido por ARS 13.400 y 14 fueron nuevas por ARS 57.400. La unión cierra el día en 28 viajes / ARS 100.500. Workflow run 46665632401: preview HTTP 200 y commit HTTP 201; 14 insert, 0 update, 0 duplicate, 0 ambiguous. El POST quedó en 509 viajes y bruto ARS 1.967.166; las 495 filas previas y las otras cuatro colecciones permanecieron idénticas. PRE/POST, recibos y payload están respaldados fuera del repositorio; hashes en docs/DATA-STATUS.md. El workflow y script de una sola ejecución ya fueron eliminados del repositorio.
