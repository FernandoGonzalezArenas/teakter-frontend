import { Metadata } from "next";
import ProfilePageClient from "./profilePageClient";

interface Props {
params: Promise<{ id: string }>; // 👈 Promise aquí
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { id } = await params;
const baseUrl=process.env.NEXT_PUBLIC_API_URL;

    try {
const res = await fetch(`${baseUrl}/users/${id}`, {
next: {revalidate: 60}
});

if(!res.ok) throw new Error();

const perfil = await res.json();

return {
title: `${perfil.username} | Teakter`,
};
    } catch {
return {
    title: '| Teakter',
};
    }
}

export default function page () {
    return <ProfilePageClient />;
}