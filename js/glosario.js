// Glosario: signos del lenguaje y palabras que se usan en el curso.
// SIGNOS: grupo y filas [signo, cómo se lee, para qué sirve, ejemplo]. PALABRAS: [palabra, significado, lección].
(function (root) {
  root.SIGNOS = [
    { t: 'Guardar valores', n: [
      ['=', 'guarda', 'Mete el valor de la derecha en la variable de la izquierda.', 'vida = 100'],
      [':=', 'crea y deduce el tipo', 'Solo al crear una variable: le da valor y fija su tipo según ese valor.', 'var vida := 100'],
      [':', 'es de tipo', 'Después de un nombre, indica su tipo.', 'var vida: int'],
      ['+=  -=  *=  /=', 'suma y guarda, resta y guarda…', 'Calcula con el valor actual y lo reemplaza.', 'oro += 5']] },
    { t: 'Calcular', n: [
      ['+', 'más', 'Suma números, une textos o junta listas.', '2 + 3'], ['-', 'menos', 'Resta. Delante de un valor, le cambia el signo.', '-velocidad'], ['*', 'por', 'Multiplica.', 'precio * 3'],
      ['/', 'entre', 'Divide. Con dos enteros, el resultado es entero.', '7 / 2.0'], ['%', 'resto de', 'Lo que sobra al dividir. Después de un texto, rellena sus marcas.', '7 % 2'], ['**', 'elevado a', 'Potencia.', '2 ** 5']] },
    { t: 'Comparar y combinar', n: [
      ['==', 'es igual a', 'Pregunta si dos valores son iguales. No cambia nada.', 'vida == 0'], ['!=', 'es distinto de', 'Lo contrario de ==.', 'nombre != ""'], ['<  >', 'menor que, mayor que', 'La punta señala al más pequeño.', 'vida < 30'], ['<=  >=', 'menor o igual, mayor o igual', 'Incluye el número del límite.', 'nivel >= 5'],
      ['and', 'y', 'Se cumplen las dos condiciones. También se escribe &&.', 'a > 0 and b > 0'], ['or', 'o', 'Se cumple al menos una. También se escribe ||.', 'a > 0 or b > 0'], ['not', 'no', 'Invierte la respuesta. También se escribe !.', 'not esta_vivo'], ['in', 'está en', 'Busca un valor dentro de una lista, un texto o las claves de un diccionario.', '"llave" in mochila']] },
    { t: 'Agrupar', n: [
      ['( )', 'paréntesis', 'Llaman a una función con sus datos, o deciden qué se calcula primero.', 'curar(20)'], ['[ ]', 'corchetes', 'Crean una lista, o piden un elemento por posición o clave.', 'lista[0]'], ['{ }', 'llaves', 'Crean un diccionario o un enum.', '{"oro": 5}'], ['" "', 'comillas', 'Encierran un texto. Las simples hacen lo mismo.', '"Hola"'], [',', 'coma', 'Separa datos, elementos o parámetros.', 'Vector2(3, 4)'], ['Tab', 'sangría', 'Indica qué líneas están dentro de un bloque.', '\tprint("dentro")']] },
    { t: 'Conectar partes', n: [
      ['.', 'de', 'Accede a algo que pertenece a un objeto.', 'aria.vida'], [':', 'hace lo siguiente', 'Al final de una línea, abre un bloque.', 'if vida > 0:'], ['->', 'devuelve', 'Indica el tipo de la respuesta de una función.', 'func sumar() -> int:'], ['..', 'subir al padre', 'En una ruta de nodos. En un patrón de match significa «y lo que siga».', '$"../Enemigo"'], ['...', 'todos los que vengan', 'El parámetro recibe cualquier cantidad de datos.', 'func f(...datos):']] },
    { t: 'Signos de Godot', n: [
      ['#', 'comentario', 'Godot ignora el resto de la línea.', '# nota para mí'], ['$', 'el nodo', 'Busca un nodo hijo por su nombre.', '$Sprite2D'], ['%Nombre', 'el nodo único', 'Busca un nodo marcado con nombre único en la escena.', '%Marcador'], ['@', 'anotación', 'Da una instrucción especial sobre la línea.', '@export var vida := 5'], ['_', 'guion bajo', 'Solo, es el comodín de match. Al inicio de un nombre: lo llama Godot, o no se usa.', 'func _ready():'], ['\\', 'barra invertida', 'En un texto, hace especial al signo siguiente: \\n es un salto de línea.', '"uno\\ndos"'], ['&"…"  ^"…"', 'nombre y ruta', 'Textos optimizados que Godot usa por dentro. Puedes tratarlos como un texto normal.', '&"saltar"']] },
  ];
  root.PALABRAS = [
    ['Ámbito', 'La zona del código donde existe una variable. Fuera de ella no se puede usar.', 'variables'],
    ['Argumento', 'El valor real que envías al llamar una función. En curar(20), el argumento es 20.', 'funciones'],
    ['Array', 'Lista de valores en orden. Se llega a cada uno por su posición, desde 0.', 'arrays'],
    ['Asignar', 'Guardar un valor en una variable con el signo =.', 'variables'],
    ['Autoload', 'Nodo que Godot carga al inicio y que sigue vivo al cambiar de escena.', 'eventos'],
    ['Bloque', 'Grupo de líneas con la misma sangría que pertenecen a la línea de arriba.', 'hola'],
    ['bool', 'Tipo que solo tiene dos valores: true y false.', 'tipos'],
    ['Bucle', 'Código que se repite, con for o con while.', 'for'],
    ['Callable', 'Una función guardada como si fuera un valor. Se ejecuta con .call().', 'lambdas'],
    ['Clase', 'Molde que define qué datos y qué acciones tendrán los objetos.', 'clases'],
    ['Condición', 'Pregunta cuya respuesta es verdadera o falsa.', 'operadores'],
    ['Constante', 'Valor con nombre que no puede cambiar. Se crea con const.', 'variables'],
    ['Constructor', 'La función _init(), que se ejecuta al crear un objeto con new().', 'clases'],
    ['Corrutina', 'Función que puede hacer una pausa con await y continuar después.', 'await'],
    ['Declarar', 'Crear una variable, función o señal escribiendo su nombre por primera vez.', 'variables'],
    ['delta', 'Segundos que pasaron desde el fotograma anterior.', 'process'],
    ['Depurar', 'Buscar y corregir errores. En inglés, debug.', 'errores'],
    ['Diccionario', 'Conjunto de parejas de clave y valor.', 'diccionarios'],
    ['Emitir', 'Hacer que una señal avise a todos los que están conectados.', 'senales'],
    ['Enum', 'Lista cerrada de opciones con nombre.', 'enums'],
    ['Escena', 'Árbol de nodos guardado en un archivo .tscn que se puede reutilizar.', 'nodos'],
    ['float', 'Tipo para números con decimales.', 'tipos'],
    ['Fotograma', 'Cada imagen que dibuja el juego. En inglés, frame.', 'process'],
    ['Función', 'Bloque de código con nombre que puedes ejecutar cuando quieras.', 'funciones'],
    ['Herencia', 'Crear una clase a partir de otra, con todo lo que esta ya tiene.', 'herencia'],
    ['Índice', 'La posición de un elemento en una lista o un texto. Empieza en 0.', 'arrays'],
    ['Inspector', 'Panel de Godot donde se editan las propiedades del nodo seleccionado.', 'export'],
    ['Instancia', 'Un objeto concreto creado con una clase, o la copia de una escena.', 'clases'],
    ['int', 'Tipo para números enteros.', 'tipos'],
    ['Lambda', 'Función sin nombre, escrita donde se necesita.', 'lambdas'],
    ['Método', 'Función que pertenece a una clase o a un tipo. Se llama con un punto.', 'clases'],
    ['Nodo', 'Pieza básica de Godot: una imagen, un sonido, un botón, un personaje.', 'nodos'],
    ['Normalizar', 'Dejar un vector con longitud 1 sin cambiar su dirección.', 'vectores'],
    ['null', 'Ausencia de valor: «nada».', 'errores'],
    ['Operando', 'Cada uno de los valores con los que trabaja un operador.', 'calculos'],
    ['Parámetro', 'El hueco con nombre que declara una función para recibir un dato.', 'funciones'],
    ['Polimorfismo', 'Llamar a la misma función en objetos distintos y que cada uno responda a su manera.', 'herencia'],
    ['Propiedad', 'Variable que pertenece a un objeto, como position.', 'propiedades'],
    ['Recurso', 'Archivo de datos que Godot puede cargar y compartir. En inglés, Resource.', 'recursos'],
    ['Sangría', 'Espacio al inicio de la línea, hecho con Tab.', 'hola'],
    ['Script', 'Archivo de código. Se adjunta a un nodo para darle comportamiento.', 'hola'],
    ['Señal', 'Aviso que emite un objeto y al que otros se pueden conectar.', 'senales'],
    ['String', 'Tipo para textos.', 'tipos'],
    ['Tipo', 'La clase de dato que guarda una variable: número, texto, lista…', 'tipos'],
    ['Tween', 'Animación hecha por código que lleva una propiedad de un valor a otro.', 'tweens'],
    ['Variable', 'Caja con nombre donde guardas un dato que puede cambiar.', 'variables'],
    ['Vector2', 'Par de números, x e y. Sirve para posiciones, direcciones y velocidades.', 'vectores'],
    ['void', 'Indica que una función no devuelve ningún valor.', 'funciones'],
  ];
})(typeof window !== 'undefined' ? window : globalThis);
