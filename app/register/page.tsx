import { Metadata } from "next";
import RegisterPageClient from "./RegisterPageClient";

export const metadata: Metadata = {
    title: 'Registrarse en Teakter | Teakter',
    description: 'Registrate para tener una cuenta de Teakter y acceder a todo lo que tenemos para tí.',
};

export default function page(){
    return <RegisterPageClient />;
}