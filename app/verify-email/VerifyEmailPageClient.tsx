'use client'
import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { authApi } from "@/api/auth";
import axios from "axios";

export default function VerifyEmailPageClient(){
    const searchParams = useSearchParams();
    const router = useRouter();
    const token=searchParams.get('token');
const [status, setStatus] = useState<'loading' | 'success' | 'error'>(token ? 'loading' : 'error');
const [message, setMessage] = useState(token ? 'Verificando tu cuenta...' : 'token de verificacion no proporcionado');

useEffect(() => {
    if (!token) return;
    
let isMounted = true;

const executeVerification = async () => {
try {
    await authApi.verifyAccount(token);
if(isMounted) {
        setStatus('success');
        setMessage('¡tu cuenta ha sido verificada con exito!');
}
} catch(err) {
    if(isMounted) {
        setStatus('error');
        if (axios.isAxiosError(err)) {
const data= err.response?.data;

let errorMessage= 'token expirado o invalido';

if (typeof data === 'string') {
    errorMessage=data;
} else if (data && typeof data === 'object') {
    errorMessage= data.message || data.error || JSON.stringify(data);
}

            setMessage(errorMessage);
        } else {
            setMessage('ocurrio un error inesperado al verificar la cuenta');
        }
    }
}
}

executeVerification();

return () => {
    isMounted = false;
}
}, [token]);

return (
 <main className="max-w-md mx-auto mt-20 p-8 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl rounded-xl text-center text-zinc-900 dark:text-zinc-100">
    {status==='loading' && (
        <div className="flex flex-col items-center gap-4">
<div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"> </div>
<p className="font-medium text-zinc-600 dark:text-zinc-400">{message}</p>
        </div>
    )}

    {status==='success' && (
        <div className="flex flex-col gap-4">
            <div className="text-5xl text-emerald-500">✓</div>
            <h1 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">¡Cuenta Activada!</h1>
            <p className="text-zinc-600 dark:text-zinc-300">{message}</p>
            <button
            onClick={() => router.push('/login')}
            className="mt-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
            >
                Ir al Inicio de Sesion
            </button>
        </div>
    )}

    {status==='error' && (
        <div className="flex flex-col gap-4">
<div className="text-5xl text-rose-500">✕</div>
<h1 className="text-2xl font-bold text-rose-600 dark:text-rose-400">Error de verificacion</h1>
<p className="text-zinc-600 dark:text-zinc-300">{message}</p>
<button
onClick={() => router.push('/register')}
className="mt-4 bg-zinc-700 hover:bg-zinc-800 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
>
    Volver al Registro
</button>

        </div>
    )}
 </main>
)
}