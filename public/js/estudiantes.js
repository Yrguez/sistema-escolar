document.addEventListener('DOMContentLoaded', async () => {
    await cargarTutoresDropdown();
    await cargarEstudiantes();

    // 1. Formulario principal de Registro
    const form = document.getElementById('form-estudiante');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = {
                nombre: document.getElementById('nombre').value,
                apellido: document.getElementById('apellido').value,
                fecha_nacimiento: document.getElementById('fecha_nacimiento').value,
                sexo: document.getElementById('sexo').value,
                documento: document.getElementById('documento').value,
                telefono: document.getElementById('telefono').value,
                correo: document.getElementById('correo').value,
                direccion: document.getElementById('direccion').value,
                id_tutor: document.getElementById('select-tutor').value
            };

            const res = await fetch('/api/estudiantes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (res.ok) {
                form.reset();
                await cargarEstudiantes();
                alert('¡Estudiante registrado con éxito!');
            } else {
                alert('Error al registrar el estudiante');
            }
        });
    }

    // 2. Formulario del Modal Genérico (AQUÍ ESTABA EL ERROR PRINCIPAL)
    const formModal = document.getElementById('form-modal-generico');
    if (formModal) {
        formModal.addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = document.getElementById('modal-id').value;
            const data = {
                nombre: document.getElementById('edit-nombre').value,
                apellido: document.getElementById('edit-apellido').value,
                fecha_nacimiento: document.getElementById('edit-fecha').value,
                sexo: document.getElementById('edit-sexo').value,
                documento: document.getElementById('edit-doc').value,
                telefono: document.getElementById('edit-tel').value,
                correo: document.getElementById('edit-correo').value,
                direccion: document.getElementById('edit-dir').value,
                id_tutor: document.getElementById('edit-tutor').value
            };

            const res = await fetch(`/api/estudiantes/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (res.ok) {
                alert('Estudiante actualizado correctamente');
                cerrarModal();
                await cargarEstudiantes();
            } else {
                alert('Error al actualizar el estudiante');
            }
        });
    }
});

// Cargar desplegable de tutores
async function cargarTutoresDropdown() {
    try {
        const res = await fetch('/api/tutores');
        const tutores = await res.json();
        const selectTutor = document.getElementById('select-tutor');
        if (!selectTutor) return;

        selectTutor.innerHTML = '<option value="">Selecciona un tutor (Opcional)...</option>';
        tutores.forEach(t => {
            selectTutor.innerHTML += `<option value="${t.id_tutor}">${t.nombre} ${t.apellido} (${t.parentesco})</option>`;
        });
    } catch (error) {
        console.error("Error al cargar tutores:", error);
    }
}

// Cargar la tabla de estudiantes con botones funcionales
async function cargarEstudiantes() {
    try {
        const res = await fetch('/api/estudiantes');
        const estudiantes = await res.json();
        const tbody = document.getElementById('tabla-estudiantes');
        if (!tbody) return;

        tbody.innerHTML = '';
        estudiantes.forEach(e => {
            const tutorInfo = e.tutor_nombre ? `${e.tutor_nombre} ${e.tutor_apellido}` : '<span style="color: #94a3b8;">Sin tutor</span>';
            
            // Formatear la fecha para que el input type="date" la lea bien (YYYY-MM-DD)
            const fechaFormateada = e.fecha_nacimiento ? e.fecha_nacimiento.split('T')[0] : '';

            tbody.innerHTML += `
                <tr>
                    <td>${e.id_estudiante}</td>
                    <td><strong>${e.nombre} ${e.apellido}</strong></td>
                    <td>${e.documento || 'N/D'}</td>
                    <td>${e.sexo}</td>
                    <td>${tutorInfo}</td>
                    <td>
                        <button onclick="abrirModalEditarEstudiante(
                            ${e.id_estudiante}, 
                            '${e.nombre || ''}', 
                            '${e.apellido || ''}', 
                            '${fechaFormateada}', 
                            '${e.sexo || ''}', 
                            '${e.documento || ''}', 
                            '${e.telefono || ''}', 
                            '${e.correo || ''}', 
                            '${e.direccion || ''}', 
                            ${e.id_tutor || 'null'}
                        )" style="width: 80px; background-color: #20243c; color: white; border: none; padding: 6px 0; border-radius: 4px; cursor: pointer; margin-right: 4px;">Editar</button>
                        
                        <button onclick="eliminarEstudiante(${e.id_estudiante})" 
                            style="width: 80px; background-color: #ef4444; color: white; border: none; padding: 6px 0; border-radius: 4px; cursor: pointer;">Borrar</button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        console.error("Error al cargar estudiantes:", error);
    }
}

// Abrir modal y darle estilos idénticos a cada input para que no se vean desalineados
function abrirModalEditarEstudiante(id, nombre, apellido, fecha, sexo, doc, tel, correo, dir, id_tutor) {
    const contenedor = document.getElementById('modal-campos');
    
    // Estilo común para todos los campos de texto y selects del modal
    const estiloInput = "width: 100%; padding: 10px; margin-bottom: 12px; border: 1px solid #cbd5e1; border-radius: 5px; font-size: 1rem; box-sizing: border-box;";
    
    contenedor.innerHTML = `
        <label style="font-size: 0.85rem; font-weight: bold; color: #475569;">Nombre</label>
        <input type="text" id="edit-nombre" value="${nombre}" style="${estiloInput}" required>

        <label style="font-size: 0.85rem; font-weight: bold; color: #475569;">Apellido</label>
        <input type="text" id="edit-apellido" value="${apellido}" style="${estiloInput}" required>

        <label style="font-size: 0.85rem; font-weight: bold; color: #475569;">Fecha de Nacimiento</label>
        <input type="date" id="edit-fecha" value="${fecha}" style="${estiloInput}">

        <label style="font-size: 0.85rem; font-weight: bold; color: #475569;">Sexo</label>
        <select id="edit-sexo" style="${estiloInput}" required>
            <option value="M" ${sexo === 'M' ? 'selected' : ''}>Masculino</option>
            <option value="F" ${sexo === 'F' ? 'selected' : ''}>Femenino</option>
        </select>

        <label style="font-size: 0.85rem; font-weight: bold; color: #475569;">Documento</label>
        <input type="text" id="edit-doc" value="${doc}" style="${estiloInput}">

        <label style="font-size: 0.85rem; font-weight: bold; color: #475569;">Teléfono</label>
        <input type="text" id="edit-tel" value="${tel}" style="${estiloInput}">

        <label style="font-size: 0.85rem; font-weight: bold; color: #475569;">Correo</label>
        <input type="email" id="edit-correo" value="${correo}" style="${estiloInput}" required>

        <label style="font-size: 0.85rem; font-weight: bold; color: #475569;">Dirección</label>
        <input type="text" id="edit-dir" value="${dir}" style="${estiloInput}" required>

        <label style="font-size: 0.85rem; font-weight: bold; color: #475569;">Tutor Encargado</label>
        <select id="edit-tutor" style="${estiloInput}">
            ${document.getElementById('select-tutor').innerHTML}
        </select>
    `;

    document.getElementById('modal-id').value = id;
    document.getElementById('edit-tutor').value = id_tutor || '';
    document.getElementById('modal-titulo').innerText = 'Editar Estudiante';
    document.getElementById('modal-global').style.display = 'flex';
}

function cerrarModal() {
    document.getElementById('modal-global').style.display = 'none';
}

async function eliminarEstudiante(id) {
    if (!confirm('¿Seguro que deseas eliminar este estudiante?')) return;
    const res = await fetch(`/api/estudiantes/${id}`, { method: 'DELETE' });
    if (res.ok) {
        alert('Estudiante eliminado correctamente');
        await cargarEstudiantes();
    } else {
        alert('Error al eliminar el estudiante');
    }
}