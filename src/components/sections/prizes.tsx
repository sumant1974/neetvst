'use client'

import { Medal, Trophy, Award } from "lucide-react"

export default function Prizes() {
  const districtPrizes = [
    { position: '1st Prize', prize: '₹3,000', icon: <Medal className="h-8 w-8 text-slate-600" /> },
    { position: '2nd Prize', prize: '₹2,000', icon: <Trophy className="h-8 w-8 text-slate-600" /> },
    { position: '3rd Prize', prize: '₹1,000', icon: <Award className="h-8 w-8 text-slate-600" /> },
  ]

  const finalPrizes = [
    { position: '1st Prize', prize: '₹30,000', icon: <Medal className="h-8 w-8 text-slate-600" /> },
    { position: '2nd Prize', prize: '₹20,000', icon: <Trophy className="h-8 w-8 text-slate-600" /> },
    { position: '3rd Prize', prize: '₹10,000', icon: <Award className="h-8 w-8 text-slate-600" /> },
  ]

  return (
    <section id="prizes" className="bg-slate-100 py-16 md:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center mb-14 md:mb-20">
          <h2 className="text-3xl md:text-5xl font-extrabold text-slate-700">
            Prize Pool
          </h2>
        </div>

        {/* Prize Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12">

          {/* District Level */}
          <div className="bg-white border border-slate-300 rounded-3xl p-6 md:p-10 shadow-sm hover:shadow-lg transition">
            <h3 className="text-xl md:text-2xl font-extrabold text-slate-700 mb-8 text-center">
              District Level Prizes
            </h3>

            <div className="space-y-5">
              {districtPrizes.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-slate-50 border border-slate-300 rounded-2xl p-5 md:p-6 
                             flex flex-col sm:flex-row items-center sm:items-center justify-between 
                             gap-4 transition hover:border-slate-400 hover:shadow-md"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-slate-100 rounded-xl">
                      {item.icon}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-700 text-base md:text-lg">{item.position}</p>
                      <p className="text-xs md:text-sm text-slate-500 font-medium">+ Certificate</p>
                    </div>
                  </div>

                  <p className="text-2xl md:text-3xl font-extrabold text-slate-600">
                    {item.prize}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Final Round */}
          <div className="bg-slate-200 border border-slate-300 rounded-3xl p-6 md:p-10 shadow-sm hover:shadow-lg transition">
            <h3 className="text-xl md:text-2xl font-extrabold text-slate-700 mb-8 text-center">
              Final Round Prizes
            </h3>

            <div className="space-y-5">
              {finalPrizes.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-slate-300 rounded-2xl p-5 md:p-6 
                             flex flex-col sm:flex-row items-center justify-between gap-4 
                             transition hover:border-slate-400 hover:shadow-md"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-slate-100 rounded-xl">
                      {item.icon}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-700 text-base md:text-lg">{item.position}</p>
                      <p className="text-xs md:text-sm text-slate-500 font-medium">+ Certificate</p>
                    </div>
                  </div>

                  <p className="text-2xl md:text-3xl font-extrabold text-slate-600">
                    {item.prize}
                  </p>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* CTA Section */}
        <div className="mt-16 md:mt-20 bg-slate-500 rounded-3xl p-8 md:p-14 text-center shadow-xl">
          <p className="text-xl md:text-3xl font-extrabold text-white mb-3 md:mb-4">
            Ready to rise higher with Trident?
          </p>

          <p className="text-slate-100 text-base md:text-lg mb-6 md:mb-8">
            Join thousands of students competing for excellence
          </p>

          <a
            href="/portal"
            className="inline-block px-10 md:px-12 py-3 md:py-4 bg-white text-slate-700 
                       rounded-2xl font-bold shadow-md hover:bg-slate-50 transition 
                       hover:shadow-xl hover:scale-105 active:scale-95"
          >
            Register Today →
          </a>
        </div>

      </div>
    </section>
  )
}
