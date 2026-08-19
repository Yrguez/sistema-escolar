document.addEventListener('DOMContentLoaded', async () => {
    await cargarGradosDropdown();
    await cargarMaestrosDropdown();
    await cargarSecciones();

    const form = document.getElementById('form-seccion');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = {
                nombre: document.getElementById('nombre_seccion').value,
                id_grado: document.getElementById('select-grado').value,
                id_maestro: document.getElementById('select-maestro').value
            };

            const res = await fetch('/api/secciones', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (res.ok) {
                form.reset();
                await cargarSecciones();
                alert('¡Sección creada con éxito!');
            } else {
                alert('Error al guardar la sección');
            }
        });
    }

    // Listener para el formulario de edición dentro del modal
    const formEditar = document.getElementById('form-editar-seccion');
    if (formEditar) {
        formEditar.addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = document.getElementById('edit-id').value;
            const data = {
                nombre: document.getElementById('edit-nombre').value,
                id_grado: document.getElementById('edit-select-grado').value,
                id_maestro: document.getElementById('edit-select-maestro').value
            };

            const res = await fetch(`/api/secciones/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (res.ok) {
                alert('Sección actualizada correctamente');
                cerrarModalEditar();
                await cargarSecciones();
            } else {
                alert('Error al actualizar la sección');
            }
        });
    }
});

async function cargarGradosDropdown() {
    try {
        const res = await fetch('/api/grados');
        const grados = await res.json();
        
        // Select principal
        const selectGrado = document.getElementById('select-grado');
        if (selectGrado) selectGrado.innerHTML = '<option value="">Selecciona un grado...</option>';
        
        // Select del modal
        const editSelectGrado = document.getElementById('edit-select-grado');
        if (editSelectGrado) editSelectGrado.innerHTML = '<option value="">Selecciona un grado...</option>';

        grados.forEach(g => {
            if (selectGrado) selectGrado.innerHTML += `<option value="${g.id_grado}">${g.nombre}</option>`;
            if (editSelectGrado) editSelectGrado.innerHTML += `<option value="${g.id_grado}">${g.nombre}</option>`;
        });
    } catch (error) {
        console.error("Error al cargar grados:", error);
    }
}

async function cargarMaestrosDropdown() {
    try {
        const res = await fetch('/api/maestros');
        const maestros = await res.json();
        
        // Select principal
        const selectMaestro = document.getElementById('select-maestro');
        if (selectMaestro) selectMaestro.innerHTML = '<option value="">Selecciona un maestro (Opcional)...</option>';
        
        // Select del modal
        const editSelectMaestro = document.getElementById('edit-select-maestro');
        if (editSelectMaestro) editSelectMaestro.innerHTML = '<option value="">Selecciona un maestro (Opcional)...</option>';

        maestros.forEach(m => {
            const textoMaestro = `${m.nombre} ${m.apellido}`;
            if (selectMaestro) selectMaestro.innerHTML += `<option value="${m.id_maestro}">${textoMaestro}</option>`;
            if (editSelectMaestro) editSelectMaestro.innerHTML += `<option value="${m.id_maestro}">${textoMaestro}</option>`;
        });
    } catch (error) {
        console.error("Error al cargar maestros:", error);
    }
}

async function cargarSecciones() {
    try {
        const res = await fetch('/api/secciones');
        const secciones = await res.json();
        const tbody = document.getElementById('tabla-secciones');
        if (!tbody) return;

        tbody.innerHTML = '';
        secciones.forEach(s => {
            const maestroInfo = s.maestro_nombre ? `${s.maestro_nombre} ${s.maestro_apellido}` : 'Sin asignar';
            tbody.innerHTML += `
                <tr>
                    <td>${s.id_seccion}</td>
                    <td><strong>${s.seccion_nombre}</strong></td>
                    <td>${s.grado_nombre}</td>
                    <td>${maestroInfo}</td>
                    <td>
                        <button onclick="abrirModalEditar(${s.id_seccion}, '${s.seccion_nombre}', ${s.id_grado}, ${s.id_maestro || "''"})" 
                                style="width: 90px; background-color: #20243c; color: white; border: none; padding: 6px 0; border-radius: 4px; cursor: pointer; margin-right: 4px;">Editar</button>
                        <button onclick="eliminarSeccion(${s.id_seccion})" 
                                style="width: 90px; background-color: #ef4444; color: white; border: none; padding: 6px 0; border-radius: 4px; cursor: pointer;">Borrar</button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        console.error("Error al cargar secciones:", error);
    }
}

async function eliminarSeccion(id) {
    if (!confirm('¿Seguro que deseas eliminar esta sección?')) return;
    const res = await fetch(`/api/secciones/${id}`, { method: 'DELETE' });
    if (res.ok) {
        alert('Sección eliminada');
        await cargarSecciones();
    } else {
        alert('Error al eliminar');
    }
}

function abrirModalEditar(id, nombre, id_grado, id_maestro) {
    document.getElementById('edit-id').value = id;
    document.getElementById('edit-nombre').value = nombre;
    document.getElementById('edit-select-grado').value = id_grado;
    document.getElementById('edit-select-maestro').value = id_maestro || '';
    document.getElementById('modal-editar-seccion').style.display = 'flex';
}

function cerrarModalEditar() {
    document.getElementById('modal-editar-seccion').style.display = 'none';
}

async function guardarEdicion(e) {
    e.preventDefault();
    const id = document.getElementById('edit-id').value;
    const data = {
        nombre: document.getElementById('edit-nombre').value,
        id_grado: document.getElementById('edit-select-grado').value,
        id_maestro: document.getElementById('edit-select-maestro').value
    };

    const res = await fetch(`/api/secciones/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    if(res.ok) {
        alert('Sección actualizada');
        cerrarModalEditar();
        await cargarSecciones(); // 
    } else {
        alert('Error al actualizar');
    }
}