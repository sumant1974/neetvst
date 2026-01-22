"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Image from "next/image";

function Navbar() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  return (
    <nav className="bg-slate-600 border-b-2 border-slate-500 sticky top-0 z-50 shadow-sm">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex justify-between items-center h-20">

          {/* Logo */}
          <div onClick={() => router.push("/")} className="flex items-center cursor-pointer">
            <Image 
              src="https://trident.ac.in/wp-content/uploads/2024/05/ugu_picture1.png"
              alt="Trident Group of Institutions"
              width={180}
              height={60}
              className="h-14 w-auto"
            />
          </div>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-8">
            <Link
              href="/portal"
              className="px-6 py-2.5 bg-slate-700 text-white rounded-xl font-bold hover:bg-slate-800 transition shadow-lg hover:shadow-xl active:scale-95"
            >
              Login/Register
            </Link>
          </div>

          {/* Mobile Hamburger */}
          <button
            className="md:hidden flex flex-col gap-1.5"
            onClick={() => setOpen(!open)}
          >
            <span className={`h-0.5 w-6 bg-white transition ${open ? "rotate-45 translate-y-2" : ""}`}></span>
            <span className={`h-0.5 w-6 bg-white transition ${open ? "opacity-0" : ""}`}></span>
            <span className={`h-0.5 w-6 bg-white transition ${open ? "-rotate-45 -translate-y-2" : ""}`}></span>
          </button>
        </div>

        {/* Mobile Menu */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ${
            open ? "max-h-60 pb-4" : "max-h-0"
          }`}
        >
          <div className="flex flex-col gap-4 mt-4">
            {/* <a
              href="#details"
              className="text-sm font-semibold text-slate-700 hover:text-indigo-600 transition"
              onClick={() => setOpen(false)}
            >
              About
            </a>
            <a
              href="#prizes"
              className="text-sm font-semibold text-slate-700 hover:text-indigo-600 transition"
              onClick={() => setOpen(false)}
            >
              Prizes
            </a> */}
            <a
              href="/portal"
              className="px-5 py-2 bg-slate-700 text-white rounded-xl font-bold hover:bg-slate-800 transition shadow-md"
              onClick={() => setOpen(false)}
            >
              Login/Register
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
