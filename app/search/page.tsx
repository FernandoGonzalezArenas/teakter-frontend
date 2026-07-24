import { Metadata } from "next";
import SearchPageClient from "./SearchPageClient";

interface Props {
    searchParams: Promise<{ q?: string; type?: string }>;
}

export async function generateMetadata({ searchParams}: Props): Promise<Metadata> {
    const params = await searchParams;
const query= params.q || '';

return {
    title: `${query} | Teakter`,
}
}

export default function Page(){
    return <SearchPageClient />; 
}