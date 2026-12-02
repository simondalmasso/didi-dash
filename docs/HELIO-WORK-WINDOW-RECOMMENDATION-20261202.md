# Helio — recomendación de días y franjas de trabajo

## Corte de evidencia

Export de producción consultado el 2026-12-02 07:47:41 UTC. Contiene 521 viajes y declara todas las colecciones sin truncamiento. La ventana del panel es 2026-11-02 a 2026-12-02, 31 días calendario inclusive.

## Regla

- Fuente: viajes del ledger, usando el bruto de cada viaje y su fecha/hora de inicio observadas.
- No suma recompensas ni reembolsos.
- Días de semana: bruto total del día dividido por todas sus apariciones en el calendario de la ventana; los días sin viajes cuentan como cero. Para rankear, requiere al menos 5 viajes, 2 fechas activas y 3 apariciones calendario.
- Franjas: bruto de la franja dividido por los 31 días de la ventana; los días sin viajes en esa franja cuentan como cero. Para rankear, requiere al menos 5 viajes distribuidos en 3 fechas activas.
- No utiliza duración del viaje para simular horas conectadas. No estima demanda futura, ganancia neta, tiempos de espera, kilómetros vacíos ni costo de combustible por turno.

## Resultado observado en el corte

| Día | Bruto de viajes | Viajes | Fechas activas / apariciones | Bruto por fecha calendario |
|---|---:|---:|---:|---:|
| Sábado | ARS 464.400 | 99 | 4 / 4 | ARS 116.100 |
| Viernes | ARS 336.600 | 74 | 4 / 4 | ARS 84.150 |
| Jueves | ARS 305.100 | 92 | 4 / 4 | ARS 76.275 |

| Franja de inicio | Bruto de viajes | Viajes | Fechas activas | Bruto por día de ventana |
|---|---:|---:|---:|---:|
| 20–22 | ARS 555.800 | 144 | 21 | ARS 17.929 |
| 18–20 | ARS 462.166 | 133 | 18 | ARS 14.909 |
| 22–24 | ARS 383.100 | 101 | 21 | ARS 12.358 |

Alternativa histórica fuera del top 3: 00–06, ARS 304.400 en 64 viajes y 9 fechas activas (ARS 9.819 por día de ventana). La franja 06–12 queda sin ranking: 12 viajes, pero concentrados en una sola fecha; no significa que sea improductiva, sino que falta repetición suficiente.

## Lectura operativa

Prioridad histórica de prueba: sábados; luego viernes y jueves. En horario, el tramo 20–22 presenta el mayor bruto acumulado diario de la ventana, seguido por 18–20 y 22–24. Conviene usarlo como referencia para planificar una salida y comparar nuevos períodos, no como garantía de viajes o de rentabilidad.
