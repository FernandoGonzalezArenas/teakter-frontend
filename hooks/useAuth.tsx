'use client'
import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { authApi } from "../api/auth";
import { RegisterRequest, LoginRequest, UserData } from "../types/auth";
import axios from "axios";

interface AuthContextType {
    user: UserData | null;
    isLoading: boolean;
    error: string | null;
    login: (data: LoginRequest) => Promise<boolean>;
        logout: () => void;
    register: (data: RegisterRequest) => Promise<boolean>;
        isOwner: (resourceUserId: string | number) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

//este es el provedor que envolvera toda la aplicacion
export function AuthProvider({ children }: {children: ReactNode}) {
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
const [user, setUser ] = useState<UserData | null>(null);

const fetchCurrentUser = useCallback(async () => {
    try{
//        console.log('obteniendo los datos de el usuario en useAuth despues de iniciar sesion');
const response = await authApi.me();
//console.log('datos obtenidos: ', response.data);
setUser(response.data);
    } catch(err: unknown){
        if(axios.isAxiosError(err) && err.response?.status === 401){
        console.log('no hay sesion activa');
        } else {
console.warn('ocurrio un error inesperado al consultar la sesion: ', err);
        }
    } finally {
        setIsLoading(false);
    }
}, []);

useEffect(() => {
fetchCurrentUser();
}, [fetchCurrentUser]);

    const login = async(data: LoginRequest) => {
        setIsLoading(true);
        setError(null);
        try {
//            console.log('iniciando sesion en useAuth frontend');
            await authApi.login(data);
//            console.log('sesion iniciada, ahora se obtendran los datos de el usuario autenticado');
await fetchCurrentUser();
            return true;
    }catch(err: unknown){
        if(axios.isAxiosError(err)){
setError(err.response?.data?.message || 'usuario o contraseña incorrectos');
        }else{
            setError('ocurrio un error inesperado');
        }
return false;
    } finally {
setIsLoading(false);
    }
    };

    const logout = async() => {
try{
    await authApi.logout();
} catch {
//manejar el error silenciosamente si falla el logout en red
} finally {
    setUser(null);
}
};

const register = async(data: RegisterRequest) => {
 setIsLoading(true);
 setError(null);
 
 try {
await authApi.register(data);
return true;
 }catch(err: unknown){
    if(axios.isAxiosError(err)){
const backendError = err.response?.data;
if (backendError && typeof backendError === 'object') {
setError(backendError.message || backendError.error || 'error en el registro');
}else{
    setError(err.response?.data || 'error en el registro');
}
        }else{
        setError('ocurrio un error inesperado');
    }
return false;
 }finally{
setIsLoading(false);
 }
};

const isOwner = (resourceUserId: string | number) => {
if(!user || user.userId === undefined || user.userId === null) return false;

return String(user?.userId )=== String(resourceUserId);
};

return ( 
<AuthContext.Provider value={{ user, isLoading, error, login, logout, register, isOwner}}>
{children}
</AuthContext.Provider>
);
}

export const useAuth = () => {
const context = useContext(AuthContext);
if (!context) {
    throw new Error("useAuth debe sser usado dentro de un AuthProvider");
}
return context;
}