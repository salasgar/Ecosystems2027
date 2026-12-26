# Experimento 30: sucesión ecológica en tierra nueva

**Característica:** 6 (complejidad de los ecosistemas).

## Predicciones escritas antes de simular nada (2026-12-26)

Con r = lo que suelta la roca por ciclo, f = la parte de lo cogido que queda en el suelo al morir, y T = lo que dura
una vida, si cada casilla está siempre ocupada y todo el suelo se usa, lo que hay en una casilla pasa de I a f·I + r·T
en cada vida. Se estabiliza en r·T/(1 − f), que da para coger r/(1 − f) por ciclo. De ahí salen las predicciones:

1. **Orden.** Con r = 0,1 y f = 0,9, la tierra nueva la ocupan primero organismos que piden poco (menos de 0,3) y al
   final piden alrededor de 1. El relevo tarda del orden de diez vidas (1/(1 − f)).
2. **Los muertos no dejan nada (f = 0).** Lo pedido se queda en torno a 0,1 y los que piden mucho no llegan nunca.
3. **Tierra nueva con el suelo ya hecho.** Los que piden mucho entran desde el principio: sin retraso.
4. **Pedir no sirve de nada (igual de caro).** Lo pedido baja a 0 en todas partes. No hay relevo.
5. **Sin los que piden poco.** Los que piden mucho avanzan solos sobre la roca, porque cada cría que muere en ella deja
   algo de suelo, pero al menos el doble de despacio que detrás de los otros.
6. **Gradación de f** (0; 0,5; 0,8; 0,9; 0,95). Lo pedido al final sigue a r/(1 − f): 0,1; 0,2; 0,5; 1; 1,8 (el tope de luz).
   Quien pide más de 0,6 no puede mantenerse en la roca pelada; que sean mayoría al final exige f entre 0,8 y 0,9.
7. **Sin grupos separados.** Espero un cambio gradual de lo pedido, no dos grupos con un hueco en medio.
