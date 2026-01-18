// Configuración de Supabase
const SUPABASE_URL = 'https://tu-proyecto-supabase.supabase.co';
const SUPABASE_ANON_KEY = 'tu-clave-anon-supabase';

// Inicializar Supabase (reemplaza con tus credenciales)
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Variables globales
let menuToggle, navMenu, reservaForm, confirmModal, modalClose;

// Inicialización cuando el DOM esté cargado
document.addEventListener('DOMContentLoaded', function() {
    // Inicializar elementos
    menuToggle = document.getElementById('menuToggle');
    navMenu = document.getElementById('navMenu');
    reservaForm = document.getElementById('reservaForm');
    confirmModal = document.getElementById('confirmModal');
    modalClose = document.getElementById('modalClose');
    
    // Configurar menú móvil
    if (menuToggle) {
        menuToggle.addEventListener('click', toggleMenu);
    }
    
    // Configurar formulario de reserva
    if (reservaForm) {
        reservaForm.addEventListener('submit', submitReservaForm);
    }
    
    // Configurar modal
    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }
    
    // Cerrar modal al hacer clic fuera
    window.addEventListener('click', function(event) {
        if (event.target === confirmModal) {
            closeModal();
        }
    });
    
    // Cerrar modal con botón X
    const modalCloseBtn = document.querySelector('.modal-close');
    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', closeModal);
    }
    
    // Configurar formulario de newsletter
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', submitNewsletterForm);
    }
    
    // Configurar fecha mínima en el campo de fecha (hoy)
    const fechaInput = document.getElementById('fecha');
    if (fechaInput) {
        const today = new Date().toISOString().split('T')[0];
        fechaInput.min = today;
        
        // Establecer fecha por defecto (mañana)
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const tomorrowFormatted = tomorrow.toISOString().split('T')[0];
        fechaInput.value = tomorrowFormatted;
    }
    
    // Configurar horas disponibles según el día de la semana
    const horaSelect = document.getElementById('hora');
    if (horaSelect) {
        // Limpiar opciones existentes
        while (horaSelect.options.length > 1) {
            horaSelect.remove(1);
        }
        
        // Horarios disponibles (ajusta según tu negocio)
        const horasDisponibles = [
            '09:00', '10:00', '11:00', '12:00', 
            '13:00', '14:00', '15:00', '16:00', '17:00'
        ];
        
        // Agregar opciones
        horasDisponibles.forEach(hora => {
            const option = document.createElement('option');
            option.value = hora;
            
            // Convertir formato 24h a 12h para mostrar
            const hora12 = convertirHora12(hora);
            option.textContent = hora12;
            
            horaSelect.appendChild(option);
        });
    }
    
    // Actualizar año actual en el footer
    const currentYear = new Date().getFullYear();
    const yearElements = document.querySelectorAll('.footer-bottom p');
    yearElements.forEach(element => {
        element.textContent = element.textContent.replace('2023', currentYear);
    });
});

// Función para alternar menú móvil
function toggleMenu() {
    navMenu.classList.toggle('active');
    
    // Cambiar ícono del botón
    const icon = menuToggle.querySelector('i');
    if (navMenu.classList.contains('active')) {
        icon.classList.remove('fa-bars');
        icon.classList.add('fa-times');
    } else {
        icon.classList.remove('fa-times');
        icon.classList.add('fa-bars');
    }
}

// Función para manejar el envío del formulario de reserva
async function submitReservaForm(event) {
    event.preventDefault();
    
    // Obtener datos del formulario
    const nombre = document.getElementById('nombre').value;
    const telefono = document.getElementById('telefono').value;
    const email = document.getElementById('email').value;
    const servicio = document.getElementById('servicio').value;
    const fecha = document.getElementById('fecha').value;
    const hora = document.getElementById('hora').value;
    const comentarios = document.getElementById('comentarios').value;
    
    // Validar datos
    if (!nombre || !telefono || !email || !servicio || !fecha || !hora) {
        mostrarAlerta('Por favor, completa todos los campos obligatorios.', 'error');
        return;
    }
    
    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        mostrarAlerta('Por favor, ingresa un email válido.', 'error');
        return;
    }
    
    // Crear objeto de reserva
    const reserva = {
        nombre,
        telefono,
        email,
        servicio,
        fecha,
        hora,
        comentarios,
        estado: 'pendiente',
        fecha_creacion: new Date().toISOString()
    };
    
    try {
        // En producción, aquí se guardaría en Supabase
        console.log('Reserva a guardar:', reserva);
        
        // Simular guardado en Supabase
        // const { data, error } = await supabase
        //     .from('reservas')
        //     .insert([reserva]);
        
        // if (error) throw error;
        
        // Simulación de éxito
        setTimeout(() => {
            // Mostrar modal de confirmación
            mostrarModalConfirmacion(reserva);
            
            // Limpiar formulario
            reservaForm.reset();
            
            // Restablecer fecha a mañana
            const fechaInput = document.getElementById('fecha');
            if (fechaInput) {
                const tomorrow = new Date();
                tomorrow.setDate(tomorrow.getDate() + 1);
                const tomorrowFormatted = tomorrow.toISOString().split('T')[0];
                fechaInput.value = tomorrowFormatted;
            }
        }, 1000);
        
    } catch (error) {
        console.error('Error al guardar la reserva:', error);
        mostrarAlerta('Hubo un error al procesar tu reserva. Por favor, inténtalo de nuevo.', 'error');
    }
}

// Función para mostrar modal de confirmación
function mostrarModalConfirmacion(reserva) {
    // Formatear fecha y hora
    const fechaFormateada = new Date(reserva.fecha).toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    // Convertir hora a formato 12h
    const hora12 = convertirHora12(reserva.hora);
    
    // Obtener nombre del servicio
    const servicioSelect = document.getElementById('servicio');
    const servicioTexto = servicioSelect.options[servicioSelect.selectedIndex].text;
    
    // Crear mensaje personalizado
    const mensaje = `
        <p><strong>${reserva.nombre}</strong>, tu cita para <strong>${servicioTexto}</strong> ha sido agendada exitosamente.</p>
        <p><strong>Fecha:</strong> ${fechaFormateada}</p>
        <p><strong>Hora:</strong> ${hora12}</p>
        <p>Te hemos enviado un correo de confirmación a <strong>${reserva.email}</strong> con todos los detalles.</p>
        <p>Recuerda llegar 10 minutos antes de tu cita.</p>
    `;
    
    // Mostrar mensaje en el modal
    const modalMessage = document.getElementById('modalMessage');
    if (modalMessage) {
        modalMessage.innerHTML = mensaje;
    }
    
    // Mostrar modal
    confirmModal.style.display = 'flex';
}

// Función para cerrar modal
function closeModal() {
    confirmModal.style.display = 'none';
}

// Función para manejar el envío del formulario de newsletter
function submitNewsletterForm(event) {
    event.preventDefault();
    
    const emailInput = event.target.querySelector('input[type="email"]');
    const email = emailInput.value;
    
    if (!email) {
        mostrarAlerta('Por favor, ingresa tu email.', 'error');
        return;
    }
    
    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        mostrarAlerta('Por favor, ingresa un email válido.', 'error');
        return;
    }
    
    // En producción, aquí se guardaría en Supabase
    console.log('Email para newsletter:', email);
    
    // Mostrar mensaje de éxito
    mostrarAlerta('¡Gracias por suscribirte! Te hemos enviado un email de confirmación.', 'success');
    
    // Limpiar campo
    emailInput.value = '';
}

// Función para mostrar alertas
function mostrarAlerta(mensaje, tipo) {
    // Crear elemento de alerta
    const alerta = document.createElement('div');
    alerta.className = `alerta alerta-${tipo}`;
    alerta.textContent = mensaje;
    
    // Estilos de alerta
    alerta.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 5px;
        color: white;
        font-weight: 500;
        z-index: 3000;
        animation: slideIn 0.3s ease;
        max-width: 400px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.1);
    `;
    
    // Colores según tipo
    if (tipo === 'error') {
        alerta.style.backgroundColor = '#f44336';
    } else if (tipo === 'success') {
        alerta.style.backgroundColor = '#4CAF50';
    } else {
        alerta.style.backgroundColor = '#2196F3';
    }
    
    // Agregar al DOM
    document.body.appendChild(alerta);
    
    // Remover después de 5 segundos
    setTimeout(() => {
        alerta.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (alerta.parentNode) {
                alerta.parentNode.removeChild(alerta);
            }
        }, 300);
    }, 5000);
    
    // Agregar estilos CSS para animaciones
    if (!document.querySelector('#estilos-alerta')) {
        const estilos = document.createElement('style');
        estilos.id = 'estilos-alerta';
        estilos.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(estilos);
    }
}

// Función para convertir hora de formato 24h a 12h
function convertirHora12(hora24) {
    const [horas, minutos] = hora24.split(':');
    let hora = parseInt(horas);
    const ampm = hora >= 12 ? 'PM' : 'AM';
    hora = hora % 12;
    hora = hora ? hora : 12; // La hora 0 se convierte en 12
    return `${hora}:${minutos} ${ampm}`;
}

// Cerrar menú móvil al hacer clic en un enlace
document.querySelectorAll('.nav-menu a').forEach(link => {
    link.addEventListener('click', () => {
        if (navMenu.classList.contains('active')) {
            toggleMenu();
        }
    });
});