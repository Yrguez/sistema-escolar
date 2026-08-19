document.addEventListener('DOMContentLoaded', () => {
    cargarTutores();

    // 1. Formulario de Registro Principal
    const form = document.getElementById('form-tutor');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = {
                nombre: document.getElementById('nombre').value,
                apellido: document.getElementById('apellido').value,
                parentesco: document.getElementById('parentesco').value,
                telefono: document.getElementById('telefono').value,
                correo: document.getElementById('correo').value,
                direccion: document.getElementById('direccion').value
            };

            const res = await fetch('/api/tutores', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (res.ok) {
                form.reset();
                await cargarTutores();
                alert('¡Tutor registrado con éxito!');
            } else {
                alert('Error al registrar el tutor');
            }
        });
    }

    // 2. Formulario del Modal Genérico para Edición
    const formModal = document.getElementById('form-modal-generico');
    if (formModal) {
        formModal.addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = document.getElementById('modal-id').value;
            const data = {
                nombre: document.getElementById('edit-nombre').value,
                apellido: document.getElementById('edit-apellido').value,
                parentesco: document.getElementById('edit-parentesco').value,
                documento: document.getElementById('edit-documento').value || null,
                telefono: document.getElementById('edit-telefono').value,
                telefono_secundario: document.getElementById('edit-telefono-secundario').value || null,
                correo: document.getElementById('edit-correo').value,
                direccion: document.getElementById('edit-direccion').value
            };

            const res = await fetch(`/api/tutores/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (res.ok) {
                alert('Tutor actualizado correctamente');
                cerrarModal();
                await cargarTutores();
            } else {
                alert('Error al actualizar el tutor');
            }
        });
    }
});

async function cargarTutores() {
    try {
        const res = await fetch('/api/tutores');
        const tutores = await res.json();
        const tbody = document.getElementById('tabla-tutores');
        if (!tbody) return;

        tbody.innerHTML = '';
        tutores.forEach(t => {
            tbody.innerHTML += `
                <tr>
                    <td>${t.id_tutor}</td>
                    <td><strong>${t.nombre} ${t.apellido}</strong></td>
                    <td>${t.parentesco}</td>
                    <td>${t.telefono || 'N/D'}</td>
                    <td>${t.correo || 'N/D'}</td>
                    <td>
                        <button onclick="abrirModalEditarTutor(
                            ${t.id_tutor}, 
                            '${t.nombre || ''}', 
                            '${t.apellido || ''}', 
                            '${t.parentesco || ''}', 
                            '${t.documento || ''}', 
                            '${t.telefono || ''}', 
                            '${t.telefono_secundario || ''}', 
                            '${t.correo || ''}', 
                            '${t.direccion || ''}'
                        )" style="width: 80px; background-color: #20243c; color: white; border: none; padding: 6px 0; border-radius: 4px; cursor: pointer; margin-right: 4px;">Editar</button>
                        
                        <button onclick="eliminarTutor(${t.id_tutor})" 
                            style="width: 80px; background-color: #ef4444; color: white; border: none; padding: 6px 0; border-radius: 4px; cursor: pointer;">Borrar</button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        console.error("Error al cargar tutores:", error);
    }
}

function abrirModalEditarTutor(id, nombre, apellido, parentesco, documento, telefono, telSecundario, correo, direccion) {
    const contenedor = document.getElementById('modal-campos');
    const estiloInput = "width: 100%; padding: 10px; margin-bottom: 12px; border: 1px solid #cbd5e1; border-radius: 5px; font-size: 1rem; box-sizing: border-box;";

    contenedor.innerHTML = `
        <label style="font-size: 0.85rem; font-weight: bold; color: #475569;">Nombre</label>
        <input type="text" id="edit-nombre" value="${nombre}" style="${estiloInput}" required>

        <label style="font-size: 0.85rem; font-weight: bold; color: #475569;">Apellido</label>
        <input type="text" id="edit-apellido" value="${apellido}" style="${estiloInput}" required>

        <label style="font-size: 0.85rem; font-weight: bold; color: #475569;">Parentesco</label>
        <input type="text" id="edit-parentesco" value="${parentesco}" style="${estiloInput}" required>

        <label style="font-size: 0.85rem; font-weight: bold; color: #475569;">Documento / Cédula</label>
        <input type="text" id="edit-documento" value="${documento}" style="${estiloInput}">

        <label style="font-size: 0.85rem; font-weight: bold; color: #475569;">Teléfono</label>
        <input type="text" id="edit-telefono" value="${telefono}" style="${estiloInput}" required>

        <label style="font-size: 0.85rem; font-weight: bold; color: #475569;">Teléfono Secundario</label>
        <input type="text" id="edit-telefono-secundario" value="${telSecundario}" style="${estiloInput}">

        <label style="font-size: 0.85rem; font-weight: bold; color: #475569;">Correo Electrónico</label>
        <input type="email" id="edit-correo" value="${correo}" style="${estiloInput}" required>

        <label style="font-size: 0.85rem; font-weight: bold; color: #475569;">Dirección</label>
        <input type="text" id="edit-direccion" value="${direccion}" style="${estiloInput}" required>
    `;

    document.getElementById('modal-id').value = id;
    document.getElementById('modal-titulo').innerText = 'Editar Tutor';
    document.getElementById('modal-global').style.display = 'flex';
}

function cerrarModal() {
    document.getElementById('modal-global').style.display = 'none';
}

async function eliminarTutor(id) {
    if (!confirm('¿Seguro que deseas eliminar este tutor?')) return;
    const res = await fetch(`/api/tutores/${id}`, { method: 'DELETE' });
    if (res.ok) {
        alert('Tutor eliminado correctamente');
        await cargarTutores();
    } else {
        alert('Error al eliminar el tutor');
    }
}