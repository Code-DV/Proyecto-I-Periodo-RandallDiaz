// Maneja los modales, la tabla de contactos y las llamadas a la API de Flask

// --- Variables globales
let filaEliminar  = null;  // Guarda la fila del contacto a eliminar
let ordenAZ       = false; // Estado del ordenamiento A-Z
let filtroActual  = '';    // Filtro activo: '', 'favoritos', 'regulares'

// Inicializacion
document.addEventListener('DOMContentLoaded', function() {
  cargarContactos();
});

// --- Modales (abrir / cerrar)
// Abrir
function abrirModal(id) {
  document.getElementById(id).classList.add('active');
}

// Cerrar
function cerrarModal(id) {
  document.getElementById(id).classList.remove('active');
}

// Mostrar
function mostrarAlerta(mensaje) {
  document.getElementById('modal-alerta-msg').textContent = mensaje;
  abrirModal('modal-alerta');
}

// Abrir (logout)
function abrirModalLogout() {
  abrirModal('modal-logout');
}

// Abrir (agregar)
function abrirModalAgregar() {
  // Limpiar campos antes de abrir
  document.getElementById('agregar-nombre').value      = '';
  document.getElementById('agregar-correo').value      = '';
  document.getElementById('agregar-telefono').value    = '';
  document.getElementById('agregar-descripcion').value = '';
  document.getElementById('agregar-categoria').value   = 'Familia';
  document.getElementById('agregar-favorito').checked  = false;
  abrirModal('modal-agregar');
}

// --- Cargar y renderizar contactos
// Cargar
function cargarContactos() {
  filtroActual = '';
  ordenAZ = false;
  document.getElementById('btn-ordenar').classList.remove('btn-cyan');
  document.getElementById('btn-ordenar').classList.add('btn-outline');
  fetchContactos();
}

// Filtrar
function filtrarContactos(tipo) {
  filtroActual = tipo;
  fetchContactos();
}

// Ordenar
function ordenarAZ() {
  ordenAZ = !ordenAZ;
  const btn = document.getElementById('btn-ordenar');
  // Cambiar estilo del botón según el estado
  if (ordenAZ) {
    btn.classList.remove('btn-outline');
    btn.classList.add('btn-cyan');
  } else {
    btn.classList.remove('btn-cyan');
    btn.classList.add('btn-outline');
  }
  fetchContactos();
}

// Buscar
function buscarContactos() {
  const valor = document.getElementById('input-busqueda').value;
  // Mostrar u ocultar el botón limpiar según si hay texto
  document.getElementById('btn-limpiar').style.display = valor ? '' : 'none';
  fetchContactos();
}

// Limpiar
function limpiarBusqueda() {
  document.getElementById('input-busqueda').value = '';
  document.getElementById('btn-limpiar').style.display = 'none';
  fetchContactos();
}

// Peticion de informacion (fetch APis de flask)
function fetchContactos() {
  const busqueda = document.getElementById('input-busqueda').value.trim();

  // Armar los parámetros del request
  const params = new URLSearchParams();
  if (busqueda)      params.append('busqueda', busqueda);
  if (filtroActual)  params.append('filtro', filtroActual);
  if (ordenAZ)       params.append('orden', 'az');

  fetch('/api/contactos?' + params.toString())
    .then(function(res) { return res.json(); })
    .then(function(contactos) {
      renderizarTabla(contactos);
      actualizarStats();
    })
    .catch(function() {
      mostrarAlerta('Error al cargar los contactos.');
    });
}

// Cargar/renderizar contactos
function renderizarTabla(contactos) {
  const tbody = document.getElementById('tabla-body');

  if (contactos.length === 0) {
    tbody.innerHTML = `
      <tr class="empty-row">
        <td colspan="5">No se encontraron contactos.</td>
      </tr>`;
    return;
  }

  tbody.innerHTML = contactos.map(function(c) {
    const inicial  = c.nombre.charAt(0).toUpperCase();
    const esFav    = c.favorito === 'Sí';
    const estrella = esFav ? ' <span class="star-icon">★</span>' : '';
    const badge    = esFav
      ? '<span class="badge badge-favorito">☆ Favorito</span>'
      : '<span class="badge badge-regular">Regular</span>';

    return `
      <tr>
        <td>
          <div class="contact-name-cell">
            <div class="contact-avatar">${inicial}</div>
            <span class="contact-name">${c.nombre} ${c.apellido}${estrella}</span>
          </div>
        </td>
        <td>
          <a class="email-cell" href="mailto:${c.correo}">
            ✉ ${c.correo}
          </a>
        </td>
        <td>
          <span class="phone-cell"><span class="btn-iconT"><img src="/static/img/telefonoLogo.png" alt="Logo ver"/></span> +506 ${c.telefono}</span>
        </td>
        <td>${badge}</td>
        <td>
          <div class="actions-cell">
            <button class="btn-icon" title="Ver detalle" onclick="abrirDetalle(${c.fila})"><img src="/static/img/verLogo.png" alt="Logo ver"/></button>
            <button class="btn-icon" title="Editar" onclick="abrirEditar(${c.fila})"><img src="/static/img/editarLogo.png" alt="Logo editar"/></button>
            <button class="btn-icon danger" title="Eliminar" onclick="abrirEliminar(${c.fila})"><img src="/static/img/borrarLogo.png" alt="Logo borrar"/></button>
          </div>
        </td>
      </tr>`;
  }).join('');
}

// Actualizar informacion de un contacto
function actualizarStats() {
  // Siempre pedimos todos los contactos para los stats (sin filtros)
  fetch('/api/contactos')
    .then(function(res) { return res.json(); })
    .then(function(todos) {
      const total     = todos.length;
      const favoritos = todos.filter(function(c) { return c.favorito === 'Sí'; }).length;
      const regulares = total - favoritos;

      document.getElementById('stat-total').textContent     = total;
      document.getElementById('stat-favoritos').textContent = favoritos;
      document.getElementById('stat-regulares').textContent = regulares;
    });
}

// --- Agregar contacto
// Confirmacion para añadir un contacto
function confirmarAgregar() {
  const nombre     = document.getElementById('agregar-nombre').value.trim();
  const correo     = document.getElementById('agregar-correo').value.trim();
  const telefono   = document.getElementById('agregar-telefono').value.trim();
  const descripcion = document.getElementById('agregar-descripcion').value.trim();
  const categoria  = document.getElementById('agregar-categoria').value;
  const favorito   = document.getElementById('agregar-favorito').checked;

  // Validación en el frontend
  const error = validarCampos(nombre, telefono, correo);
  if (error) {
    mostrarAlerta(error);
    return;
  }

  // Separar nombre y apellido (primera palabra = nombre, resto = apellido)
  const partes   = nombre.split(' ');
  const primerNombre = partes[0];
  const apellido = partes.slice(1).join(' ');

  const formData = new FormData();
  formData.append('nombre',    primerNombre);
  formData.append('apellido',  apellido);
  formData.append('telefono',  telefono);
  formData.append('correo',    correo);
  formData.append('direccion', descripcion);
  formData.append('categoria', categoria);
  formData.append('favorito',  favorito ? 'true' : 'false');

  fetch('/api/agregar', { method: 'POST', body: formData })
    .then(function(res) { return res.json(); })
    .then(function(data) {
      if (data.error) {
        mostrarAlerta(Array.isArray(data.error) ? data.error.join('\n') : data.error);
        return;
      }
      cerrarModal('modal-agregar');
      fetchContactos();
    })
    .catch(function() {
      mostrarAlerta('Error al agregar el contacto.');
    });
}

// --- Ver detalles
// Abrir detalles (modal)
function abrirDetalle(fila) {
  fetch('/api/contacto/' + fila)
    .then(function(res) { return res.json(); })
    .then(function(c) {
      const inicial = c.nombre.charAt(0).toUpperCase();
      const esFav   = c.favorito === 'Sí';

      document.getElementById('detalle-avatar').textContent   = inicial;
      document.getElementById('detalle-nombre').textContent   = c.nombre + ' ' + c.apellido;
      document.getElementById('detalle-correo').value         = c.correo;
      document.getElementById('detalle-telefono').value       = '+506 ' + c.telefono;
      document.getElementById('detalle-descripcion').value    = c.direccion;

      // Badge de estado (favorito o regular)
      document.getElementById('detalle-estado').innerHTML = esFav
        ? '<span class="badge badge-favorito">☆ Contacto Favorito</span>'
        : '<span class="badge badge-regular">Contacto Regular</span>';

      abrirModal('modal-detalle');
    })
    .catch(function() {
      mostrarAlerta('Error al cargar el detalle del contacto.');
    });
}

// --- Editar contacto
// Abrir editar (modal)
function abrirEditar(fila) {
  fetch('/api/contacto/' + fila)
    .then(function(res) { return res.json(); })
    .then(function(c) {
      document.getElementById('editar-fila').value          = c.fila;
      document.getElementById('editar-nombre').value        = c.nombre + ' ' + c.apellido;
      document.getElementById('editar-correo').value        = c.correo;
      document.getElementById('editar-telefono').value      = c.telefono;
      document.getElementById('editar-descripcion').value   = c.direccion;
      document.getElementById('editar-categoria').value     = c.categoria;
      document.getElementById('editar-favorito').checked    = c.favorito === 'Sí';
      abrirModal('modal-editar');
    })
    .catch(function() {
      mostrarAlerta('Error al cargar los datos del contacto.');
    });
}

// Confirmacion de la edicion
function confirmarEditar() {
  const fila       = document.getElementById('editar-fila').value;
  const nombre     = document.getElementById('editar-nombre').value.trim();
  const correo     = document.getElementById('editar-correo').value.trim();
  const telefono   = document.getElementById('editar-telefono').value.trim();
  const descripcion = document.getElementById('editar-descripcion').value.trim();
  const categoria  = document.getElementById('editar-categoria').value;
  const favorito   = document.getElementById('editar-favorito').checked;

  // Validación en el frontend
  const error = validarCampos(nombre, telefono, correo);
  if (error) {
    mostrarAlerta(error);
    return;
  }

  // Mostrar modal de confirmación antes de guardar
  cerrarModal('modal-editar');
  abrirModal('modal-confirmar-editar');

  // Guardar referencia a los datos para usarlos al confirmar
  window._editarDatos = { fila, nombre, correo, telefono, descripcion, categoria, favorito };
}

// Da paso a la edicion (ejecuta la edicion)
function ejecutarEditar() {
  const d = window._editarDatos;

  const partes   = d.nombre.split(' ');
  const primerNombre = partes[0];
  const apellido = partes.slice(1).join(' ');

  const formData = new FormData();
  formData.append('nombre',    primerNombre);
  formData.append('apellido',  apellido);
  formData.append('telefono',  d.telefono);
  formData.append('correo',    d.correo);
  formData.append('direccion', d.descripcion);
  formData.append('categoria', d.categoria);
  formData.append('favorito',  d.favorito ? 'true' : 'false');

  fetch('/api/editar/' + d.fila, { method: 'POST', body: formData })
    .then(function(res) { return res.json(); })
    .then(function(data) {
      if (data.error) {
        mostrarAlerta(Array.isArray(data.error) ? data.error.join('\n') : data.error);
        return;
      }
      cerrarModal('modal-confirmar-editar');
      fetchContactos();
    })
    .catch(function() {
      mostrarAlerta('Error al actualizar el contacto.');
    });
}

// --- Eliminar contacto
// Abrir la eliminacion (modal)
function abrirEliminar(fila) {
  filaEliminar = fila;
  abrirModal('modal-eliminar');
}

// Da paso a la eliminacion (ejecuta la eliminacion)
function ejecutarEliminar() {
  if (!filaEliminar) return;

  fetch('/api/eliminar/' + filaEliminar, { method: 'POST' })
    .then(function(res) { return res.json(); })
    .then(function(data) {
      if (data.error) {
        mostrarAlerta(data.error);
        return;
      }
      cerrarModal('modal-eliminar');
      filaEliminar = null;
      fetchContactos();
    })
    .catch(function() {
      mostrarAlerta('Error al eliminar el contacto.');
    });
}

// --- Validaciones
// Valida los campos (data correcta)
function validarCampos(nombre, telefono, correo) {
  if (!nombre) return 'El nombre es obligatorio.';

  if (!telefono)              return 'El teléfono es obligatorio.';
  if (!/^\d{8}$/.test(telefono)) return 'El teléfono debe tener exactamente 8 dígitos.';

  if (!correo) return 'El correo es obligatorio.';
  if (!/^[\w.+-]+@[\w-]+\.[a-zA-Z]{2,}$/.test(correo))
    return 'El correo no tiene un formato válido (ej: usuario@dominio.com).';

  return null; // Sin errores
}