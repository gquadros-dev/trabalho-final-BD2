import { AntdProvider } from "@/lib/providers/antd-provider";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "SocialGraph - Rede Social",
    description: "Rede social com Neo4j e Redis",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="pt-BR">
            <body>
                <AntdProvider>
                    {children}
                </AntdProvider>
            </body>
        </html>
    );
}

