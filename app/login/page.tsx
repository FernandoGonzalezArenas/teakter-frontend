import { Metadata } from "next";
import LoginPageClient from "./LoginPageClient";

export const metadata: Metadata = {
title: 'iniciar sesion | Teakter',
description: 'Inicia sesion en tu cuenta de teakter',
};

export default function page() {
    return <LoginPageClient />;
}