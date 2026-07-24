import { Metadata } from "next";
import AdminDashboardClient from "./AdminDashBoardClient";

export const metadata: Metadata = {
title: 'Panel de Administracion | Teakter',
};

export default function page() {
    return <AdminDashboardClient />;
}