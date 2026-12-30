// Nivel avanzado: tipado, funciones como datos, corrutinas, recursos, arquitectura y rendimiento.
(function (root) {
  const R = String.raw, L = root.CURSO = root.CURSO || [];
  const nodo = (n, look, pos, size = [32, 32], x = {}) => ({ t: 'Node2D', n, pos, size, look, ...x });
  L.push(
  {
    id: 'tipado', nivel: 3, t: 'Tipado estático a fondo', min: 12, meta: 'Aprovechar los tipos para detectar errores antes de ejecutar y ganar velocidad.',
    cuerpo: [
      R`GDScript permite mezclar código con y sin tipos. Escribirlos trae tres ventajas: los errores aparecen **mientras escribes**, el editor autocompleta mejor y el código se ejecuta **más rápido**, porque Godot usa instrucciones directas.

Las colecciones también llevan tipo: ~Array[Tipo]~ y ~Dictionary[Clave, Valor]~ (este último desde Godot 4.4).`,
      { c: R`extends Node

func _ready():
	var puntajes: Array[int] = [90, 45, 70]
	var precios: Dictionary[String, int] = {"poción": 15, "llave": 40}

	puntajes.append(88)
	for p: int in puntajes:
		print(p)
	print(precios["llave"])` },
      R`Ejecuta esto: la lista rechaza un valor que no corresponde, justo en la línea culpable y no tres funciones después.`,
      { c: R`extends Node

func _ready():
	var puntajes: Array[int] = [90, 45]
	var dato = "setenta"
	puntajes.append(dato)`, falla: true },
      R`Un tipo en la firma es también una **promesa**. ~func dano(e: Enemigo) -> int~ dice, sin leer nada más, qué necesita la función y qué te va a dar. Por eso ayuda tanto cuando vuelves a un proyecto después de meses.`,
      R`Con objetos, ~as~ intenta tratar un valor como cierto tipo. Si no lo es, entrega ~null~ en vez de fallar. Es la forma segura de trabajar con «algo» que chocó contigo.`,
      { c: R`extends Node

class Enemigo:
	var vida := 20

class Cofre:
	var oro := 50

func golpear(cosa: Object) -> void:
	var enemigo := cosa as Enemigo
	if enemigo == null:
		print("Eso no es un enemigo")
		return
	enemigo.vida -= 5
	print("Vida: ", enemigo.vida)

func _ready():
	golpear(Enemigo.new())
	golpear(Cofre.new())` },
      R`Cuando de verdad puede llegar cualquier cosa, el tipo es ~Variant~.

**Consejo:** en **Configuración del proyecto > Depuración > GDScript** puedes activar la advertencia «Untyped Declaration» para que Godot señale cada variable sin tipo. Es una gran forma de acostumbrarse.`,
      { tabla: ['Situación', 'Qué escribir'], filas: [
        ['El valor deja claro el tipo', '~var vida := 100~'], ['El valor no lo deja claro', '~var objetivo: Node2D = null~'], ['Lista de un solo tipo', '~var ids: Array[int] = []~'], ['Puede ser cualquier cosa', '~var dato: Variant~'], ['Algo que quizá no sea de esa clase', '~var e := cosa as Enemigo~ y comprobar ~null~'],
      ] },
    ],
    quiz: [
      { q: '¿Qué entrega cosa as Enemigo si cosa no es un Enemigo?', o: ['null', 'Un Enemigo nuevo y vacío', 'Un error que detiene el juego'], a: 0, e: 'Por eso después se comprueba if enemigo == null.' },
      { q: '¿Cuál de estas es una ventaja real de escribir los tipos?', o: ['El código tipado se ejecuta más rápido', 'El juego exportado ocupa la mitad del espacio', 'Las variables se guardan solas en el disco'], a: 0, e: 'Además detecta errores antes y mejora el autocompletado.' },
    ],
    reto: {
      t: 'Inventario tipado', txt: R`Reescribe el inventario con tipos completos:

- ~cantidades~ es un ~Dictionary[String, int]~.
- ~agregar(objeto: String, cantidad: int) -> void~ acumula.
- ~mas_abundante() -> String~ devuelve el objeto con mayor cantidad, o ~""~ si no hay ninguno.
- ~nombres() -> Array[String]~ devuelve los objetos en orden alfabético.`,
      base: R`extends Node

var cantidades = {}

func agregar(objeto, cantidad):
	pass

func mas_abundante():
	return ""

func nombres():
	return []

func _ready():
	agregar("llave", 1)
	agregar("flecha", 12)
	agregar("poción", 4)
	agregar("llave", 2)
	print(cantidades)
	print(mas_abundante())
	print(nombres())
`,
      sol: R`extends Node

var cantidades: Dictionary[String, int] = {}

func agregar(objeto: String, cantidad: int) -> void:
	cantidades[objeto] = cantidades.get(objeto, 0) + cantidad

func mas_abundante() -> String:
	var mejor := ""
	for objeto: String in cantidades:
		if mejor == "" or cantidades[objeto] > cantidades[mejor]:
			mejor = objeto
	return mejor

func nombres() -> Array[String]:
	var lista: Array[String] = []
	for objeto: String in cantidades:
		lista.append(objeto)
	lista.sort()
	return lista

func _ready():
	agregar("llave", 1)
	agregar("flecha", 12)
	agregar("poción", 4)
	agregar("llave", 2)
	print(cantidades)
	print(mas_abundante())
	print(nombres())`,
      pistas: ['var cantidades: Dictionary[String, int] = {}', 'Para nombres(), crea var lista: Array[String] = [], agrega cada clave y ordena con sort().'],
      pruebas: [{ src: /Dictionary\s*\[\s*String\s*,\s*int\s*\]/, m: 'cantidades es Dictionary[String, int]' }, { src: /->\s*Array\s*\[\s*String\s*\]/, m: 'nombres() devuelve Array[String]' }, { salida: true }, { e: 'nombres().is_typed()', v: 'true', m: 'La lista de nombres está tipada de verdad' }],
    },
  },
  {
    id: 'lambdas', nivel: 3, t: 'Funciones como datos', min: 15, meta: 'Pasar funciones, crear lambdas y transformar listas con map, filter y reduce.',
    cuerpo: [
      R`En GDScript una función se puede guardar en una variable. El valor es de tipo ~Callable~, y se ejecuta con ~.call()~. Ya lo usaste sin saberlo: es lo que entregas a ~connect()~.

Una **lambda** es una función sin nombre, escrita ahí mismo.`,
      { c: R`extends Node

func doble(x: int) -> int:
	return x * 2

func _ready():
	var f := doble
	print(f.call(21))

	var triple := func(x: int) -> int: return x * 3
	print(triple.call(5))` },
      R`Donde más brillan es con las listas. Tres métodos reciben una función y evitan escribir el bucle:

- ~map~ transforma cada elemento.
- ~filter~ conserva los que cumplen algo.
- ~reduce~ los combina en un solo valor.

~any~ y ~all~ responden si alguno o si todos cumplen.`,
      { c: R`extends Node

func _ready():
	var danos := [12, 45, 8, 60]
	print(danos.map(func(d): return d * 2))
	print(danos.filter(func(d): return d >= 40))
	print(danos.reduce(func(total, d): return total + d, 0))
	print(danos.any(func(d): return d > 50))` },
      R`No hay magia: ~map~ y ~filter~ hacen el mismo bucle que escribirías tú. Las dos versiones de este código dan el mismo resultado:`,
      { c: R`extends Node

func _ready():
	var danos := [12, 45, 8, 60]

	# A mano
	var fuertes := []
	for d in danos:
		if d >= 40:
			fuertes.append(d)
	print(fuertes)

	# Con filter: solo escribes la condición
	print(danos.filter(func(d): return d >= 40))` },
      { tabla: ['Método', 'Tu función recibe', 'Debe devolver', 'Obtienes'], filas: [
        ['~map~', 'un elemento', 'el elemento transformado', 'una lista igual de larga'], ['~filter~', 'un elemento', '~true~ para conservarlo', 'una lista igual o más corta'], ['~reduce~', 'lo acumulado y un elemento', 'el nuevo acumulado', 'un solo valor'], ['~any~ / ~all~', 'un elemento', '~true~ o ~false~', 'un ~bool~'],
      ] },
      R`Para ordenar objetos o diccionarios está ~sort_custom()~: tu función recibe dos elementos y responde si **el primero va antes**.`,
      { c: R`extends Node

func _ready():
	var tabla := [
		{"nombre": "Aria", "puntos": 320},
		{"nombre": "Bruno", "puntos": 510},
		{"nombre": "Celia", "puntos": 415},
	]
	tabla.sort_custom(func(a, b): return a["puntos"] > b["puntos"])
	for fila in tabla:
		print(fila["nombre"], " ", fila["puntos"])` },
      R`Una lambda **captura** las variables locales de su alrededor, pero guarda una **copia** del valor en ese momento. Si después cambias la variable, la lambda no se entera. Las listas y diccionarios, como siempre, se comparten.`,
      { c: R`extends Node

func _ready():
	var bono := 10
	var sumar := func(x): return x + bono
	bono = 999
	print(sumar.call(1))   # 11: capturó el 10

	var registro := []
	var anotar := func(texto): registro.append(texto)
	anotar.call("golpe")
	print(registro)        # la lista sí se comparte` },
    ],
    quiz: [
      { q: 'En sort_custom(func(a, b): return a < b), ¿cómo queda la lista?', o: ['De menor a mayor', 'De mayor a menor', 'En orden inverso al original'], a: 0, e: 'a va antes cuando es menor, así que los menores quedan primero.' },
      { q: 'Una lambda usa la variable local n = 5. Luego haces n = 8. ¿Qué valor ve la lambda?', o: ['5', '8', 'null'], a: 0, e: 'Los valores simples se copian al crear la lambda.' },
    ],
    reto: {
      t: 'Informe de batalla', txt: R`Tienes una lista de enemigos. Completa, **sin usar for**:

- ~vivos(lista)~: solo los que tienen vida mayor que 0.
- ~nombres(lista)~: una lista con el texto de cada ~"nombre"~.
- ~vida_total(lista)~: la suma de todas las vidas, ~0~ si está vacía.
- ~por_vida(lista)~: una lista **nueva** ordenada de más a menos vida, sin alterar la original.`,
      base: R`extends Node

func vivos(lista: Array) -> Array:
	return lista

func nombres(lista: Array) -> Array:
	return lista

func vida_total(lista: Array) -> int:
	return 0

func por_vida(lista: Array) -> Array:
	return lista

func _ready():
	var tropa := [
		{"nombre": "Orco", "vida": 40}, {"nombre": "Lobo", "vida": 0},
		{"nombre": "Bruja", "vida": 65}, {"nombre": "Rata", "vida": 5},
	]
	print(nombres(vivos(tropa)))
	print(vida_total(tropa))
	print(nombres(por_vida(tropa)))
	print(nombres(tropa))
`,
      sol: R`extends Node

func vivos(lista: Array) -> Array:
	return lista.filter(func(e): return e["vida"] > 0)

func nombres(lista: Array) -> Array:
	return lista.map(func(e): return e["nombre"])

func vida_total(lista: Array) -> int:
	return lista.reduce(func(total, e): return total + e["vida"], 0)

func por_vida(lista: Array) -> Array:
	var copia := lista.duplicate()
	copia.sort_custom(func(a, b): return a["vida"] > b["vida"])
	return copia

func _ready():
	var tropa := [
		{"nombre": "Orco", "vida": 40}, {"nombre": "Lobo", "vida": 0},
		{"nombre": "Bruja", "vida": 65}, {"nombre": "Rata", "vida": 5},
	]
	print(nombres(vivos(tropa)))
	print(vida_total(tropa))
	print(nombres(por_vida(tropa)))
	print(nombres(tropa))`,
      pistas: ['El segundo argumento de reduce es el valor inicial: 0.', 'sort_custom modifica la lista, así que primero haz una copia con duplicate().'],
      pruebas: [{ src: /^(?![\s\S]*\bfor\b)/, m: 'No usa for' }, { salida: true }, { e: 'vida_total([])', v: '0' }],
    },
  },
  {
    id: 'await', nivel: 3, t: 'Esperar con await', min: 14, meta: 'Escribir secuencias que duran varios segundos sin congelar el juego.',
    cuerpo: [
      R`Una escena de diálogo, una cuenta regresiva, un hechizo que tarda: cosas que ocurren **en orden pero con pausas**. ~await~ detiene la función hasta que se emite una señal, y mientras tanto el juego sigue corriendo.

La pausa más común usa un temporizador del árbol:`,
      { c: R`extends Node

func _ready():
	for n in [3, 2, 1]:
		print(n)
		await get_tree().create_timer(0.7).timeout
	print("¡Ya!")` },
      R`Una función que contiene ~await~ se llama **corrutina**. Si la llamas sin más, arranca y tu código continúa sin esperarla. Si pones ~await~ delante, esperas a que termine, y puedes recibir su resultado.`,
      { c: R`extends Node

func cargar(nombre: String, segundos: float) -> String:
	print("Cargando ", nombre, "...")
	await get_tree().create_timer(segundos).timeout
	return nombre + " listo"

func _ready():
	var a := await cargar("mapa", 0.8)
	print(a)
	var b := await cargar("enemigos", 0.5)
	print(b)
	print("Todo cargado")` },
      R`Fíjate en el **orden** de los mensajes. La primera llamada no se espera, así que «sigo de largo» aparece antes de que termine:`,
      { c: R`extends Node

func tarea(nombre: String) -> void:
	print(nombre, ": empieza")
	await get_tree().create_timer(0.5).timeout
	print(nombre, ": termina")

func _ready():
	tarea("A")
	print("sigo de largo")
	await tarea("B")
	print("esperé a B")` },
      R`Puedes esperar **cualquier** señal, también las tuyas. Si la señal envía un dato, ~await~ te lo entrega. Aquí el juego espera a que pulses espacio:`,
      { c: R`extends Node2D

signal continuar

func _unhandled_input(event):
	if event.is_action_pressed("ui_accept"):
		continuar.emit()

func _ready():
	for frase in ["Hola, viajero.", "Hace años que nadie pasa.", "Toma, te hará falta."]:
		$Texto.text = frase
		await continuar
	$Texto.text = "(fin)"`, escena: { controles: true, main: nodo('Anciano', 'robot', [240, 170], [40, 40], { kids: [{ t: 'Label', n: 'Texto', pos: [-90, -70], text: '' }] }) } },
      R`Dos advertencias de la vida real:

- Tras un ~await~, el mundo pudo cambiar. El enemigo al que ibas a golpear quizá ya no existe: comprueba con ~is_instance_valid(enemigo)~.
- Un ~await~ dentro de ~_process()~ crea una espera nueva **en cada fotograma**. Casi nunca es lo que quieres.

~await get_tree().process_frame~ espera exactamente un fotograma.`,
    ],
    quiz: [
      { q: '¿Qué hace el resto del juego mientras una función está en await?', o: ['Sigue funcionando con normalidad', 'Se congela hasta que termine la espera', 'Se ejecuta a la mitad de la velocidad'], a: 0, e: 'Solo se detiene esa función; las demás continúan.' },
      { q: 'Llamas a una corrutina sin await delante. ¿Qué ocurre?', o: ['Empieza y tu código sigue sin esperarla', 'No se ejecuta hasta que uses await', 'Se ejecuta al final del fotograma actual'], a: 0, e: 'Corre hasta su primera espera y luego continúa por su cuenta.' },
    ],
    reto: {
      t: 'Oleadas', txt: R`Completa el generador de oleadas:

- ~lanzar_oleada(numero)~ muestra ~Oleada 1~ y luego genera **tantos enemigos como el número de la oleada**: por cada uno espera ~0.2~ segundos y muestra ~  enemigo 1~ (dos espacios al inicio).
- ~_ready()~ lanza **en orden** las oleadas 1, 2 y 3, con una pausa de ~0.5~ segundos después de cada una, y al final muestra ~¡Victoria!~.`,
      base: R`extends Node

func lanzar_oleada(numero: int) -> void:
	print("Oleada ", numero)

func _ready():
	lanzar_oleada(1)
`,
      sol: R`extends Node

func lanzar_oleada(numero: int) -> void:
	print("Oleada ", numero)
	for i in numero:
		await get_tree().create_timer(0.2).timeout
		print("  enemigo ", i + 1)

func _ready():
	for n in range(1, 4):
		await lanzar_oleada(n)
		await get_tree().create_timer(0.5).timeout
	print("¡Victoria!")`,
      pistas: ['La espera es await get_tree().create_timer(0.2).timeout', 'Si las oleadas salen mezcladas, falta await delante de lanzar_oleada(n).'],
      pruebas: [{ src: /await\s+lanzar_oleada/, m: 'Espera a que termine cada oleada' }, { salida: true }],
    },
  },
  {
    id: 'abstractas', nivel: 3, t: 'static, clases abstractas y argumentos variables', min: 14, meta: 'Compartir datos entre objetos y definir contratos que las hijas deben cumplir.',
    cuerpo: [
      R`Una variable normal pertenece a cada objeto. Una ~static~ pertenece a **la clase**: hay una sola, compartida por todos. Las funciones ~static~ se llaman sin crear objetos, y son ideales para utilidades.`,
      { c: R`extends Node

class Enemigo:
	static var creados := 0
	var id: int

	func _init():
		creados += 1
		id = creados

	static func dano_por_nivel(nivel: int) -> int:
		return 5 + nivel * 3

func _ready():
	Enemigo.new()
	var e := Enemigo.new()
	print("Este es el número ", e.id, " de ", Enemigo.creados)
	print(Enemigo.dano_por_nivel(4))` },
      { tabla: ['Declaración', '¿Cuántas copias hay?', '¿Puede cambiar?'], filas: [
        ['~var vida~', 'Una por objeto', 'Sí'], ['~static var creados~', 'Una sola para toda la clase', 'Sí'], ['~const MAXIMO~', 'Una sola para toda la clase', 'No'],
      ] },
      R`Una función ~static~ no tiene ~self~: no puede leer variables de un objeto concreto.

A veces la clase base no tiene sentido por sí sola. ¿Qué área tiene una «figura»? Desde Godot 4.5, ~@abstract~ marca clases que **no se pueden crear** y funciones que las hijas están **obligadas** a escribir. Si olvidas una, Godot avisa antes de ejecutar.`,
      { c: R`extends Node

@abstract class Habilidad:
	var costo := 10

	@abstract func aplicar(objetivo: String) -> String

	func usar(objetivo: String) -> void:
		print("[-%d maná] %s" % [costo, aplicar(objetivo)])

class Fuego extends Habilidad:
	func aplicar(objetivo: String) -> String:
		return objetivo + " arde"

class Hielo extends Habilidad:
	func _init():
		costo = 15

	func aplicar(objetivo: String) -> String:
		return objetivo + " queda congelado"

func _ready():
	for h: Habilidad in [Fuego.new(), Hielo.new()]:
		h.usar("El orco")` },
      R`Fíjate en el diseño: ~usar()~ vive en la base y define los pasos; cada hija solo aporta la parte que cambia. Es un patrón muy común.

También desde la 4.5, una función puede recibir **cualquier cantidad** de argumentos con ~...nombre~, que llega como una lista:`,
      { c: R`extends Node

func registrar(categoria: String, ...datos: Array) -> void:
	print("[", categoria, "] ", " / ".join(datos.map(func(d): return str(d))))

func _ready():
	registrar("combate", "Aria", 25, true)
	registrar("sistema", "guardado")` },
    ],
    quiz: [
      { q: '¿Qué pasa si una hija no escribe una función @abstract de su base?', o: ['Godot da error antes de ejecutar', 'La función no hace nada al llamarla', 'Se usa la primera función con ese nombre'], a: 0, e: 'Es justo la utilidad: el olvido se detecta de inmediato.' },
      { q: 'Diez enemigos comparten static var total. Uno suma 1. ¿Quién ve el cambio?', o: ['Los diez, porque hay una sola variable', 'Solo el que la cambió', 'Solo los enemigos creados después'], a: 0, e: 'static pertenece a la clase, no a cada objeto.' },
    ],
    reto: {
      t: 'Figuras', txt: R`Completa el sistema de figuras:

- ~Figura~ es abstracta, con ~@abstract func area() -> float~ y un contador ~static var total~ que aumenta con cada figura creada.
- ~Rectangulo.new(ancho, alto)~ y ~Circulo.new(radio)~ heredan de ella.
- ~static func mayor(a: Figura, b: Figura) -> Figura~, dentro de ~Figura~, devuelve la de mayor área.`,
      base: R`extends Node

@abstract class Figura:
	static var total := 0


# Escribe aquí Rectangulo y Circulo


func _ready():
	var r := Rectangulo.new(4, 5)
	var c := Circulo.new(3)
	print(r.area())
	print("%.2f" % c.area())
	print(Figura.total)
	print(Figura.mayor(r, c) == c)
`,
      sol: R`extends Node

@abstract class Figura:
	static var total := 0

	func _init():
		total += 1

	@abstract func area() -> float

	static func mayor(a: Figura, b: Figura) -> Figura:
		return a if a.area() >= b.area() else b

class Rectangulo extends Figura:
	var ancho: float
	var alto: float

	func _init(an: float, al: float):
		super()
		ancho = an
		alto = al

	func area() -> float:
		return ancho * alto

class Circulo extends Figura:
	var radio: float

	func _init(r: float):
		super()
		radio = r

	func area() -> float:
		return PI * radio ** 2

func _ready():
	var r := Rectangulo.new(4, 5)
	var c := Circulo.new(3)
	print(r.area())
	print("%.2f" % c.area())
	print(Figura.total)
	print(Figura.mayor(r, c) == c)`,
      pistas: ['La función abstracta va sin dos puntos ni cuerpo: @abstract func area() -> float', 'Suma al contador en _init() de Figura.', 'El área del círculo es PI * radio ** 2.'],
      pruebas: [{ src: /@abstract\s+func\s+area/, m: 'area() es abstracta en Figura' }, { salida: true }, { e: 'Figura.mayor(Rectangulo.new(1, 1), Rectangulo.new(2, 2)).area()', v: '4.0' }],
    },
  },
  {
    id: 'recursos', nivel: 3, t: 'Recursos propios', min: 13, meta: 'Separar los datos del juego del código con Resource.',
    cuerpo: [
      R`Cincuenta armas no deberían ser cincuenta scripts. La solución de Godot son los **recursos**: archivos de datos que se editan en el inspector. Las texturas y los sonidos lo son, y tú puedes crear los tuyos heredando de ~Resource~.`,
      { g: R`# Archivo datos_arma.gd
class_name DatosArma
extends Resource

@export var nombre := ""
@export var dano := 10
@export var icono: Texture2D
@export_range(0.1, 3.0) var cadencia := 0.5` },
      R`**En el editor de Godot:** clic derecho en el panel de archivos > **Nuevo recurso** > ~DatosArma~. Rellenas los campos y guardas ~espada.tres~. Después, en cualquier script, ~@export var arma: DatosArma~ te deja arrastrar el archivo.

Así separas el **qué** (datos) del **cómo** (código). Agregar un arma ya no requiere programar. En esta página los creamos por código, pero se usan igual:`,
      { c: R`extends Node

class DatosArma extends Resource:
	@export var nombre := ""
	@export var dano := 10

	func _init(n := "", d := 10):
		nombre = n
		dano = d

class Guerrero:
	var arma: DatosArma

	func atacar() -> void:
		print("Ataca con %s: %d" % [arma.nombre, arma.dano])

func _ready():
	var g := Guerrero.new()
	g.arma = DatosArma.new("Espada", 25)
	g.atacar()
	g.arma = DatosArma.new("Hacha", 40)
	g.atacar()` },
      R`Atención: **un recurso cargado se comparte**. Si diez orcos usan ~orco.tres~ y uno cambia ~datos.vida~, cambia para los diez. Hay dos salidas: guardar en el recurso solo valores que no cambian (la vida **máxima**) y la vida actual en cada nodo, o hacer una copia con ~duplicate()~.`,
      { c: R`extends Node

class Ficha extends Resource:
	@export var vida := 50

func _ready():
	var original := Ficha.new()
	var mismo := original
	var copia: Ficha = original.duplicate()
	mismo.vida = 1
	print(original.vida, " ", copia.vida)` },
      R`Los parámetros de ~_init()~ de un recurso deben tener **valores por defecto**, porque el editor y ~duplicate()~ lo crean sin darle datos.`,
      { tabla: ['Necesitas…', 'Usa'], filas: [
        ['Algo que está en la escena y se mueve o suena', 'un nodo'], ['Datos que se editan en el inspector y se guardan en archivo', '~Resource~'], ['Un objeto de ayuda que solo vive en el código', '~RefCounted~'], ['Unos pocos datos sueltos y temporales', '~Dictionary~'],
      ] },
    ],
    quiz: [
      { q: 'Dos enemigos usan el mismo orco.tres y uno le resta vida al recurso. ¿Qué pasa?', o: ['El otro también pierde vida', 'Solo cambia el primero', 'Godot crea una copia automática'], a: 0, e: 'Los recursos se comparten. Guarda el estado cambiante en el nodo.' },
      { q: '¿Qué conviene guardar en un Resource?', o: ['Datos de diseño, como daño, precio e icono', 'La posición actual del jugador en el nivel', 'El código que mueve a cada enemigo'], a: 0, e: 'Son valores que definen una cosa y no cambian durante la partida.' },
    ],
    reto: {
      t: 'Mercader', txt: R`Crea el recurso ~Articulo~ con ~nombre~ (texto), ~precio~ (entero) y ~nivel_minimo~ (entero, ~1~ por defecto), todos con ~@export~ y un ~_init()~ con valores por defecto en ese orden.

Completa ~Tienda~:

- ~disponibles(nivel)~: lista de artículos cuyo nivel mínimo no supera ese nivel.
- ~precio_con_descuento(articulo, porcentaje)~: precio rebajado, redondeado con ~roundi()~, **sin cambiar** el recurso.`,
      base: R`extends Node

class Articulo extends Resource:
	pass

class Tienda:
	var catalogo: Array[Articulo] = []

	func disponibles(nivel: int) -> Array:
		return []

	func precio_con_descuento(articulo: Articulo, porcentaje: float) -> int:
		return 0

func _ready():
	var tienda := Tienda.new()
	tienda.catalogo = [Articulo.new("Daga", 45), Articulo.new("Mandoble", 300, 8), Articulo.new("Casco", 95, 3)]
	for a in tienda.disponibles(5):
		print(a.nombre, " ", a.precio, " -> ", tienda.precio_con_descuento(a, 10))
`,
      sol: R`extends Node

class Articulo extends Resource:
	@export var nombre: String
	@export var precio: int
	@export var nivel_minimo: int

	func _init(n: String = "", p: int = 0, nivel: int = 1):
		nombre = n
		precio = p
		nivel_minimo = nivel

class Tienda:
	var catalogo: Array[Articulo] = []

	func disponibles(nivel: int) -> Array:
		return catalogo.filter(func(a): return a.nivel_minimo <= nivel)

	func precio_con_descuento(articulo: Articulo, porcentaje: float) -> int:
		return roundi(articulo.precio * (1.0 - porcentaje / 100.0))

func _ready():
	var tienda := Tienda.new()
	tienda.catalogo = [Articulo.new("Daga", 45), Articulo.new("Mandoble", 300, 8), Articulo.new("Casco", 95, 3)]
	for a in tienda.disponibles(5):
		print(a.nombre, " ", a.precio, " -> ", tienda.precio_con_descuento(a, 10))`,
      pistas: ['func _init(n: String = "", p: int = 0, nivel: int = 1):', 'Un 10 % de descuento es multiplicar por 1.0 - 10 / 100.0. Usa decimales para no perderlos.'],
      pruebas: [{ src: /@export[\s\S]*@export[\s\S]*@export/, m: 'Los tres datos llevan @export' }, { salida: true }, { e: 'Articulo.new().nivel_minimo', v: '1', m: 'Se puede crear sin datos y su nivel mínimo es 1' }, { e: 'Tienda.new().precio_con_descuento(Articulo.new("x", 200), 25)', v: '150', m: 'Un 25 % sobre 200 da 150' }],
    },
  },
  {
    id: 'guardar', nivel: 3, t: 'Guardar y cargar partida', min: 15, meta: 'Conservar el progreso en un archivo con FileAccess y JSON.',
    cuerpo: [
      R`Un juego guardado es un archivo de texto o binario en la carpeta del usuario. En Godot esa carpeta es ~user://~, y funciona igual en Windows, Android o cualquier sistema. ~res://~ es la del proyecto y, en el juego exportado, es de solo lectura.

~FileAccess.open()~ abre el archivo para escribir o para leer. ~JSON~ convierte diccionarios en texto y de vuelta.`,
      { c: R`extends Node

const RUTA := "user://ejemplo.json"

func _ready():
	var partida := {"nombre": "Aria", "nivel": 4, "objetos": ["llave", "mapa"]}

	var archivo := FileAccess.open(RUTA, FileAccess.WRITE)
	archivo.store_string(JSON.stringify(partida, "\t"))
	archivo.close()

	var texto := FileAccess.get_file_as_string(RUTA)
	print(texto)

	var datos = JSON.parse_string(texto)
	print(datos["nombre"], " ", datos["nivel"])` },
      { tabla: ['Modo', 'Permite', 'Si el archivo no existe', 'Si ya existe'], filas: [
        ['~FileAccess.READ~', 'leer', '~open()~ entrega ~null~', 'lo abre'], ['~FileAccess.WRITE~', 'escribir', 'lo crea', '**borra su contenido**'], ['~FileAccess.READ_WRITE~', 'ambas', '~open()~ entrega ~null~', 'lo abre sin borrar'],
      ] },
      R`Mira la última línea: el nivel vuelve como ~4.0~. **JSON no distingue enteros de decimales**, así que todos los números regresan como ~float~. Conviértelos con ~int()~ al cargar. Tampoco conoce ~Vector2~: guarda ~x~ e ~y~ por separado.

Al cargar hay que desconfiar: el archivo puede no existir, estar dañado o ser de una versión vieja a la que le faltan claves. ~get()~ con valor por defecto resuelve lo último.`,
      { c: R`extends Node

func cargar(ruta: String) -> Dictionary:
	if not FileAccess.file_exists(ruta):
		print("Partida nueva")
		return {}
	var datos = JSON.parse_string(FileAccess.get_file_as_string(ruta))
	if datos is Dictionary:
		return datos
	print("Archivo dañado")
	return {}

func _ready():
	var datos := cargar("user://no_existe.json")
	var nivel := int(datos.get("nivel", 1))
	print("Nivel ", nivel)` },
      R`Otras opciones, según el caso:

- ~store_var()~ y ~get_var()~: formato binario de Godot. Respeta ~int~, ~Vector2~ y ~Color~.
- ~ConfigFile~: cómodo para ajustes como volumen e idioma.
- ~ResourceSaver.save()~: guarda un ~Resource~ propio. No lo uses con archivos que vengan de otras personas, porque un recurso puede contener código.`,
    ],
    quiz: [
      { q: 'Guardas {"oro": 50} en JSON y lo cargas. ¿Qué tipo tiene el oro?', o: ['int', 'float', 'String'], a: 1, e: 'JSON tiene un solo tipo de número. Usa int() al cargar.' },
      { q: '¿Dónde se guarda la partida del jugador?', o: ['En user://', 'En res://', 'En la carpeta .godot'], a: 0, e: 'res:// no se puede escribir en el juego exportado.' },
    ],
    reto: {
      t: 'Sistema de guardado', txt: R`Completa ~guardar()~ y ~cargar()~ para el estado del jugador: ~nombre~, ~oro~ y ~lugar~ (un ~Vector2~).

- ~guardar()~ escribe un JSON en ~RUTA~.
- ~cargar() -> bool~ recupera los tres valores y devuelve ~true~. Si el archivo no existe o no contiene un diccionario válido, devuelve ~false~ y no cambia nada.
- Después de cargar, ~oro~ debe ser ~int~ y ~lugar~ un ~Vector2~.`,
      base: R`extends Node

const RUTA := "user://partida_reto.json"

var nombre := "Aria"
var oro := 120
var lugar := Vector2(64, 32)

func guardar() -> void:
	pass

func cargar() -> bool:
	return false

func _ready():
	guardar()
	nombre = "?"
	oro = 0
	lugar = Vector2.ZERO
	print(cargar())
	print(nombre, " ", oro, " ", lugar)
`,
      sol: R`extends Node

const RUTA := "user://partida_reto.json"

var nombre := "Aria"
var oro := 120
var lugar := Vector2(64, 32)

func guardar() -> void:
	var datos := {"nombre": nombre, "oro": oro, "x": lugar.x, "y": lugar.y}
	var archivo := FileAccess.open(RUTA, FileAccess.WRITE)
	archivo.store_string(JSON.stringify(datos))
	archivo.close()

func cargar() -> bool:
	if not FileAccess.file_exists(RUTA):
		return false
	var datos = JSON.parse_string(FileAccess.get_file_as_string(RUTA))
	if not datos is Dictionary:
		return false
	nombre = datos.get("nombre", nombre)
	oro = int(datos.get("oro", oro))
	lugar = Vector2(datos.get("x", 0), datos.get("y", 0))
	return true

func _ready():
	guardar()
	nombre = "?"
	oro = 0
	lugar = Vector2.ZERO
	print(cargar())
	print(nombre, " ", oro, " ", lugar)`,
      pistas: ['Guarda el vector como dos números: "x": lugar.x, "y": lugar.y.', 'Al cargar: comprueba file_exists, luego is Dictionary, y recién ahí asigna.'],
      pruebas: [{ salida: true }, { e: 'FileAccess.get_file_as_string(RUTA).begins_with("{")', v: 'true', m: 'El archivo contiene un JSON' }, { e: '[DirAccess.remove_absolute(RUTA), cargar()][1]', v: 'false', m: 'Sin archivo, cargar() devuelve false' }],
    },
  },
  {
    id: 'patron-estado', nivel: 3, t: 'Patrón Estado con clases', min: 16, meta: 'Escalar una máquina de estados sin un match gigante.',
    cuerpo: [
      R`La máquina con ~enum~ y ~match~ funciona bien con tres o cuatro estados. Con diez, la función crece hasta ser ilegible, y las variables de un estado se mezclan con las de otro. El **patrón Estado** convierte cada estado en una clase con tres momentos: ~entrar()~, ~actualizar()~ y ~salir()~.`,
      { c: R`extends Node

@abstract class Estado:
	var duenio: Node
	func entrar() -> void: pass
	func salir() -> void: pass
	@abstract func actualizar(delta: float) -> String   # nombre del próximo estado, o ""

class Dormido extends Estado:
	var descanso := 0.0
	func entrar() -> void:
		descanso = 0.0
		print("Zzz...")
	func actualizar(delta: float) -> String:
		descanso += delta
		return "Alerta" if descanso >= 1.0 else ""

class Alerta extends Estado:
	func entrar() -> void: print("¿Quién anda ahí?")
	func salir() -> void: print("(se vuelve a dormir)")
	func actualizar(_delta: float) -> String:
		return "Dormido"

var estados := {"Dormido": Dormido.new(), "Alerta": Alerta.new()}
var actual: Estado

func cambiar(nombre: String) -> void:
	if actual:
		actual.salir()
	actual = estados[nombre]
	actual.duenio = self
	actual.entrar()

func _ready():
	cambiar("Dormido")
	for i in 5:
		var siguiente := actual.actualizar(0.5)
		if siguiente != "":
			cambiar(siguiente)` },
      R`Sigue la ejecución del ejemplo turno por turno. Cada cambio llama primero a ~salir()~ del estado viejo y después a ~entrar()~ del nuevo:`,
      { tabla: ['Turno', 'Estado', 'Devuelve', 'Qué ocurre'], filas: [
        ['1', 'Dormido', '~""~', 'sigue durmiendo'], ['2', 'Dormido', '~"Alerta"~', 'descansó 1 segundo: despierta'], ['3', 'Alerta', '~"Dormido"~', 'se vuelve a dormir y el descanso empieza de 0'], ['4', 'Dormido', '~""~', 'sigue durmiendo'], ['5', 'Dormido', '~"Alerta"~', 'despierta otra vez'],
      ] },
      R`Lo que ganas:

- Cada estado guarda **sus propias variables** (~descanso~) y las reinicia al entrar.
- Agregar un estado es agregar una clase, sin tocar las demás.
- ~cambiar()~ es el único punto por donde pasan todas las transiciones.

Aquí el estado no cambia al personaje directamente: **devuelve** el nombre del siguiente. Así nunca se reemplaza a sí mismo a mitad de una función.

En proyectos grandes, muchos equipos hacen que cada estado sea un **nodo hijo** con su propio script. Así se ven en el árbol y se configuran con ~@export~. La idea es la misma.`,
      { g: R`# Estructura habitual con nodos:
#
# Jugador (CharacterBody2D)
# └── MaquinaEstados (Node)
#     ├── Quieto
#     ├── Correr
#     └── Saltar

# maquina_estados.gd
extends Node

@export var inicial: Node
var actual: Node

func _ready() -> void:
	actual = inicial
	actual.entrar()

func _physics_process(delta: float) -> void:
	actual.actualizar(delta)

func cambiar_a(nombre: String) -> void:
	actual.salir()
	actual = get_node(nombre)
	actual.entrar()` },
    ],
    quiz: [
      { q: '¿Cuándo conviene pasar de match a clases de estado?', o: ['Cuando hay muchos estados con variables propias', 'Siempre, incluso con dos estados muy simples', 'Solo cuando el juego se hace en tres dimensiones'], a: 0, e: 'Para dos o tres estados simples, un enum con match es más corto y claro.' },
      { q: '¿Para qué sirve entrar()?', o: ['Para preparar el estado cada vez que empieza', 'Para comprobar si el estado existe', 'Para ejecutar el estado en cada fotograma'], a: 0, e: 'Reiniciar contadores, cambiar animación, reproducir un sonido.' },
    ],
    reto: {
      t: 'Jefe final', txt: R`El jefe usa clases de estado. La máquina ya está hecha: llama a ~actualizar(jefe)~ en cada turno y cambia si recibe un nombre. Completa los estados:

- ~Cargando~: al entrar pone ~turnos~ en ~0~. En cada turno suma 1 y muestra ~Carga 1~, ~Carga 2~... Con ~2~ turnos pasa a ~"Atacando"~.
- ~Atacando~: muestra ~¡Golpe de fuego!~ y vuelve a ~"Cargando"~. Pero si la vida del jefe es ~50~ o menos, pasa a ~"Furioso"~.
- ~Furioso~: muestra ~¡Golpe doble!~ y no cambia nunca.`,
      base: R`extends Node

class Jefe:
	var vida := 100

@abstract class Estado:
	func entrar() -> void: pass
	@abstract func actualizar(jefe: Jefe) -> String

class Cargando extends Estado:
	var turnos := 0

	func actualizar(jefe: Jefe) -> String:
		return ""

class Atacando extends Estado:
	func actualizar(jefe: Jefe) -> String:
		return ""

class Furioso extends Estado:
	func actualizar(jefe: Jefe) -> String:
		return ""

var estados := {"Cargando": Cargando.new(), "Atacando": Atacando.new(), "Furioso": Furioso.new()}

func _ready():
	var jefe := Jefe.new()
	var actual: Estado = estados["Cargando"]
	actual.entrar()
	for turno in 8:
		var siguiente := actual.actualizar(jefe)
		jefe.vida -= 10
		if siguiente != "":
			actual = estados[siguiente]
			actual.entrar()
`,
      sol: R`extends Node

class Jefe:
	var vida := 100

@abstract class Estado:
	func entrar() -> void: pass
	@abstract func actualizar(jefe: Jefe) -> String

class Cargando extends Estado:
	var turnos := 0

	func entrar() -> void:
		turnos = 0

	func actualizar(jefe: Jefe) -> String:
		turnos += 1
		print("Carga ", turnos)
		return "Atacando" if turnos >= 2 else ""

class Atacando extends Estado:
	func actualizar(jefe: Jefe) -> String:
		print("¡Golpe de fuego!")
		return "Furioso" if jefe.vida <= 50 else "Cargando"

class Furioso extends Estado:
	func actualizar(jefe: Jefe) -> String:
		print("¡Golpe doble!")
		return ""

var estados := {"Cargando": Cargando.new(), "Atacando": Atacando.new(), "Furioso": Furioso.new()}

func _ready():
	var jefe := Jefe.new()
	var actual: Estado = estados["Cargando"]
	actual.entrar()
	for turno in 8:
		var siguiente := actual.actualizar(jefe)
		jefe.vida -= 10
		if siguiente != "":
			actual = estados[siguiente]
			actual.entrar()`,
      pistas: ['Cargando necesita su propio entrar() que reinicie turnos.', 'Devolver "" significa quedarse en el mismo estado.'],
      pruebas: [{ salida: true }, { e: 'Furioso.new().actualizar(Jefe.new())', v: '', m: 'Furioso nunca cambia de estado' }],
    },
  },
  {
    id: 'eventos', nivel: 3, t: 'Autoload y bus de eventos', min: 13, meta: 'Conectar partes lejanas del juego y conservar datos entre escenas.',
    cuerpo: [
      R`Al cambiar de escena, todo lo que había en ella se borra. ¿Dónde guardas entonces el puntaje o el volumen? En un **autoload**: un nodo que Godot carga al inicio, vive durante todo el juego y se alcanza desde cualquier script **por su nombre**.

**En el editor de Godot:** crea el script, ve a **Proyecto > Configuración del proyecto > Globales > Autoload**, elige el archivo y ponle un nombre.`,
      { g: R`# Archivo juego.gd, registrado como autoload con el nombre "Juego"
extends Node

var puntos := 0
var nivel_actual := 1

func reiniciar() -> void:
	puntos = 0
	nivel_actual = 1

# Desde cualquier otro script:
# Juego.puntos += 10` },
      R`El uso más elegante es el **bus de eventos**: un autoload que solo contiene señales. Un enemigo emite «morí» sin saber quién escucha, y el marcador, los logros y el sonido se conectan sin conocer al enemigo. Aquí lo simulamos con un objeto compartido:`,
      { c: R`extends Node

class Eventos:
	signal enemigo_derrotado(nombre, puntos)
	signal jugador_herido(vida)

class Marcador:
	var total := 0
	func _init(bus: Eventos):
		bus.enemigo_derrotado.connect(func(_n, p):
			total += p
			print("Marcador: ", total)
		)

class Logros:
	var bajas := 0
	func _init(bus: Eventos):
		bus.enemigo_derrotado.connect(_on_derrota)

	func _on_derrota(nombre: String, _puntos: int) -> void:
		bajas += 1
		if bajas == 2:
			print("Logro: doble baja (", nombre, ")")

func _ready():
	var bus := Eventos.new()
	var marcador := Marcador.new(bus)
	var logros := Logros.new(bus)
	bus.enemigo_derrotado.emit("orco", 50)
	bus.enemigo_derrotado.emit("lobo", 30)
	prints("Final:", marcador.total, logros.bajas)` },
      R`Con autoloads es fácil pasarse. Si todo depende de un objeto global, nada se puede probar ni reutilizar por separado. Una guía razonable:

- Nodos **cercanos** (padre e hijo): señales y llamadas directas.
- Sistemas **lejanos** (enemigo y logros): bus de eventos.
- Datos que **sobreviven** al cambio de escena: autoload.`,
      { tabla: ['Quién avisa a quién', 'Herramienta'], filas: [
        ['Padre a hijo', 'Llamada directa: ~$Arma.disparar()~'], ['Hijo a padre', 'Señal del hijo'], ['Un nodo a muchos del mismo tipo', 'Grupo: ~call_group()~'], ['Sistemas que no se conocen', 'Bus de eventos'],
      ] },
    ],
    quiz: [
      { q: '¿Qué característica define a un autoload?', o: ['Existe durante todo el juego, aunque cambies de escena', 'Se crea de nuevo al comienzo de cada nivel', 'Guarda su contenido en el disco de forma automática'], a: 0, e: 'Para guardarlo en disco tienes que escribirlo tú, como viste en Guardar y cargar partida.' },
      { q: 'Un hijo quiere avisar a su padre de que lo pulsaron. ¿Qué es lo más simple?', o: ['Una señal del hijo que el padre conecta', 'Un autoload con una señal para cada botón', 'Una variable global que el padre revisa'], a: 0, e: 'El bus de eventos es para sistemas que están lejos entre sí.' },
    ],
    reto: {
      t: 'Bus con historial', txt: R`Construye una clase ~Bus~ que maneje eventos **por nombre**, sin señales declaradas:

- ~suscribir(evento: String, funcion: Callable)~ registra un oyente.
- ~emitir(evento: String, datos: Dictionary = {})~ llama a cada oyente de ese evento, en orden, con los datos. Si no hay oyentes, no falla.
- ~cancelar(evento: String, funcion: Callable)~ quita a un oyente.
- ~historial~ es una lista con los nombres de todos los eventos emitidos.`,
      base: R`extends Node

class Bus:
	var historial: Array[String] = []

	func suscribir(evento: String, funcion: Callable) -> void:
		pass

	func emitir(evento: String, datos: Dictionary = {}) -> void:
		pass

	func cancelar(evento: String, funcion: Callable) -> void:
		pass

func sonar(datos: Dictionary) -> void:
	print("♪ ", datos.get("sonido", "bip"))

func _ready():
	var bus := Bus.new()
	bus.suscribir("golpe", sonar)
	bus.suscribir("golpe", func(d): print("Daño: ", d.get("dano", 0)))
	bus.emitir("golpe", {"dano": 12, "sonido": "pum"})
	bus.cancelar("golpe", sonar)
	bus.emitir("golpe")
	bus.emitir("pausa")
	print(bus.historial)
`,
      sol: R`extends Node

class Bus:
	var historial: Array[String] = []
	var oyentes := {}

	func suscribir(evento: String, funcion: Callable) -> void:
		if not oyentes.has(evento):
			oyentes[evento] = []
		oyentes[evento].append(funcion)

	func emitir(evento: String, datos: Dictionary = {}) -> void:
		historial.append(evento)
		for funcion in oyentes.get(evento, []):
			funcion.call(datos)

	func cancelar(evento: String, funcion: Callable) -> void:
		if oyentes.has(evento):
			oyentes[evento].erase(funcion)

func sonar(datos: Dictionary) -> void:
	print("♪ ", datos.get("sonido", "bip"))

func _ready():
	var bus := Bus.new()
	bus.suscribir("golpe", sonar)
	bus.suscribir("golpe", func(d): print("Daño: ", d.get("dano", 0)))
	bus.emitir("golpe", {"dano": 12, "sonido": "pum"})
	bus.cancelar("golpe", sonar)
	bus.emitir("golpe")
	bus.emitir("pausa")
	print(bus.historial)`,
      pistas: ['Guarda un diccionario donde cada evento tiene su lista de funciones.', 'oyentes.get(evento, []) entrega una lista vacía cuando nadie escucha, y el for no da vueltas.'],
      pruebas: [{ salida: true }, { e: 'Bus.new().cancelar("nada", sonar)', v: '<null>', m: 'Cancelar un evento inexistente no falla' }],
    },
  },
  {
    id: 'tweens', nivel: 3, t: 'Animar con tweens', min: 13, meta: 'Dar vida a la interfaz y los objetos con animaciones por código.',
    cuerpo: [
      R`Un **tween** lleva una propiedad desde su valor actual hasta otro durante un tiempo. Es la herramienta para el «jugo» de un juego: botones que rebotan, golpes que destellan, paneles que se deslizan. Los pasos se ejecutan **en orden**.`,
      { c: R`extends Node2D

func _ready():
	var tween := create_tween()
	tween.tween_property(self, "position", Vector2(400, 135), 1.0)
	tween.tween_property(self, "rotation", TAU, 0.6)
	tween.tween_property(self, "modulate", Color.GOLD, 0.4)
	tween.tween_callback(func(): print("Terminó"))`, escena: { main: nodo('Robot', 'robot', [60, 135]) } },
      R`El movimiento constante se ve mecánico. Con ~set_trans()~ eliges la **curva** y con ~set_ease()~ dónde se aplica: ~EASE_OUT~ frena al llegar, ~EASE_IN~ acelera al salir. Prueba otras: ~TRANS_ELASTIC~, ~TRANS_BOUNCE~, ~TRANS_BACK~, ~TRANS_SINE~.`,
      { c: R`extends Node2D

func _ready():
	var tween := create_tween()
	tween.set_trans(Tween.TRANS_BOUNCE).set_ease(Tween.EASE_OUT)
	tween.tween_property(self, "position:y", 220, 1.2)
	tween.tween_interval(0.3)
	tween.tween_property(self, "position:y", 60, 0.8).set_trans(Tween.TRANS_BACK)`, escena: { main: nodo('Pelota', 'moneda', [240, 40], [36, 36]) } },
      { tabla: ['Curva', 'Sensación', 'Va bien para'], filas: [
        ['~TRANS_LINEAR~', 'constante, mecánica', 'barras de progreso'], ['~TRANS_SINE~', 'suave', 'flotar, latir, aparecer'], ['~TRANS_BACK~', 'se pasa un poco y vuelve', 'botones y paneles'], ['~TRANS_BOUNCE~', 'rebota', 'objetos que caen'], ['~TRANS_ELASTIC~', 'como un resorte', 'golpes, premios'],
      ] },
      R`~"position:y"~ anima solo un componente. ~parallel()~ hace que el siguiente paso ocurra a la vez que el anterior, y ~set_loops()~ repite todo sin fin.`,
      { c: R`extends Node2D

func _ready():
	var latido := create_tween().set_loops()
	latido.set_trans(Tween.TRANS_SINE)
	latido.tween_property(self, "scale", Vector2(1.5, 1.5), 0.5)
	latido.parallel().tween_property(self, "modulate", Color.TOMATO, 0.5)
	latido.tween_property(self, "scale", Vector2.ONE, 0.5)
	latido.parallel().tween_property(self, "modulate", Color.WHITE, 0.5)`, escena: { main: nodo('Corazon', 'estrella', [240, 135], [44, 44]) } },
      R`Un error típico: crear un tween nuevo en cada golpe sin detener el anterior. Los dos pelean por la misma propiedad. Guárdalo en una variable y mátalo antes de crear otro:`,
      { c: R`extends Node2D

var tween: Tween

func _process(_delta):
	if Input.is_action_just_pressed("ui_accept"):
		recibir_golpe()

func recibir_golpe() -> void:
	if tween:
		tween.kill()
	modulate = Color.RED
	scale = Vector2(1.4, 0.7)
	tween = create_tween().set_parallel()
	tween.tween_property(self, "modulate", Color.WHITE, 0.3)
	tween.tween_property(self, "scale", Vector2.ONE, 0.5).set_trans(Tween.TRANS_ELASTIC).set_ease(Tween.EASE_OUT)`, escena: { controles: true, main: nodo('Enemigo', 'enemigo', [240, 135], [48, 48]) } },
      R`Como ~finished~ es una señal, puedes esperar el final con ~await tween.finished~.`,
    ],
    quiz: [
      { q: 'Dos tween_property seguidos en el mismo tween, ¿cómo se ejecutan?', o: ['Uno después del otro', 'Los dos a la vez', 'Solo el último'], a: 0, e: 'Para que vayan a la vez usa parallel() o set_parallel().' },
      { q: '¿Qué logra EASE_OUT?', o: ['Que el movimiento frene al llegar', 'Que el objeto se desvanezca al final', 'Que el movimiento se repita hacia atrás'], a: 0, e: 'Suele ser la opción más natural para cosas que aparecen en pantalla.' },
    ],
    reto: {
      t: 'Cofre que se abre', txt: R`Escribe ~abrir()~ con **un solo tween** que haga, en orden:

- Subir la escala a ~Vector2(1.5, 1.5)~ en ~0.5~ s.
- Volver a escala ~Vector2.ONE~ en ~0.5~ s y, **a la vez**, subir ~position:y~ hasta ~80~ en ~0.5~ s.
- Al terminar, poner la variable ~abierto~ en ~true~.`,
      base: R`extends Node2D

var abierto := false

func _ready():
	abrir()

func abrir() -> void:
	pass
`,
      sol: R`extends Node2D

var abierto := false

func _ready():
	abrir()

func abrir() -> void:
	var tween := create_tween()
	tween.tween_property(self, "scale", Vector2(1.5, 1.5), 0.5)
	tween.tween_property(self, "scale", Vector2.ONE, 0.5)
	tween.parallel().tween_property(self, "position:y", 80, 0.5)
	tween.tween_callback(func(): abierto = true)`,
      escena: { main: nodo('Cofre', 'cofre', [240, 180], [48, 40]) },
      pistas: ['Para lo que ocurre a la vez: tween.parallel().tween_property(...)', 'El último paso es un tween_callback con una lambda.'],
      pruebas: [{ sim: 31, ver: 'abs(scale.x - 1.5) < 0.08 and abs(position.y - 180) < 8', val: 'scale', m: 'A medio segundo la escala llega a 1.5', det: 'La escala es' }, { sim: 46, ver: 'scale.x < 1.4 and scale.x > 1.05 and position.y < 160 and position.y > 95', val: '[scale, position]', m: 'La escala baja mientras el cofre sube', det: 'A los 0.75 s:' }, { sim: 66, ver: 'abs(scale.x - 1) < 0.01 and abs(position.y - 80) < 0.5 and abierto', val: '[scale, position, abierto]', m: 'Termina en su lugar y marca abierto', det: 'Al final:' }, { sim: 28, ver: 'not abierto', m: 'abierto sigue en false durante la animación' }],
    },
  },
  {
    id: 'rendimiento', nivel: 3, t: 'Rendimiento y reutilización', min: 14, meta: 'Medir antes de optimizar y evitar el trabajo innecesario.',
    cuerpo: [
      R`La primera regla es **medir**. Casi siempre el problema no está donde uno cree. Godot trae un **Profiler** (panel inferior, pestaña Depurador) que muestra cuánto tarda cada función. Para comparar dos versiones rápidamente, mide con ~Time~:`,
      R`¿Cuánto es «lento»? A 60 FPS, cada fotograma dispone de unos **16.7 milisegundos** para hacer todo: tu código, la física y el dibujo. Si una función tarda 0.1 ms, optimizarla no se notará. Si tarda 8 ms, ahí está el problema.`,
      { c: R`extends Node

func _ready():
	var inicio := Time.get_ticks_usec()
	var suma := 0
	for i in 20000:
		suma += i
	var fin := Time.get_ticks_usec()
	print("Tardó %.2f ms" % ((fin - inicio) / 1000.0))`, azar: true },
      R`Lo que más suele ayudar, en orden:

- **No repetir trabajo en ** ~_process()~. Guarda los nodos con ~@onready~ en vez de buscarlos cada vez, y actualiza un texto solo cuando su dato cambia.
- **Escribir los tipos.** El código tipado es más rápido sin cambiar nada más.
- **Usar la estructura correcta.** ~x in lista~ recorre todo; ~x in diccionario~ es casi instantáneo.
- **Comparar distancias al cuadrado.** ~distance_squared_to()~ evita una raíz cuadrada.
- **Apagar lo que no se ve** con ~set_process(false)~ o un nodo ~VisibleOnScreenEnabler2D~.`,
      { c: R`extends Node

func _ready():
	var lista := range(3000)
	var conjunto := {}
	for n in lista:
		conjunto[n] = true

	var t := Time.get_ticks_usec()
	for i in 60:
		var _x = 2999 in lista
	print("Lista: ", Time.get_ticks_usec() - t, " µs")

	t = Time.get_ticks_usec()
	for i in 60:
		var _x = 2999 in conjunto
	print("Diccionario: ", Time.get_ticks_usec() - t, " µs")`, azar: true },
      R`Crear y borrar cientos de balas por segundo también cuesta. Un **pool** (reserva) las crea una vez, las esconde al terminar y las reutiliza. En GDScript no hace falta para unas pocas decenas de nodos: úsalo cuando el Profiler lo señale.`,
      { c: R`extends Node

class Bala:
	var activa := false

class Reserva:
	var balas: Array[Bala] = []
	var creadas := 0

	func pedir() -> Bala:
		for b in balas:
			if not b.activa:
				b.activa = true
				return b
		var nueva := Bala.new()
		creadas += 1
		nueva.activa = true
		balas.append(nueva)
		return nueva

	func devolver(b: Bala) -> void:
		b.activa = false

func _ready():
	var reserva := Reserva.new()
	for i in 100:
		var b := reserva.pedir()
		reserva.devolver(b)
	print("100 disparos con ", reserva.creadas, " bala")` },
    ],
    quiz: [
      { q: 'El juego va lento. ¿Qué haces primero?', o: ['Medir con el Profiler', 'Reescribir todo con tipos', 'Agregar un pool de objetos'], a: 0, e: 'Sin medir puedes pasar días mejorando algo que no era el problema.' },
      { q: 'Vas a preguntar miles de veces si un id existe. ¿Qué estructura usas?', o: ['Un Array con todos los id', 'Un Dictionary con los id como claves', 'Un String con los id separados por comas'], a: 1, e: 'Buscar una clave no depende del tamaño; buscar en una lista sí.' },
    ],
    reto: {
      t: 'Reserva con límite', txt: R`Mejora la reserva de balas:

- ~_init(limite)~ crea **todas** las balas desde el principio.
- ~pedir()~ devuelve una bala libre y la activa. Si no queda ninguna, devuelve ~null~.
- ~devolver(bala)~ la desactiva y la deja disponible.
- ~libres() -> int~ dice cuántas quedan.

Debe ser rápida: guarda las balas libres en su propia lista, y así ~pedir()~ **no necesita recorrer nada**.`,
      base: R`extends Node

class Bala:
	var activa := false

class Reserva:
	func _init(limite: int):
		pass

	func pedir() -> Bala:
		return null

	func devolver(bala: Bala) -> void:
		pass

	func libres() -> int:
		return 0

func _ready():
	var reserva := Reserva.new(3)
	var a := reserva.pedir()
	var b := reserva.pedir()
	print(reserva.libres(), " ", a != b, " ", a.activa)
	reserva.pedir()
	print(reserva.pedir())
	reserva.devolver(a)
	print(reserva.libres(), " ", a.activa, " ", reserva.pedir() == a)
`,
      sol: R`extends Node

class Bala:
	var activa := false

class Reserva:
	var disponibles: Array[Bala] = []

	func _init(limite: int):
		for i in limite:
			disponibles.append(Bala.new())

	func pedir() -> Bala:
		if disponibles.is_empty():
			return null
		var bala: Bala = disponibles.pop_back()
		bala.activa = true
		return bala

	func devolver(bala: Bala) -> void:
		if bala.activa:
			bala.activa = false
			disponibles.append(bala)

	func libres() -> int:
		return disponibles.size()

func _ready():
	var reserva := Reserva.new(3)
	var a := reserva.pedir()
	var b := reserva.pedir()
	print(reserva.libres(), " ", a != b, " ", a.activa)
	reserva.pedir()
	print(reserva.pedir())
	reserva.devolver(a)
	print(reserva.libres(), " ", a.activa, " ", reserva.pedir() == a)`,
      pistas: ['pop_back() quita y entrega el último elemento sin recorrer la lista.', '¿Qué pasa si devuelven dos veces la misma bala? Comprueba bala.activa antes de agregarla.'],
      pruebas: [{ src: /pop_back|pop_front/, m: 'pedir() saca una bala de la lista de libres' }, { salida: true }, { e: '(func(): var r := Reserva.new(1); var x := r.pedir(); r.devolver(x); r.devolver(x); return r.libres()).call()', v: '1', m: 'Devolver dos veces la misma bala no la duplica' }],
    },
  },
  {
    id: 'rutas', nivel: 3, t: 'Algoritmos: encontrar el camino', min: 18, meta: 'Resolver un laberinto con búsqueda en anchura y conocer A*.',
    cuerpo: [
      R`¿Cómo rodea un enemigo las paredes para llegar hasta ti? El mapa se trata como una cuadrícula, y un algoritmo explora casillas hasta encontrar la meta. El más claro es la **búsqueda en anchura** (BFS): revisa todas las casillas a 1 paso, luego a 2, luego a 3... La primera vez que toca la meta, ese es el camino más corto.

Necesita dos estructuras que ya conoces:

- Una **cola**: casillas por revisar, en orden de llegada.
- Un **diccionario** ~viene_de~: desde qué casilla llegaste a cada una. Sirve para no repetir y para reconstruir el camino al final.

~Vector2i~ es un vector de enteros, perfecto para casillas, y puede ser clave de un diccionario.`,
      { c: R`extends Node

const VECINOS: Array[Vector2i] = [Vector2i.RIGHT, Vector2i.DOWN, Vector2i.LEFT, Vector2i.UP]

func alcanzables(inicio: Vector2i, pasos: int) -> int:
	var distancia := {inicio: 0}
	var cola := [inicio]
	while not cola.is_empty():
		var actual: Vector2i = cola.pop_front()
		if distancia[actual] == pasos:
			continue
		for v in VECINOS:
			var siguiente := actual + v
			if not distancia.has(siguiente):
				distancia[siguiente] = distancia[actual] + 1
				cola.append(siguiente)
	return distancia.size()

func _ready():
	print("Con 1 paso: ", alcanzables(Vector2i.ZERO, 1))
	print("Con 3 pasos: ", alcanzables(Vector2i.ZERO, 3))` },
      { tabla: ['Vuelta', 'Sale de la cola', 'Entran', 'Distancia'], filas: [
        ['1', 'el inicio', 'sus 4 vecinas', '1'], ['2 a 5', 'cada una de esas 4', 'las vecinas aún no vistas', '2'], ['siguientes', 'las de distancia 2', 'las vecinas aún no vistas', '3'],
      ] },
      R`La clave está en **sacar por delante y agregar por detrás**. Así ninguna casilla lejana se adelanta a una cercana. Si en cambio sacaras la última agregada, el algoritmo se iría por un pasillo hasta el fondo, y el camino encontrado podría no ser el más corto.`,
      R`Es la misma idea que usa un juego de tácticas para pintar las casillas a las que puede moverse una unidad.

Para reconstruir el camino, partes de la meta y sigues ~viene_de~ hacia atrás hasta el inicio. Al final inviertes la lista.

**A\*** es la mejora habitual: en lugar de explorar en todas las direcciones, prioriza las casillas que parecen acercarse a la meta. Godot ya lo trae resuelto para tus proyectos:`,
      { g: R`extends Node

func _ready() -> void:
	var grilla := AStarGrid2D.new()
	grilla.region = Rect2i(0, 0, 20, 12)
	grilla.cell_size = Vector2(32, 32)
	grilla.diagonal_mode = AStarGrid2D.DIAGONAL_MODE_NEVER
	grilla.update()

	grilla.set_point_solid(Vector2i(5, 3))
	print(grilla.get_id_path(Vector2i(0, 0), Vector2i(8, 6)))

# Para mapas sin casillas: los nodos NavigationRegion2D y NavigationAgent2D.` },
    ],
    quiz: [
      { q: '¿Por qué BFS encuentra el camino más corto?', o: ['Explora las casillas en orden de distancia', 'Prueba todos los caminos y elige el mejor', 'Avanza siempre en línea recta hacia la meta'], a: 0, e: 'Cuando llega a la meta, ya revisó todas las casillas más cercanas. Vale cuando cada paso cuesta lo mismo.' },
      { q: '¿Qué aporta A* respecto a BFS?', o: ['Explora primero lo que parece acercarse a la meta', 'Encuentra caminos más cortos que los de BFS', 'Funciona aunque no exista ningún camino posible'], a: 0, e: 'Llega a la misma respuesta revisando muchas menos casillas.' },
    ],
    reto: {
      t: 'Salir del laberinto', txt: R`Completa ~buscar_camino(mapa, inicio, meta)~ con BFS. El mapa es una lista de textos donde ~#~ es pared, y la casilla ~(x, y)~ es ~mapa[y][x]~.

Devuelve la lista de casillas ~Vector2i~ del camino más corto, **incluyendo** inicio y meta. Si no hay camino, devuelve ~[]~.

~es_libre()~ ya está hecha y comprueba bordes y paredes.`,
      base: R`extends Node

const VECINOS: Array[Vector2i] = [Vector2i.RIGHT, Vector2i.DOWN, Vector2i.LEFT, Vector2i.UP]

func es_libre(mapa: Array, c: Vector2i) -> bool:
	if c.y < 0 or c.y >= mapa.size() or c.x < 0 or c.x >= mapa[c.y].length():
		return false
	return mapa[c.y][c.x] != "#"

func buscar_camino(mapa: Array, inicio: Vector2i, meta: Vector2i) -> Array:
	var viene_de := {inicio: inicio}
	var cola := [inicio]

	# 1. Explora mientras la cola tenga casillas
	# 2. Si no llegaste a la meta, devuelve []
	# 3. Reconstruye el camino desde la meta
	return []

func _ready():
	var mapa := [
		"..#....",
		".##.##.",
		"....#..",
		".##...#",
		"...#...",
	]
	var camino := buscar_camino(mapa, Vector2i(0, 0), Vector2i(6, 4))
	print(camino.size(), " casillas")
	for y in mapa.size():
		var linea := ""
		for x in mapa[y].length():
			linea += "*" if Vector2i(x, y) in camino else mapa[y][x]
		print(linea)
`,
      sol: R`extends Node

const VECINOS: Array[Vector2i] = [Vector2i.RIGHT, Vector2i.DOWN, Vector2i.LEFT, Vector2i.UP]

func es_libre(mapa: Array, c: Vector2i) -> bool:
	if c.y < 0 or c.y >= mapa.size() or c.x < 0 or c.x >= mapa[c.y].length():
		return false
	return mapa[c.y][c.x] != "#"

func buscar_camino(mapa: Array, inicio: Vector2i, meta: Vector2i) -> Array:
	var viene_de := {inicio: inicio}
	var cola := [inicio]
	while not cola.is_empty():
		var actual: Vector2i = cola.pop_front()
		if actual == meta:
			break
		for v in VECINOS:
			var siguiente := actual + v
			if es_libre(mapa, siguiente) and not viene_de.has(siguiente):
				viene_de[siguiente] = actual
				cola.append(siguiente)

	if not viene_de.has(meta):
		return []
	var camino := [meta]
	while camino[-1] != inicio:
		camino.append(viene_de[camino[-1]])
	camino.reverse()
	return camino

func _ready():
	var mapa := [
		"..#....",
		".##.##.",
		"....#..",
		".##...#",
		"...#...",
	]
	var camino := buscar_camino(mapa, Vector2i(0, 0), Vector2i(6, 4))
	print(camino.size(), " casillas")
	for y in mapa.size():
		var linea := ""
		for x in mapa[y].length():
			linea += "*" if Vector2i(x, y) in camino else mapa[y][x]
		print(linea)`,
      pistas: ['El bucle se parece mucho al del ejemplo. Cambia distancia por viene_de y agrega es_libre().', 'Para reconstruir: empieza con [meta] y agrega viene_de[camino[-1]] hasta llegar al inicio. Luego reverse().'],
      pruebas: [{ salida: true }, { e: 'buscar_camino([".#."], Vector2i(0, 0), Vector2i(2, 0))', v: '[]', m: 'Sin camino posible devuelve []' }, { e: 'buscar_camino(["..."], Vector2i(0, 0), Vector2i(2, 0))', v: '[(0, 0), (1, 0), (2, 0)]', m: 'El camino incluye inicio y meta, en orden' }, { e: 'buscar_camino(["."], Vector2i(0, 0), Vector2i(0, 0))', v: '[(0, 0)]', m: 'Si ya estás en la meta, el camino es una sola casilla' }],
    },
  },
  {
    id: 'dinamico', nivel: 3, t: 'Código flexible: duck typing e iteradores', min: 13, meta: 'Tratar objetos por lo que saben hacer y crear tus propias colecciones.',
    cuerpo: [
      R`Una espada golpea un enemigo, un barril y una puerta. No comparten clase base, pero los tres pueden recibir daño. En vez de preguntar **qué son**, pregunta **qué saben hacer** con ~has_method()~. Esto se conoce como *duck typing*: si camina como pato y suena como pato, vale como pato.`,
      { c: R`extends Node

class Barril:
	func recibir_dano(cantidad: int) -> void:
		print("El barril cruje: ", cantidad)

class Fantasma:
	var opacidad := 0.5

func golpear(cosa: Object) -> void:
	if cosa.has_method("recibir_dano"):
		cosa.recibir_dano(10)
	else:
		print("El golpe lo atraviesa")

func _ready():
	golpear(Barril.new())
	golpear(Fantasma.new())` },
      R`También puedes usar propiedades y métodos por su **nombre en texto**: ~get()~, ~set()~ y ~call()~. Es la base de consolas de trucos, editores y sistemas de guardado genéricos.`,
      { c: R`extends Node

class Jugador:
	var vida := 100
	var velocidad := 200.0

	func curar(cantidad: int) -> void:
		vida += cantidad

func ejecutar(objetivo: Object, orden: String) -> void:
	var p := orden.split(" ")
	match p[0]:
		"set":
			objetivo.set(p[1], str_to_var(p[2]))
		"call":
			objetivo.call(p[1], str_to_var(p[2]))
	print(orden, " -> vida ", objetivo.vida, ", velocidad ", objetivo.velocidad)

func _ready():
	var j := Jugador.new()
	ejecutar(j, "set velocidad 350.0")
	ejecutar(j, "call curar 25")` },
      { tabla: ['Forma directa', 'Con el nombre en texto'], filas: [
        ['~j.vida~', '~j.get("vida")~'], ['~j.vida = 5~', '~j.set("vida", 5)~'], ['~j.curar(5)~', '~j.call("curar", 5)~'],
      ] },
      R`El precio es que Godot no puede revisar esos nombres por ti: un error de escritura se descubre al ejecutar. Úsalo donde aporte, no por costumbre.

Por último, puedes hacer que **tu clase funcione en un** ~for~ con tres funciones especiales. ~estado~ es una lista de un elemento donde guardas por dónde vas.`,
      { c: R`extends Node

class CuentaAtras:
	var desde: int
	func _init(n: int): desde = n

	func _iter_init(estado: Array) -> bool:
		estado[0] = desde
		return estado[0] > 0

	func _iter_next(estado: Array) -> bool:
		estado[0] -= 1
		return estado[0] > 0

	func _iter_get(estado: Variant) -> Variant:
		return estado

func _ready():
	for n in CuentaAtras.new(3):
		print(n)
	print("¡Despegue!")` },
    ],
    quiz: [
      { q: '¿Qué comprueba objeto.has_method("abrir")?', o: ['Que el objeto tenga una función llamada abrir', 'Que la función abrir ya se haya ejecutado', 'Que abrir devuelva un valor verdadero'], a: 0, e: 'Permite tratar igual a objetos de clases distintas.' },
      { q: '¿Qué se pierde al usar call("curar", 5) en vez de curar(5)?', o: ['La revisión de nombres antes de ejecutar', 'La posibilidad de pasar argumentos', 'El valor que devuelve la función'], a: 0, e: 'Un nombre mal escrito en el texto solo falla al ejecutarse.' },
    ],
    reto: {
      t: 'Guardado genérico', txt: R`Escribe dos funciones que sirvan para **cualquier** objeto:

- ~exportar(objeto, campos)~ devuelve un diccionario con el valor de cada campo de la lista. Si el objeto tiene el método ~antes_de_guardar~, llámalo primero.
- ~importar(objeto, datos)~ asigna cada valor del diccionario a la propiedad del mismo nombre, **solo si esa propiedad existe** (~nombre in objeto~).`,
      base: R`extends Node

class Jugador:
	var nombre := "Aria"
	var vida := 77.6
	func antes_de_guardar() -> void:
		vida = round(vida)

class Puerta:
	var abierta := true

func exportar(objeto: Object, campos: Array) -> Dictionary:
	return {}

func importar(objeto: Object, datos: Dictionary) -> void:
	pass

func _ready():
	var j := Jugador.new()
	print(exportar(j, ["nombre", "vida"]))
	print(exportar(Puerta.new(), ["abierta"]))
	importar(j, {"nombre": "Bruno", "vida": 12.0, "campo_viejo": 1})
	print(j.nombre, " ", j.vida)
`,
      sol: R`extends Node

class Jugador:
	var nombre := "Aria"
	var vida := 77.6
	func antes_de_guardar() -> void:
		vida = round(vida)

class Puerta:
	var abierta := true

func exportar(objeto: Object, campos: Array) -> Dictionary:
	if objeto.has_method("antes_de_guardar"):
		objeto.call("antes_de_guardar")
	var datos := {}
	for campo in campos:
		datos[campo] = objeto.get(campo)
	return datos

func importar(objeto: Object, datos: Dictionary) -> void:
	for campo in datos:
		if campo in objeto:
			objeto.set(campo, datos[campo])

func _ready():
	var j := Jugador.new()
	print(exportar(j, ["nombre", "vida"]))
	print(exportar(Puerta.new(), ["abierta"]))
	importar(j, {"nombre": "Bruno", "vida": 12.0, "campo_viejo": 1})
	print(j.nombre, " ", j.vida)`,
      pistas: ['objeto.get("vida") lee la propiedad por su nombre.', 'if campo in objeto: comprueba que exista antes de asignar con set().'],
      pruebas: [{ src: /has_method/, m: 'Comprueba el método con has_method()' }, { salida: true }],
    },
  },
  {
    id: 'proyecto-final', nivel: 3, t: 'Proyecto final: lluvia de meteoritos', min: 45, proyecto: true, meta: 'Un arcade completo con estados, oleadas, tweens, señales y récord guardado.',
    cuerpo: [
      R`Es el momento de juntarlo todo. Pilotas una nave que esquiva meteoritos. Cada segundo que sobrevives suma puntos, la lluvia se acelera y tu mejor marca queda guardada en disco.

Estas son las decisiones de diseño, y por qué:

- **Un enum** ~Estado~ con ~MENU~, ~JUGANDO~ y ~FIN~. Tres estados simples no necesitan clases.
- **El récord** se carga al inicio y solo se escribe cuando se supera.
- **La dificultad** se calcula a partir del tiempo, en una función sin efectos. Así se puede probar sola.
- **Las señales** avisan de cada cambio, y los textos solo escuchan.`,
      { c: R`extends Node

# Una función "pura": mismo dato, mismo resultado. Fácil de probar.
func intervalo(segundos: float) -> float:
	return clampf(remap(segundos, 0, 30, 0.9, 0.25), 0.25, 0.9)

func _ready():
	for s in [0, 10, 20, 30, 60]:
		print("A los %d s: un meteorito cada %.2f s" % [s, intervalo(s)])` },
      R`~remap()~ traslada un valor de un rango a otro: de 0 a 30 segundos pasa a 0.9 y 0.25. ~clampf()~ evita que se salga.

El script va en el nodo ~Juego~. Sus hijos son ~Nave~ (~Area2D~), ~Titulo~ y ~Puntaje~ (~Label~). La escena ~res://meteoro.tscn~ ya cae sola con la velocidad de su variable ~velocidad~ y se borra al salir por abajo.

Trabaja por partes y ejecuta después de cada una: primero el movimiento, luego los meteoritos, después el choque y al final el récord.`,
      { tabla: ['Paso', 'Qué construir', 'Prueba'], filas: [
        ['1', '~intervalo()~ y ~empezar()~', 'Espacio oculta el título'], ['2', 'Movimiento y puntaje', 'La nave no se sale y el número sube'], ['3', '~crear_meteoro()~ con ritmo', 'Caen cada vez más seguido'], ['4', 'Choque y ~terminar()~', 'Al chocar aparece el título'], ['5', 'Récord en disco', 'Sigue ahí al empezar otra partida'],
      ] },
      R`**¿Y después del curso?** Abre Godot y rehace este juego desde cero en el editor, con tus propios dibujos. Agrega sonido, un menú y una segunda pantalla. Terminar un juego pequeño enseña más que empezar diez grandes.`,
    ],
    quiz: [
      { q: '¿Por qué conviene que intervalo() no modifique ninguna variable del juego?', o: ['Se puede probar sola y siempre da lo mismo', 'Godot ejecuta esas funciones en paralelo', 'Así no aparece en la lista de funciones'], a: 0, e: 'Las funciones sin efectos secundarios son las más fáciles de probar y reutilizar.' },
    ],
    reto: {
      t: 'Lluvia de meteoritos', txt: R`Completa el juego:

- ~intervalo(segundos)~: igual que en el ejemplo.
- ~empezar()~: pone ~tiempo~ y ~espera~ en 0, el estado en ~JUGANDO~, centra la nave en ~(240, 230)~ y oculta ~Titulo~. Se llama al pulsar ~ui_accept~ en ~MENU~ o ~FIN~.
- **Jugando:** la nave se mueve en horizontal a ~260~, entre ~16~ y ~464~. ~tiempo~ avanza y ~Puntaje~ muestra los segundos enteros. Cada ~intervalo(tiempo)~ segundos se crea un meteorito.
- ~crear_meteoro()~: instancia la escena en una ~x~ al azar entre 20 y 460, con ~y = -20~, y la agrega como hija.
- ~terminar()~: se llama cuando la nave toca un área del grupo ~"meteoros"~. Pasa a ~FIN~, borra los meteoritos, actualiza ~record~ (entero) si se superó, lo guarda en ~RUTA~ y muestra ~Titulo~.`,
      base: R`extends Node2D

enum Estado { MENU, JUGANDO, FIN }

const METEORO := preload("res://meteoro.tscn")
const RUTA := "user://record.json"

var estado := Estado.MENU
var tiempo := 0.0
var espera := 0.0
var record := 0

@onready var nave: Area2D = $Nave
@onready var titulo: Label = $Titulo
@onready var puntaje: Label = $Puntaje

func _ready():
	titulo.text = "Pulsa espacio para jugar"
	# Conecta la señal area_entered de la nave

func _process(delta):
	match estado:
		Estado.JUGANDO:
			pass
		Estado.MENU, Estado.FIN:
			if Input.is_action_just_pressed("ui_accept"):
				empezar()

func intervalo(segundos: float) -> float:
	return 1.0

func empezar() -> void:
	pass

func crear_meteoro() -> void:
	pass

func terminar() -> void:
	pass
`,
      sol: R`extends Node2D

enum Estado { MENU, JUGANDO, FIN }

const METEORO := preload("res://meteoro.tscn")
const RUTA := "user://record.json"

var estado := Estado.MENU
var tiempo := 0.0
var espera := 0.0
var record := 0

@onready var nave: Area2D = $Nave
@onready var titulo: Label = $Titulo
@onready var puntaje: Label = $Puntaje

func _ready():
	titulo.text = "Pulsa espacio para jugar"
	nave.area_entered.connect(_on_nave_area_entered)
	if FileAccess.file_exists(RUTA):
		var datos = JSON.parse_string(FileAccess.get_file_as_string(RUTA))
		if datos is Dictionary:
			record = int(datos.get("record", 0))

func _process(delta):
	match estado:
		Estado.JUGANDO:
			jugar(delta)
		Estado.MENU, Estado.FIN:
			if Input.is_action_just_pressed("ui_accept"):
				empezar()

func jugar(delta: float) -> void:
	nave.position.x += Input.get_axis("ui_left", "ui_right") * 260 * delta
	nave.position.x = clampf(nave.position.x, 16, 464)
	tiempo += delta
	puntaje.text = str(int(tiempo))
	espera += delta
	if espera >= intervalo(tiempo):
		espera = 0.0
		crear_meteoro()

func intervalo(segundos: float) -> float:
	return clampf(remap(segundos, 0, 30, 0.9, 0.25), 0.25, 0.9)

func empezar() -> void:
	tiempo = 0.0
	espera = 0.0
	estado = Estado.JUGANDO
	nave.position = Vector2(240, 230)
	titulo.hide()

func crear_meteoro() -> void:
	var meteoro = METEORO.instantiate()
	meteoro.position = Vector2(randf_range(20, 460), -20)
	meteoro.velocidad = 110 + tiempo * 5
	add_child(meteoro)

func _on_nave_area_entered(area: Area2D) -> void:
	if estado == Estado.JUGANDO and area.is_in_group("meteoros"):
		terminar()

func terminar() -> void:
	estado = Estado.FIN
	get_tree().call_group("meteoros", "queue_free")
	if int(tiempo) > record:
		record = int(tiempo)
		var archivo := FileAccess.open(RUTA, FileAccess.WRITE)
		archivo.store_string(JSON.stringify({"record": record}))
		archivo.close()
	titulo.text = "%d s. Récord: %d s. Espacio para repetir" % [int(tiempo), record]
	titulo.show()
	titulo.scale = Vector2(0.6, 0.6)
	create_tween().set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT).tween_property(titulo, "scale", Vector2.ONE, 0.4)`,
      escena: { controles: true, noche: true, main: { t: 'Node2D', n: 'Juego', pos: [0, 0], kids: [{ t: 'Area2D', n: 'Nave', pos: [240, 230], size: [26, 28], look: 'nave' }, { t: 'Label', n: 'Titulo', pos: [90, 110], text: '' }, { t: 'Label', n: 'Puntaje', pos: [16, 10], text: '0' }] } },
      res: { 'res://meteoro.tscn': { t: 'Area2D', n: 'Meteoro', size: [28, 28], look: 'meteoro', groups: ['meteoros'], src: 'extends Area2D\nvar velocidad := 110.0\nfunc _process(d):\n\tposition.y += velocidad * d\n\trotation += d\n\tif position.y > 300:\n\t\tqueue_free()\n' } },
      azar: true,
      pistas: ['Empieza con empezar() y el movimiento. En el caso JUGANDO llama a una función tuya, jugar(delta), para que el match quede corto.', 'Para el ritmo: suma delta a espera y, cuando supere intervalo(tiempo), vuelve a 0 y llama a crear_meteoro().', 'Conecta el choque en _ready(): nave.area_entered.connect(_on_nave_area_entered).', 'Para borrar todos: get_tree().call_group("meteoros", "queue_free").'],
      pruebas: [
        { sim: 2, ver: 'is_equal_approx(intervalo(0), 0.9) and is_equal_approx(intervalo(30), 0.25) and is_equal_approx(intervalo(99), 0.25)', val: '[intervalo(0), intervalo(30), intervalo(99)]', m: 'intervalo() va de 0.9 a 0.25', det: 'Para 0, 30 y 99 segundos dio' },
        { sim: 10, teclas: { ui_accept: [[2, 5]] }, ver: 'estado == Estado.JUGANDO and not titulo.visible', val: '[Estado.find_key(estado), titulo.visible]', m: 'Espacio empieza la partida y oculta el título', det: 'Estado y título visible:' },
        { sim: 200, teclas: { ui_accept: [[2, 5]], ui_right: [[5, 200]] }, ver: 'abs(nave.position.x - 464) < 1', val: 'nave.position.x', m: 'La nave se mueve y respeta el borde', det: 'x =' },
        { sim: 130, teclas: { ui_accept: [[2, 5]] }, ver: 'puntaje.text == "2" or estado == Estado.FIN', val: 'puntaje.text', m: 'El puntaje muestra los segundos enteros', det: 'A los 2 segundos dice' },
        { sim: 118, teclas: { ui_accept: [[2, 5]] }, ver: 'get_tree().get_nodes_in_group("meteoros").size() == 2', val: 'get_tree().get_nodes_in_group("meteoros").size()', m: 'Los meteoritos salen al ritmo de intervalo()', det: 'Tras 1.9 segundos hay' },
        { sim: 10, teclas: { ui_accept: [[2, 5]] }, ver: '(func(): tiempo = 7.4; terminar(); return estado == Estado.FIN and titulo.visible and record == 7 and FileAccess.file_exists(RUTA)).call()', m: 'terminar() pasa a FIN, muestra el título y guarda el récord' },
        { sim: 10, teclas: { ui_accept: [[2, 5]] }, ver: '(func(): var m = METEORO.instantiate(); add_child(m); nave.area_entered.emit(m); return estado == Estado.FIN).call()', m: 'Chocar con un meteorito termina la partida' },
      ],
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
