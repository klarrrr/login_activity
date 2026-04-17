"use client";

import { useSearchParams } from 'next/navigation'
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

const page = () => {
  const searchParams = useSearchParams();
  const email = searchParams.get("email");
  return (
    <div className='min-h-screen w-full flex flex-col bg-white text-[#171717] p-4 items-center justify-center flex-wrap overflow-hidden animate-fadeIn'>
          <Link href={"../"} className="flex flex-row gap-2 hover:scale-101 transition duration-300 ease-in-out absolute top-0 left-0 ml-8 mt-8"><ArrowLeft />  Go Back</Link>
        {/* Get email */}
        <h1 className='text-2xl duration-300 transition ease-in-out hover:scale-105'>Welcome, <b className='text-6xl font-bold'>{email}</b></h1>
    </div>
  )
}

export default page
