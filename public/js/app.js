document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM cargado, ejecutando cargarYears...");
    cargarYears(); 

    const form = document.getElementById('form-school-year');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const data = {
                nombre: document.getElementById('nombre').value,
                fecha_inicio: document.getElementById('fecha_inicio').value,
                fecha_fin: document.getElementById('fecha_fin').value
            };

            try {
                const response = await fetch('/api/school-year', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });

                if (response.ok) {
                    alert('¡Año escolar creado con éxito!');
                    form.reset();
                    cargarYears(); 
                } else {
                    alert('Hubo un error al guardar');
                }
            } catch (error) {
                console.error('Error en el submit:', error);
            }
        });
    }
});

async function cargarYears() {
    try {
        console.log("Haciendo fetch a /api/school-year...");
        const respuesta = await fetch('/api/school-year');
        const years = await respuesta.json();
        
        const tbody = document.getElementById('tabla-school-year');
        if (!tbody) return;

        tbody.innerHTML = ''; 

        if (!Array.isArray(years) || years.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" style="text-align: center;">No hay registros disponibles</td></tr>`;
            return;
        }

        years.forEach(year => {
            const fInicio = year.fecha_inicio ? year.fecha_inicio.split('T')[0] : 'N/A';
            const fFin = year.fecha_fin ? year.fecha_fin.split('T')[0] : 'N/A';
            const estadoTexto = year.estado === 1 ? 'Activo' : 'Inactivo';

            const fila = document.createElement('tr');
            fila.innerHTML = `
                <td>${year.id_year}</td>
                <td><strong>${year.nombre}</strong></td>
                <td>${fInicio}</td>
                <td>${fFin}</td>
                <td>${estadoTexto}</td>
                <td>
                    <button onclick="eliminarYear(${year.id_year})" 
                            style="width: 90px; background-color: #ef4444; color: white; border: none; padding: 6px 0; border-radius: 4px; cursor: pointer; font-weight: 500; text-align: center;">
                        Eliminar
                    </button>
                </td>
            `;
            tbody.appendChild(fila);
        });
    } catch (error) {
        console.error('Error al cargar datos en la UI:', error);
    }
}

// Eliminar school year
async function eliminarYear(id) {
    if (!confirm('¿Estás seguro de que deseas eliminar este año escolar?')) return;

    try {
        const response = await fetch(`/api/school-year/${id}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (response.ok) {
            alert('Año escolar eliminado con éxito.');
            cargarYears();
        } else {
            // Muestra el mensaje que mandó el servidor (ej. "tiene estudiantes inscritos")
            alert(data.error || 'No se pudo eliminar el registro.');
        }
    } catch (error) {
        console.error('Error al conectar con el servidor:', error);
    }
}