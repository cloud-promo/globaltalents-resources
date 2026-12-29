import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Kalanso : la vie scolaire des écoles privées d'Afrique francophone", template: "%s | Kalanso" },
  description: "Notes, bulletins, absences, cahier de textes, scolarité et paiement mobile, communication avec les parents sur WhatsApp, révision par quiz IA. Démonstration pour le Sénégal et le Mali.",
};

export const viewport: Viewport = { themeColor: "#143F31", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700&family=Public+Sans:wght@400;500;600;700&display=swap" />
      </head>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
