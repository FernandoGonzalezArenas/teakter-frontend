import { Metadata } from "next";
import WatchPageClient from "./WatchPageClient";

interface Props {
searchParams: Promise<{ id?: string; type?: string }>;
}

export async function generateMetadata({ searchParams}: Props): Promise<Metadata> {
    const resolvedParams= await searchParams;
    const id=resolvedParams.id;
const baseUrl = process.env.NEXT_PUBLIC_API_URL;

if (!id) {
    return {
        title: '| teakter',
    };
}

    try {
const res = await fetch(`${baseUrl}/videos/${id}/play`, {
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