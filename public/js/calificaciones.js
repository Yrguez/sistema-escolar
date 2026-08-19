document.addEventListener('DOMContentLoaded', async () => {
    // 1. Cargar datos iniciales
    await cargarTodosLosGrados();
    await cargarMateriasFiltro();
    await cargarCalificaciones();

    // 2. Eventos para el Formulario Principal (Registro de Notas)
    const selectGrado = document.getElementById('select-grado');
    const selectSeccion = document.getElementById('select-seccion');
    const selectEstudiante = document.getElementById('select-estudiante');

    if (selectGrado) {
        selectGrado.addEventListener('change', async (e) => {
            const id_grado = e.target.value;
            selectSeccion.innerHTML = '<option value="">Selecciona una sección...</option>';
            selectEstudiante.innerHTML = '<option value="">Primero selecciona una sección...</option>';
            selectEstudiante.disabled = true;

            if (!id_grado) {
                selectSeccion.disabled = true;
                return;
            }

            await poblarSeccionesDropdown(id_grado, selectSeccion);
        });
    }

    if (selectSeccion) {
        selectSeccion.addEventListener('change', async (e) => {
            const id_seccion = e.target.value;
            selectEstudiante.innerHTML = '<option value="">Selecciona un estudiante...</option>';

            if (!id_seccion) {
                selectEstudiante.disabled = true;
                return;
            }

            try {
                const res = await fetch(`/api/estudiantes/seccion/${id_seccion}`);
                const estudiantes = await res.json();

                selectEstudiante.disabled = false;
                if (estudiantes.length === 0) {
                    selectEstudiante.innerHTML = '<option value="">No hay estudiantes inscritos en esta sección</option>';
                    return;
                }

                estudiantes.forEach(est => {
                    selectEstudiante.innerHTML += `<option value="${est.id_estudiante}">${est.nombre} ${est.apellido}</option>`;
                });
            } catch (error) {
                console.error("Error al cargar estudiantes de la sección:", error);
            }
        });
    }

    // 3. Eventos para la Sección de Consulta por Grupo (Abajo)
    const filtroGrado = document.getElementById('filtro-grado');
    const filtroSeccion = document.getElementById('filtro-seccion');
    const filtroPeriodo = document.getElementById('filtro-periodo');

    if (filtroGrado) {
        filtroGrado.addEventListener('change', async (e) => {
            const id_grado = e.target.value;
            filtroSeccion.innerHTML = '<option value="">Selecciona una sección...</option>';
            limpiarTablaGrupo();

            if (!id_grado) {
                filtroSeccion.disabled = true;
                return;
            }

            await poblarSeccionesDropdown(id_grado, filtroSeccion);
        });
    }

    if (filtroSeccion) {
        filtroSeccion.addEventListener('change', async () => {
            validarYcargarConsultaGrupo();
        });
    }

    if (filtroPeriodo) {
        filtroPeriodo.addEventListener('change', async () => {
            validarYcargarConsultaGrupo();
        });
    }

    // 4. Envío del Formulario de Registro
    const form = document.getElementById('form-calificacion');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = {
                id_estudiante: document.getElementById('select-estudiante').value,
                id_materia: document.getElementById('select-materia').value,
                periodo: document.getElementById('periodo').value,
                calificacion: document.getElementById('calificacion').value,
                literal: document.getElementById('literal').value,
                observacion: document.getElementById('observacion').value
            };

            const res = await fetch('/api/calificaciones', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (res.ok) {
                form.reset();
                if (selectSeccion) selectSeccion.disabled = true;
                if (selectEstudiante) selectEstudiante.disabled = true;
                await cargarCalificaciones();
                
                // Actualizar la tabla de abajo si hay una sección seleccionada
                const id_seccion_activa = document.getElementById('filtro-seccion').value;
                if (id_seccion_activa) validarYcargarConsultaGrupo();

                alert('¡Calificación guardada con éxito!');
            } else {
                alert('Error al guardar la calificación');
            }
        });
    }

    // 5. Configuración del Modal y Formulario de Edición
    const modal = document.getElementById('modal-editar');
    const btnCancelar = document.getElementById('btn-cancelar-edit');
    const formEditar = document.getElementById('form-editar');

    if (btnCancelar) {
        btnCancelar.addEventListener('click', () => {
            if (modal) modal.style.display = 'none';
        });
    }

    if (formEditar) {
        formEditar.addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = document.getElementById('edit-id-calificacion').value;
            const data = {
                periodo: document.getElementById('edit-periodo').value,
                calificacion: document.getElementById('edit-calificacion').value,
                literal: document.getElementById('edit-literal').value,
                observacion: document.getElementById('edit-observacion').value
            };

            try {
                const res = await fetch(`/api/calificaciones/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });

                if (res.ok) {
                    if (modal) modal.style.display = 'none';
                    alert('Calificación actualizada con éxito');
                    await cargarCalificaciones();
                    
                    const id_seccion_activa = document.getElementById('filtro-seccion').value;
                    if (id_seccion_activa) validarYcargarConsultaGrupo();
                } else {
                    alert('Error al actualizar la calificación');
                }
            } catch (error) {
                console.error("Error al actualizar:", error);
            }
        });
    }
});

// Función auxiliar para disparar la carga según sección y periodo seleccionados
function validarYcargarConsultaGrupo() {
    const id_seccion = document.getElementById('filtro-seccion').value;
    const periodo = document.getElementById('filtro-periodo').value;

    if (!id_seccion) {
        limpiarTablaGrupo();
        return;
    }
    cargarCalificacionesPorSeccion(id_seccion, periodo);
}

// --- FUNCIONES AUXILIARES REUTILIZABLES ---

async function cargarTodosLosGrados() {
    try {
        const res = await fetch('/api/grados');
        const grados = await res.json();
        
        const selectGrado = document.getElementById('select-grado');
        const filtroGrado = document.getElementById('filtro-grado');
        
        const optionsHTML = '<option value="">Selecciona un grado...</option>' + 
            grados.map(g => `<option value="${g.id_grado}">${g.nombre}</option>`).join('');

        if (selectGrado) selectGrado.innerHTML = optionsHTML;
        if (filtroGrado) filtroGrado.innerHTML = optionsHTML;
    } catch (error) {
        console.error("Error al cargar grados:", error);
    }
}

async function cargarMateriasFiltro() {
    try {
        const res = await fetch('/api/materias');
        const materias = await res.json();
        const selectMat = document.getElementById('select-materia');
        if (!selectMat) return;

        selectMat.innerHTML = '<option value="">Selecciona una materia...</option>';
        materias.forEach(m => {
            selectMat.innerHTML += `<option value="${m.id_materia}">${m.nombre}</option>`;
        });
    } catch (error) {
        console.error("Error al cargar materias:", error);
    }
}

async function poblarSeccionesDropdown(id_grado, elementoSelect) {
    try {
        const res = await fetch('/api/secciones');
        const todasLasSecciones = await res.json();
        
        const filtradas = todasLasSecciones.filter(s => String(s.id_grado) === String(id_grado));

        if (filtradas.length === 0) {
            elementoSelect.innerHTML = '<option value="">No hay secciones para este grado</option>';
            elementoSelect.disabled = true;
            return;
        }

        elementoSelect.disabled = false;
        filtradas.forEach(s => {
            elementoSelect.innerHTML += `<option value="${s.id_seccion}">${s.seccion_nombre}</option>`;
        });
    } catch (error) {
        console.error("Error al filtrar secciones:", error);
    }
}

async function cargarCalificaciones() {
    try {
        const res = await fetch('/api/calificaciones');
        const calificaciones = await res.json();
        const tbody = document.getElementById('tabla-calificaciones');
        if (!tbody) return;

        tbody.innerHTML = '';
        calificaciones.forEach(c => {
            tbody.innerHTML += `
                <tr>
                    <td><strong>${c.estudiante_nombre} ${c.estudiante_apellido}</strong></td>
                    <td>${c.materia_nombre}</td>
                    <td>Periodo ${c.periodo}</td>
                    <td><span style="font-weight: bold; color: #2563eb;">${c.calificacion}</span></td>
                    <td>${c.literal || '-'}</td>
                    <td>${c.observacion || '-'}</td>
                    <td>
                        <button onclick="abrirModalEditar(${c.id_calificacion}, '${c.periodo}', ${c.calificacion}, '${c.literal || ''}', '${c.observacion || ''}')" style="background: #20243c; color: white; border: none; padding: 5px 8px; border-radius: 4px; cursor: pointer; margin-right: 4px; display:block; width:80px;">Editar</button>
                        <button onclick="eliminarCalificacion(${c.id_calificacion})" style="background: #ef4444; color: white; border: none; padding: 5px 8px; border-radius: 4px; cursor: pointer; display:block; width:80px; margin-top:5px;">Eliminar</button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        console.error("Error al cargar la tabla de calificaciones:", error);
    }
}

async function cargarCalificacionesPorSeccion(id_seccion, periodo = 'todos') {
    try {
        const res = await fetch(`/api/calificaciones/seccion/${id_seccion}?periodo=${periodo}`);
        const calificaciones = await res.json();
        const tbody = document.getElementById('tabla-calificaciones-grupo');
        if (!tbody) return;

        tbody.innerHTML = '';

        if (calificaciones.length === 0) {
            tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: #64748b;">No hay calificaciones registradas con estos criterios.</td></tr>`;
            return;
        }

        calificaciones.forEach(c => {
            const notaMostrar = c.calificacion_final ? parseFloat(c.calificacion_final).toFixed(2) : c.calificacion;
            const periodoMostrar = c.calificacion_final ? 'Promedio Final' : `Periodo ${c.periodo}`;
            const obsMostrar = c.observacion || (c.calificacion_final ? 'Cálculo automático anual' : '-');

            // Si es promedio final, no mostramos botones de editar/eliminar individuales en esa fila
            const botonesAccion = c.calificacion_final ? '-' : `
                <button onclick="abrirModalEditar(${c.id_calificacion}, '${c.periodo}', ${c.calificacion}, '${c.literal || ''}', '${c.observacion || ''}')" 
                style="
                    background: #20243c; 
                    display:block;
                    color: white; 
                    border: none; 
                    padding: 5px 8px; 
                    border-radius: 4px; 
                    cursor: pointer; 
                    width:80px;
                    margin-right: 4px;"

                > Editar </button>

                <button onclick="eliminarCalificacion(${c.id_calificacion})" 
                style="
                display:block;
                background: #ef4444; 
                color: white; 
                border: none; 
                padding: 5px 8px; 
                border-radius: 4px; 
                margin-top:5px;
                width:80px;
                cursor: 
                pointer;">Eliminar</button>
            `;

            tbody.innerHTML += `
                <tr>
                    <td><strong>${c.estudiante_nombre} ${c.estudiante_apellido}</strong></td>
                    <td>${c.materia_nombre}</td>
                    <td>${periodoMostrar}</td>
                    <td><span style="font-weight: bold; color: #2563eb;">${notaMostrar}</span></td>
                    <td>${c.literal || '-'}</td>
                    <td>${obsMostrar}</td>
                    <td>${botonesAccion}</td>
                </tr>
            `;
        });
    } catch (error) {
        console.error("Error al cargar calificaciones del grupo:", error);
    }
}

// --- FUNCIONES GLOBALES DE ACCIÓN (EDITAR / ELIMINAR) ---

async function eliminarCalificacion(id_calificacion) {
    console.log("Intentando eliminar ID:", id_calificacion); 
    if (!confirm('¿Estás seguro de que deseas eliminar esta calificación?')) return;

    try {
        const res = await fetch(`/api/calificaciones/${id_calificacion}`, {
            method: 'DELETE'
        });
        
        console.log("Respuesta del servidor:", res); // <--- AÑADE ESTO

        if (res.ok) {
            await cargarCalificaciones();

        } else {
            alert('Error al intentar eliminar, revisa la consola del servidor');
        }
    } catch (error) {
        console.error("Error en la petición de eliminación:", error);
    }
}

function abrirModalEditar(id, periodo, calificacion, literal, observacion) {
    document.getElementById('edit-id-calificacion').value = id;
    document.getElementById('edit-periodo').value = periodo;
    document.getElementById('edit-calificacion').value = calificacion;
    document.getElementById('edit-literal').value = literal === '-' ? '' : literal;
    document.getElementById('edit-observacion').value = observacion === '-' ? '' : observacion;

    const modal = document.getElementById('modal-editar');
    if (modal) modal.style.display = 'flex';
}

function limpiarTablaGrupo() {
    const tbody = document.getElementById('tabla-calificaciones-grupo');
    if (tbody) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: #64748b;">Selecciona un grado y una sección para ver los registros.</td></tr>`;
    }
}