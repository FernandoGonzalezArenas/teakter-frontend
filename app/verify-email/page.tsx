import { Metadata } from "next";
import VerifyEmailPageClient from "./VerifyEmailPageClient";
import { Suspense } from "react";

export const metadata: Metadata = {
title: 'Verificacion de correo electronico | Teakter',
};

export default function page() {
    return (
<Suspense fallback={
    <main className="max-w-md mx-auto mt-20 p-8 text-center text-zinc-600 dark:text-zinc-400">
        Cargando verificacion...
    </main>
    }>
    <VerifyEmailPageClient />
    </Suspense>    
);
}