document.addEventListener('DOMContentLoaded', async () => {
    await cargarTandasDropdown();
    await cargarNiveles();
    await cargarGrados();

    // Guardar Nivel
    const formNivel = document.getElementById('form-nivel');
    if (formNivel) {
        formNivel.addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = {
                id_tanda: document.getElementById('select-tanda').value,
                nombre: document.getElementById('nombre_nivel').value,
                descripcion: document.getElementById('desc_nivel').value
            };
            await fetch('/api/niveles', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            formNivel.reset();
            await cargarNiveles(); 
        });
    }

    // Guardar Grado
    const formGrado = document.getElementById('form-grado');
    if (formGrado) {
        formGrado.addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = {
                id_nivel: document.getElementById('select-nivel').value,
                nombre: document.getElementById('nombre_grado').value
            };
            await fetch('/api/grados', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            formGrado.reset();
            await cargarGrados(); 
        });
    }
});

// 1. Cargar Tandas en el Desplegable
async function cargarTandasDropdown() {
    try {
        console.log("1. Intentando hacer fetch a /api/tandas...");
        const res = await fetch('/api/tandas');
        
        if (!res.ok) {
            console.error("¡El servidor respondió con un error HTTP!", res.status);
            return;
        }

        const tandas = await res.json();
        console.log("2. Tandas JSON recibidas con éxito:", tandas);

        const select = document.getElementById('select-tanda');

        select.innerHTML = '<option value="">Selecciona una tanda...</option>';
        
        tandas.forEach(t => {
            select.innerHTML += `<option value="${t.id_tanda}">${t.nombre}</option>`;
        });
        console.log("3. ¡Desplegable de tandas llenado con éxito!");
    } catch (error) {
        
        console.error("Error en la red o ejecución:", error);
    }
}
// 2. Cargar Niveles (Tabla y Desplegable)
async function cargarNiveles() {
    try {
        const res = await fetch('/api/niveles');
        const niveles = await res.json();
        
        const tbody = document.getElementById('tabla-niveles');
        if (tbody) {
            tbody.innerHTML = '';
            niveles.forEach(n => {
                tbody.innerHTML += `
                    <tr>
                        <td>${n.id_nivel}</td>
                        <td><strong>${n.nombre}</strong></td>
                        <td>${n.tanda_nombre || 'N/A'}</td>
                        <td>${n.descripcion || ''}</td>
                    </tr>
                `;
            });
        }

        const selectNivel = document.getElementById('select-nivel');
        if (selectNivel) {
            selectNivel.innerHTML = '<option value="">Selecciona un nivel...</option>';
            niveles.forEach(n => {
                selectNivel.innerHTML += `<option value="${n.id_nivel}">${n.nombre} (${n.tanda_nombre || ''})</option>`;
            });
        }
    } catch (error) {
        console.error("Error al cargar niveles:", error);
    }
}

// 3. Cargar Grados en la Tabla
async function cargarGrados() {
    try {
        const res = await fetch('/api/grados');
        const grados = await res.json();
        const tbody = document.getElementById('tabla-grados');
        if (!tbody) return;

        tbody.innerHTML = '';
        grados.forEach(g => {
            tbody.innerHTML += `
                <tr>
                    <td>${g.id_grado}</td>
                    <td><strong>${g.nombre}</strong></td>
                    <td>${g.nivel_nombre || 'N/A'}</td>
                </tr>
            `;
        });
    } catch (error) {
        console.error("Error al cargar grados:", error);
    }
}