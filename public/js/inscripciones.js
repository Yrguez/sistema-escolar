document.addEventListener('DOMContentLoaded', async () => {
    await cargarFiltrosInscripcion();
    await cargarInscripciones();

    const form = document.getElementById('form-inscripcion');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = {
                id_estudiante: document.getElementById('select-estudiante').value,
                id_seccion: document.getElementById('select-seccion').value,
                id_year: document.getElementById('select-year').value
            };

            const res = await fetch('/api/inscripciones', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (res.ok) {
                form.reset();
                await cargarInscripciones();
                alert('¡Inscripción realizada con éxito!');
            } else {
                alert('Error al procesar la inscripción');
            }
        });
    }
});

async function cargarFiltrosInscripcion() {
    try {
        // Cargar Estudiantes
        const resEst = await fetch('/api/estudiantes');
        const estudiantes = await resEst.json();
        const selectEst = document.getElementById('select-estudiante');
        selectEst.innerHTML = '<option value="">Selecciona un estudiante...</option>';
        estudiantes.forEach(e => {
            selectEst.innerHTML += `<option value="${e.id_estudiante}">${e.nombre} ${e.apellido} (Doc: ${e.documento || 'N/D'})</option>`;
        });

        // Cargar Secciones
        const resSec = await fetch('/api/secciones');
        const secciones = await resSec.json();
        const selectSec = document.getElementById('select-seccion');
        selectSec.innerHTML = '<option value="">Selecciona una sección...</option>';
        secciones.forEach(s => {
            selectSec.innerHTML += `<option value="${s.id_seccion}">${s.seccion_nombre} - Grado: ${s.grado_nombre}</option>`;
        });

        // Cargar Años Escolares
        const resYear = await fetch('/api/school-year');
        const years = await resYear.json();
        const selectYear = document.getElementById('select-year');
        selectYear.innerHTML = '<option value="">Selecciona un año escolar...</option>';
        years.forEach(y => {
            selectYear.innerHTML += `<option value="${y.id_year}">${y.nombre}</option>`;
        });
    } catch (error) {
        console.error("Error al cargar dependencias de inscripción:", error);
    }
}

async function cargarInscripciones() {
    try {
        const res = await fetch('/api/inscripciones');
        const inscripciones = await res.json();
        const tbody = document.getElementById('tabla-inscripciones');
        if (!tbody) return;

        tbody.innerHTML = '';
        inscripciones.forEach(i => {
            tbody.innerHTML += `
                <tr>
                    <td>${i.id_inscripcion}</td>
                    <td><strong>${i.estudiante_nombre} ${i.estudiante_apellido}</strong></td>
                    <td>${i.seccion_nombre}</td>
                    <td>${i.year_nombre}</td>
                    <td>${i.fecha_inscripcion ? i.fecha_inscripcion.split('T')[0] : 'N/D'}</td>
                </tr>
            `;
        });
    } catch (error) {
        console.error("Error al cargar inscripciones:", error);
    }
}