import { Suspense } from 'react'
import Navbar from '@/components/layout/navbar'
import Footer from '@/components/layout/footer'
import RegistrationForm from '@/components/forms/registration-form'

function RegistrationFormWrapper() {
  return (
    <Suspense fallback={<div className="flex justify-center items-center min-h-screen">Loading...</div>}>
      <RegistrationForm />
    </Suspense>
  )
}

export default function FormPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        <RegistrationFormWrapper />
      </main>
      <Footer />
    </div>
  )
}
