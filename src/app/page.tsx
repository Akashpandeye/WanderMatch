import Link from 'next/link'
import Navbar from '@/components/navbar'

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex min-h-screen flex-col items-center justify-center p-24">
        <h1 className="text-6xl font-headline font-extrabold mb-4">AdventureBound</h1>
        <p className="text-xl mb-8">The Digital Sanctuary for Travelers.</p>
        <Link href="/feed" className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-3 rounded-md font-medium transition-colors">
          Go to Feed
        </Link>
      </main>
    </>
  )
}
