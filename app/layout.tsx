import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "AntiChat - Real-time Messaging",
    description: "A modern real-time chat application",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className="antialiased">
                {children}
            </body>
        </html>
    );
}
