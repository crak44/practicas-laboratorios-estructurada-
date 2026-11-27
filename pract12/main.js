const fs = require('fs');
const path = require('path');
const readline = require('readline');

const RUTA = path.join(__dirname, 'datos', 'productos.json');

function asegurarArchivo() {
  const dir = path.dirname(RUTA);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(RUTA)) fs.writeFileSync(RUTA, '[]', 'utf-8');
}

function leerDatos() {
  asegurarArchivo();
  try {
    return JSON.parse(fs.readFileSync(RUTA, 'utf-8'));
  } catch {
    return [];
  }
}

function guardarDatos(datos) {
  asegurarArchivo();
  fs.writeFileSync(RUTA, JSON.stringify(datos, null, 2), 'utf-8');
}

function pregunta(rl, texto) {
  return new Promise((resolve) => rl.question(texto, resolve));
}

async function insertar(rl) {
  console.log('\n── NUEVO PRODUCTO ──');

  const nombre = (await pregunta(rl, 'Nombre: ')).trim();
  const categoria = (await pregunta(rl, 'Categoría: ')).trim();
  const precioTexto = (await pregunta(rl, 'Precio: ')).trim();
  const codigo = (await pregunta(rl, 'Código (único): ')).trim();

  if (!nombre || !categoria || !precioTexto || !codigo) {
    console.log('❌ Todos los campos son obligatorios.');
    return;
  }

  const precio = Number(precioTexto);
  if (isNaN(precio) || precio < 0) {
    console.log('❌ El precio debe ser un número válido.');
    return;
  }

  const datos = leerDatos();

  const existe = datos.some(
    (p) => p.codigo.toLowerCase() === codigo.toLowerCase()
  );
  if (existe) {
    console.log(`❌ Ya existe un producto con el código "${codigo}".`);
    return;
  }

  datos.push({ nombre, categoria, precio, codigo });
  guardarDatos(datos);

  console.log('✅ Producto insertado correctamente.');
}

function mostrar() {
  const datos = leerDatos();

  if (datos.length === 0) {
    console.log('\n📭 No hay productos registrados.');
    return;
  }

  console.log('\n📋 LISTA DE PRODUCTOS');
  console.log('─'.repeat(65));
  datos.forEach((p, i) => {
    console.log(
      `${i + 1}. ${p.nombre} | ${p.categoria} | $${p.precio} | Código: ${p.codigo}`
    );
  });
  console.log('─'.repeat(65));
  console.log(`Total: ${datos.length} producto(s).`);
}

async function actualizar(rl) {
  const datos = leerDatos();

  if (datos.length === 0) {
    console.log('\n📭 No hay productos para actualizar.');
    return;
  }

  console.log('\n── ACTUALIZAR PRODUCTO ──');
  const codigo = (await pregunta(rl, 'Código del producto a actualizar: ')).trim();

  const indice = datos.findIndex(
    (p) => p.codigo.toLowerCase() === codigo.toLowerCase()
  );

  if (indice === -1) {
    console.log(`❌ No se encontró un producto con el código "${codigo}".`);
    return;
  }

  const actual = datos[indice];
  console.log(
    `Actual: ${actual.nombre} | ${actual.categoria} | $${actual.precio} | ${actual.codigo}`
  );
  console.log('(Deja vacío para conservar el valor actual)');

  const nombre =
    (await pregunta(rl, `Nuevo nombre (${actual.nombre}): `)).trim() || actual.nombre;
  const categoria =
    (await pregunta(rl, `Nueva categoría (${actual.categoria}): `)).trim() ||
    actual.categoria;

  const precioTexto = (
    await pregunta(rl, `Nuevo precio (${actual.precio}): `)
  ).trim();
  const nuevoCodigo =
    (await pregunta(rl, `Nuevo código (${actual.codigo}): `)).trim() ||
    actual.codigo;

  let precio = actual.precio;
  if (precioTexto) {
    precio = Number(precioTexto);
    if (isNaN(precio) || precio < 0) {
      console.log('❌ El precio debe ser un número válido.');
      return;
    }
  }

  const duplicado = datos.some(
    (p, i) =>
      i !== indice && p.codigo.toLowerCase() === nuevoCodigo.toLowerCase()
  );
  if (duplicado) {
    console.log(`❌ Ya existe otro producto con el código "${nuevoCodigo}".`);
    return;
  }

  datos[indice] = { nombre, categoria, precio, codigo: nuevoCodigo };
  guardarDatos(datos);

  console.log('✅ Producto actualizado correctamente.');
}

async function eliminar(rl) {
  const datos = leerDatos();

  if (datos.length === 0) {
    console.log('\n📭 No hay productos para eliminar.');
    return;
  }

  console.log('\n── ELIMINAR PRODUCTO ──');
  const codigo = (await pregunta(rl, 'Código del producto a eliminar: ')).trim();

  const indice = datos.findIndex(
    (p) => p.codigo.toLowerCase() === codigo.toLowerCase()
  );

  if (indice === -1) {
    console.log(`❌ No se encontró un producto con el código "${codigo}".`);
    return;
  }

  const [eliminado] = datos.splice(indice, 1);
  guardarDatos(datos);

  console.log(`✅ Producto "${eliminado.nombre}" eliminado correctamente.`);
}

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function mostrarMenu() {
  console.log('\n════════ SISTEMA CRUD DE PRODUCTOS ════════');
  console.log('1. Insertar producto');
  console.log('2. Mostrar productos');
  console.log('3. Actualizar producto');
  console.log('4. Eliminar producto');
  console.log('5. Salir');
  console.log('═══════════════════════════════════════════');
}

async function main() {
  let salir = false;

  while (!salir) {
    mostrarMenu();
    const opcion = (await pregunta(rl, 'Seleccione una opción (1-5): ')).trim();

    switch (opcion) {
      case '1':
        await insertar(rl);
        break;
      case '2':
        mostrar();
        break;
      case '3':
        await actualizar(rl);
        break;
      case '4':
        await eliminar(rl);
        break;
      case '5':
        salir = true;
        console.log('👋 ¡Hasta luego!');
        break;
      default:
        console.log('❌ Opción inválida. Intente nuevamente.');
    }
  }

  rl.close();
}

main();