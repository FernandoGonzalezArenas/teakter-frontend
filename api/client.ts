/*
client.ts
*/

import axios from 'axios';

//definimos la url principal de acceso al backend
const API_BASE_URL =process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/media/api/v1';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-type':'application/json',
    },
    withCredentials: true,
})

//interseptor para el token
apiClient.interceptors.response.use((response) => response, 
async (error) => {
const originalRequest= error.config;
if(!error.response) {
return Promise.reject(error);
}

//evitar bucles en endpoints que no deben intentar refrescar el token
const isAuthEndpoint =
originalRequest?.url?.includes('/auth/login') ||
originalRequest?.url?.includes('/auth/register') ||
originalRequest?.url?.includes('/auth/logout') ||
originalRequest?.url?.includes('/auth/refresh') ||
originalRequest?.url?.includes('/auth/me');

if (isAuthEndpoint) {
    return Promise.reject(error);
}

/*
if (error.response && error.response.status === 404) {
    console.warn(`¡alerta 404 detectada en la ruta: ${originalRequest.url}!`);
    console.trace(); //que componentes pasaron por aqui cuando dio el 404
}
*/

//si resibimos un 401 y no hemos intentado refrescar el token en esta peticion
if (error.response.status === 401 && !originalRequest._retry) {
//    console.log('se obtubo un 401 y aun no se intenta refrescar el token');
    originalRequest._retry=true;

    try{
        //la cookie refreshToken viaja automaticamente hacia /authh/refresh
//        console.log('refrescando tokens y se adjuntan automaticamente a la cookie');
        await apiClient.post('/auth/refresh');
//console.log('token refrescado y cookie actualizada');
        //reintentamos la peticion original (ahora la cookie accessToken estara actualizada)
        return apiClient(originalRequest);
    } catch(refreshError) {
        if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
            window.location.href='/login';
        }
        return Promise.reject(refreshError);
    }
}
return Promise.reject(error);
})

export default apiClient;