// Nivel intermedio: nodos, movimiento, objetos, señales. Las escenas miden 480 × 270.
(function (root) {
  const R = String.raw, L = root.CURSO = root.CURSO || [];
  const jugador = { t: 'Node2D', n: 'Jugador', pos: [240, 135], size: [32, 32], look: 'robot' };
  const suelo = (x, y, w, h = 20) => ({ t: 'StaticBody2D', n: 'Suelo', pos: [x, y], size: [w, h], look: 'suelo' });
  const moneda = (x, y, src) => ({ t: 'Area2D', n: 'Moneda', pos: [x, y], size: [22, 22], look: 'moneda', groups: ['monedas'], src });
  const MON = 'extends Area2D\nvar valor := 10\n';
  L.push(
  {
    id: 'nodos', nivel: 2, t: 'Nodos y escenas', min: 14, meta: 'Entender el árbol de nodos y acceder a otros nodos desde el código.',
    cuerpo: [
      R`Todo en Godot es un **nodo**, y los nodos se organizan en un **árbol**: cada uno puede tener hijos. Un personaje suele ser un nodo principal con hijos: su imagen, su zona de choque, su etiqueta de nombre. Si el padre se mueve, los hijos van con él. Un árbol guardado en un archivo ~.tscn~ se llama **escena**.

Tu script controla el nodo al que está adjunto. En este escenario está puesto en ~Jugador~, un ~Node2D~: un nodo con ~position~, ~rotation~ y ~scale~. El origen (0, 0) es la esquina superior izquierda y **la Y crece hacia abajo**.`,
      { c: R`extends Node2D

func _ready():
	position = Vector2(120, 200)
	rotation_degrees = 15
	scale = Vector2(2, 2)
	print(name, " está en ", position)`, escena: { main: jugador } },
      { tabla: ['Propiedad', 'Tipo', 'Qué controla'], filas: [
        ['~position~', '~Vector2~', 'Dónde está, medido desde su **padre**'], ['~global_position~', '~Vector2~', 'Dónde está, medido desde el origen del mundo'], ['~rotation~', '~float~', 'Giro en radianes. ~rotation_degrees~ usa grados'], ['~scale~', '~Vector2~', 'Tamaño: 1 es normal, 2 es el doble'], ['~modulate~', '~Color~', 'Tinte y transparencia'], ['~visible~', '~bool~', 'Si se dibuja o no'],
      ] },
      R`Para llegar a un nodo hijo se usa ~$Nombre~. Es una forma corta de ~get_node("Nombre")~. Con ~get_parent()~ subes al padre. Aquí el jugador tiene un hijo ~Label~ llamado ~Etiqueta~:`,
      { c: R`extends Node2D

func _ready():
	$Etiqueta.text = "¡Hola!"
	$Etiqueta.modulate = Color.TOMATO
	print("Mi padre es ", get_parent().name)
	print("Tengo ", get_child_count(), " hijo")`, escena: { main: { ...jugador, kids: [{ t: 'Label', n: 'Etiqueta', pos: [-20, -46], text: '...' }] } } },
      R`Llegar a un nodo es como dar una dirección en un edificio: depende de dónde estés parado.`,
      { tabla: ['Escribes', 'Llega a'], filas: [
        ['~$Arma~', 'un hijo directo llamado Arma'], ['~$Arma/Filo~', 'un hijo de ese hijo'], ['~$"../Enemigo"~', 'un hermano: ~..~ sube al padre'], ['~get_parent()~', 'el padre'], ['~%Marcador~', 'un nodo marcado como «nombre único», esté donde esté'],
      ] },
      R`Si ese nodo no existe, ~$Nombre~ devuelve ~null~ y la línea que lo usa falla. Casi siempre es porque el nombre no coincide exactamente con el del árbol.

Al empezar el juego aún no conviene pedir hijos en la declaración de una variable, porque puede que no estén listos. ~@onready~ lo resuelve: espera al momento de ~_ready()~.`,
      { c: R`extends Node2D

@onready var etiqueta: Label = $Etiqueta

func _ready():
	etiqueta.text = "Lista"
	etiqueta.position.y -= 10`, escena: { main: { ...jugador, kids: [{ t: 'Label', n: 'Etiqueta', pos: [-20, -46], text: '...' }] } } },
      R`**En el editor de Godot:** crea una escena con un ~Node2D~, agrégale los hijos, selecciona el nodo principal y pulsa el icono de pergamino para adjuntarle un script. Puedes arrastrar un hijo hasta el código manteniendo Ctrl y Godot escribe la línea ~@onready~ por ti.`,
    ],
    quiz: [
      { q: 'En Godot 2D, ¿hacia dónde se mueve un nodo si sumas 50 a position.y?', o: ['Hacia arriba', 'Hacia abajo', 'Hacia la derecha'], a: 1, e: 'El origen está arriba a la izquierda, así que Y crece hacia abajo.' },
      { q: '¿Para qué sirve @onready?', o: ['Da valor a la variable cuando el nodo ya está listo', 'Ejecuta la función en cada fotograma del juego', 'Muestra la variable en el inspector del editor'], a: 0, e: 'Así $Hijo se busca cuando el árbol ya existe.' },
    ],
    reto: {
      t: 'Prepara la escena', txt: R`El script está en ~Jugador~, que tiene un hijo ~Label~ llamado ~Nombre~. En ~_ready()~:

- Coloca al jugador en ~(100, 180)~ y ponle una escala de ~(1.5, 1.5)~.
- Cambia el texto del hijo a ~"Aria"~.`,
      base: R`extends Node2D

func _ready():
	pass
`,
      sol: R`extends Node2D

@onready var nombre: Label = $Nombre

func _ready():
	position = Vector2(100, 180)
	scale = Vector2(1.5, 1.5)
	nombre.text = "Aria"`,
      escena: { main: { ...jugador, kids: [{ t: 'Label', n: 'Nombre', pos: [-18, -46], text: '???' }] } },
      pistas: ['position = Vector2(100, 180)', 'El texto del hijo se cambia con $Nombre.text = "Aria".'],
      pruebas: [{ sim: 2, ver: 'position == Vector2(100, 180)', val: 'position', m: 'El jugador está en (100, 180)', det: 'Está en' }, { sim: 2, ver: 'scale == Vector2(1.5, 1.5)', val: 'scale', m: 'La escala es (1.5, 1.5)', det: 'Es' }, { sim: 2, ver: 'get_node("Nombre").text == "Aria"', val: 'get_node("Nombre").text', m: 'La etiqueta dice Aria', det: 'Dice' }],
    },
  },
  {
    id: 'process', nivel: 2, t: 'El bucle del juego: _process y delta', min: 12, meta: 'Mover cosas de forma fluida e igual en cualquier computador.',
    cuerpo: [
      R`Un juego redibuja la pantalla muchas veces por segundo. Cada imagen es un **fotograma**. Godot llama a ~_process(delta)~ en cada uno, así que lo que pongas ahí ocurre sin parar.`,
      { c: R`extends Node2D

func _process(delta):
	rotation += 2 * delta`, escena: { main: jugador } },
      R`~delta~ son los segundos que pasaron desde el fotograma anterior, unos ~0.016~ a 60 fotogramas por segundo. Multiplicar por ~delta~ convierte «por fotograma» en «**por segundo**»: el juego va igual de rápido en un equipo lento que en uno rápido.

Sin ~delta~, ~position.x += 5~ avanza 300 píxeles por segundo a 60 FPS, pero 720 a 144 FPS. Con ~delta~, ~150 * delta~ siempre son 150 píxeles por segundo.`,
      { tabla: ['Equipo', 'delta', 'Cada fotograma avanza', 'En 1 segundo'], filas: [
        ['30 FPS', '0.033', '150 × 0.033 = 5 px', '30 × 5 = **150 px**'], ['60 FPS', '0.0167', '150 × 0.0167 = 2.5 px', '60 × 2.5 = **150 px**'], ['144 FPS', '0.0069', '150 × 0.0069 = 1.04 px', '144 × 1.04 = **150 px**'],
      ] },
      { c: R`extends Node2D

var velocidad := 150.0

func _process(delta):
	position.x += velocidad * delta
	if position.x > 500:
		position.x = -20`, escena: { main: { ...jugador, pos: [0, 135] } } },
      R`También puedes acumular ~delta~ para medir tiempo. Con ~sin()~ consigues un vaivén suave, perfecto para objetos que flotan.`,
      { c: R`extends Node2D

var tiempo := 0.0

func _process(delta):
	tiempo += delta
	position.y = 135 + sin(tiempo * 3) * 40
	$Etiqueta.text = "%.1f s" % tiempo`, escena: { main: { ...jugador, look: 'moneda', size: [40, 40], kids: [{ t: 'Label', n: 'Etiqueta', pos: [-16, -50], text: '' }] } } },
      R`Existe además ~_physics_process(delta)~, que se llama a un ritmo fijo de 60 veces por segundo. Se usa para lo que choca con otras cosas; lo verás con los personajes.`,
      { tabla: ['Función', 'Cuándo la llama Godot', 'Para qué'], filas: [
        ['~_ready()~', 'Una vez, al empezar', 'Preparar valores y conectar señales'], ['~_process(delta)~', 'En cada fotograma, ritmo variable', 'Movimientos simples, animación, textos'], ['~_physics_process(delta)~', '60 veces por segundo, ritmo fijo', 'Personajes y todo lo que choca'],
      ] },
      { ojo: R`Un ~print()~ dentro de ~_process()~ escribe unas 60 líneas por segundo. Úsalo solo un momento, para depurar. Y no crees ahí variables que deban recordarse: ~var tiempo := 0.0~ dentro de la función vuelve a cero en cada fotograma.` },
    ],
    quiz: [
      { q: '¿Para qué se multiplica la velocidad por delta?', o: ['Para que vaya igual de rápido con cualquier cantidad de FPS', 'Para que el objeto acelere poco a poco en cada segundo', 'Para que el movimiento solo ocurra una vez por segundo'], a: 0, e: 'delta compensa la duración de cada fotograma.' },
      { q: 'Si velocidad vale 200, ¿qué significa position.x += velocidad * delta?', o: ['200 píxeles por fotograma', '200 píxeles por segundo', '200 píxeles en total'], a: 1, e: 'Al sumar los delta de un segundo completo obtienes 1, así que avanza 200 píxeles.' },
    ],
    reto: {
      t: 'Patrulla', txt: R`Haz que el enemigo **patrulle** de lado a lado a ~120~ píxeles por segundo. Empieza en el centro hacia la derecha.

- Si pasa de ~x = 400~, se da la vuelta.
- Si baja de ~x = 80~, vuelve a la derecha.

Usa la variable ~direccion~, que vale ~1~ o ~-1~.`,
      base: R`extends Node2D

var velocidad := 120.0
var direccion := 1

func _process(delta):
	pass
`,
      sol: R`extends Node2D

var velocidad := 120.0
var direccion := 1

func _process(delta):
	position.x += velocidad * direccion * delta
	if position.x > 400:
		direccion = -1
	elif position.x < 80:
		direccion = 1`,
      escena: { main: { t: 'Node2D', n: 'Enemigo', pos: [240, 135], size: [32, 32], look: 'enemigo' } },
      pistas: ['Primero mueve: position.x += velocidad * direccion * delta', 'Después comprueba los límites y asigna direccion = -1 o direccion = 1.'],
      pruebas: [{ src: /\bdelta\b[\s\S]*\bdelta\b/, m: 'Multiplica por delta' }, { sim: 60, ver: 'abs(position.x - 360) < 6', val: 'position.x', m: 'Tras 1 segundo está cerca de x = 360', det: 'Está en x =' }, { sim: 120, ver: 'position.x < 395 and position.x > 280', val: 'position.x', m: 'Se da la vuelta al pasar de 400', det: 'A los 2 segundos está en x =' }, { sim: 300, ver: 'position.x > 70 and position.x < 250', val: 'position.x', m: 'También vuelve por la izquierda', det: 'A los 5 segundos está en x =' }],
    },
  },
  {
    id: 'entrada', nivel: 2, t: 'Leer el teclado', min: 12, meta: 'Mover un personaje con las flechas usando la clase Input.',
    cuerpo: [
      R`Godot no pregunta por teclas sueltas, sino por **acciones** con nombre, como ~"saltar"~. A cada acción le asignas teclas y botones en **Proyecto > Configuración del proyecto > Mapa de entrada**. Así el mismo código sirve para teclado y mando.

Ya vienen algunas listas: ~ui_left~, ~ui_right~, ~ui_up~, ~ui_down~ (flechas) y ~ui_accept~ (espacio o Enter). Ejecuta y usa las flechas o los botones bajo el escenario.`,
      { c: R`extends Node2D

var velocidad := 180.0

func _process(delta):
	if Input.is_action_pressed("ui_right"):
		position.x += velocidad * delta
	if Input.is_action_pressed("ui_left"):
		position.x -= velocidad * delta`, escena: { main: jugador, controles: true } },
      R`Hay dos preguntas distintas:

- ~is_action_pressed~: ¿está pulsada **ahora**? Para moverse.
- ~is_action_just_pressed~: ¿se pulsó **en este fotograma**? Para saltar, disparar o abrir menús, cosas que pasan una sola vez.

Para moverte en las cuatro direcciones, ~Input.get_vector()~ lo resume en una línea. Devuelve un vector con la dirección, y en diagonal no va más rápido.`,
      { tabla: ['Fotograma', 'La tecla', 'is_action_pressed', 'is_action_just_pressed'], filas: [
        ['1', 'suelta', 'false', 'false'], ['2', 'la pulsas', '**true**', '**true**'], ['3', 'sigue pulsada', '**true**', 'false'], ['4', 'sigue pulsada', '**true**', 'false'], ['5', 'la sueltas', 'false', 'false'],
      ] },
      { c: R`extends Node2D

var velocidad := 180.0

func _process(delta):
	var direccion := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
	position += direccion * velocidad * delta

	if Input.is_action_just_pressed("ui_accept"):
		modulate = Color(randf(), randf(), randf())
		print("¡Cambio de color!")`, escena: { main: jugador, controles: true } },
      R`Otra opción es la función ~_unhandled_input(event)~, que Godot llama solo cuando ocurre algo. Va bien para acciones puntuales, como pausar.`,
      { c: R`extends Node2D

func _unhandled_input(event):
	if event.is_action_pressed("ui_accept"):
		scale *= 1.2
		print("Escala: %.2f" % scale.x)`, escena: { main: jugador, controles: true } },
    ],
    quiz: [
      { q: 'Para saltar una sola vez por pulsación, ¿qué usas?', o: ['Input.is_action_pressed()', 'Input.is_action_just_pressed()', 'Input.get_vector()'], a: 1, e: 'just_pressed es verdadero solo en el fotograma en que empieza la pulsación.' },
      { q: '¿Qué ventaja tienen las acciones frente a las teclas?', o: ['Se pueden cambiar los controles sin tocar el código', 'Se leen más rápido que las teclas normales', 'Funcionan aunque la ventana del juego esté cerrada'], a: 0, e: 'El código pregunta por "saltar" y el mapa de entrada decide qué botón es.' },
    ],
    reto: {
      t: 'Nave con límites', txt: R`Mueve la nave en las cuatro direcciones a ~200~ píxeles por segundo con ~Input.get_vector()~, sin que salga de la pantalla:

- ~position.x~ entre ~20~ y ~460~
- ~position.y~ entre ~20~ y ~250~

Mientras ~ui_accept~ esté pulsado, el turbo **duplica** la velocidad.`,
      base: R`extends Node2D

var velocidad := 200.0

func _process(delta):
	pass
`,
      sol: R`extends Node2D

var velocidad := 200.0

func _process(delta):
	var direccion := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
	var actual := velocidad
	if Input.is_action_pressed("ui_accept"):
		actual *= 2
	position += direccion * actual * delta
	position.x = clamp(position.x, 20, 460)
	position.y = clamp(position.y, 20, 250)`,
      escena: { main: { ...jugador, n: 'Nave', look: 'nave' }, controles: true },
      pistas: ['Guarda la velocidad del fotograma en otra variable y duplícala solo si el turbo está pulsado.', 'Limita al final, después de mover: position.x = clamp(position.x, 20, 460).'],
      pruebas: [{ sim: 30, teclas: { ui_right: [[0, 30]] }, ver: 'abs(position.x - 340) < 5 and abs(position.y - 135) < 1', val: 'position', m: 'Avanza a 200 píxeles por segundo', det: 'Tras medio segundo a la derecha está en' }, { sim: 30, teclas: { ui_left: [[0, 30]], ui_accept: [[0, 30]] }, ver: 'abs(position.x - 40) < 8', val: 'position', m: 'El turbo duplica la velocidad', det: 'Tras medio segundo con turbo está en' }, { sim: 240, teclas: { ui_right: [[0, 240]], ui_down: [[0, 240]] }, ver: 'position.x <= 460.01 and position.y <= 250.01 and position.x > 450 and position.y > 240', val: 'position', m: 'No sale por la derecha ni por abajo', det: 'Terminó en' }, { sim: 240, teclas: { ui_left: [[0, 240]], ui_up: [[0, 240]] }, ver: 'position.x >= 19.99 and position.y >= 19.99 and position.x < 30 and position.y < 30', val: 'position', m: 'No sale por la izquierda ni por arriba', det: 'Terminó en' }],
    },
  },
  {
    id: 'vectores', nivel: 2, t: 'Vectores sin miedo', min: 14, meta: 'Usar Vector2 para posiciones, direcciones y distancias.',
    cuerpo: [
      R`Un ~Vector2~ es un par de números, ~x~ e ~y~. Según el uso significa una **posición** (dónde está algo), una **dirección** (hacia dónde) o una **velocidad** (hacia dónde y cuánto).

Se suman, se restan y se multiplican por un número. Restar dos posiciones, ~destino - origen~, da la flecha que va de una a otra.`,
      { tabla: ['Operación', 'Resultado', 'Significado'], filas: [
        ['~Vector2(3, 1) + Vector2(2, 4)~', '~(5.0, 5.0)~', 'Suma x con x, e y con y. Sirve para moverse'], ['~Vector2(3, 1) * 2~', '~(6.0, 2.0)~', 'Misma dirección, el doble de largo'], ['~-Vector2(3, 1)~', '~(-3.0, -1.0)~', 'La dirección contraria'], ['~Vector2(3, 4).length()~', '~5.0~', 'Cuánto mide la flecha'],
      ] },
      { c: R`extends Node

func _ready():
	var jugador := Vector2(100, 50)
	var cofre := Vector2(130, 90)

	print(cofre - jugador)
	print(jugador.distance_to(cofre))
	print(jugador.direction_to(cofre))
	print(Vector2.RIGHT, " ", Vector2.UP)` },
      R`~direction_to()~ entrega una flecha de **longitud 1**. Eso se llama vector **normalizado**, y es la clave del movimiento: multiplicado por una velocidad, siempre avanza lo mismo sin importar la dirección.

Compara: la diagonal ~(1, 1)~ mide 1.41, así que sin normalizar el personaje iría un 41 % más rápido en diagonal.`,
      { c: R`extends Node

func _ready():
	var diagonal := Vector2(1, 1)
	print("%.2f" % diagonal.length())
	print(diagonal.normalized())
	print("%.2f" % diagonal.normalized().length())` },
      R`Con eso ya puedes hacer que algo persiga a otro. ~move_toward()~ avanza hacia un punto sin pasarse. En este escenario, ~../Meta~ es un nodo hermano: los dos puntos suben al padre.`,
      { c: R`extends Node2D

var velocidad := 90.0

func _process(delta):
	var meta: Vector2 = $"../Meta".position
	position = position.move_toward(meta, velocidad * delta)
	look_at(meta)`, escena: { main: { ...jugador, pos: [60, 220], look: 'nave' }, world: [{ t: 'Node2D', n: 'Meta', pos: [400, 60], size: [24, 24], look: 'estrella' }] } },
      R`Y ~lerp()~ mezcla dos valores: ~a.lerp(b, 0.1)~ recorre el 10 % del camino que falta. Llamado en cada fotograma produce un frenado suave, ideal para cámaras.`,
      { c: R`extends Node2D

func _process(delta):
	var meta: Vector2 = $"../Meta".position
	position = position.lerp(meta, 3 * delta)`, escena: { main: { ...jugador, pos: [60, 220] }, world: [{ t: 'Node2D', n: 'Meta', pos: [400, 60], size: [24, 24], look: 'estrella' }] } },
      { ojo: R`No se puede sumar un número a un vector: ~position + 5~ es un error, porque Godot no sabe si va a x o a y. Escribe ~position.x += 5~ o ~position += Vector2(5, 0)~.` },
    ],
    quiz: [
      { q: '¿Qué hace normalized() con un vector?', o: ['Conserva la dirección y deja su longitud en 1', 'Redondea sus dos componentes al entero más cercano', 'Coloca el vector en el centro de la pantalla'], a: 0, e: 'Queda una dirección pura, lista para multiplicar por una velocidad.' },
      { q: '¿Qué vector va del enemigo hacia el jugador?', o: ['enemigo - jugador', 'jugador - enemigo', 'enemigo + jugador'], a: 1, e: 'Siempre destino menos origen.' },
    ],
    reto: {
      t: 'Enemigo con visión', txt: R`Programa al enemigo para que **persiga** al nodo ~../Objetivo~ con estas reglas:

- Si está a **más de 200** píxeles, no lo ve: se queda quieto.
- Si está a **40 o menos**, ya llegó: se detiene.
- En los demás casos avanza hacia él a ~100~ píxeles por segundo.`,
      base: R`extends Node2D

var velocidad := 100.0

func _process(delta):
	var objetivo: Vector2 = $"../Objetivo".position

`,
      sol: R`extends Node2D

var velocidad := 100.0

func _process(delta):
	var objetivo: Vector2 = $"../Objetivo".position
	var distancia := position.distance_to(objetivo)
	if distancia > 200 or distancia <= 40:
		return
	position += position.direction_to(objetivo) * velocidad * delta`,
      escena: { main: { t: 'Node2D', n: 'Enemigo', pos: [110, 200], size: [32, 32], look: 'enemigo' }, world: [{ t: 'Node2D', n: 'Objetivo', pos: [250, 100], size: [32, 32], look: 'robot' }] },
      pistas: ['Calcula la distancia con position.distance_to(objetivo).', 'La dirección es position.direction_to(objetivo). Multiplícala por velocidad * delta y súmala a position.'],
      pruebas: [{ sim: 30, ver: 'abs(position.distance_to(Vector2(110, 200)) - 50) < 4', val: 'position.distance_to(Vector2(110, 200))', m: 'Avanza a 100 píxeles por segundo', det: 'En medio segundo recorrió' }, { sim: 240, ver: 'abs(position.distance_to(Vector2(250, 100)) - 40) < 3', val: 'position.distance_to(Vector2(250, 100))', m: 'Se detiene a 40 píxeles del objetivo', det: 'Quedó a una distancia de' }, { src: /200/, m: 'Comprueba el alcance de visión (200)' }],
    },
  },
  {
    id: 'clases', nivel: 2, t: 'Clases y objetos', min: 15, meta: 'Crear tus propios tipos con datos y comportamiento.',
    cuerpo: [
      R`En el proyecto del duelo usaste diccionarios para describir personajes. Funciona, pero nada impide escribir mal una clave, y las funciones quedan sueltas. Una **clase** junta los datos y las acciones en un solo molde. Cada **objeto** creado con ese molde tiene sus propios valores.`,
      { c: R`extends Node

class Personaje:
	var nombre := ""
	var vida := 100

	func herir(dano: int) -> void:
		vida = max(vida - dano, 0)
		print(nombre, " queda con ", vida)

func _ready():
	var aria := Personaje.new()
	aria.nombre = "Aria"
	var orco := Personaje.new()
	orco.nombre = "Orco"

	aria.herir(30)
	orco.herir(120)` },
      { tabla: ['Palabra', 'Significa', 'En el ejemplo'], filas: [
        ['Clase', 'El molde', '~Personaje~'], ['Objeto o instancia', 'Algo concreto hecho con el molde', '~aria~ y ~orco~'], ['Propiedad', 'Un dato que guarda cada objeto', '~vida~'], ['Método', 'Una función que pertenece a la clase', '~herir()~'], ['~.~ (punto)', '«de este objeto»', '~aria.vida~: la vida **de** aria'],
      ] },
      R`~Personaje.new()~ fabrica un objeto. Para darle datos desde el principio existe el **constructor** ~_init()~, que se ejecuta al crear el objeto. Ahí, ~self.vida~ distingue la variable del objeto del parámetro con el mismo nombre.`,
      { c: R`extends Node

class Personaje:
	var nombre: String
	var vida: int

	func _init(p_nombre: String, p_vida: int = 100):
		nombre = p_nombre
		vida = p_vida

	func esta_vivo() -> bool:
		return vida > 0

	func _to_string() -> String:
		return "%s (%d)" % [nombre, vida]

func _ready():
	var grupo := [Personaje.new("Aria"), Personaje.new("Bruno", 0)]
	for p in grupo:
		print(p, " ¿vive? ", p.esta_vivo())` },
      R`~self~ significa «**yo mismo**»: el objeto en el que se está ejecutando el código. Dentro de ~herir()~, ~vida~ y ~self.vida~ son lo mismo, así que casi siempre se omite. Se necesita para entregarte a otro, por ejemplo ~arma.duenio = self~, o cuando un parámetro tiene el mismo nombre que la propiedad. En este curso se evita eso último con el prefijo ~p_~, de «parámetro».`,
      R`~_to_string()~ decide cómo se ve el objeto al imprimirlo.

En Godot, **cada archivo de script ya es una clase**. Todo lo que has escrito con ~extends~ lo es. Si le pones ~class_name~, podrás usarla por su nombre en todo el proyecto:`,
      { g: R`# Archivo personaje.gd
class_name Personaje
extends RefCounted

var nombre: String
var vida := 100

func herir(dano: int) -> void:
	vida = max(vida - dano, 0)

# En cualquier otro script del proyecto:
# var aria := Personaje.new()` },
      R`~RefCounted~ es la base para objetos que no son nodos: Godot los borra solo cuando nadie los usa. Los objetos, como las listas, se comparten: ~b = a~ hace que ambos nombres apunten al mismo.`,
    ],
    quiz: [
      { q: '¿Cuándo se ejecuta _init()?', o: ['Al crear el objeto con new()', 'Cuando el nodo entra en el árbol', 'Cada vez que se cambia una variable'], a: 0, e: '_init() es el constructor. _ready() es posterior y solo existe en los nodos.' },
      { q: 'Si creas dos objetos de la misma clase, ¿comparten la variable vida?', o: ['Sí, la clase guarda un único valor', 'No, cada objeto tiene la suya', 'Solo si se crean en la misma función'], a: 1, e: 'Cada objeto tiene su copia de las variables. Para compartir existe static, en el nivel avanzado.' },
    ],
    reto: {
      t: 'Cuenta de monedas', txt: R`Crea la clase ~Monedero~:

- Constructor ~_init(inicial: int = 0)~ que guarda la cantidad en ~monedas~.
- ~depositar(cantidad)~ suma. Ignora cantidades negativas.
- ~gastar(cantidad) -> bool~ resta y devuelve ~true~ si alcanza; si no, devuelve ~false~ sin cambiar nada.`,
      base: R`extends Node

class Monedero:
	var monedas: int


func _ready():
	var m := Monedero.new(20)
	m.depositar(15)
	m.depositar(-50)
	print(m.monedas)
	print(m.gastar(30), " ", m.gastar(30))
	print(m.monedas)
`,
      sol: R`extends Node

class Monedero:
	var monedas: int

	func _init(inicial: int = 0):
		monedas = inicial

	func depositar(cantidad: int) -> void:
		if cantidad > 0:
			monedas += cantidad

	func gastar(cantidad: int) -> bool:
		if cantidad > monedas:
			return false
		monedas -= cantidad
		return true

func _ready():
	var m := Monedero.new(20)
	m.depositar(15)
	m.depositar(-50)
	print(m.monedas)
	print(m.gastar(30), " ", m.gastar(30))
	print(m.monedas)`,
      pistas: ['Las funciones de la clase llevan un nivel de sangría más: están dentro de class Monedero.', 'En gastar, comprueba primero el caso en que no alcanza.'],
      pruebas: [{ salida: true }, { e: 'Monedero.new().monedas', v: '0', m: 'Sin datos, el monedero empieza en 0' }, { e: 'Monedero.new(10).gastar(10)', v: 'true', m: 'Se puede gastar justo todo' }],
    },
  },
  {
    id: 'herencia', nivel: 2, t: 'Herencia', min: 14, meta: 'Crear variantes de una clase sin repetir código.',
    cuerpo: [
      R`Un orco y un murciélago comparten casi todo: vida, nombre, recibir daño. La **herencia** permite escribir lo común una vez en una clase base, y en las clases hijas solo lo diferente. Ya la usabas: ~extends Node2D~ significa «soy un Node2D con cosas añadidas».`,
      { c: R`extends Node

class Enemigo:
	var vida := 50

	func herir(dano: int) -> void:
		vida -= dano

	func grito() -> String:
		return "..."

class Orco extends Enemigo:
	func grito() -> String:
		return "¡GRAAA!"

class Murcielago extends Enemigo:
	func _init():
		vida = 10

	func grito() -> String:
		return "¡iiiik!"

func _ready():
	for enemigo in [Orco.new(), Murcielago.new()]:
		enemigo.herir(5)
		print(enemigo.grito(), " vida: ", enemigo.vida)` },
      R`El bucle no pregunta qué clase de enemigo es: llama a ~grito()~ y cada uno responde a su manera. Eso se llama **polimorfismo**, y te ahorra montones de ~if~.

Cuando la hija quiere **ampliar** en vez de reemplazar, llama a la versión de la base con ~super~. En el constructor se escribe ~super(...)~. Ojo: si la hija tiene su propio ~_init()~, el de la base **no se ejecuta solo**, tienes que llamarlo tú.`,
      { c: R`extends Node

class Enemigo:
	var nombre: String
	var vida: int

	func _init(n: String, v: int):
		nombre = n
		vida = v

	func herir(dano: int) -> void:
		vida -= dano
		print(nombre, " pierde ", dano)

class Caballero extends Enemigo:
	var armadura := 4

	func _init():
		super("Caballero", 60)

	func herir(dano: int) -> void:
		super.herir(max(dano - armadura, 0))

func _ready():
	var c := Caballero.new()
	c.herir(10)
	print(c.vida)
	print(c is Enemigo, " ", c is Caballero)` },
      R`~is~ comprueba si un objeto pertenece a una clase o a alguna de sus hijas. Úsalo con moderación: si te ves escribiendo muchos ~if x is ...~, seguramente falta un método en la clase base.

Un consejo de diseño: en Godot, muchas veces es mejor **componer** (agregar nodos hijos que hacen una cosa) que heredar en cadenas largas.`,
      { tabla: ['Pregunta', 'Relación', 'Usa'], filas: [
        ['¿Un orco **es un** enemigo?', 'es un', 'Herencia: ~class Orco extends Enemigo~'], ['¿Un orco **tiene un** arma?', 'tiene un', 'Una variable: ~var arma: Arma~'],
      ] },
      R`Si la frase «es un» suena rara, no heredes. Un personaje no *es* una mochila, *tiene* una mochila.`,
    ],
    quiz: [
      { q: '¿Qué hace super.herir(5) dentro de una clase hija?', o: ['Ejecuta herir() tal como está en la clase base', 'Ejecuta herir() en todos los objetos de la clase', 'Ejecuta herir() con el quíntuple de daño'], a: 0, e: 'super da acceso a la versión de la clase de la que se hereda.' },
      { q: 'Si Orco hereda de Enemigo, ¿qué da orco is Enemigo?', o: ['true', 'false', 'Un error'], a: 0, e: 'Un orco también es un enemigo: is mira toda la cadena de herencia.' },
    ],
    reto: {
      t: 'Armería', txt: R`Con la clase base ~Arma~ ya escrita, crea dos hijas:

- ~Espada~: su daño es el de la base **más 5** (usa ~super~).
- ~Arco~: recibe ~nombre~, ~base~ y ~flechas~. Cada llamada a ~usar()~ gasta una flecha y devuelve el daño **doble** de la base. Sin flechas, devuelve ~0~.`,
      base: R`extends Node

class Arma:
	var nombre: String
	var base: int

	func _init(n: String, b: int):
		nombre = n
		base = b

	func usar() -> int:
		return base

# Escribe aquí las clases Espada y Arco


func _ready():
	var armas := [Arma.new("Palo", 3), Espada.new("Tizona", 12), Arco.new("Corto", 8, 1)]
	for arma in armas:
		print(arma.nombre, ": ", arma.usar(), " y ", arma.usar())
`,
      sol: R`extends Node

class Arma:
	var nombre: String
	var base: int

	func _init(n: String, b: int):
		nombre = n
		base = b

	func usar() -> int:
		return base

class Espada extends Arma:
	func usar() -> int:
		return super.usar() + 5

class Arco extends Arma:
	var flechas: int

	func _init(n: String, b: int, f: int):
		super(n, b)
		flechas = f

	func usar() -> int:
		if flechas <= 0:
			return 0
		flechas -= 1
		return base * 2

func _ready():
	var armas := [Arma.new("Palo", 3), Espada.new("Tizona", 12), Arco.new("Corto", 8, 1)]
	for arma in armas:
		print(arma.nombre, ": ", arma.usar(), " y ", arma.usar())`,
      pistas: ['class Espada extends Arma: solo necesita su propia versión de usar().', 'El constructor de Arco recibe tres datos y pasa los dos primeros con super(n, b).'],
      pruebas: [{ src: /super/, m: 'Usa super' }, { salida: true }, { e: 'Espada.new("x", 1) is Arma', v: 'true', m: 'Espada hereda de Arma' }, { e: 'Arco.new("x", 9, 0).usar()', v: '0', m: 'Un arco sin flechas hace 0' }],
    },
  },
  {
    id: 'propiedades', nivel: 2, t: 'Propiedades con set y get', min: 10, meta: 'Reaccionar automáticamente cuando cambia una variable.',
    cuerpo: [
      R`Cada vez que cambia la vida hay que limitarla, actualizar la barra y comprobar la derrota. Si lo haces a mano en cada lugar, tarde o temprano olvidas uno. Una variable puede llevar un ~set~: código que se ejecuta **siempre** que alguien le asigna un valor.`,
      { c: R`extends Node

var vida := 100:
	set(nueva):
		vida = clamp(nueva, 0, 100)
		print("Vida: ", vida)
		if vida == 0:
			print("¡Derrotado!")

func _ready():
	vida -= 30
	vida += 500
	vida -= 999` },
      { tabla: ['Línea', '¿Pasa por el set?'], filas: [
        ['~vida = 50~', 'Sí'], ['~vida -= 10~', 'Sí: lee, resta y asigna'], ['~jugador.vida = 50~, desde otro script', 'Sí'], ['~var vida := 100~, el valor inicial', 'No'], ['~vida = …~ dentro del propio ~set~', 'No, guarda directo'],
      ] },
      R`~nueva~ es el valor que quieren asignar. Dentro del ~set~, escribir ~vida = ...~ guarda directamente, sin volver a llamarse a sí mismo.

Con ~get~ controlas lo que se lee. Es útil para valores que se **calculan** a partir de otros y nunca se desactualizan:`,
      { c: R`extends Node

var vida := 40
var vida_maxima := 160

var porcentaje: float:
	get:
		return vida * 100.0 / vida_maxima

func _ready():
	print("%.0f %%" % porcentaje)
	vida = 120
	print("%.0f %%" % porcentaje)` },
      R`Un detalle: el valor inicial (~var vida := 100~) **no** pasa por el ~set~. Y un ~set~ debe ser rápido y previsible: limitar, avisar, actualizar. Nada de cálculos largos.`,
    ],
    quiz: [
      { q: '¿Cuándo se ejecuta el set de una variable?', o: ['Al asignarle un valor', 'Al leer su valor', 'Una vez por fotograma'], a: 0, e: 'También con +=, -= y similares, porque todos terminan en una asignación.' },
      { q: '¿Para qué sirve una propiedad que solo tiene get?', o: ['Para un valor que se calcula al leerlo', 'Para un valor que nadie puede leer', 'Para un valor que se guarda en el disco'], a: 0, e: 'Se calcula en el momento, así que siempre está al día.' },
    ],
    reto: {
      t: 'Nivel automático', txt: R`Un personaje gana experiencia y sube de nivel solo. Completa:

- ~experiencia~ con un ~set~ que nunca la deje por debajo de ~0~ y que, cuando el nivel cambie, muestre ~¡Nivel 2!~ (con el número nuevo).
- ~nivel~ con un ~get~: es ~1~ más un nivel por cada 100 puntos de experiencia (con 250 es nivel 3).`,
      base: R`extends Node

var experiencia := 0

var nivel: int:
	get:
		return 1

func _ready():
	experiencia += 60
	experiencia += 60
	experiencia += 200
	experiencia -= 900
	print(experiencia, " ", nivel)
`,
      sol: R`extends Node

var experiencia := 0:
	set(nueva):
		var antes := nivel
		experiencia = max(nueva, 0)
		if nivel > antes:
			print("¡Nivel %d!" % nivel)

var nivel: int:
	get:
		return 1 + experiencia / 100

func _ready():
	experiencia += 60
	experiencia += 60
	experiencia += 200
	experiencia -= 900
	print(experiencia, " ", nivel)`,
      pistas: ['nivel se calcula como 1 + experiencia / 100: la división entre enteros ya descarta el resto.', 'En el set, guarda el nivel anterior en una variable antes de cambiar la experiencia y compáralos. Avisa solo si subió.'],
      pruebas: [{ src: /\bset\s*\(/, m: 'experiencia tiene un set' }, { salida: true }, { e: 'nivel', v: '1', m: 'Con 0 de experiencia el nivel es 1' }],
    },
  },
  {
    id: 'enums', nivel: 2, t: 'Enums y máquina de estados', min: 14, meta: 'Organizar el comportamiento de un personaje en estados claros.',
    cuerpo: [
      R`Un personaje puede estar quieto, patrullando o atacando, pero nunca dos cosas a la vez. Guardarlo con varios ~bool~ (~esta_quieto~, ~esta_atacando~) permite combinaciones absurdas. Un **enum** define una lista cerrada de opciones con nombre.`,
      { c: R`extends Node

enum Estado { QUIETO, PATRULLA, ATAQUE }

var estado := Estado.QUIETO

func _ready():
	print(estado)                      # por dentro es un número
	estado = Estado.ATAQUE
	print(estado == Estado.ATAQUE)
	print(Estado.find_key(estado))     # el nombre, para depurar` },
      R`Con un enum y ~match~ construyes una **máquina de estados**: en cada fotograma solo se ejecuta el código del estado actual, y cada estado decide cuándo pasar a otro. Este guardia patrulla, persigue si te acercas y vuelve a su ruta si te alejas. Muévete con las flechas:`,
      { c: R`extends Node2D

enum Estado { PATRULLA, PERSECUCION }

var estado := Estado.PATRULLA
var direccion := 1

func _process(delta):
	var jugador: Vector2 = $"../Jugador".position
	var distancia := position.distance_to(jugador)

	match estado:
		Estado.PATRULLA:
			position.x += 60 * direccion * delta
			if position.x > 430: direccion = -1
			if position.x < 50: direccion = 1
			if distancia < 110:
				cambiar_a(Estado.PERSECUCION)
		Estado.PERSECUCION:
			position = position.move_toward(jugador, 85 * delta)
			if distancia > 170:
				cambiar_a(Estado.PATRULLA)

func cambiar_a(nuevo: Estado) -> void:
	estado = nuevo
	modulate = Color.TOMATO if estado == Estado.PERSECUCION else Color.WHITE
	print("Ahora: ", Estado.find_key(estado))`, escena: { controles: true, main: { t: 'Node2D', n: 'Guardia', pos: [80, 70], size: [32, 32], look: 'enemigo' }, world: [{ t: 'Node2D', n: 'Jugador', pos: [240, 230], size: [32, 32], look: 'robot', src: 'extends Node2D\nfunc _process(d):\n\tposition += Input.get_vector("ui_left","ui_right","ui_up","ui_down") * 150 * d\n\tposition = position.clamp(Vector2(16,16), Vector2(464,254))\n' }] } },
      R`Antes de programar una máquina de estados, dibújala en una tabla. Si una fila no está clara en el papel, tampoco lo estará en el código:`,
      { tabla: ['Estado actual', 'Si ocurre…', 'Pasa a'], filas: [
        ['PATRULLA', 'el jugador está a menos de 110 px', 'PERSECUCION'], ['PERSECUCION', 'el jugador está a más de 170 px', 'PATRULLA'],
      ] },
      R`Cambiar de estado siempre a través de una función, como ~cambiar_a()~, te da un único lugar para reproducir sonidos, cambiar animaciones o depurar. Fíjate en que la distancia para dejar de perseguir (170) es mayor que la de empezar (110): así el guardia no duda en el límite.`,
    ],
    quiz: [
      { q: '¿Qué ventaja tiene un enum frente a varios bool?', o: ['Garantiza que haya un solo estado a la vez', 'Permite guardar textos largos en cada estado', 'Hace que el código se ejecute más rápido'], a: 0, e: 'Con varios bool podrías estar quieto y atacando al mismo tiempo.' },
      { q: 'En enum E { A, B, C }, ¿cuánto vale E.C?', o: ['3', '2', '"C"'], a: 1, e: 'Los valores empiezan en 0. También puedes fijarlos: { A = 10, B = 20 }.' },
    ],
    reto: {
      t: 'Semáforo', txt: R`Completa ~siguiente(luz)~ para que el semáforo avance **VERDE → AMARILLO → ROJO → VERDE**, y ~segundos(luz)~ para que devuelva su duración: verde ~8~, amarillo ~2~, rojo ~6~.

Usa ~match~ con los valores del enum.`,
      base: R`extends Node

enum Luz { VERDE, AMARILLO, ROJO }

func siguiente(luz: Luz) -> Luz:
	return luz

func segundos(luz: Luz) -> int:
	return 0

func _ready():
	var luz := Luz.VERDE
	for i in 4:
		print(Luz.find_key(luz), " ", segundos(luz))
		luz = siguiente(luz)
`,
      sol: R`extends Node

enum Luz { VERDE, AMARILLO, ROJO }

func siguiente(luz: Luz) -> Luz:
	match luz:
		Luz.VERDE:
			return Luz.AMARILLO
		Luz.AMARILLO:
			return Luz.ROJO
	return Luz.VERDE

func segundos(luz: Luz) -> int:
	match luz:
		Luz.VERDE:
			return 8
		Luz.AMARILLO:
			return 2
	return 6

func _ready():
	var luz := Luz.VERDE
	for i in 4:
		print(Luz.find_key(luz), " ", segundos(luz))
		luz = siguiente(luz)`,
      pistas: ['En cada caso del match escribe return con la luz que sigue.', 'Deja un return final fuera del match para el último caso: así todas las rutas devuelven algo.'],
      pruebas: [{ src: /\bmatch\b/, m: 'Usa match' }, { salida: true }, { e: 'siguiente(Luz.ROJO) == Luz.VERDE', v: 'true' }, { e: 'segundos(Luz.ROJO)', v: '6' }],
    },
  },
  {
    id: 'senales', nivel: 2, t: 'Señales', min: 16, meta: 'Comunicar nodos sin que dependan unos de otros.',
    cuerpo: [
      R`Cuando el jugador recibe daño, la barra de vida, el sonido y la cámara deben reaccionar. Si el jugador llama a cada uno, queda atado a todos. Con una **señal** solo avisa: «me hirieron». Quien esté interesado se conecta y responde.

Son tres pasos: **declarar** (~signal~), **conectar** (~connect~) y **emitir** (~emit~).`,
      { c: R`extends Node

signal herido(vida_restante)

var vida := 100

func _ready():
	herido.connect(actualizar_barra)
	herido.connect(reproducir_sonido)
	recibir_golpe(30)
	recibir_golpe(45)

func recibir_golpe(dano: int) -> void:
	vida -= dano
	herido.emit(vida)

func actualizar_barra(cantidad: int) -> void:
	print("Barra de vida: ", cantidad)

func reproducir_sonido(_cantidad: int) -> void:
	print("♪ ¡ay!")` },
      { tabla: ['Paso', 'Código', 'Comparación'], filas: [
        ['Declarar', '~signal herido(vida_restante)~', 'Crear un canal de noticias'], ['Conectar', '~herido.connect(actualizar_barra)~', 'Suscribirse al canal'], ['Emitir', '~herido.emit(vida)~', 'Publicar la noticia: les llega a todos los suscritos'],
      ] },
      R`Al conectar se escribe el nombre de la función **sin paréntesis**: no la llamas, la entregas para que la señal la llame después. La función debe aceptar los datos que envía la señal. El guion bajo en ~_cantidad~ indica que a propósito no lo usas.

Los nodos de Godot ya traen señales: ~Button~ tiene ~pressed~, ~Timer~ tiene ~timeout~, ~Area2D~ tiene ~body_entered~ y ~area_entered~. Aquí un ~Timer~ avisa cada segundo:`,
      { c: R`extends Node2D

var cuenta := 5

func _ready():
	$Reloj.wait_time = 0.6
	$Reloj.timeout.connect(_on_reloj_timeout)
	$Reloj.start()

func _on_reloj_timeout() -> void:
	cuenta -= 1
	$Etiqueta.text = str(cuenta)
	if cuenta == 0:
		$Reloj.stop()
		$Etiqueta.text = "¡Ya!"`, escena: { main: { ...jugador, kids: [{ t: 'Label', n: 'Etiqueta', pos: [-8, -48], text: '5' }, { t: 'Timer', n: 'Reloj' }] } } },
      R`Una regla que evita enredos: **las llamadas bajan, las señales suben**. Un padre llama directamente a los métodos de sus hijos; un hijo avisa hacia arriba con señales.

Para respuestas de una línea puedes conectar una función anónima, y con ~bind()~ agregar datos extra:`,
      { c: R`extends Node

signal cofre_abierto(oro)

func _ready():
	cofre_abierto.connect(func(oro): print("Ganas ", oro, " monedas"))
	cofre_abierto.connect(registrar.bind("cofre del norte"))
	cofre_abierto.emit(50)

func registrar(oro: int, lugar: String) -> void:
	print("[registro] ", lugar, ": ", oro)` },
      R`**En el editor de Godot:** con un nodo seleccionado, la pestaña **Señales** (junto al Inspector) muestra las que tiene. Con doble clic la conectas y Godot crea la función con un nombre como ~_on_boton_pressed~.`,
      { ojo: R`Si una señal «no hace nada», revisa en este orden:

- ¿Se ejecutó ~connect()~ **antes** de emitir?
- ¿Se emite de verdad? Pon un ~print()~ justo antes de ~emit()~.
- ¿La función recibe **la misma cantidad** de datos que envía la señal?` },
    ],
    quiz: [
      { q: '¿Cuál de estas líneas conecta bien la señal?', o: ['herido.connect(actualizar())', 'herido.connect(actualizar)', 'herido.emit(actualizar)'], a: 1, e: 'Sin paréntesis: se entrega la función, no su resultado.' },
      { q: '¿Qué ventaja principal da usar señales?', o: ['Quien emite no necesita conocer a quien escucha', 'Quien emite recibe siempre una respuesta', 'Quien escucha se ejecuta antes de emitir'], a: 0, e: 'Puedes agregar o quitar oyentes sin tocar el código que emite.' },
    ],
    reto: {
      t: 'Puerta y palancas', txt: R`La clase ~Puerta~ se abre cuando se activan **todas** sus palancas. Completa:

- En ~Palanca~: una señal ~activada~ sin datos. ~activar()~ la emite, pero solo la **primera** vez.
- En ~Puerta~: ~agregar(palanca)~ suma una palanca pendiente y se conecta a su señal. Cuando no quede ninguna pendiente, emite ~abierta~.`,
      base: R`extends Node

class Palanca:
	signal activada
	var usada := false

	func activar() -> void:
		pass

class Puerta:
	signal abierta
	var pendientes := 0

	func agregar(palanca: Palanca) -> void:
		pass

func _ready():
	var puerta := Puerta.new()
	var a := Palanca.new()
	var b := Palanca.new()
	puerta.agregar(a)
	puerta.agregar(b)
	puerta.abierta.connect(func(): print("¡La puerta se abre!"))

	a.activar()
	a.activar()
	print("Faltan ", puerta.pendientes)
	b.activar()
`,
      sol: R`extends Node

class Palanca:
	signal activada
	var usada := false

	func activar() -> void:
		if usada:
			return
		usada = true
		activada.emit()

class Puerta:
	signal abierta
	var pendientes := 0

	func agregar(palanca: Palanca) -> void:
		pendientes += 1
		palanca.activada.connect(_on_palanca_activada)

	func _on_palanca_activada() -> void:
		pendientes -= 1
		if pendientes == 0:
			abierta.emit()

func _ready():
	var puerta := Puerta.new()
	var a := Palanca.new()
	var b := Palanca.new()
	puerta.agregar(a)
	puerta.agregar(b)
	puerta.abierta.connect(func(): print("¡La puerta se abre!"))

	a.activar()
	a.activar()
	print("Faltan ", puerta.pendientes)
	b.activar()`,
      pistas: ['En activar(): si ya fue usada, return. Si no, márcala y emite.', 'Escribe en Puerta una función _on_palanca_activada() y conéctala con palanca.activada.connect(...).'],
      pruebas: [{ src: /\.connect\s*\(\s*(self\.)?[a-z_]\w*[\s\S]*activada|activada\.connect/, m: 'Conecta la señal activada' }, { src: /activada\.emit|emit_signal/, m: 'Emite la señal activada' }, { salida: true }],
    },
  },
  {
    id: 'export', nivel: 2, t: 'Ajustar desde el editor con @export', min: 9, meta: 'Exponer variables en el inspector para no tocar el código.',
    cuerpo: [
      R`Ajustar la velocidad de un enemigo no debería obligarte a editar el script. Con ~@export~ la variable aparece en el **Inspector** de Godot. Cada copia del nodo puede tener su propio valor: un mismo script sirve para diez enemigos distintos.`,
      { c: R`extends Node2D

@export var velocidad := 120.0
@export var color := Color.SKY_BLUE
@export_range(0, 100, 5) var vida := 50
@export var nombre: String = "Robot"

func _ready():
	modulate = color
	print(nombre, " con ", vida, " de vida")

func _process(delta):
	position.x = wrapf(position.x + velocidad * delta, -20, 500)`, escena: { main: jugador } },
      R`Aquí no hay inspector, así que se usa el valor escrito en el código. En Godot verás un campo por cada variable, con el control adecuado: un deslizador para ~@export_range~, un selector para ~Color~.

Variantes útiles para tener a mano:`,
      { g: R`extends Node2D

enum Tipo { FUEGO, HIELO, RAYO }

@export_group("Movimiento")
@export var velocidad := 120.0
@export_range(0.0, 1.0, 0.05) var friccion := 0.2

@export_group("Combate")
@export var tipo: Tipo = Tipo.FUEGO             # lista desplegable
@export var escena_bala: PackedScene            # arrastra aquí un .tscn
@export var objetivo: Node2D                    # arrastra aquí un nodo
@export var botin: Array[String] = []           # lista editable
@export_multiline var descripcion := ""         # cuadro de texto grande
@export_file("*.json") var datos := ""          # selector de archivo` },
      R`~@export~ necesita saber el tipo, ya sea escrito (~: float~) o deducido con ~:=~. Un detalle que confunde: si cambias el valor en el inspector, **gana el inspector** sobre el del código.

Las anotaciones son palabras que empiezan con ~@~ y modifican lo que viene después. Ya conoces ~@onready~ y ~@export~. Otra es ~@tool~, que ejecuta el script dentro del propio editor.`,
      { tabla: ['Anotación', 'Cuándo recibe su valor', 'Úsala para'], filas: [
        ['~@export~', 'Antes de empezar, desde el inspector', 'Lo que quieras ajustar sin tocar código'], ['~@onready~', 'Justo antes de ~_ready()~', 'Guardar nodos hijos'], ['ninguna', 'Al crear el objeto', 'Todo lo demás'],
      ] },
    ],
    quiz: [
      { q: 'El código dice @export var vida := 50 y en el inspector pusiste 80. ¿Con cuánto empieza?', o: ['Con 50', 'Con 80', 'Con 130'], a: 1, e: 'El valor del inspector se guarda en la escena y reemplaza al del código.' },
      { q: '¿Para qué sirve @export var escena: PackedScene?', o: ['Para elegir en el inspector una escena .tscn', 'Para empaquetar el juego y poder publicarlo', 'Para enviar la escena actual a otro proyecto'], a: 0, e: 'Es la forma habitual de decirle a un cañón qué bala debe crear.' },
    ],
    reto: {
      t: 'Plataforma configurable', txt: R`Convierte esta plataforma en una pieza reutilizable. Declara con ~@export~:

- ~distancia~ (~float~, ~100.0~)
- ~duracion~ (~float~, ~2.0~)

Luego haz que oscile en horizontal alrededor de su posición inicial: ~x = inicio + sin(tiempo * TAU / duracion) * distancia~. Así completa un ciclo cada ~duracion~ segundos.`,
      base: R`extends Node2D

var inicio := 0.0
var tiempo := 0.0

func _ready():
	inicio = position.x

func _process(delta):
	pass
`,
      sol: R`extends Node2D

@export var distancia: float = 100.0
@export var duracion: float = 2.0

var inicio := 0.0
var tiempo := 0.0

func _ready():
	inicio = position.x

func _process(delta):
	tiempo += delta
	position.x = inicio + sin(tiempo * TAU / duracion) * distancia`,
      escena: { main: { t: 'Node2D', n: 'Plataforma', pos: [240, 170], size: [90, 18], look: 'suelo' } },
      pistas: ['@export var distancia: float = 100.0', 'En _process suma delta a tiempo y después calcula position.x con la fórmula.'],
      pruebas: [{ src: /@export[\w(), .]*\s+var\s+distancia/, m: 'Exporta distancia' }, { src: /@export[\w(), .]*\s+var\s+duracion/, m: 'Exporta duracion' }, { sim: 30, ver: 'abs(position.x - 340) < 3', val: 'position.x', m: 'A medio segundo llega al extremo derecho (340)', det: 'Está en x =' }, { sim: 90, ver: 'abs(position.x - 140) < 3', val: 'position.x', m: 'A 1.5 segundos llega al extremo izquierdo (140)', det: 'Está en x =' }],
    },
  },
  {
    id: 'plataformas', nivel: 2, t: 'Personaje de plataformas', min: 18, meta: 'Programar gravedad, salto y choques con CharacterBody2D.',
    cuerpo: [
      R`Cambiar ~position~ a mano atraviesa paredes. Para personajes que chocan existe ~CharacterBody2D~. Tú modificas su propiedad ~velocity~ (en píxeles por segundo) y ~move_and_slide()~ lo mueve, detecta los choques y lo hace deslizar por el suelo.

Todo esto va en ~_physics_process()~, que corre a ritmo fijo y mantiene la física estable.`,
      { c: R`extends CharacterBody2D

const GRAVEDAD := 900.0

func _physics_process(delta):
	velocity.y += GRAVEDAD * delta
	move_and_slide()

	if is_on_floor():
		modulate = Color.LIME_GREEN`, escena: { main: { t: 'CharacterBody2D', n: 'Jugador', pos: [240, 40], size: [32, 32], look: 'robot' }, world: [suelo(240, 250, 480, 40)] } },
      R`La gravedad **suma velocidad** poco a poco, por eso la caída acelera. ~velocity~ ya está en píxeles por segundo y ~move_and_slide()~ aplica ~delta~ por su cuenta: no lo multipliques otra vez al moverte. A la aceleración sí.

Para saltar, das de golpe una velocidad **hacia arriba**, que en Godot es negativa, y solo si está en el suelo.`,
      R`Mira cómo cambia ~velocity.y~ en un salto. La gravedad suma siempre la misma cantidad, y eso dibuja la curva:`,
      { tabla: ['Momento', 'velocity.y', 'El personaje'], filas: [
        ['Al saltar', '-380', 'sube rápido'], ['0.2 s después', '-200', 'sube más lento'], ['0.42 s después', 'casi 0', 'está en lo más alto'], ['0.6 s después', '160', 'baja'], ['Al tocar el suelo', '0', 'move_and_slide() lo detiene'],
      ] },
      { c: R`extends CharacterBody2D

const VELOCIDAD := 160.0
const SALTO := -380.0
const GRAVEDAD := 900.0

func _physics_process(delta):
	if not is_on_floor():
		velocity.y += GRAVEDAD * delta

	if Input.is_action_just_pressed("ui_accept") and is_on_floor():
		velocity.y = SALTO

	var direccion := Input.get_axis("ui_left", "ui_right")
	velocity.x = direccion * VELOCIDAD
	move_and_slide()`, escena: { controles: true, main: { t: 'CharacterBody2D', n: 'Jugador', pos: [60, 200], size: [32, 32], look: 'robot' }, world: [suelo(240, 255, 480, 30), suelo(210, 190, 90, 14), suelo(340, 130, 90, 14), { t: 'Node2D', n: 'Bandera', pos: [350, 108], size: [24, 30], look: 'estrella' }] } },
      R`~Input.get_axis()~ da ~-1~, ~0~ o ~1~ según la tecla. Dos mejoras que se notan mucho al jugar:

- **Aceleración:** en vez de asignar ~velocity.x~, acércala con ~move_toward(velocity.x, objetivo, ACELERACION * delta)~.
- **Salto variable:** si sueltas el botón mientras subes, corta la velocidad a la mitad. Pulsación corta, salto corto.

**En el editor de Godot:** un ~CharacterBody2D~ necesita un hijo ~CollisionShape2D~ con una forma, y el suelo suele ser un ~StaticBody2D~ o un ~TileMapLayer~. Al crear el script, la plantilla «CharacterBody2D: Basic Movement» trae una base muy parecida.`,
    ],
    quiz: [
      { q: '¿Por qué la velocidad de salto es negativa?', o: ['Porque la Y crece hacia abajo', 'Porque la gravedad se resta después', 'Porque el salto dura menos que la caída'], a: 0, e: 'Hacia arriba significa restar en Y.' },
      { q: '¿Qué hace is_on_floor()?', o: ['Indica si el último movimiento terminó sobre el suelo', 'Coloca al personaje sobre el suelo más cercano', 'Desactiva la gravedad hasta el próximo salto'], a: 0, e: 'Se actualiza cada vez que llamas a move_and_slide().' },
    ],
    reto: {
      t: 'Doble salto', txt: R`Agrega un **doble salto**: el personaje puede saltar desde el suelo y una vez más en el aire. Al tocar el suelo recupera los saltos.

Usa la variable ~saltos~, que cuenta cuántos lleva usados, y la constante ~SALTOS_MAXIMOS~.`,
      base: R`extends CharacterBody2D

const VELOCIDAD := 160.0
const SALTO := -330.0
const GRAVEDAD := 900.0
const SALTOS_MAXIMOS := 2

var saltos := 0

func _physics_process(delta):
	if not is_on_floor():
		velocity.y += GRAVEDAD * delta

	if Input.is_action_just_pressed("ui_accept") and is_on_floor():
		velocity.y = SALTO

	velocity.x = Input.get_axis("ui_left", "ui_right") * VELOCIDAD
	move_and_slide()
`,
      sol: R`extends CharacterBody2D

const VELOCIDAD := 160.0
const SALTO := -330.0
const GRAVEDAD := 900.0
const SALTOS_MAXIMOS := 2

var saltos := 0

func _physics_process(delta):
	if is_on_floor():
		saltos = 0
	else:
		velocity.y += GRAVEDAD * delta

	if Input.is_action_just_pressed("ui_accept") and saltos < SALTOS_MAXIMOS:
		velocity.y = SALTO
		saltos += 1

	velocity.x = Input.get_axis("ui_left", "ui_right") * VELOCIDAD
	move_and_slide()`,
      escena: { controles: true, main: { t: 'CharacterBody2D', n: 'Jugador', pos: [60, 223.9], size: [32, 32], look: 'robot' }, world: [suelo(240, 255, 480, 30), suelo(260, 130, 120, 14), { t: 'Node2D', n: 'Bandera', pos: [270, 108], size: [24, 30], look: 'estrella' }] },
      pistas: ['Si está en el suelo, saltos vuelve a 0.', 'La condición para saltar deja de ser is_on_floor() y pasa a ser saltos < SALTOS_MAXIMOS.'],
      pruebas: [{ sim: 24, teclas: { ui_accept: [[2, 6]] }, ver: 'position.y < 190', val: 'position.y', m: 'Salta desde el suelo', det: 'La altura (y) es' }, { sim: 44, teclas: { ui_accept: [[2, 6], [22, 26]] }, ver: 'position.y < 125', val: 'position.y', m: 'Salta otra vez en el aire', det: 'La altura (y) es' }, { sim: 60, teclas: { ui_accept: [[2, 6], [22, 26], [42, 46]] }, ver: 'velocity.y > 80', val: 'velocity.y', m: 'No permite un tercer salto', det: 'Tras la tercera pulsación, velocity.y es' }, { sim: 150, teclas: { ui_accept: [[2, 6], [22, 26], [130, 134]] }, ver: 'position.y < 195', val: 'position.y', m: 'Recupera los saltos al aterrizar', det: 'La altura (y) es' }],
    },
  },
  {
    id: 'instanciar', nivel: 2, t: 'Crear y borrar nodos', min: 15, meta: 'Generar monedas, balas y enemigos mientras se juega.',
    cuerpo: [
      R`Las balas no están en la escena desde el principio: se crean al disparar. Son tres pasos: **cargar** la escena guardada, hacer una **copia** con ~instantiate()~ y **agregarla** al árbol con ~add_child()~. Hasta que no está en el árbol, no se ve ni funciona.

En este escenario existe el archivo ~res://moneda.tscn~. ~res://~ es la carpeta de tu proyecto.`,
      { c: R`extends Node2D

const MONEDA := preload("res://moneda.tscn")

func _ready():
	for i in 6:
		var moneda = MONEDA.instantiate()
		moneda.position = Vector2(70 + i * 68, 60 + (i % 2) * 40)
		add_child(moneda)
	print("Hijos: ", get_child_count())`, escena: { main: { t: 'Node2D', n: 'Nivel', pos: [0, 0] } }, res: { 'res://moneda.tscn': moneda(0, 0) } },
      { tabla: ['Código', 'Qué hace', 'Comparación'], filas: [
        ['~preload("….tscn")~', 'Carga el archivo al abrir el script', 'Tener el plano'], ['~load("….tscn")~', 'Lo carga en ese momento. La ruta puede variar', 'Ir a buscar el plano'], ['~instantiate()~', 'Crea un nodo nuevo a partir de la escena', 'Construir la casa'], ['~add_child(nodo)~', 'Lo pone en el juego', 'Colocarla en el barrio'], ['~queue_free()~', 'Lo elimina', 'Demolerla'],
      ] },
      R`Para eliminar un nodo usa ~queue_free()~: lo borra al terminar el fotograma, cuando ya nadie lo está usando. No lo uses después: cualquier variable que lo guardara apunta a algo eliminado.

Los **grupos** son etiquetas. Con ~add_to_group("enemigos")~ marcas nodos, y luego los buscas o les das órdenes a todos a la vez, sin guardar una lista. Pulsa espacio:`,
      { c: R`extends Node2D

const ENEMIGO := preload("res://enemigo.tscn")

func _ready():
	for i in 5:
		var e = ENEMIGO.instantiate()
		e.position = Vector2(80 + i * 80, 130)
		e.add_to_group("enemigos")
		add_child(e)

func _process(_delta):
	if Input.is_action_just_pressed("ui_accept"):
		var vivos := get_tree().get_nodes_in_group("enemigos")
		if vivos.size() > 0:
			vivos.pick_random().queue_free()
			print("Quedan ", vivos.size() - 1)
		else:
			print("No queda ninguno")`, escena: { controles: true, main: { t: 'Node2D', n: 'Nivel', pos: [0, 0] } }, res: { 'res://enemigo.tscn': { t: 'Node2D', n: 'Enemigo', size: [32, 32], look: 'enemigo' } }, azar: true },
      R`Un ~Area2D~ detecta lo que entra en su zona sin bloquear el paso: es perfecto para objetos que se recogen. Avisa con ~body_entered~ (cuerpos como ~CharacterBody2D~) o ~area_entered~ (otras áreas).`,
      { c: R`extends Area2D

var puntos := 0

func _ready():
	area_entered.connect(_on_area_entered)

func _process(delta):
	position += Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down") * 180 * delta

func _on_area_entered(area: Area2D) -> void:
	if area.is_in_group("monedas"):
		area.queue_free()
		puntos += 10
		print("Puntos: ", puntos)`, escena: { controles: true, main: { t: 'Area2D', n: 'Jugador', pos: [60, 135], size: [32, 32], look: 'robot' }, world: [moneda(160, 135), moneda(240, 80), moneda(320, 190), moneda(410, 135)] } },
    ],
    quiz: [
      { q: 'Creaste un nodo con instantiate() y no se ve. ¿Qué falta casi siempre?', o: ['Llamar a add_child()', 'Llamar a queue_free()', 'Llamar a get_tree()'], a: 0, e: 'Un nodo que no está en el árbol existe en memoria, pero no se dibuja ni se procesa.' },
      { q: '¿Por qué se usa queue_free() y no se borra al instante?', o: ['Espera al final del fotograma, cuando es seguro', 'Guarda el nodo por si hace falta recuperarlo', 'Elimina también al padre del nodo de forma ordenada'], a: 0, e: 'Otros códigos del mismo fotograma aún podrían estar usándolo.' },
    ],
    reto: {
      t: 'Lluvia de disparos', txt: R`La nave dispara con ~ui_accept~. Completa ~disparar()~:

- Crea una copia de ~BALA~, colócala en la **posición de la nave** y agrégala al **padre** (~get_parent()~), no a la nave: así no se mueve con ella.
- Pon la bala en el grupo ~"balas"~.
- Como máximo puede haber **3 balas** a la vez. Si ya hay 3, no dispara.

Las balas suben y se borran solas al salir por arriba.`,
      base: R`extends Node2D

const BALA := preload("res://bala.tscn")

func _process(delta):
	position.x += Input.get_axis("ui_left", "ui_right") * 200 * delta
	if Input.is_action_just_pressed("ui_accept"):
		disparar()

func disparar() -> void:
	pass
`,
      sol: R`extends Node2D

const BALA := preload("res://bala.tscn")

func _process(delta):
	position.x += Input.get_axis("ui_left", "ui_right") * 200 * delta
	if Input.is_action_just_pressed("ui_accept"):
		disparar()

func disparar() -> void:
	if get_tree().get_nodes_in_group("balas").size() >= 3:
		return
	var bala = BALA.instantiate()
	bala.position = position
	bala.add_to_group("balas")
	get_parent().add_child(bala)`,
      escena: { controles: true, main: { t: 'Node2D', n: 'Nave', pos: [240, 235], size: [32, 32], look: 'nave' }, world: [] },
      res: { 'res://bala.tscn': { t: 'Node2D', n: 'Bala', size: [6, 14], look: 'bala', src: 'extends Node2D\nfunc _process(d):\n\tposition.y -= 160 * d\n\tif position.y < -20:\n\t\tqueue_free()\n' } },
      pistas: ['El orden habitual: instantiate(), position, add_to_group(), add_child().', 'Cuenta las que hay con get_tree().get_nodes_in_group("balas").size().'],
      pruebas: [{ sim: 10, teclas: { ui_accept: [[2, 5]] }, ver: 'get_tree().get_nodes_in_group("balas").size() == 1', val: 'get_tree().get_nodes_in_group("balas").size()', m: 'Un disparo crea una bala del grupo "balas"', det: 'Balas en el grupo:' }, { sim: 10, teclas: { ui_accept: [[2, 5]] }, ver: 'get_tree().get_nodes_in_group("balas").all(func(b): return b.get_parent() == get_parent() and abs(b.position.x - position.x) < 1)', m: 'La bala sale de la nave y es hija del padre' }, { sim: 60, teclas: { ui_accept: [[2, 5], [10, 13], [18, 21], [26, 29], [34, 37]] }, ver: 'get_tree().get_nodes_in_group("balas").size() == 3', val: 'get_tree().get_nodes_in_group("balas").size()', m: 'Nunca hay más de 3 balas', det: 'Balas en pantalla:' }, { sim: 160, teclas: { ui_accept: [[2, 5], [10, 13], [18, 21], [140, 143]] }, ver: 'get_tree().get_nodes_in_group("balas").size() == 1', val: 'get_tree().get_nodes_in_group("balas").size()', m: 'Cuando las balas salen, se puede volver a disparar', det: 'Balas en pantalla:' }],
    },
  },
  {
    id: 'proyecto-monedas', nivel: 2, t: 'Proyecto: carrera de monedas', min: 30, proyecto: true, meta: 'Construir un juego completo con movimiento, señales, tiempo y puntaje.',
    cuerpo: [
      R`Ahora un juego de verdad, de principio a fin. El jugador recoge monedas antes de que se acabe el tiempo. Cada moneda que toma aparece en otro lugar.

Las piezas ya las conoces:

- **Movimiento:** ~Input.get_vector()~ y ~delta~.
- **Recoger:** ~area_entered~ en un ~Area2D~.
- **Tiempo:** una variable que baja con ~delta~, o un ~Timer~.
- **Avisos:** señales ~puntos_cambiaron~ y ~juego_terminado~.
- **Textos:** dos etiquetas de la escena.

Una idea nueva: en vez de borrar la moneda y crear otra, puedes **moverla** a un sitio al azar. Es más simple y más barato.`,
      { c: R`extends Node2D

func lugar_al_azar() -> Vector2:
	return Vector2(randf_range(30, 450), randf_range(60, 240))

func _ready():
	$"../Moneda".position = lugar_al_azar()
	print($"../Moneda".position.round())`, escena: { main: jugador, world: [moneda(0, 0)] }, azar: true },
      R`Usa un ~bool~ como ~jugando~ para detener todo cuando termine el tiempo. Un ~return~ al inicio de ~_process()~ basta.

Cuando lo tengas, algunas ideas para ampliarlo: monedas que dan segundos extra, un enemigo que persigue, velocidad que aumenta con el puntaje.`,
      { tabla: ['Paso', 'Qué construir', 'Prueba'], filas: [
        ['1', 'Movimiento', 'El robot se mueve con las flechas'], ['2', 'Tiempo', 'El reloj baja y se detiene en 0'], ['3', 'Monedas', 'Al tocarla cambia de lugar'], ['4', 'Marcador', 'El texto sube con cada moneda'],
      ] },
    ],
    quiz: [
      { q: '¿Cuál es una buena forma de detener el juego al acabar el tiempo?', o: ['Salir de _process() con return si jugando es false', 'Borrar todas las funciones del script con queue_free()', 'Dividir la velocidad entre cero para que no se mueva'], a: 0, e: 'Una bandera comprobada al inicio deja el resto del código intacto.' },
    ],
    reto: {
      t: 'Carrera de monedas', txt: R`Completa el juego:

- El jugador se mueve a ~200~ píxeles por segundo mientras ~jugando~ sea ~true~.
- ~tiempo~ empieza en ~10.0~ y baja. Al llegar a ~0~ se queda en 0, ~jugando~ pasa a ~false~ y se emite ~juego_terminado~ con los puntos.
- Al tocar un nodo del grupo ~"monedas"~, suma ~1~ a ~puntos~, emite ~puntos_cambiaron~ con el total y mueve la moneda con ~lugar_al_azar()~.
- ~$"../Marcador"~ muestra ~Puntos: 3~ cada vez que cambian.`,
      base: R`extends Area2D

signal puntos_cambiaron(total)
signal juego_terminado(total)

var puntos := 0
var tiempo := 10.0
var jugando := true

func _ready():
	area_entered.connect(_on_area_entered)
	# Conecta aquí puntos_cambiaron con el marcador

func _process(delta):
	pass

func _on_area_entered(area: Area2D) -> void:
	pass

func lugar_al_azar() -> Vector2:
	return Vector2(randf_range(30, 450), randf_range(60, 240))
`,
      sol: R`extends Area2D

signal puntos_cambiaron(total)
signal juego_terminado(total)

var puntos := 0
var tiempo := 10.0
var jugando := true

func _ready():
	area_entered.connect(_on_area_entered)
	puntos_cambiaron.connect(_on_puntos_cambiaron)
	juego_terminado.connect(func(total): $"../Reloj".text = "¡Fin! Lograste %d" % total)

func _process(delta):
	if not jugando:
		return
	position += Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down") * 200 * delta
	tiempo = max(tiempo - delta, 0.0)
	$"../Reloj".text = "%.1f" % tiempo
	if tiempo == 0.0:
		jugando = false
		juego_terminado.emit(puntos)

func _on_area_entered(area: Area2D) -> void:
	if jugando and area.is_in_group("monedas"):
		puntos += 1
		puntos_cambiaron.emit(puntos)
		area.position = lugar_al_azar()

func _on_puntos_cambiaron(total: int) -> void:
	$"../Marcador".text = "Puntos: %d" % total

func lugar_al_azar() -> Vector2:
	return Vector2(randf_range(30, 450), randf_range(60, 240))`,
      escena: { controles: true, main: { t: 'Area2D', n: 'Jugador', pos: [60, 150], size: [32, 32], look: 'robot' }, world: [moneda(200, 150), { t: 'Label', n: 'Marcador', pos: [14, 10], text: 'Puntos: 0' }, { t: 'Label', n: 'Reloj', pos: [330, 10], text: '10.0' }] },
      pistas: ['Empieza por el movimiento y pruébalo. Luego el tiempo. Deja las monedas para el final.', 'tiempo = max(tiempo - delta, 0.0) evita que baje de cero.', 'El marcador: puntos_cambiaron.connect(func(total): $"../Marcador".text = "Puntos: %d" % total)'],
      pruebas: [{ sim: 30, teclas: { ui_down: [[0, 30]] }, ver: 'abs(position.y - 250) < 6', val: 'position.y', m: 'El jugador se mueve a 200 píxeles por segundo', det: 'Tras medio segundo hacia abajo, y =' }, { sim: 50, teclas: { ui_right: [[0, 50]] }, ver: 'puntos >= 1', val: 'puntos', m: 'Tocar la moneda suma puntos', det: 'Puntos:' }, { sim: 50, teclas: { ui_right: [[0, 50]] }, ver: 'get_node("../Marcador").text == "Puntos: %d" % puntos and puntos > 0', val: 'get_node("../Marcador").text', m: 'El marcador muestra el total', det: 'Dice:' }, { sim: 50, teclas: { ui_right: [[0, 50]] }, ver: 'get_node("../Moneda").position != Vector2(200, 150)', m: 'La moneda cambia de lugar' }, { sim: 620, ver: 'tiempo == 0.0 and not jugando', val: 'tiempo', m: 'A los 10 segundos termina el juego', det: 'tiempo vale' }, { sim: 660, teclas: { ui_right: [[625, 660]] }, ver: 'position.x == 60', val: 'position.x', m: 'Al terminar, el jugador ya no se mueve', det: 'x =' }],
    },
  });
  void MON;
})(typeof window !== 'undefined' ? window : globalThis);
