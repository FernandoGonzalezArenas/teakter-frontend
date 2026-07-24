import { Metadata } from "next";
import WatchPageClient from "./WatchPageClient";

interface Props {
params: Promise<{ id: string }>;
}

export async function generateMetadata({ params}: Props): Promise<Metadata> {
    const { id } = await params;

    try {
const res = await fetch(`http://localhost:8080/videos/${id}/play`, {
    next: { revalidate: 30}
});

if(!res.ok) throw new Error();

const video= await res.json();

return {
    title: `${video.title} | Teakter`,
};
    } catch {
return {
title: `| Teakter`,
};
    }
}

export default function page() {
    return <WatchPageClient />;
}