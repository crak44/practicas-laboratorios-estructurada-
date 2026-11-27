const inventario = [
  { nombre: 'Laptop', precio: 1200, stock: 5 },
  { nombre: 'Mouse', precio: 25, stock: 10 },
  { nombre: 'Teclado', precio: 45, stock: 3 },
];

function venderProducto(inventario, nombre, cantidad) {
  const producto = inventario.find(
    (p) => p.nombre.toLowerCase() === nombre.toLowerCase()
  );

  if (!producto) return 'Producto no encontrado';

  if (producto.stock >= cantidad) {
    producto.stock -= cantidad;
    return 'Venta exitosa';
  }

  return 'Stock insuficiente';
}

function aplicarInflacion(inventario, porcentaje = 10) {
  inventario.forEach((p) => {
    p.precio = +(p.precio * (1 + porcentaje / 100)).toFixed(2);
  });
}

console.log('── VENTAS ──');
console.log(venderProducto(inventario, 'Laptop', 2));
console.log(venderProducto(inventario, 'Teclado', 5));
console.log(venderProducto(inventario, 'Mouse', 3));
console.log(venderProducto(inventario, 'Monitor', 1));

aplicarInflacion(inventario);

console.log('\n── INVENTARIO ACTUALIZADO ──');
console.table(inventario);