import "@fontsource-variable/dm-sans";
import "@fontsource/bodoni-moda/latin-500.css";
import "@fontsource/bodoni-moda/latin-500-italic.css";
import "./globals.css";
export const metadata = {
  title: "Kasaab — Chicken & Mutton | Artisan Butchery",
  description:
    "Explore chicken and mutton cuts for Indian cooking, from curry cuts to slow-braised nalli. Preview the Kasaab counter.",
};
export const viewport = { themeColor: "#FAF7F2", colorScheme: "light" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="bg-background">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
