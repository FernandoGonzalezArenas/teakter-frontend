'use client'
import React, { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { RegisterRequest } from "@/types/auth";

export default function RegisterPageClient(){
    const [form, setForm] = useState<RegisterRequest>({
        username: '',
        password: '',
        email: '',
        address: '',
        phone: '',
    })
    const {register, isLoading, error} = useAuth();
const [emailError, setEmailError] = useState<string | null>(null);
const [successReg, setSuccessReg] = useState<string | null>(null);

//funcion de validacion con expresion regular estandar
const validateEmail = (email: string): boolean => {
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; //  Corregido
     if (!email) {
        setEmailError("el correo electronico es obligatorio");
        return false;
    }
if (!emailRegex.test(email)) {
    setEmailError("el formato de el correo no es valido (ejemplo: usuario@dominio.com)");
    return false;
}
setEmailError(null);
return true;
};

const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
const value = e.target.value;
setForm({ ...form, email: value});
if (emailError) {
    validateEmail(value); //limpiar o actualizar el error si ya se intento enviar
}
};

    const handleSubmit= async (e: React.FormEvent) => {
        e.preventDefault();

        //ejecutar la validacion de email antes de entrar a la autenticacion
        const isEmailValid = validateEmail(form.email);
if(!isEmailValid) return;

        const success= await register(form);
        if(success) {
            setSuccessReg("registro exitoso, te hemos enviado un correo de confirmacion, porfavor revisa tu bandeja de entrada de correo para confirmar.");
        }
    }

    return (
        <main className="max-w-md mx-auto mt-10 p-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-lg rounded-lg text-zinc-900 dark:text-zinc-100 transition-colors duration-300">
            <h1 className="text-2xl font-black mb-6 text-indigo-600 dark:text-cyan-400">crear cuenta</h1>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {/* campo username */}
                <div>
<label htmlFor="reg-username" className="block text-sm font-medium mb-1">nombre de usuario (min 4 caracteres)</label>
<input
id="reg-username"
type="text"
className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 p-2 rounded text-zinc-900 dark:text-white focus:outline-none focus:border-indigo-500 dark:focus:border-cyan-400 transition-colors"
onChange={(e) => setForm({...form, username: e.target.value})}
/>
                    </div>

                    {/* campo password */}
<div>
<label htmlFor="reg-password" className="block text-sm font-medium mb-1">contraseña</label>
<input
id="reg-password"
type="password"
className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 p-2 rounded text-zinc-900 dark:text-white focus:outline-none focus:border-indigo-500 dark:focus:border-cyan-400 transition-colors"
onChange={(e) => setForm({...form, password: e.target.value})}
/>
</div>

                {/* campo email */}
            <div>
<label htmlFor="email" className="block text-sm font-medium mb-1">correo electronico</label>
<input
id="email"
type="text"
required
aria-invalid={!!emailError}
aria-describedby={emailError ? "email-error" : undefined}
className={`w-full bg-zinc-50 dark:bg-zinc-950 border p-2 rounded text-zinc-900 dark:text-white focus:outline-none transition-colors ${emailError ? "border-red-500 focus:border-red-500" : "border-zinc-300 dark:border-zinc-800 focus:border-indigo-500 dark:focus:border-cyan-400"}`}
value={form.email}
onChange={handleEmailChange}
onBlur={(e) => validateEmail(e.target.value)}
/>
{emailError && (
    <p id="email-error" role="alert" className="text-red-500 text-xs mt-1 font-medium">
        {emailError}
    </p>
)}
                </div>

{/* campo phone */}
<div>
 <label htmlFor="phone" className="block text-sm font-medium mb-1">telefono (10 digitos)</label>
 <input
 id="phone"
 type="tel"
 className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 p-2 rounded text-zinc-900 dark:text-white focus:outline-none focus:border-indigo-500 dark:focus:border-cyan-400 transition-colors"
 onChange={(e) => setForm({...form, phone: e.target.value})}
 />   
</div>

{/* campo direccion */}
<div>
<label htmlFor="address" className="block text-sm font-medium mb-1">direccion fisica</label>
<input
id="address"
type="text"
className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 p-2 rounded text-zinc-900 dark:text-white focus:outline-none focus:border-indigo-500 dark:focus:border-cyan-400 transition-colors"
onChange={(e) => setForm({...form, address: e.target.value})}
/>    
</div>

{error && <p role="alert" className="text-red-600 dark:text-red-400 text-sm font-medium">{error}</p>}
{successReg && <p role="alert" className="bg-indigo-700 dark:bg-cyan-700 text-sm font-medium">{successReg}</p>}

<button
type="submit"
disabled={isLoading || !!emailError}
className="bg-indigo-600 dark:bg-cyan-600 text-white p-2 mt-2 font-semibold rounded-lg disabled:bg-zinc-300 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500 hover:bg-indigo-700 dark:hover:bg-cyan-500 transition-colors">
    {isLoading ? 'registrando...' : 'registrarse'}
</button>
</form>
        </main>
    )
}