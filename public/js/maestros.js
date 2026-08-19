document.addEventListener('DOMContentLoaded', () => {
    cargarMaestros();

    const form = document.getElementById('form-maestro');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = {
                nombre: document.getElementById('nombre').value,
                apellido: document.getElementById('apellido').value,
                documento: document.getElementById('documento').value,
                telefono: document.getElementById('telefono').value,
                correo: document.getElementById('correo').value,
                especialidad: document.getElementById('especialidad').value
            };

            try {
                const res = await fetch('/api/maestros', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });

                if (res.ok) {
                    form.reset();
                    cargarMaestros();
                } else {
                    alert('Error al registrar el maestro');
                }
            } catch (error) {
                console.error('Error en el submit:', error);
            }
        });
    }

    // Encargado de escuchar los cambios en la modal del html
    const formEditar = document.getElementById('form-editar-maestro');
    if (formEditar) {
        formEditar.addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = document.getElementById('edit-id').value;
            const data = {
                nombre: document.getElementById('edit-nombre').value,
                apellido: document.getElementById('edit-apellido').value,
                documento: document.getElementById('edit-documento').value,
                telefono: document.getElementById('edit-telefono').value,
                correo: document.getElementById('edit-correo').value,
                especialidad: document.getElementById('edit-especialidad').value
            };

            try {
                const res = await fetch(`/api/maestros/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });

                if (res.ok) {
                    cerrarModalEditar();
                    cargarMaestros();
                } else {
                    alert('Error al actualizar el maestro');
                }
            } catch (error) {
                console.error('Error al actualizar:', error);
            }
        });
    }
});

async function cargarMaestros() {
    try {
        const res = await fetch('/api/maestros');
        const maestros = await res.json();
        const tbody = document.getElementById('tabla-maestros');
        if (!tbody) return;

        tbody.innerHTML = '';

        if (!Array.isArray(maestros) || maestros.length === 0) {
            tbody.innerHTML = `<tr><td colspan="7" style="text-align: center;">No hay maestros registrados</td></tr>`;
            return;
        }

        maestros.forEach(m => {
            tbody.innerHTML += `
                <tr>
                    <td>${m.id_maestro}</td>
                    <td><strong>${m.nombre} ${m.apellido}</strong></td>
                    <td>${m.documento || '-'}</td>
                    <td>${m.telefono || '-'}</td>
                    <td>${m.correo}</td>
                    <td>${m.especialidad}</td>
                    <td>
                        <button onclick="abrirModalEditar(${m.id_maestro}, '${m.nombre}', '${m.apellido}', '${m.documento || ''}', '${m.telefono || ''}', '${m.correo}', '${m.especialidad}')" 
                                style="width: 90px; background-color: #20243c; margin-bottom:5px; color: white; border: none; padding: 6px 0; border-radius: 4px; cursor: pointer; font-weight: 500; text-align: center; margin-right: 4px;">
                            Editar
                        </button>
                        <button onclick="eliminarMaestro(${m.id_maestro})" 
                                style="width: 90px; background-color: #ef4444; color: white; border: none; padding: 6px 0; border-radius: 4px; cursor: pointer; font-weight: 500; text-align: center;">
                            Borrar
                        </button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        console.error('Error al cargar maestros:', error);
    }
}

// Función para eliminar maestro
async function eliminarMaestro(id) {
    if (!confirm('¿Estás seguro de que deseas eliminar este maestro?')) return;

    try {
        const res = await fetch(`/api/maestros/${id}`, { method: 'DELETE' });
        const data = await res.json();

        if (res.ok) {
            alert('Maestro eliminado con éxito.');
            cargarMaestros();
        } else {
            alert(data.error || 'No se pudo eliminar el maestro.');
        }
    } catch (error) {
        console.error('Error al eliminar:', error);
    }
}

// Funciones para controlar el modal de edición
function abrirModalEditar(id, nombre, apellido, documento, telefono, correo, especialidad) {
    document.getElementById('edit-id').value = id;
    document.getElementById('edit-nombre').value = nombre;
    document.getElementById('edit-apellido').value = apellido;
    document.getElementById('edit-documento').value = documento;
    document.getElementById('edit-telefono').value = telefono;
    document.getElementById('edit-correo').value = correo;
    document.getElementById('edit-especialidad').value = especialidad;
    document.getElementById('modal-editar-maestro').style.display = 'flex';
}

function cerrarModalEditar() {
    document.getElementById('modal-editar-maestro').style.display = 'none';
}