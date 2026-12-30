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
      { c: R`extends Node

# Esto es un comentario: Godot lo ignora.
func _ready():
	print("Primera línea")
	print("Segunda línea")
	print("Puedes juntar ", "varios ", "valores: ", 3)` },
      R`Lo que va después de ~#~ es un comentario. Sirve para dejarte notas a ti mismo.

Todos los ejemplos del curso se pueden editar. Cambia el texto, ejecuta de nuevo y rompe cosas a propósito: el mensaje de error te dirá la línea y el motivo.`,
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
      R`Puedes **declarar el tipo** al crear la variable. Godot lo vigila por ti y te avisa si guardas algo que no corresponde. Es la forma recomendada y la que usaremos desde ahora.`,
      { c: R`extends Node

func _ready():
	var vida: int = 100
	var nombre: String = "Luna"
	var velocidad := 220.5   # := deduce el tipo: aquí, float
	vida = 80
	print(nombre, " ", vida, " ", velocidad)` },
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
    id: 'operadores', nivel: 1, t: 'Operadores', min: 12, meta: 'Calcular, comparar y combinar condiciones.',
    cuerpo: [
      R`Los operadores de cálculo son ~+~, ~-~, ~*~, ~/~, ~%~ (resto de una división) y ~**~ (potencia). Hay un detalle que confunde a todo el mundo al empezar: **dividir dos enteros da un entero**.`,
      { c: R`extends Node

func _ready():
	print(7 / 2)      # 3: ambos son enteros, se pierde el decimal
	print(7 / 2.0)    # 3.5: basta con que uno sea float
	print(7 % 2)      # 1: lo que sobra al repartir 7 entre 2
	print(2 ** 5)     # 32
	print(2 + 3 * 4)  # 14: primero la multiplicación
	print((2 + 3) * 4)` },
      R`El resto ~%~ parece raro, pero se usa muchísimo: un número es par si ~n % 2~ da ~0~, y sirve para hacer algo «cada 5 turnos».

Las **comparaciones** dan siempre ~true~ o ~false~: ~==~ (igual), ~!=~ (distinto), ~<~, ~>~, ~<=~ y ~>=~. Fíjate en que comparar lleva dos signos ~==~.`,
      { c: R`extends Node

func _ready():
	var vida := 30
	print(vida == 30)
	print(vida > 50)
	print(vida != 0)` },
      R`Para combinar condiciones usas palabras: ~and~ (se cumplen las dos), ~or~ (al menos una) y ~not~ (lo contrario).`,
      { c: R`extends Node

func _ready():
	var tiene_llave := true
	var nivel := 4

	print(tiene_llave and nivel >= 5)
	print(tiene_llave or nivel >= 5)
	print(not tiene_llave)` },
      R`Godot trae funciones matemáticas listas para usar. Las más comunes en juegos son ~min()~, ~max()~, ~abs()~, ~round()~ y sobre todo ~clamp(valor, minimo, maximo)~, que mantiene un número dentro de unos límites.`,
      { c: R`extends Node

func _ready():
	var vida := 90
	vida = clamp(vida + 50, 0, 100)
	print(vida)
	print(max(3, 8), " ", abs(-12), " ", snapped(3.14159, 0.01))` },
    ],
    quiz: [
      { q: '¿Cuánto da 9 / 2 en GDScript?', o: ['4.5', '4', '5'], a: 1, e: 'Los dos números son enteros, así que el resultado también. Con 9 / 2.0 obtienes 4.5.' },
      { q: '¿Qué expresión comprueba si turno es múltiplo de 3?', o: ['turno / 3 == 0', 'turno % 3 == 0', 'turno ** 3 == 0'], a: 1, e: 'Si al dividir entre 3 no sobra nada, el resto es 0.' },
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
      { c: R`extends Node

func _ready():
	var partes := "poción,llave,mapa".split(",")
	print(partes)
	print(partes[0])
	print(" + ".join(partes))
	print("Godot"[0], "Godot"[4])` },
      R`Dentro de las comillas, ~\n~ hace un salto de línea y ~\t~ un tabulador.`,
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
      R`Cuando solo eliges entre dos valores, existe una forma corta en una línea: ~valor_si if condición else valor_no~.`,
      { c: R`extends Node

func _ready():
	var monedas := 1
	var palabra := "moneda" if monedas == 1 else "monedas"
	print(monedas, " ", palabra)` },
      R`Una condición no necesita ser un ~bool~. El ~0~, el texto vacío ~""~, la lista vacía y ~null~ cuentan como falso; lo demás, como verdadero. Por eso verás código como ~if enemigos:~.`,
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
      R`Si necesitas otros límites usa ~range(inicio, fin, paso)~. El final tampoco se incluye.`,
      { c: R`extends Node

func _ready():
	for n in range(1, 6):
		print(n, " x 7 = ", n * 7)

	for cuenta in range(3, 0, -1):
		print(cuenta, "...")
	print("¡Despegue!")` },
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
      R`También se recorren textos, letra por letra, y listas, elemento por elemento. Y un bucle puede ir dentro de otro: el de adentro da todas sus vueltas por cada vuelta del de afuera.`,
      { c: R`extends Node

func _ready():
	for fila in 3:
		var linea := ""
		for columna in 5:
			linea += "[%d,%d] " % [fila, columna]
		print(linea)` },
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
      R`Los tipos van después de ~:~, y el de la respuesta después de ~->~. Si la función no devuelve nada, se marca ~-> void~. Escribirlos es opcional, pero Godot detecta errores antes de ejecutar.

Un parámetro puede tener un **valor por defecto**. Quien llama a la función decide si lo cambia. Van siempre al final de la lista.`,
      { c: R`extends Node

func curar(vida: int, puntos: int = 20) -> int:
	return min(vida + puntos, 100)

func _ready():
	print(curar(50))
	print(curar(50, 35))
	print(curar(90))` },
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
