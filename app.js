let db;

const request = indexedDB.open("GastosDB", 1);

request.onupgradeneeded = function (e) {
  db = e.target.result;
  db.createObjectStore("gastos", { keyPath: "id", autoIncrement: true });
};

request.onsuccess = function (e) {
  db = e.target.result;
  mostrarGasto();
};

const chbox = document.querySelector('#flexSwitchCheckChecked');

chbox.addEventListener('change', function () {
  document.body.classList.toggle("dark-mode", this.checked);
});

document.getElementById("addg").onclick = () => {
  let ngasto = document.getElementById("gasto").value;
  let dgasto = document.getElementById("dgasto").value;

  if (ngasto === "" || dgasto.trim() === "") {
    Swal.fire("Error", "Campos vacíos", "error");
    return;
  }

  let tx = db.transaction("gastos", "readwrite");
  let store = tx.objectStore("gastos");

  store.add({
    Ngasto: parseFloat(ngasto),
    Descripcion: dgasto
  });

  tx.oncomplete = () => {
    document.getElementById("gasto").value = "";
    document.getElementById("dgasto").value = "";
    mostrarGasto();
  };
};


const mostrarGasto = () => {
  let divGastos = document.getElementById("mostrarG");
  divGastos.innerHTML = "";

  let tx = db.transaction("gastos", "readonly");
  let store = tx.objectStore("gastos");

  store.openCursor().onsuccess = function (e) {
    let cursor = e.target.result;

    if (cursor) {
      let gasto = cursor.value;

      divGastos.innerHTML += `
<div class="gasto-card">
    <h3>${gasto.Descripcion}</h3>
    <h4>$ ${gasto.Ngasto}</h4>

    <div class="card-buttons">
        <button class="btn-edit" data-bs-toggle="modal" data-bs-target="#editarGasto" onclick="editarG(${cursor.key})">
            ✏️
        </button>

        <button class="btn-delete" onclick="eliminarG(${cursor.key})">
            🗑️
        </button>
    </div>
</div>
`;

      cursor.continue();
    }
  };
};


const eliminarG = (id) => {
  Swal.fire({
    title: "¿Eliminar gasto?",
    showDenyButton: true,
    confirmButtonText: "Sí",
    denyButtonText: "No"
  }).then((result) => {
    if (result.isConfirmed) {
      let tx = db.transaction("gastos", "readwrite");
      let store = tx.objectStore("gastos");

      store.delete(id);

      tx.oncomplete = () => {
        mostrarGasto();
        Swal.fire("Eliminado", "", "success");
      };
    }
  });
};

let idEditar = null;

const editarG = (id) => {
  idEditar = id;

  let tx = db.transaction("gastos", "readonly");
  let store = tx.objectStore("gastos");

  let req = store.get(id);

  req.onsuccess = () => {
    let gasto = req.result;
    document.getElementById("edgasto").value = gasto.Descripcion;
  };
};


document.getElementById("actualizar").onclick = () => {
  let nuevaCantidad = parseFloat(document.getElementById("egastos").value);

  if (!nuevaCantidad) {
    Swal.fire("Error", "Cantidad inválida", "error");
    return;
  }

  let tx = db.transaction("gastos", "readwrite");
  let store = tx.objectStore("gastos");

  let req = store.get(idEditar);

  req.onsuccess = () => {
    let gasto = req.result;

    let restante = gasto.Ngasto - nuevaCantidad;

    if (restante < 0) {
      Swal.fire("Error", "Excede el monto", "error");
      return;
    }

    gasto.Ngasto = restante;

    store.put(gasto);

    tx.oncomplete = () => {
      mostrarGasto();
      document.getElementById("egastos").value = "";

      if (restante === 0) {
        Swal.fire("Completado", "Gasto pagado", "success");
      }
    };
  };
};