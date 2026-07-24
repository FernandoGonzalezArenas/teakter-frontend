/*
componente de login
*/

'use client'
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";

export default function LoginPageClient(){
    const [form, setForm] = useState({ username: '', password: ''});
    const {login, isLoading, error} = useAuth();
const router= useRouter();

const handleSubmit= async(e: React.FormEvent) =>{
 e.preventDefault();
 const success = await login(form);
 if(success) router.push('/') //redirige a el home despues de hacer el login
 }

 return (
<main className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center p-4 transition-colors duration-300">
    <div className="max-w-md w-full bg-white dark:bg-zinc-900 p-8 shadow-xl dark:shadow-2xl rounded-2xl border border-zinc-200 dark:border-zinc-800">
<h1 className="text-2xl font-black mb-6 text-zinc-900 dark:text-white tracking-tight text-center">iniciar sesion en Teakter</h1>

<form onSubmit={handleSubmit} className="flex flex-col gap-5">
    <div>
        <label htmlFor="username" className="block mb-1.5 text-sm font-semibold text-zinc-700 dark:text-zinc-300">nombre de usuario</label>
<input
id="username"
type="text"
required
className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white p-2.5 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-cyan-400 transition-all"
onChange={(e) => setForm({...form, username: e.target.value})}
/>
    </div>

    <div>
    <label htmlFor="password" className="block mb-1.5 text-sm font-semibold text-zinc-700 dark:text-zinc-300">contraseña</label>
    <input
    id="password"
    type="password"
    required
    className="w-full bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-white p-2.5 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-cyan-400 transition-all"
    onChange={(e) => setForm({...form, password: e.target.value})}
    />    
    </div>

    {error && (
        <p role="alert" className="text-red-600 dark:text-red-400 font-bold text-sm bg-red-50 dark:bg-red-950/30 p-3 rounded-xl border border-red-100 dark:border-red-900/40">
            {error}
        </p>
        )}

        <button
        type="submit"
        disabled={isLoading}
        className="bg-indigo-600 dark:bg-cyan-500 text-white dark:text-zinc-950 p-3 font-bold rounded-xl hover:bg-indigo-700 dark:hover:bg-cyan-400 disabled:bg-zinc-300 dark:disabled:bg-zinc-800 disabled:text-zinc-500 dark:disabled:text-zinc-600 transition-all shadow-md shadow-indigo-600/10 dark:shadow-cyan-500/5">
            {isLoading? 'cargando...' : 'entrar'}
        </button>
</form>
</div>
</main>
 )
}