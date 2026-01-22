import Navbar from '@/components/layout/navbar'
import Footer from '@/components/layout/footer'
import Hero from '@/components/sections/hero'
import Details from '@/components/sections/details'
import Prizes from '@/components/sections/prizes'

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <Details />
        <Prizes />
      </main>
      <Footer />
    </div>
  )
}
