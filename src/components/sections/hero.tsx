'use client'
import Image from "next/image";

export default // Hero Component
function Hero() {
  return (
    <section className="bg-transparent pt-20 pb-16 md:pt-28 md:pb-24">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="text-center lg:text-left">
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-black mb-6 text-slate-700 tracking-tight">
            Test Your Skills,
            <br />
            <span className="relative inline-block mt-2">
              <span className="relative z-10">Win Big!</span>
              <div className="absolute bottom-2 left-0 h-4 w-full bg-slate-300 z-0" />
            </span>
          </h1>
          
          <p className="text-xl text-slate-600 mb-10 leading-relaxed">
            Compete with +2 Science students across districts in our comprehensive NEET challenge series.
            <br />
            <span className="font-semibold text-slate-700">Master 10 full-length mock tests and claim amazing prizes.</span>
          </p>

          <div className="grid grid-cols-2 gap-4 mb-12 max-w-md mx-auto lg:mx-0">
            <div className="bg-white border-2 border-slate-300 rounded-2xl p-6 hover:border-slate-400 transition">
              <p className="text-4xl font-black text-slate-600">10</p>
              <p className="text-sm text-slate-600 mt-2 font-medium">Full-Length Tests</p>
            </div>
            <div className="bg-white border-2 border-slate-300 rounded-2xl p-6 hover:border-slate-400 transition">
              <p className="text-1xl font-black text-slate-600">18<sup>th</sup> January 2026<br/>-<br/>18<sup>th</sup> February 2026</p>
              <p className="text-sm text-slate-600 mt-2 font-medium">Campaign Period</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
            <a 
              href="/portal" 
              className="group px-10 py-4 bg-slate-500 text-white rounded-xl font-bold hover:bg-slate-600 transition shadow-lg hover:shadow-xl active:scale-95 flex items-center justify-center gap-2"
            >
              Register Now
              <svg className="w-5 h-5 group-hover:translate-x-1 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </a>
            <a 
              href="#details" 
              className="px-10 py-4 border-2 border-slate-300 text-slate-700 rounded-xl font-bold hover:border-slate-400 hover:bg-white transition"
            >
              Learn More
            </a>
          </div>

          <div className="mt-12 flex items-center justify-center lg:justify-start gap-6 text-sm text-slate-600">
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="font-medium">Free registration</span>
            </div>
            <div className="h-1 w-1 rounded-full bg-slate-300" />
          </div>
        </div>

        {/* Right Image */}
        <div className="hidden lg:flex flex-col justify-center items-center gap-6">
          <h2 className="text-2xl lg:text-3xl font-bold text-slate-700 text-center">
            NEET VST CHALLENGE 2026 PHASE-II
          </h2>
          <Image 
            src="/model_trans.png"
            alt="NEET Challenge"
            width={500}
            height={500}
            className="w-full h-auto max-w-md"
            priority
          />
        </div>
      </div>
      </div>
    </section>
  )
}

