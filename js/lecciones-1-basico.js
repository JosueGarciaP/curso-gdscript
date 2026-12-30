// Nivel básico. En los textos, ~algo~ se muestra como código y **algo** en negrita.
// cuerpo: textos y bloques {c: código ejecutable} o {g: código solo de lectura, para el editor de Godot}.
// reto.pruebas: salida (igual a la solución), e/v (expresión y valor esperado), src (patrón que debe aparecer en el código).
(function (root) {
  const R = String.raw, L = root.CURSO = root.CURSO || [];
  L.push(
  {
    id: 'hola', nivel: 1, t: 'Tu primer script', min: 8, meta: 'Entender las partes de un script y mostrar mensajes en la consola.',
    cuerpo: [
      R`GDScript es el lenguaje de Godot. Con él le dices a tu juego qué hacer: mover al personaje, sumar puntos, abrir una puerta. Cada archivo de código se llama **script**.

Este es el script más pequeño que hace algo visible. Pulsa Ejecutar y mira el resultado debajo.`,
      { c: R`extends Node

func _ready():
	print("Hola, Godot")` },
      R`Línea por línea:

- ~extends Node~ dice sobre qué se construye el script. Un **nodo** es una pieza del juego: un personaje, un sonido, un botón. Por ahora usa siempre esta línea.
- ~func _ready():~ crea una función. Godot la ejecuta sola, una vez, cuando el nodo entra en el juego.
- ~print(...)~ escribe un mensaje en la consola. Los textos van entre comillas.

La línea del ~print~ empieza con un espacio más ancho: la **sangría**. Se hace con la tecla Tab y le indica a Godot qué líneas pertenecen a la función. Sin sangría, el script no funciona.`,
      { tabla: ['Parte', 'Nombre', 'Para qué sirve'], filas: [
        ['~extends~', 'palabra clave', 'Indica la clase sobre la que se construye el script'],
        ['~func~', 'palabra clave', 'Empieza una función nueva'],
        ['~_ready~', 'nombre', 'El nombre de la función. Este lo reconoce Godot'],
        ['~( )~', 'paréntesis', 'Encierran los datos que recibe la función. Aquí, ninguno'],
        ['~:~', 'dos puntos', 'Anuncian que debajo viene un bloque con sangría'],
        ['~" "~', 'comillas', 'Encierran un texto. Sin ellas, Godot cree que es un nombre'],
      ] },
      R`Una **palabra clave** pertenece al lenguaje y no puedes usarla para otra cosa. Un **nombre** lo elige alguien: tú, o quien creó Godot. El editor las pinta de colores distintos para que las reconozcas.

El código se ejecuta **de arriba abajo, una línea a la vez**. Una línea no empieza hasta que termina la anterior.`,
      { c: R`extends Node

# Esto es un comentario: Godot lo ignora.
func _ready():
	print("Primera línea")
	print("Segunda línea")
	print("Puedes juntar ", "varios ", "valores: ", 3)` },
      R`Lo que va después de ~#~ es un comentario. Sirve para dejarte notas a ti mismo.

Todos los ejemplos del curso se pueden editar. Cambia el texto, ejecuta de nuevo y rompe cosas a propósito: el mensaje de error te dirá la línea y el motivo.`,
      { ojo: R`Los tres tropiezos más comunes del primer día:

- **Mayúsculas:** ~Print~ y ~print~ son cosas distintas. GDScript distingue mayúsculas de minúsculas.
- **Dos puntos olvidados** al final de ~func _ready()~.
- **Sangría con espacios en unas líneas y con Tab en otras.** Usa siempre Tab.` },
    ],
    quiz: [
      { q: '¿Cuándo ejecuta Godot la función _ready()?', o: ['Una vez, cuando el nodo entra en el juego', 'En cada fotograma, unas 60 veces por segundo', 'Solo cuando otra función la llama por su nombre'], a: 0, e: 'Godot llama a _ready() una sola vez, cuando el nodo y sus hijos ya están listos.' },
      { q: '¿Qué indica la sangría (Tab) al inicio de una línea?', o: ['Que la línea es un comentario del autor', 'Que la línea pertenece al bloque de arriba', 'Que la línea se ejecuta antes que las demás'], a: 1, e: 'La sangría agrupa líneas en un bloque, por ejemplo el contenido de una función.' },
    ],
    reto: {
      t: 'Preséntate', txt: R`Escribe un script que muestre estas tres líneas, tal cual:

- ~Iniciando aventura~
- ~Nivel: 1~
- ~¡A jugar!~`,
      base: R`extends Node

func _ready():
	print("Iniciando aventura")
	# Agrega aquí las otras dos líneas
`,
      sol: R`extends Node

func _ready():
	print("Iniciando aventura")
	print("Nivel: 1")
	print("¡A jugar!")`,
      pistas: ['Necesitas dos print() más, uno por línea, con la misma sangría que el primero.', 'Respeta mayúsculas, tildes y el signo ¡ de apertura.'], pruebas: [{ salida: true }],
    },
  },
  {
    id: 'variables', nivel: 1, t: 'Variables y constantes', min: 10, meta: 'Guardar datos con un nombre y cambiarlos mientras el juego corre.',
    cuerpo: [
      R`Una **variable** es una caja con nombre donde guardas un dato. Se crea con ~var~, y después cambias su contenido usando solo el nombre.`,
      { c: R`extends Node

func _ready():
	var vida = 100
	print(vida)

	vida = 80        # cambia el valor
	vida = vida - 5  # usa el valor actual para calcular el nuevo
	print(vida)` },
      { tabla: ['Parte de var vida = 100', 'Qué es'], filas: [
        ['~var~', 'Orden de crear una variable nueva. Se escribe **solo la primera vez**'],
        ['~vida~', 'El nombre que eliges. Úsalo después para leer o cambiar el dato'],
        ['~=~', 'Signo de asignación: «guarda aquí»'],
        ['~100~', 'El valor inicial'],
      ] },
      R`El signo ~=~ no significa «es igual a», sino «guarda esto aquí». Primero se calcula lo de la derecha y luego se guarda a la izquierda.

Restar o sumar sobre la misma variable es tan común que existe una forma corta: ~+=~, ~-=~, ~*=~ y ~/=~.`,
      { c: R`extends Node

const VIDA_MAXIMA = 100
var monedas = 0

func _ready():
	monedas += 10
	monedas += 5
	print("Monedas: ", monedas)
	print("Vida máxima: ", VIDA_MAXIMA)` },
      R`Aquí hay dos cosas nuevas:

- ~const~ crea una **constante**: un valor que nunca cambia. Por costumbre se escribe en MAYÚSCULAS. Si intentas cambiarla, Godot te avisa.
- ~monedas~ está fuera de la función. Así es una variable **del script**: todas las funciones pueden usarla, y conserva su valor. Una variable creada dentro de una función desaparece cuando la función termina.

Los nombres no llevan espacios ni empiezan por un número. En Godot se usa ~minusculas_con_guion_bajo~, por ejemplo ~vida_maxima~.`,
      R`**Declarar** es crear la variable; **asignar** es darle un valor. Se declara una vez y se asigna muchas. Si repites ~var~ con el mismo nombre dentro de la función, Godot te avisa de que ya existe.

El lugar donde vive una variable se llama **ámbito** (en inglés, *scope*). Mira la diferencia: ~contador~ es del script y recuerda su valor; ~temporal~ es de la función y nace de nuevo en cada llamada.`,
      { c: R`extends Node

var contador = 0

func pulsar():
	var temporal = 0
	contador += 1
	temporal += 1
	print("contador: ", contador, "   temporal: ", temporal)

func _ready():
	pulsar()
	pulsar()
	pulsar()` },
      { tabla: ['Nombre', '¿Sirve?', 'Por qué'], filas: [
        ['~vida_maxima~', 'Sí', 'Claro y con el estilo de Godot'],
        ['~nivel2~', 'Sí', 'Puede llevar números, pero no al principio'],
        ['~2nivel~', 'No', 'Empieza por un número'],
        ['~vida maxima~', 'No', 'Tiene un espacio: Godot lee dos palabras'],
        ['~func~', 'No', 'Es una palabra clave'],
        ['~x~', 'Sí, pero…', 'No dice nada. Dentro de un mes no sabrás qué guardaba'],
      ] },
    ],
    quiz: [
      { q: 'Si puntos vale 10, ¿cuánto vale después de puntos += 5?', o: ['5', '15', '105'], a: 1, e: 'puntos += 5 es lo mismo que puntos = puntos + 5.' },
      { q: '¿Dónde se declara una variable para que la usen todas las funciones del script?', o: ['Fuera de las funciones, pegada al borde', 'Dentro de _ready(), en la primera línea', 'Dentro de cada función, con el mismo nombre'], a: 0, e: 'Las variables declaradas fuera de las funciones pertenecen al script completo.' },
    ],
    reto: {
      t: 'La mochila de monedas', txt: R`Crea dentro de ~_ready()~ una variable ~oro~ con valor ~50~. Luego:

- Súmale ~25~ (encontraste un cofre).
- Réstale ~30~ (compraste una poción).
- Multiplícalo por ~2~ (un hechizo de la suerte).

Al final muestra solo el valor de ~oro~.`,
      base: R`extends Node

func _ready():
	var oro = 50
	# Haz aquí las tres operaciones

	print(oro)
`,
      sol: R`extends Node

func _ready():
	var oro = 50
	oro += 25
	oro -= 30
	oro *= 2
	print(oro)`,
      pistas: ['Usa las formas cortas: +=, -= y *=.', 'El resultado final es 90.'], pruebas: [{ src: /\+=\s*25|oro\s*\+\s*25/, m: 'Suma 25 a la variable oro' }, { src: /-=\s*30|oro\s*-\s*30/, m: 'Resta 30 a la variable oro' }, { salida: true }],
    },
  },
  {
    id: 'tipos', nivel: 1, t: 'Tipos de datos', min: 12, meta: 'Distinguir int, float, String y bool, y convertir entre ellos.',
    cuerpo: [
      R`Cada valor tiene un **tipo**. Los cuatro básicos son:

- ~int~: números enteros, como ~3~ o ~-20~.
- ~float~: números con decimales, como ~2.5~ o ~4.0~.
- ~String~: textos, entre comillas.
- ~bool~: verdadero o falso, ~true~ o ~false~.`,
      { tabla: ['Tipo', 'Guarda', 'Úsalo para', 'Valor inicial'], filas: [
        ['~int~', 'Enteros', 'Vidas, monedas, nivel, cantidades', '~0~'],
        ['~float~', 'Decimales', 'Velocidad, tiempo, distancia', '~0.0~'],
        ['~String~', 'Textos', 'Nombres, mensajes', '~""~'],
        ['~bool~', 'Sí o no', 'Está vivo, tiene llave, juego en pausa', '~false~'],
      ] },
      R`El punto decimal lo cambia todo: ~5~ es un ~int~ y ~5.0~ es un ~float~, aunque valgan lo mismo. Y ~"5"~, con comillas, es un texto: no se puede sumar con números.`,
      { c: R`extends Node

func _ready():
	var nivel = 3
	var velocidad = 220.5
	var nombre = "Luna"
	var con_llave = false

	print(nivel, " ", velocidad, " ", nombre, " ", con_llave)
	print(type_string(typeof(velocidad)))` },
      R`¿Por qué importan? Porque las operaciones dependen del tipo. Sumar dos textos los pega; sumar un texto y un número es un error. Ejecuta este código, que falla a propósito:`,
      { c: R`extends Node

func _ready():
	var puntos = 7
	print("Puntos: " + puntos)`, falla: true },
      R`La solución es **convertir**: ~str()~ pasa a texto, ~int()~ a entero y ~float()~ a decimal. Cuidado con ~int()~: corta los decimales, no redondea.`,
      { c: R`extends Node

func _ready():
	var puntos = 7
	print("Puntos: " + str(puntos))
	print(int("42") + 1)
	print(int(3.99))
	print(float(5))` },
      { tabla: ['Escribes', 'Obtienes', 'Detalle'], filas: [
        ['~int("42")~', '~42~', 'Lee el número que hay en el texto'],
        ['~int("hola")~', '~0~', 'No hay número, así que da cero, sin avisar'],
        ['~int(-3.9)~', '~-3~', 'Quita los decimales, no redondea'],
        ['~roundi(3.5)~', '~4~', 'Redondea y entrega un entero'],
        ['~float("2.5")~', '~2.5~', 'El decimal se escribe con punto, no con coma'],
        ['~str(true)~', '~"true"~', 'Cualquier valor se puede pasar a texto'],
      ] },
      R`Puedes **declarar el tipo** al crear la variable. Godot lo vigila por ti y te avisa si guardas algo que no corresponde. Es la forma recomendada y la que usaremos desde ahora.`,
      { c: R`extends Node

func _ready():
	var vida: int = 100
	var nombre: String = "Luna"
	var velocidad := 220.5   # := deduce el tipo: aquí, float
	vida = 80
	print(nombre, " ", vida, " ", velocidad)` },
      { tabla: ['Forma', 'Cómo se lee', '¿Puede cambiar de tipo?'], filas: [
        ['~var vida = 100~', 'Crea vida con el valor 100', 'Sí, acepta cualquier cosa'],
        ['~var vida: int = 100~', 'Crea vida, de tipo int, con el valor 100', 'No'],
        ['~var vida := 100~', 'Crea vida con el valor 100 y deduce su tipo', 'No'],
        ['~var vida: int~', 'Crea vida, de tipo int, con su valor inicial', 'No'],
      ] },
      R`Los dos puntos se leen «**es de tipo**». En ~:=~ el tipo que iría entre ~:~ y ~=~ se omite, y Godot lo completa mirando el valor.

Existe además un valor especial, ~null~, que significa «**nada todavía**». Es lo que contiene una variable sin tipo a la que no le diste valor.`,
      { ojo: R`Con ~:=~ fíjate en el punto decimal. ~var velocidad := 200~ queda como ~int~ para siempre, y al guardar ~150.75~ perderá los decimales. Si va a tener decimales, escribe ~200.0~.` },
    ],
    quiz: [
      { q: '¿Qué muestra print(int(7.8))?', o: ['8', '7', '7.8'], a: 1, e: 'int() elimina los decimales sin redondear. Para redondear usa roundi().' },
      { q: '¿Qué hace := en var velocidad := 3.5?', o: ['Deduce el tipo del valor y lo deja fijo', 'Compara la variable con el número 3.5', 'Crea una constante que no puede cambiar'], a: 0, e: 'La variable queda como float, igual que si escribieras var velocidad: float = 3.5.' },
    ],
    reto: {
      t: 'Ficha del personaje', txt: R`Dentro de ~_ready()~ declara estas variables **con su tipo escrito**: ~nombre~ (~String~, "Aria"), ~nivel~ (~int~, 5) y ~energia~ (~float~, 72.5).

Después muestra una sola línea, uniendo textos con ~+~:

- ~Aria | nivel 5 | energía 72.5~`,
      base: R`extends Node

func _ready():
	var nombre: String = "Aria"

`,
      sol: R`extends Node

func _ready():
	var nombre: String = "Aria"
	var nivel: int = 5
	var energia: float = 72.5
	print(nombre + " | nivel " + str(nivel) + " | energía " + str(energia))`,
      pistas: ['Los números necesitan str() para unirse con textos.', 'Cuida los espacios dentro de las comillas: " | nivel ".'], pruebas: [{ src: /nivel\s*:\s*int|nivel\s*:=/, m: 'Declara nivel como int' }, { src: /energia\s*:\s*float|energia\s*:=/, m: 'Declara energia como float' }, { salida: true }],
    },
  },
  {
    id: 'calculos', nivel: 1, t: 'Operadores de cálculo', min: 16, meta: 'Sumar, dividir, sacar el resto y actualizar variables, sabiendo qué se calcula primero.',
    cuerpo: [
      R`Un **operador** es un signo que toma uno o dos valores y produce otro. En ~5 + 3~, el operador es ~+~, los valores ~5~ y ~3~ se llaman **operandos**, y el resultado es ~8~.

Estos son los de cálculo:`,
      { tabla: ['Signo', 'Se llama', 'Ejemplo', 'Resultado'], filas: [
        ['~+~', 'suma', '~7 + 2~', '~9~'], ['~-~', 'resta', '~7 - 2~', '~5~'], ['~*~', 'multiplicación', '~7 * 2~', '~14~'], ['~/~', 'división', '~7 / 2~', '~3~'], ['~%~', 'resto o módulo', '~7 % 2~', '~1~'], ['~**~', 'potencia', '~7 ** 2~', '~49~'],
      ] },
      R`Se multiplica con asterisco, no con ~x~: la ~x~ sería el nombre de una variable. Los espacios alrededor del signo no cambian nada, pero hacen el código más fácil de leer.

**¿Por qué 7 / 2 da 3?** Porque **entero entre entero da entero**: Godot descarta los decimales, sin redondear. Basta con que **uno** de los dos tenga punto decimal para obtener la división completa.`,
      { c: R`extends Node

func _ready():
	print(7 / 2)       # 3
	print(7 / 2.0)     # 3.5

	var puntos := 7
	var partidas := 2
	print(puntos / partidas)          # 3: las dos variables son int
	print(float(puntos) / partidas)   # 3.5: convertimos una` },
      { ojo: R`Este fallo no muestra ningún error, y por eso cuesta encontrarlo. ~vida / vida_maxima~ con ~30~ y ~100~ da ~0~, no ~0.3~, y tu barra de vida se queda vacía. Escribe ~float(vida) / vida_maxima~.` },
      R`**El resto,** ~%~**, es lo que sobra al repartir.** Imagina 7 monedas entre 2 amigos: a cada uno le tocan 3 (eso es ~/~) y sobra 1 (eso es ~%~). Los dos operadores trabajan en pareja.

Se usa mucho más de lo que parece:`,
      { tabla: ['Quieres saber…', 'Escribes'], filas: [
        ['si un número es par', '~n % 2~ da ~0~'], ['si toca hacer algo cada 5 turnos', '~turno % 5~ da ~0~'], ['los segundos que sobran de los minutos', '~segundos % 60~'], ['la última cifra de un número', '~n % 10~'], ['volver al principio al pasar del final', '~(posicion + 1) % cantidad~'],
      ] },
      { c: R`extends Node

func _ready():
	for turno in 8:
		print("turno ", turno, "   turno % 3 = ", turno % 3)` },
      R`Mira la columna de la derecha: 0, 1, 2, 0, 1, 2… El resto **nunca llega** al número entre el que divides; vuelve a empezar. Es la forma natural de recorrer algo en círculo.

El operador ~%~ solo acepta enteros. Para decimales existe ~fmod(7.5, 2.0)~. Y con números negativos el resto también sale negativo, ~-7 % 3~ da ~-1~; si lo quieres siempre positivo, usa ~posmod(-7, 3)~, que da ~2~.`,
      R`**¿Qué se calcula primero?** Igual que en matemáticas, hay un orden. De mayor a menor prioridad:`,
      { tabla: ['Orden', 'Operadores', 'Ejemplo'], filas: [
        ['1', '~( )~ paréntesis', '~(2 + 3) * 4~ da 20'], ['2', '~**~ potencia', '~2 * 3 ** 2~ da 18'], ['3', '~-~ delante de una variable', '~-x ** 2~ es ~-(x ** 2)~'], ['4', '~*~ ~/~ ~%~', '~2 + 3 * 4~ da 14'], ['5', '~+~ ~-~', '~10 - 4 + 1~ da 7, de izquierda a derecha'],
      ] },
      { c: R`extends Node

func _ready():
	print(2 + 3 * 4)
	print((2 + 3) * 4)
	print(20 / 2 * 5)       # de izquierda a derecha: 10 * 5
	print(20 / (2 * 5))     # el paréntesis manda` },
      R`No hace falta memorizar la tabla: **ante la duda, pon paréntesis**. No cuestan nada y quien lea tu código te lo agradecerá.

**Operadores de asignación.** El ~=~ guarda. Los demás calculan con el valor actual y guardan el resultado en la misma variable:`,
      { tabla: ['Forma corta', 'Es lo mismo que', 'Si oro vale 10, queda en'], filas: [
        ['~oro += 5~', '~oro = oro + 5~', '15'], ['~oro -= 5~', '~oro = oro - 5~', '5'], ['~oro *= 2~', '~oro = oro * 2~', '20'], ['~oro /= 4~', '~oro = oro / 4~', '2'], ['~oro %= 3~', '~oro = oro % 3~', '1'], ['~oro **= 2~', '~oro = oro ** 2~', '100'],
      ] },
      { ojo: R`Si vienes de otro lenguaje: en GDScript **no existen** ~oro++~ ni ~oro--~. Se escribe ~oro += 1~ y ~oro -= 1~.` },
      R`**El** ~+~ **depende de los tipos.** Con números suma, con textos los une y con listas las junta. Pero no mezcla: un texto y un número juntos dan error, y hay que convertir con ~str()~.`,
      { c: R`extends Node

func _ready():
	print(2 + 3)
	print("2" + "3")
	print("Nivel " + str(2 + 3))
	print([1, 2] + [3])` },
      R`**Funciones matemáticas listas para usar.** Se llaman por su nombre, con los valores entre paréntesis:`,
      { tabla: ['Función', 'Hace', 'Ejemplo'], filas: [
        ['~min(a, b)~ y ~max(a, b)~', 'el menor y el mayor', '~max(3, 8)~ da 8'], ['~clamp(x, a, b)~', 'mantiene x entre a y b', '~clamp(140, 0, 100)~ da 100'], ['~abs(x)~', 'quita el signo', '~abs(-12)~ da 12'], ['~roundi(x)~', 'al entero más cercano', '~roundi(2.6)~ da 3'], ['~floori(x)~ y ~ceili(x)~', 'al entero de abajo y al de arriba', '~ceili(2.1)~ da 3'], ['~sqrt(x)~', 'raíz cuadrada', '~sqrt(16)~ da 4.0'], ['~snapped(x, paso)~', 'ajusta a un múltiplo', '~snapped(3.14159, 0.01)~ da 3.14'],
      ] },
      { c: R`extends Node

func _ready():
	var vida := 90
	vida += 50                    # poción: 140, demasiado
	vida = clamp(vida, 0, 100)    # nunca menos de 0 ni más de 100
	print(vida)
	print(max(3, 8), " ", abs(-12), " ", snapped(3.14159, 0.01))` },
    ],
    quiz: [
      { q: 'Tienes 17 flechas y llenas carcajes de 5. ¿Qué operación da las flechas sueltas?', o: ['17 / 5', '17 % 5', '17 - 5'], a: 1, e: '17 / 5 da 3, los carcajes llenos. 17 % 5 da 2, las que sobran.' },
      { q: '¿Cuánto da 10 - 2 * 3?', o: ['24', '4', '6'], a: 1, e: 'Primero la multiplicación: 2 * 3 es 6, y 10 - 6 es 4.' },
      { q: '¿Cómo se suma 1 a la variable nivel?', o: ['nivel++', 'nivel += 1', 'nivel =+ 1'], a: 1, e: 'En GDScript no existe ++. Y =+ guardaría un 1 positivo, borrando el valor anterior.' },
    ],
    reto: {
      t: 'Reloj y botín', txt: R`Con las variables que ya están escritas, muestra estas tres líneas **calculando** los números:

- ~3 min 20 s~: los ~200~ segundos convertidos en minutos y segundos.
- ~34 monedas cada uno, sobra 1~: el reparto de ~137~ monedas entre ~4~ jugadores.
- ~0.75~: la vida como fracción de la vida máxima, con decimales.`,
      base: R`extends Node

func _ready():
	var segundos := 200
	var oro := 137
	var jugadores := 4
	var vida := 60
	var vida_maxima := 80

`,
      sol: R`extends Node

func _ready():
	var segundos := 200
	var oro := 137
	var jugadores := 4
	var vida := 60
	var vida_maxima := 80
	print(segundos / 60, " min ", segundos % 60, " s")
	print(oro / jugadores, " monedas cada uno, sobra ", oro % jugadores)
	print(float(vida) / vida_maxima)`,
      pistas: ['Los minutos son segundos / 60 y los que sobran, segundos % 60.', 'En print() separa los trozos con comas, y pon los espacios dentro de las comillas: " min ".', 'Para la fracción convierte uno de los dos: float(vida) / vida_maxima.'], pruebas: [{ src: /segundos\s*%\s*60/, m: 'Usa ~%~ para los segundos que sobran' }, { src: /oro\s*%\s*jugadores/, m: 'Usa ~%~ para las monedas que sobran' }, { salida: true }],
    },
  },
  {
    id: 'operadores', nivel: 1, t: 'Comparar y combinar condiciones', min: 16, meta: 'Hacer preguntas de sí o no y unirlas con and, or y not.',
    cuerpo: [
      R`Un juego toma decisiones todo el tiempo: ¿queda vida?, ¿alcanza el oro? Cada una empieza por una **comparación**, una pregunta cuya respuesta solo puede ser ~true~ (sí) o ~false~ (no).`,
      { tabla: ['Signo', 'Se lee', 'Ejemplo', 'Resultado'], filas: [
        ['~==~', 'es igual a', '~5 == 5~', '~true~'], ['~!=~', 'es distinto de', '~5 != 5~', '~false~'], ['~<~', 'es menor que', '~3 < 5~', '~true~'], ['~>~', 'es mayor que', '~3 > 5~', '~false~'], ['~<=~', 'es menor o igual que', '~5 <= 5~', '~true~'], ['~>=~', 'es mayor o igual que', '~3 >= 5~', '~false~'],
      ] },
      R`Los que tienen dos signos se escriben con **dos teclas seguidas y sin espacio**, y el ~=~ siempre va de segundo. Un truco para ~<~ y ~>~: la punta señala al número pequeño y la parte abierta mira al grande.`,
      { c: R`extends Node

func _ready():
	var vida := 30
	print(vida == 30)
	print(vida > 50)
	print(vida != 0)

	var alcanza := vida >= 30   # la respuesta se puede guardar
	print(alcanza)` },
      { ojo: R`**Un** ~=~ **guarda; dos** ~==~ **preguntan.** ~vida = 30~ cambia la vida. ~vida == 30~ solo mira si es 30 y no cambia nada. Confundirlos es el error más común de todos.` },
      R`**El límite importa.** ~>~ y ~>=~ solo se diferencian en un caso: cuando los dos valores son iguales. Supón que una puerta pide nivel 5:`,
      { tabla: ['nivel', 'nivel > 5', 'nivel >= 5'], filas: [
        ['4', 'false', 'false'], ['**5**', '**false**: no entra', '**true**: entra'], ['6', 'true', 'true'],
      ] },
      R`Traduce la frase con cuidado: «**más de** 5» es ~> 5~; «**5 o más**», «**al menos** 5» y «**desde** 5» son ~>= 5~. «**Como máximo** 5» es ~<= 5~.

También se comparan textos. Deben ser **idénticos**, con sus mayúsculas y tildes: ~"Orco" == "orco"~ da ~false~. Con ~<~ y ~>~ se ordenan alfabéticamente. Comparar tipos distintos, como ~5 == "5"~, es un error.

**Combinar preguntas.** Con tres palabras unes varias condiciones en una:`,
      { tabla: ['Palabra', 'Se lee', 'Da true cuando…'], filas: [
        ['~and~', 'y', 'se cumplen **las dos**'], ['~or~', 'o', 'se cumple **al menos una**'], ['~not~', 'no', 'lo que sigue es falso: **invierte** la respuesta'],
      ] },
      { tabla: ['a', 'b', 'a and b', 'a or b', 'not a'], filas: [
        ['true', 'true', '**true**', '**true**', 'false'], ['true', 'false', 'false', '**true**', 'false'], ['false', 'true', 'false', '**true**', '**true**'], ['false', 'false', 'false', 'false', '**true**'],
      ] },
      { c: R`extends Node

func _ready():
	var tiene_llave := true
	var nivel := 4

	print(tiene_llave and nivel >= 5)   # le falta nivel
	print(tiene_llave or nivel >= 5)    # con una basta
	print(not tiene_llave)` },
      R`**Comprobar un rango** son dos preguntas unidas con ~and~. En matemáticas escribirías 20 ≤ vida < 50; en GDScript hay que **repetir la variable**: ~vida >= 20 and vida < 50~.

Lo mismo pasa con ~or~. La frase «si la tecla es A o D» no es ~tecla == "a" or "d"~, porque ~"d"~ suelta es un texto con contenido y siempre cuenta como verdadera. Lo correcto es ~tecla == "a" or tecla == "d"~, o más corto, ~tecla in ["a", "d"]~.`,
      { c: R`extends Node

func _ready():
	var vida := 35
	print("Herido: ", vida >= 20 and vida < 50)

	var tecla := "x"
	print("Mal:  ", true if tecla == "a" or "d" else false)
	print("Bien: ", tecla in ["a", "d"])` },
      R`**Godot no trabaja de más.** Si en un ~and~ la primera parte es falsa, el resultado ya está decidido y **la segunda ni se revisa**. Con ~or~ pasa igual cuando la primera es verdadera. Esto sirve para protegerte: pon primero la comprobación de seguridad.`,
      { c: R`extends Node

func _ready():
	var jugadores := 0
	var oro := 100

	# Sin la primera parte, 100 / 0 sería un error.
	if jugadores > 0 and oro / jugadores > 10:
		print("Buen reparto")
	else:
		print("No hay a quién repartir")` },
      R`**El orden al combinar.** Primero se hacen los cálculos, después las comparaciones, luego ~not~, luego ~and~ y al final ~or~. Por eso ~vida > 10 + 5 and con_escudo~ no necesita paréntesis. Pero al mezclar ~and~ con ~or~ ponlos siempre:`,
      { c: R`extends Node

func _ready():
	var es_jefe := true
	var esta_dormido := true
	var tiene_armadura := false

	print(es_jefe or esta_dormido and tiene_armadura)
	print((es_jefe or esta_dormido) and tiene_armadura)` },
      { ojo: R`Dos decimales casi nunca son **exactamente** iguales. ~0.1 + 0.2 == 0.3~ da ~false~, porque el computador guarda los decimales con un error diminuto. Para compararlos usa ~is_equal_approx(a, b)~.` },
      R`En código ajeno verás ~&&~, ~||~ y ~!~. Significan ~and~, ~or~ y ~not~; en GDScript se prefieren las palabras. No los confundas con ~&~ y ~|~ de un solo signo, que trabajan con los bits de un número y casi no se usan al principio.`,
    ],
    quiz: [
      { q: '¿Cuánto da 9 / 2 en GDScript?', o: ['4.5', '4', '5'], a: 1, e: 'Los dos números son enteros, así que el resultado también. Con 9 / 2.0 obtienes 4.5.' },
      { q: '¿Qué expresión comprueba si turno es múltiplo de 3?', o: ['turno / 3 == 0', 'turno % 3 == 0', 'turno ** 3 == 0'], a: 1, e: 'Si al dividir entre 3 no sobra nada, el resto es 0.' },
      { q: 'Para entrar hacen falta "al menos 18" puntos. ¿Cómo se escribe?', o: ['puntos > 18', 'puntos >= 18', 'puntos => 18'], a: 1, e: '«Al menos 18» incluye el 18. El = va siempre de segundo: >=.' },
      { q: 'tiene_llave es true y nivel vale 2. ¿Qué da tiene_llave and nivel > 5?', o: ['true', 'false', 'Un error'], a: 1, e: 'Con and deben cumplirse las dos, y nivel > 5 es falso.' },
    ],
    reto: {
      t: 'Calculadora de daño', txt: R`Un golpe se calcula así: **ataque × 2 − defensa**, y nunca puede bajar de ~0~ ni pasar de ~99~.

Con ~ataque = 35~ y ~defensa = 18~, guarda el resultado en ~dano~ usando ~clamp()~. Luego muestra dos líneas:

- El valor de ~dano~.
- Si el golpe es crítico: ~true~ cuando ~dano~ es mayor que 40 **y** es un número par.`,
      base: R`extends Node

func _ready():
	var ataque := 35
	var defensa := 18

`,
      sol: R`extends Node

func _ready():
	var ataque := 35
	var defensa := 18
	var dano = clamp(ataque * 2 - defensa, 0, 99)
	print(dano)
	print(dano > 40 and dano % 2 == 0)`,
      pistas: ['clamp(cuenta, 0, 99) deja el resultado entre 0 y 99.', 'Une las dos comparaciones con and. Para saber si es par: dano % 2 == 0.'], pruebas: [{ src: /clamp[if]?\s*\(/, m: 'Usa clamp() para limitar el resultado' }, { src: /\band\b|&&/, m: 'Combina las condiciones con and' }, { salida: true }],
    },
  },
  {
    id: 'textos', nivel: 1, t: 'Trabajar con textos', min: 12, meta: 'Dar formato a mensajes y transformar cadenas.',
    cuerpo: [
      R`Unir muchos trozos con ~+~ y ~str()~ cansa. El operador ~%~ aplicado a un texto rellena **marcas** con valores:

- ~%s~ pone cualquier valor.
- ~%d~ pone un entero.
- ~%.2f~ pone un decimal con 2 cifras.
- ~%03d~ pone un entero con ceros a la izquierda hasta 3 cifras.`,
      { c: R`extends Node

func _ready():
	var nombre := "Aria"
	print("Hola, %s" % nombre)
	print("%s tiene %d monedas" % [nombre, 12])
	print("Tiempo: %.2f s" % 9.8765)
	print("Puntos: %05d" % 340)` },
      { tabla: ['Marca', 'Se reemplaza por', 'Ejemplo', 'Resultado'], filas: [
        ['~%s~', 'cualquier valor', '~"%s" % true~', '~true~'],
        ['~%d~', 'un entero', '~"%d" % 7.9~', '~7~'],
        ['~%.1f~', 'un decimal con 1 cifra', '~"%.1f" % 2.78~', '~2.8~'],
        ['~%5d~', 'un entero en 5 espacios', '~"%5d" % 42~', '~   42~'],
        ['~%-5s~', 'un texto pegado a la izquierda', '~"%-5s|" % "ab"~', '~ab   |~'],
        ['~%%~', 'el propio signo %', '~"%d%%" % 50~', '~50%~'],
      ] },
      { ojo: R`El signo ~%~ tiene **dos trabajos**. Entre números es el resto de una división: ~7 % 2~. Después de un texto, rellena sus marcas: ~"%d" % 7~. Godot decide según lo que haya a la izquierda.` },
      R`Con un solo valor basta escribirlo; con varios, van en una lista ~[ ]~ en el mismo orden que las marcas.

Los textos también tienen **métodos**: acciones que se escriben después de un punto. Ninguno modifica el texto original, todos devuelven uno nuevo.`,
      { c: R`extends Node

func _ready():
	var frase := "  El dragón duerme  "
	print(frase.strip_edges())
	print(frase.to_upper())
	print("espada_larga".capitalize())
	print("Aria".length())
	print("El dragón".replace("dragón", "gato"))
	print("mapa.png".ends_with(".png"))
	print("dragón" in frase)` },
      R`Para separar un texto en partes está ~split()~, y para unirlas, ~join()~. Las posiciones se cuentan desde **cero**: la primera letra es ~[0]~.`,
      { cajas: ['G', 'o', 'd', 'o', 't'] },
      R`Un texto es una fila de letras numeradas. ~"Godot"~ mide 5, pero su última posición es la ~4~, porque se empieza en ~0~. Los números de abajo cuentan desde el final: ~[-1]~ es siempre la última letra.`,
      { c: R`extends Node

func _ready():
	var partes := "poción,llave,mapa".split(",")
	print(partes)
	print(partes[0])
	print(" + ".join(partes))
	print("Godot"[0], "Godot"[4])` },
      R`Dentro de las comillas, ~\n~ hace un salto de línea y ~\t~ un tabulador.`,
      R`La barra invertida ~\~ avisa de que el signo siguiente es especial. Así puedes escribir comillas dentro de un texto: ~"Dijo \"hola\""~. También puedes rodear el texto con comillas simples, ~'Dijo "hola"'~, o usar tres comillas ~"""~ para textos de varias líneas.`,
      { c: R`extends Node

func _ready():
	print("Dijo \"hola\" y se fue")
	print('Dijo "hola" y se fue')
	print("Nombre:\tAria\nNivel:\t5")` },
    ],
    quiz: [
      { q: '¿Qué muestra print("%03d" % 7)?', o: ['7.000', '007', '37'], a: 1, e: '%03d completa con ceros hasta llegar a tres cifras.' },
      { q: 'Después de nombre.to_upper(), ¿qué pasa con la variable nombre?', o: ['Sigue igual: el método devuelve un texto nuevo', 'Queda en mayúsculas para el resto del script', 'Queda vacía hasta que le asignes otro valor'], a: 0, e: 'Para conservar el cambio hay que guardarlo: nombre = nombre.to_upper().' },
    ],
    reto: {
      t: 'Marcador de juego', txt: R`Tienes ~jugador = "  aria luna "~, ~puntos = 420~ y ~segundos = 83.456~. Muestra exactamente:

- ~ARIA LUNA~ (sin espacios sobrantes y en mayúsculas)
- ~Puntos: 000420~ (seis cifras)
- ~Tiempo: 83.5 s~ (un decimal)`,
      base: R`extends Node

func _ready():
	var jugador := "  aria luna "
	var puntos := 420
	var segundos := 83.456

`,
      sol: R`extends Node

func _ready():
	var jugador := "  aria luna "
	var puntos := 420
	var segundos := 83.456
	print(jugador.strip_edges().to_upper())
	print("Puntos: %06d" % puntos)
	print("Tiempo: %.1f s" % segundos)`,
      pistas: ['Los métodos se pueden encadenar: texto.strip_edges().to_upper().', 'Seis cifras con ceros es %06d, y un decimal es %.1f.'], pruebas: [{ src: /%\s*puntos|%\s*\[/, m: 'Da formato con el operador %' }, { salida: true }],
    },
  },
  {
    id: 'condicionales', nivel: 1, t: 'Decisiones con if', min: 10, meta: 'Ejecutar código distinto según la situación.',
    cuerpo: [
      R`~if~ ejecuta un bloque solo cuando su condición es verdadera. ~elif~ prueba otra condición si la anterior falló, y ~else~ recoge todo lo demás. La línea termina en dos puntos y el bloque lleva sangría.`,
      { c: R`extends Node

func _ready():
	var vida := 35

	if vida <= 0:
		print("Fin del juego")
	elif vida < 40:
		print("Cuidado, poca vida")
	else:
		print("Todo bien")

	print("Esta línea se ejecuta siempre")` },
      { tabla: ['Palabra', 'Cuántas puede haber', 'Lleva condición', 'Se lee'], filas: [
        ['~if~', 'Una, siempre la primera', 'Sí', 'si…'],
        ['~elif~', 'Ninguna o muchas', 'Sí', 'si no, pero si…'],
        ['~else~', 'Ninguna o una, la última', 'No', 'en cualquier otro caso'],
      ] },
      R`Godot revisa de arriba abajo y entra **solo en el primer bloque que se cumple**. Por eso el orden importa: si pusieras ~vida < 40~ primero, un personaje con 0 de vida nunca llegaría a «Fin del juego».

Se pueden poner condiciones dentro de otras, aunque con ~and~ suele quedar más claro:`,
      { c: R`extends Node

func _ready():
	var tiene_llave := true
	var nivel := 7

	if tiene_llave and nivel >= 5:
		print("La puerta se abre")
	elif tiene_llave:
		print("Tienes la llave, pero te falta nivel")
	else:
		print("Está cerrada")` },
      R`**Varios** ~if~ **seguidos no son lo mismo que** ~if~ **con** ~elif~. Los ~if~ sueltos se revisan todos, uno por uno. En una cadena con ~elif~ gana el primero. Compara los dos resultados con el mismo puntaje:`,
      { c: R`extends Node

func _ready():
	var puntos := 95

	print("Con if sueltos:")
	if puntos >= 50: print("  bronce")
	if puntos >= 70: print("  plata")
	if puntos >= 90: print("  oro")

	print("Con elif:")
	if puntos >= 90: print("  oro")
	elif puntos >= 70: print("  plata")
	elif puntos >= 50: print("  bronce")` },
      R`Usa ~elif~ cuando solo **una** opción puede ser correcta, y ~if~ sueltos cuando pueden cumplirse **varias a la vez**, como «está envenenado» y «está cansado».`,
      R`Cuando solo eliges entre dos valores, existe una forma corta en una línea: ~valor_si if condición else valor_no~.`,
      { c: R`extends Node

func _ready():
	var monedas := 1
	var palabra := "moneda" if monedas == 1 else "monedas"
	print(monedas, " ", palabra)` },
      R`Una condición no necesita ser un ~bool~. El ~0~, el texto vacío ~""~, la lista vacía y ~null~ cuentan como falso; lo demás, como verdadero. Por eso verás código como ~if enemigos:~.`,
      { tabla: ['Valor', '¿Cuenta como verdadero?'], filas: [
        ['~0~ y ~0.0~', 'No'], ['Cualquier otro número, también ~-1~', 'Sí'], ['~""~ (texto vacío)', 'No'], ['~"0"~ o ~"false"~', '**Sí**: son textos con algo dentro'], ['~[]~ y ~{}~ vacíos', 'No'], ['~null~', 'No'],
      ] },
      { ojo: R`Si un ~if~ no se comporta como esperas, imprime la condición antes: ~print(vida, " ", vida < 40)~. Ver el ~true~ o el ~false~ casi siempre revela el problema.` },
    ],
    quiz: [
      { q: 'En una cadena if / elif / else, ¿cuántos bloques se ejecutan?', o: ['Todos los que se cumplan', 'Como máximo uno, el primero que se cumple', 'Siempre dos, el if y el else'], a: 1, e: 'En cuanto un bloque se cumple, los siguientes se saltan.' },
      { q: '¿Cuál de estas líneas compara bien?', o: ['if vida = 0:', 'if vida == 0:', 'if (vida == 0)'], a: 1, e: 'Comparar lleva ==, y la línea del if siempre termina en dos puntos.' },
    ],
    reto: {
      t: 'Medallas', txt: R`La función ~medalla(puntos)~ ya está empezada. Haz que devuelva:

- ~"oro"~ con 90 puntos o más
- ~"plata"~ con 70 o más
- ~"bronce"~ con 50 o más
- ~"sin medalla"~ en los demás casos

La palabra ~return~ entrega el resultado; la verás a fondo en la lección de funciones.`,
      base: R`extends Node

func medalla(puntos: int) -> String:
	if puntos >= 90:
		return "oro"
	# Completa los demás casos
	return "sin medalla"

func _ready():
	print(medalla(95))
	print(medalla(72))
	print(medalla(50))
	print(medalla(10))
`,
      sol: R`extends Node

func medalla(puntos: int) -> String:
	if puntos >= 90:
		return "oro"
	elif puntos >= 70:
		return "plata"
	elif puntos >= 50:
		return "bronce"
	return "sin medalla"

func _ready():
	print(medalla(95))
	print(medalla(72))
	print(medalla(50))
	print(medalla(10))`,
      pistas: ['Agrega dos elif con la misma sangría que el if.', 'Usa >= para que 70 y 50 justos también cuenten.'], pruebas: [{ salida: true }, { e: 'medalla(90)', v: 'oro' }, { e: 'medalla(70)', v: 'plata' }, { e: 'medalla(49)', v: 'sin medalla' }],
    },
  },
  {
    id: 'for', nivel: 1, t: 'Repetir con for', min: 12, meta: 'Recorrer números y textos sin repetir código.',
    cuerpo: [
      R`Un bucle ~for~ repite un bloque. La variable del bucle toma un valor distinto en cada vuelta. Con un número, cuenta **desde 0 y sin llegar** a ese número.`,
      { c: R`extends Node

func _ready():
	for i in 4:
		print("Vuelta ", i)` },
      R`¿Por qué se llama ~i~? Viene de *índice* y es solo una costumbre. Puedes ponerle el nombre que quieras: ~for vuelta in 4~. Si no vas a usar la variable, se escribe ~_~ o ~_i~ para indicarlo.`,
      R`Si necesitas otros límites usa ~range(inicio, fin, paso)~. El final tampoco se incluye.`,
      { c: R`extends Node

func _ready():
	for n in range(1, 6):
		print(n, " x 7 = ", n * 7)

	for cuenta in range(3, 0, -1):
		print(cuenta, "...")
	print("¡Despegue!")` },
      { tabla: ['Escribes', 'Recorre', 'Se lee'], filas: [
        ['~range(5)~', '0, 1, 2, 3, 4', 'cinco números desde el 0'],
        ['~range(2, 6)~', '2, 3, 4, 5', 'del 2 hasta **antes** del 6'],
        ['~range(0, 10, 3)~', '0, 3, 6, 9', 'del 0 hasta antes del 10, de 3 en 3'],
        ['~range(5, 0, -1)~', '5, 4, 3, 2, 1', 'hacia atrás, del 5 hasta antes del 0'],
        ['~range(5, 0)~', 'nada', 'sin paso negativo no puede bajar'],
      ] },
      R`Un patrón que usarás siempre es el **acumulador**: una variable creada antes del bucle que va reuniendo el resultado.`,
      { c: R`extends Node

func _ready():
	var total := 0
	for n in range(1, 11):
		total += n
	print("Suma del 1 al 10: ", total)

	var barra := ""
	for i in 8:
		barra += "#"
	print(barra)` },
      R`Para entender un bucle, haz lo que hace el computador: **síguelo a mano** en una tabla. Esto pasa en las primeras vueltas de la suma:`,
      { tabla: ['Vuelta', 'n', 'total antes', 'total += n'], filas: [
        ['1', '1', '0', '**1**'], ['2', '2', '1', '**3**'], ['3', '3', '3', '**6**'], ['4', '4', '6', '**10**'], ['…', '…', '…', '…'], ['10', '10', '45', '**55**'],
      ] },
      R`También se recorren textos, letra por letra, y listas, elemento por elemento. Y un bucle puede ir dentro de otro: el de adentro da todas sus vueltas por cada vuelta del de afuera.`,
      { c: R`extends Node

func _ready():
	for fila in 3:
		var linea := ""
		for columna in 5:
			linea += "[%d,%d] " % [fila, columna]
		print(linea)` },
      { ojo: R`El **acumulador va antes del bucle**. Si escribes ~var total := 0~ dentro, vuelve a cero en cada vuelta y al final solo queda el último número.` },
    ],
    quiz: [
      { q: '¿Qué valores toma i en for i in 3?', o: ['1, 2, 3', '0, 1, 2', '0, 1, 2, 3'], a: 1, e: 'Empieza en 0 y se detiene antes de llegar a 3. Son tres vueltas.' },
      { q: '¿Qué números recorre range(10, 0, -5)?', o: ['10 y 5', '10, 5 y 0', '0, 5 y 10'], a: 0, e: 'Baja de 5 en 5 y el final, 0, no se incluye.' },
    ],
    reto: {
      t: 'Experiencia acumulada', txt: R`Subir al nivel ~n~ cuesta ~n * 100~ de experiencia. Completa ~experiencia_total(nivel)~ para que sume el costo de **todos** los niveles del 1 al indicado.

Por ejemplo, llegar al nivel 3 cuesta 100 + 200 + 300 = ~600~.`,
      base: R`extends Node

func experiencia_total(nivel: int) -> int:
	var total := 0
	# Recorre los niveles y suma su costo

	return total

func _ready():
	print(experiencia_total(3))
	print(experiencia_total(10))
`,
      sol: R`extends Node

func experiencia_total(nivel: int) -> int:
	var total := 0
	for n in range(1, nivel + 1):
		total += n * 100
	return total

func _ready():
	print(experiencia_total(3))
	print(experiencia_total(10))`,
      pistas: ['El bucle debe incluir el propio nivel: range(1, nivel + 1).', 'Dentro del bucle: total += n * 100.'], pruebas: [{ src: /\bfor\b/, m: 'Usa un bucle for' }, { salida: true }, { e: 'experiencia_total(1)', v: '100' }, { e: 'experiencia_total(0)', v: '0' }],
    },
  },
  {
    id: 'while', nivel: 1, t: 'while, break y continue', min: 10, meta: 'Repetir mientras se cumpla algo y controlar las vueltas.',
    cuerpo: [
      R`~while~ repite **mientras** su condición sea verdadera. Úsalo cuando no sabes de antemano cuántas vueltas hacen falta.`,
      { c: R`extends Node

func _ready():
	var vida_jefe := 100
	var golpes := 0

	while vida_jefe > 0:
		vida_jefe -= 23
		golpes += 1

	print("Derrotado en ", golpes, " golpes")` },
      R`Sigue la vida del jefe vuelta por vuelta. La condición se revisa **al inicio** de cada una, nunca a la mitad:`,
      { tabla: ['Vuelta', '¿vida_jefe > 0?', 'vida_jefe después', 'golpes'], filas: [
        ['1', '100 > 0, sí', '77', '1'], ['2', '77 > 0, sí', '54', '2'], ['3', '54 > 0, sí', '31', '3'], ['4', '31 > 0, sí', '8', '4'], ['5', '8 > 0, sí', '-15', '5'], ['—', '-15 > 0, **no**', 'termina', '5'],
      ] },
      R`El riesgo es el **bucle infinito**: si la condición nunca llega a ser falsa, el juego se congela. Algo dentro del bloque tiene que acercarla al final. Esta página detiene esos bucles por ti; Godot no. Pruébalo:`,
      { c: R`extends Node

func _ready():
	var energia := 10
	while energia > 0:
		energia += 1   # ¡crece en vez de bajar!
	print("Nunca llegas aquí")`, falla: true, infinito: true },
      R`Dos palabras controlan cualquier bucle, ~for~ o ~while~:

- ~break~ sale del bucle de inmediato.
- ~continue~ salta a la siguiente vuelta sin terminar la actual.`,
      { c: R`extends Node

func _ready():
	for sala in range(1, 10):
		if sala % 2 == 0:
			continue            # las salas pares están vacías
		if sala == 7:
			print("Sala 7: ¡el tesoro!")
			break               # ya no hace falta seguir
		print("Sala ", sala, ": un murciélago")` },
      { tabla: ['Situación', 'Bucle'], filas: [
        ['Repetir 10 veces', '~for~'], ['Recorrer una lista o un texto', '~for~'], ['Hasta que alguien pierda', '~while~'], ['Hasta reunir cierta cantidad', '~while~'],
      ] },
      { ojo: R`Con un bucle dentro de otro, ~break~ y ~continue~ afectan **solo al bucle más interno**. Para salir de los dos, pon el código en una función y usa ~return~.` },
    ],
    quiz: [
      { q: '¿Qué hace continue?', o: ['Termina el bucle por completo', 'Pasa directo a la siguiente vuelta', 'Repite la vuelta actual desde cero'], a: 1, e: 'break termina el bucle; continue solo abandona la vuelta en curso.' },
      { q: '¿Cuándo conviene while en lugar de for?', o: ['Cuando no sabes cuántas vueltas harán falta', 'Cuando quieres recorrer todas las letras de un texto', 'Cuando necesitas contar exactamente de 0 a 10'], a: 0, e: 'Si conoces la cantidad o la colección, for es más claro y no puede quedar infinito.' },
    ],
    reto: {
      t: 'Alcancía', txt: R`Ahorras empezando en ~0~. El día 1 guardas 5 monedas, el día 2 guardas 10, el día 3 guardas 15, y así. Completa ~dias_para(meta)~ para que devuelva **cuántos días** tardas en tener al menos ~meta~ monedas.

Para una meta de 30: 5 + 10 + 15 = 30, son ~3~ días.`,
      base: R`extends Node

func dias_para(meta: int) -> int:
	var ahorro := 0
	var dias := 0
	# Repite mientras no alcances la meta

	return dias

func _ready():
	print(dias_para(30))
	print(dias_para(100))
`,
      sol: R`extends Node

func dias_para(meta: int) -> int:
	var ahorro := 0
	var dias := 0
	while ahorro < meta:
		dias += 1
		ahorro += dias * 5
	return dias

func _ready():
	print(dias_para(30))
	print(dias_para(100))`,
      pistas: ['La condición es ahorro < meta.', 'En cada vuelta suma un día y luego agrega dias * 5 al ahorro.'], pruebas: [{ src: /\bwhile\b/, m: 'Usa un bucle while' }, { salida: true }, { e: 'dias_para(0)', v: '0' }, { e: 'dias_para(31)', v: '4' }],
    },
  },
  {
    id: 'funciones', nivel: 1, t: 'Funciones', min: 14, meta: 'Dividir el código en piezas con nombre que reciben y devuelven datos.',
    cuerpo: [
      R`Una **función** es un bloque de código con nombre. La escribes una vez y la usas cuantas veces quieras. Se declara con ~func~ y se ejecuta escribiendo su nombre con paréntesis.`,
      { c: R`extends Node

func saludar():
	print("¡Hola, viajero!")

func _ready():
	saludar()
	saludar()` },
      R`Los **parámetros** son datos que la función recibe entre paréntesis. Con ~return~ devuelve un resultado que puedes guardar o usar en otra cuenta. Al ejecutar ~return~, la función termina ahí mismo.`,
      { c: R`extends Node

func calcular_precio(precio: int, cantidad: int) -> int:
	return precio * cantidad

func _ready():
	var total := calcular_precio(15, 3)
	print("Total: ", total)
	print("Con envío: ", calcular_precio(20, 2) + 5)` },
      R`Los datos tienen dos nombres según desde dónde los mires. **Parámetro** es el hueco que declara la función (~precio~); **argumento** es el valor real que envías al llamarla (~15~). Se emparejan **por orden**: el primero con el primero.

La primera línea de una función se llama **firma**, y así se lee:`,
      { tabla: ['Trozo de la firma', 'Cómo se lee'], filas: [
        ['~func~', 'Una función'], ['~calcular_precio~', 'llamada calcular_precio'], ['~precio: int~', 'que recibe un precio entero'], ['~cantidad: int~', 'y una cantidad entera'], ['~-> int~', 'y devuelve un entero'], ['~:~', 'hace lo siguiente:'],
      ] },
      R`Los tipos van después de ~:~, y el de la respuesta después de ~->~. Si la función no devuelve nada, se marca ~-> void~. Escribirlos es opcional, pero Godot detecta errores antes de ejecutar.

Un parámetro puede tener un **valor por defecto**. Quien llama a la función decide si lo cambia. Van siempre al final de la lista.`,
      { c: R`extends Node

func curar(vida: int, puntos: int = 20) -> int:
	return min(vida + puntos, 100)

func _ready():
	print(curar(50))
	print(curar(50, 35))
	print(curar(90))` },
      R`**Mostrar no es devolver.** Esta es la confusión más frecuente con las funciones. ~print()~ escribe en la consola y ahí se acaba. ~return~ entrega el valor a quien llamó, que puede seguir usándolo.`,
      { c: R`extends Node

func doble_muestra(n: int):
	print(n * 2)

func doble_devuelve(n: int) -> int:
	return n * 2

func _ready():
	var a = doble_muestra(5)      # aparece 10, pero no entrega nada
	var b = doble_devuelve(5)     # no aparece nada, pero entrega 10
	print("a vale ", a)
	print("b vale ", b, " y puedo seguir: ", b + 1)` },
      R`Salir pronto con ~return~ evita condiciones anidadas y deja el caso principal a la vista:`,
      { c: R`extends Node

var oro := 30

func comprar(objeto: String, precio: int) -> void:
	if precio > oro:
		print("No alcanza para ", objeto)
		return
	oro -= precio
	print("Compraste ", objeto, ". Te queda ", oro)

func _ready():
	comprar("poción", 10)
	comprar("espada", 80)` },
      R`Una buena función hace una sola cosa y su nombre es un verbo: ~calcular_precio~, ~abrir_puerta~, ~esta_vivo~.`,
      { ojo: R`Si la función devuelve algo y lo ignoras, el resultado se pierde. ~curar(50)~ sola no cambia nada: hay que guardarla, ~vida = curar(vida)~.` },
    ],
    quiz: [
      { q: '¿Qué significa -> int en una función?', o: ['Que recibe un número entero', 'Que devuelve un número entero', 'Que se ejecuta una vez por segundo'], a: 1, e: 'Lo que va después de la flecha es el tipo del valor que entrega return.' },
      { q: 'Con func atacar(poder := 10), ¿qué pasa al llamar atacar()?', o: ['Da error porque falta el dato', 'Usa 10 como valor de poder', 'poder queda como null'], a: 1, e: 'El valor por defecto se usa cuando no envías ese dato.' },
    ],
    reto: {
      t: 'Golpe con multiplicador', txt: R`Escribe la función ~calcular_golpe(fuerza, multiplicador)~:

- Recibe ~fuerza: int~ y ~multiplicador: float~, que vale ~1.0~ por defecto.
- Devuelve un ~int~: la fuerza por el multiplicador, redondeada con ~roundi()~.
- Si la fuerza es negativa, devuelve ~0~.`,
      base: R`extends Node

# Escribe aquí la función calcular_golpe


func _ready():
	print(calcular_golpe(10))
	print(calcular_golpe(15, 1.5))
	print(calcular_golpe(-4, 2.0))
`,
      sol: R`extends Node

func calcular_golpe(fuerza: int, multiplicador: float = 1.0) -> int:
	if fuerza < 0:
		return 0
	return roundi(fuerza * multiplicador)

func _ready():
	print(calcular_golpe(10))
	print(calcular_golpe(15, 1.5))
	print(calcular_golpe(-4, 2.0))`,
      pistas: ['La primera línea es: func calcular_golpe(fuerza: int, multiplicador: float = 1.0) -> int:', 'Primero resuelve el caso negativo con un return temprano.'], pruebas: [{ fn: 'calcular_golpe' }, { salida: true }, { e: 'calcular_golpe(7)', v: '7' }, { e: 'calcular_golpe(3, 2.5)', v: '8' }],
    },
  },
  {
    id: 'arrays', nivel: 1, t: 'Listas (Array)', min: 14, meta: 'Guardar muchos valores en orden, recorrerlos y modificarlos.',
    cuerpo: [
      R`Un **Array** guarda varios valores en orden, dentro de corchetes. A cada uno se llega por su posición, contando desde ~0~. Las posiciones negativas cuentan desde el final.`,
      { cajas: ['poción', 'llave', 'mapa'] },
      R`Imagina una fila de casilleros. El número de arriba es la posición, y se llama **índice**; el de abajo cuenta desde el final. Hay 3 elementos, pero el último índice es ~2~: siempre el tamaño menos uno.`,
      { c: R`extends Node

func _ready():
	var mochila := ["poción", "llave", "mapa"]
	print(mochila[0])
	print(mochila[-1])
	print(mochila.size())
	mochila[1] = "ganzúa"
	print(mochila)` },
      R`Pedir una posición que no existe es uno de los errores más comunes: en una lista de 3 elementos, la última posición es la ~2~.

Los métodos que más usarás:

- ~append(x)~ agrega al final; ~insert(pos, x)~ agrega en una posición.
- ~erase(x)~ quita un valor; ~remove_at(pos)~ quita por posición.
- ~pop_back()~ quita el último y te lo entrega.
- ~has(x)~ dice si está, igual que ~x in lista~; ~find(x)~ da su posición, o ~-1~.
- ~sort()~ ordena, ~reverse()~ invierte, ~shuffle()~ mezcla.`,
      { tabla: ['Con lista = [5, 8, 5]', 'La lista queda', 'Entrega'], filas: [
        ['~lista.append(9)~', '~[5, 8, 5, 9]~', 'nada'],
        ['~lista.insert(1, 9)~', '~[5, 9, 8, 5]~', '—'],
        ['~lista.erase(5)~', '~[8, 5]~, solo quita el primero', 'nada'],
        ['~lista.remove_at(1)~', '~[5, 5]~', 'nada'],
        ['~lista.pop_back()~', '~[5, 8]~', '~5~'],
        ['~lista.find(8)~', 'no cambia', '~1~, la posición'],
        ['~lista.count(5)~', 'no cambia', '~2~, las veces que está'],
        ['~lista.slice(0, 2)~', 'no cambia', '~[5, 8]~, una copia del tramo'],
      ] },
      { ojo: R`~sort()~, ~reverse()~ y ~append()~ **cambian la lista y no devuelven nada**. Por eso ~var ordenada = lista.sort()~ no sirve: ordena primero, en su propia línea, y usa después la misma lista.` },
      { c: R`extends Node

func _ready():
	var puntajes := [40, 95, 12]
	puntajes.append(70)
	puntajes.sort()
	print(puntajes)
	print("Mejor: ", puntajes.max())
	puntajes.erase(12)
	print(puntajes, " ¿está 95? ", 95 in puntajes)` },
      R`Con ~for~ recorres los elementos directamente. Si además necesitas la posición, recorre los números.`,
      { c: R`extends Node

func _ready():
	var enemigos := ["orco", "lobo", "bruja"]
	for enemigo in enemigos:
		print("Aparece un ", enemigo)

	for i in enemigos.size():
		print(i + 1, ". ", enemigos[i])` },
      { ojo: R`No quites elementos de una lista mientras la recorres con ~for~: las posiciones se corren y te saltas algunos. Recorre una copia, ~for x in lista.duplicate()~, o crea una lista nueva con los que quieres conservar.` },
      R`Puedes fijar el tipo de los elementos con ~Array[int]~. Y una advertencia: al hacer ~b = a~ **no se copia** la lista, las dos variables apuntan a la misma. Para copiar usa ~duplicate()~.`,
      { c: R`extends Node

func _ready():
	var a: Array[int] = [1, 2, 3]
	var b := a
	var copia := a.duplicate()
	b.append(4)
	print(a)
	print(copia)` },
    ],
    quiz: [
      { q: 'En una lista de 5 elementos, ¿cuál es la posición del último?', o: ['5', '4', '0'], a: 1, e: 'Las posiciones van de 0 a 4. También sirve lista[-1].' },
      { q: 'Tras var b = a y b.append(9), ¿qué pasa con la lista a?', o: ['También contiene el 9, porque es la misma lista', 'Queda igual, porque b es una copia separada', 'Se vacía, porque su contenido pasó a b'], a: 0, e: 'Los Array se comparten. Usa a.duplicate() cuando quieras una copia.' },
    ],
    reto: {
      t: 'Filtrar botín', txt: R`Completa dos funciones:

- ~valiosos(precios)~ devuelve una lista **nueva** solo con los precios de 50 o más, en el mismo orden.
- ~promedio(precios)~ devuelve el promedio como ~float~. Si la lista está vacía, devuelve ~0.0~.`,
      base: R`extends Node

func valiosos(precios: Array) -> Array:
	var resultado := []

	return resultado

func promedio(precios: Array) -> float:

	return 0.0

func _ready():
	var botin := [20, 75, 50, 8, 120]
	print(valiosos(botin))
	print(promedio(botin))
`,
      sol: R`extends Node

func valiosos(precios: Array) -> Array:
	var resultado := []
	for precio in precios:
		if precio >= 50:
			resultado.append(precio)
	return resultado

func promedio(precios: Array) -> float:
	if precios.is_empty():
		return 0.0
	var suma := 0.0
	for precio in precios:
		suma += precio
	return suma / precios.size()

func _ready():
	var botin := [20, 75, 50, 8, 120]
	print(valiosos(botin))
	print(promedio(botin))`,
      pistas: ['En valiosos: recorre con for y usa resultado.append(precio) cuando cumpla.', 'En promedio: empieza la suma en 0.0 para que la división tenga decimales.'], pruebas: [{ salida: true }, { e: 'valiosos([49, 50, 51])', v: '[50, 51]' }, { e: 'valiosos([])', v: '[]' }, { e: 'promedio([])', v: '0.0' }, { e: 'promedio([1, 2])', v: '1.5' }],
    },
  },
  {
    id: 'diccionarios', nivel: 1, t: 'Diccionarios', min: 14, meta: 'Asociar claves con valores para describir cosas complejas.',
    cuerpo: [
      R`En una lista llegas a los datos por posición. En un **Dictionary** llegas por **clave**, casi siempre un texto. Es ideal para describir un objeto o contar cosas.`,
      { tabla: ['', 'Array', 'Dictionary'], filas: [
        ['Se escribe con', '~[ ]~', '~{ }~'], ['Llegas a un dato por', 'su posición: ~lista[0]~', 'su clave: ~d["vida"]~'], ['Sirve para', 'muchas cosas iguales, en orden', 'los datos de una cosa'], ['Ejemplo', 'los enemigos de la sala', 'la ficha de un enemigo'],
      ] },
      { c: R`extends Node

func _ready():
	var heroe := {
		"nombre": "Aria",
		"vida": 80,
		"clase": "maga",
	}
	print(heroe["nombre"])
	heroe["vida"] -= 15        # modificar
	heroe["escudo"] = true     # agregar
	heroe.erase("clase")       # quitar
	print(heroe)` },
      R`Cada pareja se escribe ~clave: valor~, y las parejas se separan con comas. La misma instrucción ~d["escudo"] = true~ **crea** la clave si no existe y la **reemplaza** si ya estaba. No puede haber dos claves iguales.`,
      R`Leer una clave que no existe es un error. Hay dos formas seguras: preguntar con ~has()~ o ~in~, o usar ~get(clave, valor_por_defecto)~.`,
      { c: R`extends Node

func _ready():
	var inventario := {"poción": 3, "flecha": 20}

	if "poción" in inventario:
		print("Pociones: ", inventario["poción"])

	print("Bombas: ", inventario.get("bomba", 0))` },
      R`Al recorrerlo con ~for~ obtienes las **claves**. El patrón de ~get(clave, 0) + 1~ sirve para contar repeticiones.`,
      { c: R`extends Node

func _ready():
	var bajas := ["orco", "lobo", "orco", "orco", "lobo"]
	var conteo := {}
	for enemigo in bajas:
		conteo[enemigo] = conteo.get(enemigo, 0) + 1

	for enemigo in conteo:
		print(enemigo, ": ", conteo[enemigo])` },
      R`Listas y diccionarios se combinan sin límite. Una tienda, por ejemplo, es una lista de diccionarios:`,
      { c: R`extends Node

func _ready():
	var tienda := [
		{"nombre": "Espada", "precio": 120},
		{"nombre": "Escudo", "precio": 80},
	]
	for articulo in tienda:
		print("%-8s %4d" % [articulo["nombre"], articulo["precio"]])` },
      R`Para llegar a un dato que está dentro de otro, encadena los corchetes de afuera hacia adentro. Lee ~juego["heroe"]["armas"][0]~ como «del juego, el héroe; de él, sus armas; de ellas, la primera».`,
      { c: R`extends Node

func _ready():
	var juego := {
		"nivel": 3,
		"heroe": {"nombre": "Aria", "armas": ["arco", "daga"]},
	}
	print(juego["heroe"]["nombre"])
	print(juego["heroe"]["armas"][0])
	juego["heroe"]["armas"].append("espada")
	print(juego["heroe"]["armas"].size())` },
    ],
    quiz: [
      { q: '¿Qué entrega datos.get("nivel", 1) si no existe la clave "nivel"?', o: ['Un error de clave inexistente', 'El valor 1', 'El valor null'], a: 1, e: 'El segundo argumento es el valor por defecto. Sin él, entregaría null.' },
      { q: 'En for x in diccionario, ¿qué contiene x?', o: ['Cada clave', 'Cada valor', 'Cada par clave y valor'], a: 0, e: 'Con la clave obtienes el valor: diccionario[x]. También existe diccionario.values().' },
    ],
    reto: {
      t: 'Inventario', txt: R`El script guarda un diccionario ~inventario~ que empieza vacío. Completa:

- ~agregar(objeto, cantidad)~ suma la cantidad a lo que ya haya de ese objeto.
- ~usar(objeto)~ resta uno y devuelve ~true~. Si no hay, devuelve ~false~. Si la cantidad llega a 0, borra la clave.`,
      base: R`extends Node

var inventario := {}

func agregar(objeto: String, cantidad: int = 1) -> void:
	pass

func usar(objeto: String) -> bool:
	return false

func _ready():
	agregar("poción", 2)
	agregar("poción")
	agregar("llave")
	print(inventario)
	print(usar("llave"), " ", usar("llave"))
	print(inventario)
`,
      sol: R`extends Node

var inventario := {}

func agregar(objeto: String, cantidad: int = 1) -> void:
	inventario[objeto] = inventario.get(objeto, 0) + cantidad

func usar(objeto: String) -> bool:
	if not inventario.has(objeto):
		return false
	inventario[objeto] -= 1
	if inventario[objeto] == 0:
		inventario.erase(objeto)
	return true

func _ready():
	agregar("poción", 2)
	agregar("poción")
	agregar("llave")
	print(inventario)
	print(usar("llave"), " ", usar("llave"))
	print(inventario)`,
      pistas: ['En agregar usa inventario.get(objeto, 0) + cantidad.', 'En usar comprueba primero con has() y sal con return false.'], pruebas: [{ salida: true }, { e: 'usar("poción")', v: 'true' }, { e: 'inventario["poción"]', v: '2' }, { e: 'usar("bomba")', v: 'false' }],
    },
  },
  {
    id: 'match', nivel: 1, t: 'Elegir con match', min: 9, meta: 'Reemplazar cadenas largas de elif por patrones claros.',
    cuerpo: [
      R`Cuando comparas **la misma variable** con muchos valores, ~match~ se lee mejor que una fila de ~elif~. Se ejecuta solo el primer caso que coincide. ~_~ es el comodín: atrapa todo lo demás.`,
      { c: R`extends Node

func describir(objeto: String) -> String:
	match objeto:
		"espada", "hacha":
			return "arma"
		"poción":
			return "consumible"
		_:
			return "misterio"

func _ready():
	print(describir("hacha"))
	print(describir("poción"))
	print(describir("piedra"))` },
      R`Varios valores separados por comas comparten caso. A diferencia de otros lenguajes, no hace falta ~break~: un caso nunca continúa en el siguiente.

~match~ también entiende la **forma** de listas y diccionarios, y con ~var~ captura partes. Con ~when~ agregas una condición extra.`,
      { c: R`extends Node

func ejecutar(orden: Array) -> void:
	match orden:
		["mover", var direccion]:
			print("Camino hacia el ", direccion)
		["atacar", var objetivo, var dano] when dano > 50:
			print("¡Golpe brutal a ", objetivo, "!")
		["atacar", var objetivo, _]:
			print("Ataco a ", objetivo)
		[]:
			print("Orden vacía")
		_:
			print("No entiendo la orden")

func _ready():
	ejecutar(["mover", "norte"])
	ejecutar(["atacar", "orco", 80])
	ejecutar(["atacar", "lobo", 10])
	ejecutar([])
	ejecutar(["bailar"])` },
      { tabla: ['Patrón', 'Coincide con'], filas: [
        ['~5~ o ~"norte"~', 'exactamente ese valor'], ['~1, 2, 3~', 'cualquiera de esos tres'], ['~_~', 'cualquier cosa'], ['~var x~', 'cualquier cosa, y la guarda en x'], ['~[1, _]~', 'una lista de dos elementos que empieza por 1'], ['~[1, ..]~', 'una lista que empieza por 1, del tamaño que sea'], ['~{"tipo": "orco", ..}~', 'un diccionario con esa pareja, y quizá más'],
      ] },
      R`Para comparar rangos (~vida < 20~, ~vida < 50~) sigue siendo mejor ~if~. ~match~ brilla con valores concretos y, más adelante, con las máquinas de estados.`,
    ],
    quiz: [
      { q: '¿Para qué sirve el patrón _ en match?', o: ['Atrapa cualquier valor que no coincidió antes', 'Repite el último caso que coincidió', 'Marca un caso que todavía no se ejecuta'], a: 0, e: 'Va al final. Si lo pones primero, los demás casos nunca se alcanzan.' },
      { q: '¿Hace falta break al final de cada caso?', o: ['Sí, o se ejecuta también el siguiente', 'No, cada caso termina solo', 'Solo en el último caso'], a: 1, e: 'En GDScript cada caso es independiente.' },
    ],
    reto: {
      t: 'Controles', txt: R`Completa ~mover(tecla, posicion)~ usando ~match~. ~posicion~ es una lista ~[x, y]~ y la función devuelve una lista nueva:

- ~"arriba"~ resta 1 a **y**; ~"abajo"~ suma 1 a **y**
- ~"izquierda"~ o ~"a"~ restan 1 a **x**; ~"derecha"~ o ~"d"~ suman 1 a **x**
- Cualquier otra tecla deja la posición igual`,
      base: R`extends Node

func mover(tecla: String, posicion: Array) -> Array:
	var x = posicion[0]
	var y = posicion[1]

	return [x, y]

func _ready():
	print(mover("arriba", [5, 5]))
	print(mover("d", [5, 5]))
	print(mover("p", [5, 5]))
`,
      sol: R`extends Node

func mover(tecla: String, posicion: Array) -> Array:
	var x = posicion[0]
	var y = posicion[1]
	match tecla:
		"arriba":
			y -= 1
		"abajo":
			y += 1
		"izquierda", "a":
			x -= 1
		"derecha", "d":
			x += 1
	return [x, y]

func _ready():
	print(mover("arriba", [5, 5]))
	print(mover("d", [5, 5]))
	print(mover("p", [5, 5]))`,
      pistas: ['Dos valores en un caso se separan con coma: "izquierda", "a":', 'En Godot, como en la mayoría de motores 2D, la y crece hacia abajo.'], pruebas: [{ src: /\bmatch\b/, m: 'Usa match' }, { salida: true }, { e: 'mover("abajo", [0, 0])', v: '[0, 1]' }, { e: 'mover("a", [0, 0])', v: '[-1, 0]' }, { e: 'mover("izquierda", [3, 1])', v: '[2, 1]' }],
    },
  },
  {
    id: 'errores', nivel: 1, t: 'Leer errores y depurar', min: 12, meta: 'Entender los mensajes de error y encontrar la causa sin adivinar.',
    cuerpo: [
      R`Programar es, en buena parte, arreglar errores. Hay tres clases:

- **De sintaxis**: el código está mal escrito. Godot lo marca en rojo y no ejecuta nada.
- **De ejecución**: el código empieza a correr y falla en una línea concreta.
- **De lógica**: no hay ningún mensaje, pero el resultado es incorrecto. Son los más difíciles.

El mensaje siempre trae dos datos: **la línea** y **el motivo**. Aquí los verás en español, con la frase original de Godot debajo para que la reconozcas en el editor. Ejecuta y corrige cada uno.`,
      { c: R`extends Node

func _ready()
	print("¿Qué falta en la línea de arriba?")`, falla: true },
      { c: R`extends Node

func _ready():
	var vida := 50
	print(vidas)`, falla: true },
      { c: R`extends Node

func _ready():
	var objetos := ["llave", "mapa"]
	print(objetos[2])`, falla: true },
      R`Otro muy frecuente es el de ~null~: «nada». Una variable sin valor contiene ~null~, y casi cualquier cosa que le pidas falla. Comprueba antes de usar. El tipo ~Variant~ del ejemplo significa «puede ser cualquier cosa».`,
      { c: R`extends Node

func buscar_enemigo(nombre: String) -> Variant:
	if nombre == "orco":
		return {"vida": 40}
	return null

func _ready():
	var enemigo = buscar_enemigo("dragón")
	if enemigo == null:
		print("No lo encontré")
	else:
		print(enemigo["vida"])` },
      R`Estos son los mensajes que más vas a encontrar en el editor. Están en inglés, así que vale la pena reconocerlos:`,
      { tabla: ['Godot dice', 'Significa', 'Revisa'], filas: [
        ['Identifier … not declared', 'No conoce ese nombre', 'Una letra cambiada, un ~var~ que falta, o comillas olvidadas'],
        ['Expected ":" after …', 'Faltan los dos puntos', 'El final de la línea del ~if~, ~for~ o ~func~'],
        ['Expected indented block', 'El bloque está vacío o sin sangría', 'La línea de abajo. Si aún no va nada, escribe ~pass~'],
        ['Unexpected indentation', 'Sobra sangría', 'Los Tab al inicio de esa línea'],
        ['Invalid operands … in operator', 'Esos dos tipos no se combinan', 'Convierte uno con ~str()~ o ~int()~'],
        ['Out of bounds get index', 'Esa posición no existe', 'La última es el tamaño menos uno'],
        ['… on a null instance', 'Usas algo que está vacío', 'Un nodo que no se encontró, o una variable sin valor'],
        ['Too few arguments for …', 'Faltan datos al llamar la función', 'Cuántos parámetros declara'],
        ['Not all code paths return a value', 'Hay un camino sin ~return~', 'El caso en que ningún ~if~ se cumple'],
      ] },
      R`**Un método que siempre funciona:** lee la línea que indica el error; si parece correcta, mira la **anterior**, porque a menudo el fallo empezó ahí (un paréntesis sin cerrar, por ejemplo). Cambia **una sola cosa** y vuelve a probar.`,
      R`Para los errores de lógica, la técnica básica es **imprimir valores intermedios** y comparar lo que esperas con lo que hay. ~prints()~ separa con espacios, y ~assert(condicion, mensaje)~ detiene el juego si algo que dabas por cierto no se cumple. En el editor de Godot también puedes pulsar junto al número de línea para poner un **punto de interrupción** y avanzar paso a paso.`,
      { c: R`extends Node

func dividir_botin(oro: int, jugadores: int) -> int:
	assert(jugadores > 0, "Debe haber al menos un jugador")
	prints("Repartiendo", oro, "entre", jugadores)
	return oro / jugadores

func _ready():
	print(dividir_botin(100, 4))` },
    ],
    quiz: [
      { q: 'El juego corre sin mensajes, pero el puntaje sale mal. ¿Qué clase de error es?', o: ['De sintaxis', 'De ejecución', 'De lógica'], a: 2, e: 'Godot no puede saber qué resultado querías. Imprime valores intermedios para localizarlo.' },
      { q: '¿Qué significa que una variable sea null?', o: ['Que no contiene ningún valor', 'Que contiene el número cero', 'Que contiene un texto vacío'], a: 0, e: 'null es la ausencia de valor. El 0 y el texto vacío sí son valores.' },
    ],
    reto: {
      t: 'Código con cuatro fallos', txt: R`Este script debería mostrar el **promedio de vida** del equipo y el nombre del **más débil**, pero tiene cuatro errores: dos impiden ejecutarlo y dos son de lógica. Corrígelos hasta obtener:

- ~Promedio: 62.5~
- ~Más débil: Bruno~`,
      base: R`extends Node

func _ready():
	var equipo := {"Aria": 80, "Bruno": 25, "Celia": 70, "Dante": 75}
	var suma := 0
	var debil := ""
	var menor := 0

	for nombre in equipo
		suma += equipo[nombre]
		if equipo[nombre] < menor:
			menor = equipo[nombre]
			debil = nombre

	print("Promedio: " + suma / equipo.size())
	print("Más débil: ", debil)
`,
      sol: R`extends Node

func _ready():
	var equipo := {"Aria": 80, "Bruno": 25, "Celia": 70, "Dante": 75}
	var suma := 0.0
	var debil := ""
	var menor := 999

	for nombre in equipo:
		suma += equipo[nombre]
		if equipo[nombre] < menor:
			menor = equipo[nombre]
			debil = nombre

	print("Promedio: " + str(suma / equipo.size()))
	print("Más débil: ", debil)`,
      pistas: ['Ejecuta y arregla de uno en uno: el mensaje te lleva a la línea de los dos primeros.', 'El promedio pierde los decimales porque suma es int. Recuerda la división entre enteros.', 'Ninguna vida es menor que 0, así que nunca se guarda el más débil. ¿Con qué valor debería empezar menor?'], pruebas: [{ salida: true }],
    },
  },
  {
    id: 'proyecto-combate', nivel: 1, t: 'Proyecto: duelo por turnos', min: 25, proyecto: true, meta: 'Juntar todo el nivel básico en un combate que se juega solo.',
    cuerpo: [
      R`Vas a construir un combate por turnos completo. Un héroe y un enemigo, descritos con diccionarios, se golpean hasta que uno cae.

Antes de escribir, conviene **dividir el problema** en funciones pequeñas:

- ¿Cuánto daño hace un golpe? → ~calcular_dano~
- ¿Qué pasa en un turno? → ~atacar~
- ¿Sigue vivo? → ~esta_vivo~
- ¿Quién gana? → ~combatir~

Un detalle importante: los diccionarios, como las listas, **se comparten**. Si una función recibe un diccionario y lo cambia, el cambio se ve afuera. Aquí lo aprovechamos para restar vida.`,
      { c: R`extends Node

func herir(personaje: Dictionary, dano: int) -> void:
	personaje["vida"] = max(personaje["vida"] - dano, 0)

func _ready():
	var orco := {"nombre": "Orco", "vida": 30}
	herir(orco, 12)
	print(orco["vida"])
	herir(orco, 50)
	print(orco["vida"])` },
      { tabla: ['Paso', 'Qué escribir', 'Cómo saber si va bien'], filas: [
        ['1', '~calcular_dano~', 'Imprime el daño entre Aria y Orco: 9'], ['2', '~esta_vivo~', 'Prueba con vida 5 y con vida 0'], ['3', '~atacar~', 'Llámala una vez y mira el mensaje'], ['4', '~combatir~', 'Une todo en un ~while~'],
      ] },
      R`Con esas piezas, el combate es un ~while~ que alterna turnos. Escribe tu versión en el reto. Cuando funcione, prueba a cambiar las estadísticas, agregar críticos con ~randf() < 0.2~ o un tercer personaje.`,
    ],
    quiz: [
      { q: 'Una función recibe un diccionario y cambia una clave. ¿Se nota fuera de ella?', o: ['Sí, porque el diccionario se comparte', 'No, porque la función recibe una copia', 'Solo si la función lo devuelve con return'], a: 0, e: 'Dictionary y Array se pasan por referencia: todos ven el mismo.' },
    ],
    reto: {
      t: 'Duelo', txt: R`Completa las cuatro funciones:

- ~calcular_dano(atacante, defensor)~: ataque menos defensa, con un mínimo de ~1~.
- ~esta_vivo(personaje)~: ~true~ si le queda vida.
- ~atacar(atacante, defensor)~: resta el daño (sin bajar de 0) y muestra ~Aria golpea a Orco: 9 de daño, le quedan 31~
- ~combatir(a, b)~: ataca primero ~a~, luego ~b~ si sigue vivo, y así. Devuelve el **nombre** del ganador.`,
      base: R`extends Node

func calcular_dano(atacante: Dictionary, defensor: Dictionary) -> int:
	return 0

func esta_vivo(personaje: Dictionary) -> bool:
	return false

func atacar(atacante: Dictionary, defensor: Dictionary) -> void:
	pass

func combatir(a: Dictionary, b: Dictionary) -> String:
	return ""

func _ready():
	var aria := {"nombre": "Aria", "vida": 35, "ataque": 14, "defensa": 4}
	var orco := {"nombre": "Orco", "vida": 40, "ataque": 11, "defensa": 5}
	print("Gana ", combatir(aria, orco))
`,
      sol: R`extends Node

func calcular_dano(atacante: Dictionary, defensor: Dictionary) -> int:
	return max(atacante["ataque"] - defensor["defensa"], 1)

func esta_vivo(personaje: Dictionary) -> bool:
	return personaje["vida"] > 0

func atacar(atacante: Dictionary, defensor: Dictionary) -> void:
	var dano := calcular_dano(atacante, defensor)
	defensor["vida"] = max(defensor["vida"] - dano, 0)
	print("%s golpea a %s: %d de daño, le quedan %d" % [atacante["nombre"], defensor["nombre"], dano, defensor["vida"]])

func combatir(a: Dictionary, b: Dictionary) -> String:
	while true:
		atacar(a, b)
		if not esta_vivo(b):
			return a["nombre"]
		atacar(b, a)
		if not esta_vivo(a):
			return b["nombre"]
	return ""

func _ready():
	var aria := {"nombre": "Aria", "vida": 35, "ataque": 14, "defensa": 4}
	var orco := {"nombre": "Orco", "vida": 40, "ataque": 11, "defensa": 5}
	print("Gana ", combatir(aria, orco))`,
      pistas: ['Empieza por calcular_dano: max(ataque - defensa, 1).', 'El mensaje se arma con "%s golpea a %s: %d de daño, le quedan %d" % [ ... ].', 'En combatir usa while true: ataca, y si el rival no está vivo, return con el nombre del atacante.'],
      pruebas: [{ e: 'calcular_dano({"ataque": 3, "defensa": 9}, {"ataque": 1, "defensa": 9})', v: '1', m: 'El daño mínimo es 1' }, { e: 'esta_vivo({"vida": 0})', v: 'false', m: 'Con 0 de vida, esta_vivo() da false' }, { salida: true }, { e: 'combatir({"nombre": "A", "vida": 1, "ataque": 1, "defensa": 0}, {"nombre": "B", "vida": 90, "ataque": 9, "defensa": 0})', v: 'B', m: 'Si el segundo es más fuerte, gana el segundo' }],
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
