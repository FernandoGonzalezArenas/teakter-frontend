/*
barra de navegacion para aparecer en la parte superior de las paginas
*/

'use client'
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authApi } from "@/api/auth";
import { SearchBar } from "./SearchBar";
import { useAuth } from "@/hooks/useAuth";
import { videoApi } from "@/api/video";
import { ShieldAlert, Zap, Sun, Moon } from "lucide-react";
import { useEffect, useState } from "react";
//import Image from "next/image";

export default function Navbar(){
const router= useRouter();
const {user, logout } = useAuth();
const [isLoginShorts, setIsLoginShorts] = useState(false);
const [isDarkMode, setIsDarkMode] = useState(true);

//estado de el login
 const isLoggedIn = !!user;
const isAdmin = user?.role === 'ROLE_ADMIN';

useEffect(() => {
    const root=window.document.documentElement;
    if (isDarkMode) {
        root.classList.add('dark');
    }else {
        root.classList.remove('dark');
    }
}, [isDarkMode]);

const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
};

const goToRandomShort = async() => {
    if(isLoginShorts) return;
    setIsLoginShorts(true);

        try {
        const shorts = await videoApi.getShortsFeed();
        if (shorts && shorts.length > 0) {
            //seleccionar uno al azar de el array de shorts
            const randomIndex = Math.floor(Math.random() * shorts.length);
const shortId= shorts[randomIndex].id;

router.push(`/watch/${shortId}?type=shorts`);
}
}catch(error) {
    console.error("error al cargar shorts: ", error);
} finally {
    setIsLoginShorts(false);
}
};

const handleLogout =async () => {
    const refreshToken=localStorage.getItem('refreshToken');
    if(refreshToken){
        try{
//se llama a el logout de el useAuth
await authApi.logout({ refreshToken });
        }catch(error){
console.error("error al cerrar sesion en el servidor ", error);
        }
    }

logout();

router.refresh();
router.push('/');

}

return (
    <nav className="flex justify-between items-center p-4 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-md border-b border-zinc-200 dark:border-zinc-800 transition-colors duration-300">

        <Link href="/" className="flex items-center gap-2 group">
{/*
<div className="relative w-8 h-8">
<Image
src="/logo.png"
alt=""
fill
className="object-contain"
priority
/>    
</div>
*/}
{/* el color cambia de azul fuerte a cian brillante */}
<span className="text-2xl font-black text-indigo-600 dark:text-cyan-400 group-hover:text-indigo-500 dark:group-hover:text-cyan-300 transition-colors">
    teakter
</span>
        </Link>

{/* boton de shorts */}
<button
onClick={goToRandomShort}
disabled={isLoginShorts}
className={`flex items-center gap-2 text-zinc-600 dark:text-zinc-300 hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors font-medium ${isLoginShorts ? 'opacity-50 cursor-not-allowed' : ''}`}
>
    <Zap size={20} fill="currentColor" />
    <span className="hidden sm:inline">shorts</span>
</button>
        <div className="flex items-center gap-4">
<button
onClick={toggleTheme}
className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
aria-label={isDarkMode ? 'cambiar a modo claro' : 'cambiar a modo obscuro'}
>
    {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
</button>

            {isLoggedIn ? (
                <>
                {/* opcion de administracion, solo visible si el usuario es administrador */}
                {isAdmin && (
                    <Link
                    href="/admin"
                    className="flex items-center gap-1 bg-amber-600/10 border border-amber-500/40 text-amber-600 dark:text-amber-400 px-3 py-1 rounded hover:bg-amber-600 hover:text-white transition text-sm font-semibold"
                    >
                        <ShieldAlert size={16} />
                        <span>Administracion</span>
                    </Link>
                )}
                <Link href="/upload" className="text-sm font-medium hover:text-indigo-600 dark:hover:text-cyan-400">subir video</Link>
                <button
                onClick={handleLogout} className="bg-indigo-600 dark:bg-cyan-600 text-white px-3 py-1 rounded text-sm font-medium hover:bg-indigo-700 dark:hover:bg-cyan-500 transition-colors">
                    cerrar sesion
                </button>
                </>
                        ) : (
                            <>
                            <Link href="/login" className="text-sm font-medium hover:text-indigo-600 dark:hover:text-cyan-400">iniciar sesion</Link>
                            <Link href="/register" className="border border-indigo-600 dark:border-cyan-400 text-indigo-600 dark:text-cyan-400 px-3 py-1 rounded hover:bg-indigo-600 dark:hover:bg-cyan-400 hover:text-white dark:hover:text-zinc-900 transition text-sm font-medium">registrarse</Link>
                            </>
                        )}
        </div>
        <SearchBar />
    </nav>
)
}