
// LISTA DE PRODUCTOS
// nombre, categoría, precio, stock actual, stock máximo y descripción.

var products = [
  { n: "Cargador USB-C 65W GaN", c: "Cargadores", p: 39.9, s: 24, m: 40, d: "Carga laptop y celular a la vez." },
  { n: "Cargador de pared 20W", c: "Cargadores", p: 15.5, s: 4, m: 40, d: "Compacto, ideal para el día a día." },
  { n: "Cargador inalámbrico 15W", c: "Cargadores", p: 29, s: 0, m: 30, d: "Base plana con luz LED suave." },
  { n: "Power bank 20 000 mAh", c: "Baterías", p: 45, s: 12, m: 30, d: "Dos puertos USB-C y uno USB-A." },
  { n: "Power bank magnético 10 000", c: "Baterías", p: 49.5, s: 3, m: 20, d: "Se pega a la parte trasera del celular." },
  { n: "Cable USB-C a USB-C 2 m", c: "Cables", p: 9.9, s: 60, m: 80, d: "Trenzado, soporta 100W." },
  { n: "Cable Lightning 1 m", c: "Cables", p: 11.9, s: 18, m: 50, d: "Certificado, carga rápida." },
  { n: "Audífonos Bluetooth 5.3", c: "Audio", p: 59, s: 9, m: 25, d: "Cancelación de ruido y estuche de carga." },
  { n: "Parlante portátil resistente al agua", c: "Audio", p: 42, s: 0, m: 20, d: "12 horas de batería." },
  { n: "Soporte de celular para auto", c: "Accesorios", p: 14, s: 31, m: 40, d: "Se fija a la rejilla de ventilación." },
  { n: "Hub USB-C 7 en 1", c: "Accesorios", p: 55, s: 6, m: 20, d: "HDMI 4K, lector SD y 3 USB." },
  { n: "Mouse inalámbrico silencioso", c: "Accesorios", p: 19.9, s: 15, m: 30, d: "Receptor USB y batería de 12 meses." }
];

var cat = "Todos";
var cart = {};

var fmt = function (v) {
  return "$" + v.toFixed(2);
};

var $ = function (i) {
  return document.getElementById(i);
};


// INFORMACIÓN DEL STOCK

function stockInfo(x) {
  return x.s === 0
    ? ["out", "Agotado"]
    : x.s <= 5
      ? ["low", "Quedan pocas"]
      : ["ok", "En stock"];
}

function avail(i) {
  return products[i].s - (cart[i] || 0);
}


// NOTIFICACIONES

function toast(t) {
  var e = $("toast");

  e.textContent = t;
  e.classList.add("show");

  clearTimeout(toast.t);

  toast.t = setTimeout(function () {
    e.classList.remove("show");
  }, 1800);
}


// CATEGORÍAS

function chips() {
  var cats = ["Todos"].concat(
    products.map(function (x) {
      return x.c;
    }).filter(function (v, i, a) {
      return a.indexOf(v) === i;
    })
  );

  $("chips").innerHTML = cats.map(function (c) {
    return '<button class="chip" aria-pressed="' +
      (c === cat) + '" data-c="' + c + '">' +
      c + '</button>';
  }).join("");
}


// MOSTRAR PRODUCTOS

function render() {
  var q = $("q").value.toLowerCase();
  var h = "";

  products.forEach(function (x, i) {

    if (
      (cat !== "Todos" && x.c !== cat) ||
      x.n.toLowerCase().indexOf(q) < 0
    ) {
      return;
    }

    var a = avail(i);
    var st = stockInfo({ s: a });
    var w = Math.min(100, Math.round(a / x.m * 100));

    h +=
      '<article class="card">' +
      '<span class="cat">' + x.c + '</span>' +
      '<h2>' + x.n + '</h2>' +
      '<p class="desc">' + x.d + '</p>' +

      '<div class="stock ' + st[0] + '">' +
      '<b>' + a + '</b>' +
      '<small>' +
      (a === 1 ? "unidad" : "unidades") +
      ' · ' + st[1] +
      '</small></div>' +

      '<div class="bar ' + st[0] + '">' +
      '<i style="width:' + w + '%"></i>' +
      '</div>' +

      '<div class="row">' +
      '<span class="price">' + fmt(x.p) + '</span>' +
      '<button class="add" data-i="' + i + '"' +
      (a < 1 ? " disabled" : "") + '>' +
      (a < 1 ? "Agotado" : "Agregar") +
      '</button></div></article>';

  });

  $("grid").innerHTML = h ||
    '<p class="empty">No hay productos con ese filtro. Prueba otra categoría o borra la búsqueda.</p>';
}


// MOSTRAR CARRITO

function renderCart() {

  var ids = Object.keys(cart);
  var n = 0;
  var t = 0;
  var h = "";

  ids.forEach(function (i) {

    var x = products[i];
    var k = cart[i];

    n += k;
    t += k * x.p;

    h +=
      '<div class="line">' +
      '<div><b>' + x.n + '</b><br>' +
      '<small>' + fmt(x.p) + ' c/u</small></div>' +

      '<div>' +
      '<button data-m="' + i + '" aria-label="Quitar uno">−</button> ' +
      k +
      ' <button data-p="' + i + '" aria-label="Agregar uno">+</button>' +
      '</div></div>';

  });

  $("items").innerHTML = h ||
    '<p class="empty">Tu carrito está vacío. Agrega un producto para empezar.</p>';

  $("count").textContent = n;
  $("total").textContent = fmt(t);
  $("checkout").disabled = !n;
}


// AGREGAR PRODUCTOS

function add(i) {

  if (avail(i) < 1) {
    toast("No hay más unidades disponibles");
    return;
  }

  cart[i] = (cart[i] || 0) + 1;

  render();
  renderCart();
}


// EVENTOS DE CLIC

document.addEventListener("click", function (e) {

  var t = e.target;

  if (t.dataset.c) {
    cat = t.dataset.c;
    chips();
    render();
  }

  if (t.dataset.i !== undefined && t.dataset.i !== "") {
    add(+t.dataset.i);
    toast("Agregado al carrito");
  }

  if (t.dataset.p !== undefined && t.dataset.p !== "") {
    add(+t.dataset.p);
  }

  if (t.dataset.m !== undefined && t.dataset.m !== "") {

    var i = t.dataset.m;

    cart[i]--;

    if (cart[i] < 1) {
      delete cart[i];
    }

    render();
    renderCart();
  }

});


// BUSCADOR

$("q").addEventListener("input", render);


// ABRIR CARRITO

$("cartBtn").onclick = function () {
  $("cart").classList.add("open");
};


// CERRAR CARRITO

$("closeCart").onclick = function () {
  $("cart").classList.remove("open");
};


// FINALIZAR COMPRA

$("checkout").onclick = function () {

  Object.keys(cart).forEach(function (i) {
    products[i].s -= cart[i];
  });

  cart = {};

  render();
  renderCart();

  $("cart").classList.remove("open");

  toast("Compra registrada. Stock actualizado");
};


// CAMBIAR ESTILO

$("style").onchange = function () {

  var r = document.documentElement;
  var v = this.value;

  if (v) {
    r.dataset.style = v;
    r.dataset.theme = v === "neon" ? "dark" : "light";
  } else {
    delete r.dataset.style;
    delete r.dataset.theme;
  }

};


// INICIALIZAR TIENDA

chips();
render();
renderCart();
