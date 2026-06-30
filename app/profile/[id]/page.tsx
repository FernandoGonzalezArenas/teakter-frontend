import { Metadata } from "next";
import ProfilePageClient from "./profilePageClient";

interface Props {
 params: { id: string};   
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const id = params.id;

    try {
const res = await fetch(`http://localhost:8080/users/${id}`, {
next: {revalidate: 60}
});

if(!res.ok) throw new Error();

const perfil = await res.json();

return {
title: `${perfil.username} | WeTube`,
};
    } catch {
return {
    title: 'WeTube',
}
    }
}

export default function page () {
    return <ProfilePageClient />;
}