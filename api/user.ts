import apiClient from "./client";
import { user, uploadUrlResponse } from "@/types/user";

export const userApi = {
    //obtener un perfil
    getProfile: async (id: string) => {
        try{
        const response = await apiClient.get<user>(`/users/${id}`);
        return response.data;
        } catch(error: any){
            if (error.response?.status===404) {
                return null;
            }
            throw error; //se propagan otros errores reales de red o servidor
        }
    },

    //actualizar el perfil
    updateProfile:  async(data: {bio: string, profilePictureUrl: string, privacyLikes: boolean, privacySubs: boolean}) => {
        const response = await apiClient.put<user>('/users/me', data);
        return response.data;
    },

 //obtener URL firmada para subir la foto de perfil
 uploadUrlProfile: async(filename: string) => {
    const response = await apiClient.get<uploadUrlResponse>('/users/upload-ppu', {
        params: {filename}
    });
    return response.data;
 }   
}