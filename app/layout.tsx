import '@fontsource-variable/dm-sans'
import '@fontsource/bodoni-moda/latin-400.css'
import '@fontsource/bodoni-moda/latin-400-italic.css'
import './globals.css'

export const metadata = { title: 'Marrow — The Art of Butchery', description: 'Follow a ribeye from the butcher’s block to the pan with Marrow’s interactive steak guide.' }
export const viewport = { themeColor: '#080807' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className="bg-background"><body className="font-sans text-foreground antialiased">{children}</body></html>
}
