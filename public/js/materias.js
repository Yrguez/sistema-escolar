document.addEventListener('DOMContentLoaded', () => {
    cargarMaterias();

    const form = document.getElementById('form-materia');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = {
                nombre: document.getElementById('nombre_materia').value,
                description: document.getElementById('desc_materia').value
            };

            try {
                const res = await fetch('/api/materias', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });

                if (res.ok) {
                    form.reset();
                    cargarMaterias();
                } else {
                    alert('Error al guardar la materia');
                }
            } catch (error) {
                console.error('Error en el submit:', error);
            }
        });
    }

    // Listener para el formulario del modal de edición
    const formEditar = document.getElementById('form-editar-materia');
    if (formEditar) {
        formEditar.addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = document.getElementById('edit-id').value;
            const data = {
                nombre: document.getElementById('edit-nombre').value,
                description: document.getElementById('edit-desc').value
            };

            try {
                const res = await fetch(`/api/materias/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });

                if (res.ok) {
                    cerrarModalEditar();
                    cargarMaterias();
                } else {
                    alert('Error al actualizar la materia');
                }
            } catch (error) {
                console.error('Error al actualizar:', error);
            }
        });
    }
});

async function cargarMaterias() {
    try {
        const res = await fetch('/api/materias');
        const materias = await res.json();
        const tbody = document.getElementById('tabla-materias');
        if (!tbody) return;

        tbody.innerHTML = '';

        if (!Array.isArray(materias) || materias.length === 0) {
            tbody.innerHTML = `<tr><td colspan="4" style="text-align: center;">No hay materias registradas</td></tr>`;
            return;
        }

        materias.forEach(m => {
            const descripcionTexto = m.description || '-';
            tbody.innerHTML += `
                <tr>
                    <td>${m.id_materia}</td>
                    <td><strong>${m.nombre}</strong></td>
                    <td>${descripcionTexto}</td>
                    <td>
                        <button onclick="abrirModalEditar(${m.id_materia}, '${m.nombre}', '${m.description || ''}')" 
                                style="width: 90px; background-color: #20243c; color: white; border: none; padding: 6px 0; border-radius: 4px; cursor: pointer; font-weight: 500; text-align: center; margin-right: 4px;">
                            Editar
                        </button>
                        <button onclick="eliminarMateria(${m.id_materia})" 
                                style="width: 90px; background-color: #ef4444; color: white; border: none; padding: 6px 0; border-radius: 4px; cursor: pointer; font-weight: 500; text-align: center;">
                            Borrar
                        </button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        console.error('Error al cargar materias:', error);
    }
}

// Función para eliminar materia
async function eliminarMateria(id) {
    if (!confirm('¿Estás seguro de que deseas eliminar esta materia?')) return;

    try {
        const res = await fetch(`/api/materias/${id}`, { method: 'DELETE' });
        const data = await res.json();

        if (res.ok) {
            alert('Materia eliminada con éxito.');
            cargarMaterias();
        } else {
            alert(data.error || 'No se pudo eliminar la materia.');
        }
    } catch (error) {
        console.error('Error al eliminar:', error);
    }
}

// Funciones para controlar el modal de edición
function abrirModalEditar(id, nombre, description) {
    document.getElementById('edit-id').value = id;
    document.getElementById('edit-nombre').value = nombre;
    document.getElementById('edit-desc').value = description;
    document.getElementById('modal-editar').style.display = 'flex';
}

function cerrarModalEditar() {
    document.getElementById('modal-editar').style.display = 'none';
}