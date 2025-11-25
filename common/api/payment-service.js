import apiClient from './api-client.js';

class PaymentService {
    async getAllPaymentMethods() {
        try {
            const userDataString = localStorage.getItem('userData') || localStorage.getItem('usuario');
            const userData = userDataString ? JSON.parse(userDataString) : null;

            const userId = userData?.id_user || userData?.id || userData?.idUsuario || userData?.ID_Usuario;

            if (!userId) {
                console.warn("❌ No hay usuario logueado");
                return { success: false, error: "Usuario no identificado", data: [] };
            }

            console.log('🔍 Obteniendo métodos de pago para usuario:', userId);

            const response = await apiClient.get(`/api/payments?idUsuario=${userId}`);
            console.log('📦 Respuesta completa de la API:', response);

            // ✅ CORRECCIÓN: El backend devuelve un array directo
            let paymentsData = Array.isArray(response) ? response : [];

            console.log('✅ Métodos de pago procesados:', paymentsData);

            return { 
                success: true, 
                data: paymentsData,
                count: paymentsData.length 
            };
        } catch (error) {
            console.error("❌ Error al obtener métodos de pago:", error);
            return { 
                success: false, 
                error: error.message,
                data: [] 
            };
        }
    }

    async addPaymentMethod(paymentData) {
        try {
            console.log('💳 INICIANDO addPaymentMethod con datos:', paymentData);

            const userDataString = localStorage.getItem('userData') || localStorage.getItem('usuario');
            const userData = userDataString ? JSON.parse(userDataString) : null;

            console.log("👤 Datos del usuario en LocalStorage:", userData);

            const userId = paymentData.idUsuario || userData?.id_user || userData?.id || userData?.idUsuario || userData?.ID_Usuario;

            if (!userId) {
                console.error('❌ No se pudo obtener el ID del usuario');
                throw new Error("Usuario no identificado: No se encontró el ID");
            }

            console.log('✅ ID de usuario obtenido:', userId);

            const detallesString = `Tarjeta terminada en ${paymentData.num_tarjeta.slice(-4)} | Exp: ${paymentData.fecha_expiracion} | Titular: ${paymentData.nombre_tarjeta}`;

            const requestBody = {
                idUsuario: parseInt(userId),
                tipo: paymentData.tipo || "Tarjeta",
                detalles: paymentData.detalles || detallesString
            };

            console.log('📤 Enviando request body:', requestBody);

            const response = await apiClient.post('/api/payments', requestBody);
            
            console.log('✅ Respuesta del servidor:', response);

            return { success: true, data: response };
        } catch (error) {
            console.error('❌ Error en addPaymentMethod:', error);
            return { success: false, error: error.message };
        }
    }

    async deletePaymentMethod(id) {
        try {
            if (!id) {
                throw new Error('ID de método de pago no válido');
            }

            console.log('🗑️ Eliminando método de pago ID:', id);

            await apiClient.delete(`/api/payments/${id}`);

            return { success: true };
        } catch (error) {
            console.error('❌ Error eliminando método de pago:', error);
            return { success: false, error: error.message };
        }
    }
}

export default new PaymentService();