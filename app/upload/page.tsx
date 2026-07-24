import { Metadata } from "next";
import UploadPageClient from "./UploadPageClient";

export const metadata: Metadata = {
title: 'Subir un video | Teakter',
};

export default function page(){
    return <UploadPageClient />;
}