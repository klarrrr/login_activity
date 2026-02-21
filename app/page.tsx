"use client";

import { Jockey_One } from "next/font/google";
import Image from "next/image";
import { useState } from "react";
import Modal from "./components/Modal";


const jockey_one = Jockey_One({
  subsets: ["latin"],
  weight: '400'
});

export default function Home() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState(0);
  const logoSize : number = 50;
  const [isModalOpen, setIsModalOpen] = useState(false);

  const sendOtp = async () => {
    try {
      const res = await fetch("/api/generate-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      setMessage(data.message || data.error);
      console.log("STATUS: " + data.status)
      setStatus(data.status || 0);
      if (res.ok) setStep(2);
    } catch (err) {
      console.log(err);
    }
  };

  const verifyOtp = async () => {
    try {
      const res = await fetch("/api/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp })
      });
      const data = await res.json();
      setMessage(data.message || data.error);
    } catch (err) {
      setMessage("Error verifying OTP");
    }
  };

  return (
    <div className="min-h-screen w-full flex">
        <Image src={'/bright-pop-landscape-design.jpg'} alt="Bright Pop Landscape Design Bg" fill className="w-full h-full absolute -z-10"/>
        <div className="w-full h-full -z-10 bg-black opacity-50 absolute"></div>
        {/* left */}
        <div className="flex flex-col justify-between flex-3/5">

          {/* Top part */}

          <div className="flex flex-row gap-5 w-full items-center justify-between pl-16 pr-8 pt-16 pb-16">
            {/* Logo */}
            <div className="flex flex-row items-center text-xl gap-2 justify-baseline transition duration-300 ease-in-out hover:scale-105 cursor-default">
              <Image src={'/KCOM_IT3C_LOGO-white.svg'} alt="KCOM LOGO" width={logoSize} height={logoSize} className=""/>
              <h1 className={`${jockey_one.className} text-4xl`}>KCOM</h1>
            </div>

            {/* Back to Website */}

            <a href="" className="transition duration-300 ease-in-out hover:scale-105">← Back to Website</a>
          </div>

          {/* Bottom part */}

          <div className="flex flex-col gap-4 pl-16 pr-8 pt-16 pb-16"> 
            
            {/* big title */}

            <h1 className="text-6xl font-medium max-w-4xl">Browse Smarter. Profit Faster. Sell Anything.</h1>

            {/* Description */}

            <p className="text-md max-w-3xl">
              Lorem ipsum dolor sit amet, consectetur adipisicing elit. Consectetur perferendis maiores beatae sint nesciunt reiciendis delectus eum ea culpa, laudantium temporibus rem eaque facilis dolore ad deserunt? Fugiat, voluptate neque.
            </p>

          </div>

        </div>
        
        {/* right */}
        <div className="bg-white text-black rounded-2xl p-24 flex-2/5 m-8 flex flex-col justify-center gap-16">
          
          {/* Header */}

          <div className="flex flex-col gap-4">
            <h1 className="font-semibold text-5xl">Welcome Back!</h1>
            <p className="text-gray-500">Log in to Klarenz's magnificent fantastic coca-colastic website</p>
          </div>

          {/* login Form */}
          
          <div className="flex flex-col gap-4">

            {/* Email */}

            {
              step === 1 && (
                <>
                  <div className="flex flex-col gap-2">
                    <p className="font-medium">Email</p>
                    <input type="email" value={email} onChange={(e)=>setEmail(e.target.value)} className="border-2 rounded-lg border-gray-200 p-4 w-full transition ease-in-out duration-300 hover:scale-101 outline-0" placeholder="Input your email"/>
                  </div>
                            {/* Button */}

          <button type="button" className="bg-black text-white font-semibold text-center p-4 rounded-4xl w-full transition ease-in-out duration-300 hover:scale-101 hover:shadow-lg hover:cursor-pointer" onClick={sendOtp}>Login</button>
                </>
            )}
            {
              step === 2 && (
                <>
                  <div className="flex flex-col gap-2">
                    <p className="font-medium">OTP</p>
                    <input type="text" name="otp" id="" value={otp} onChange={(e) => setOtp(e.target.value)} className="border-2 rounded-lg border-gray-200 p-4 w-full transition ease-in-out duration-300 hover:scale-101 outline-0" placeholder="Input the OTP"/>
                  </div>
                  <button type="button" className="bg-black text-white font-semibold text-center p-4 rounded-4xl w-full transition ease-in-out duration-300 hover:scale-101 hover:shadow-lg hover:cursor-pointer" onClick={verifyOtp}>Verify OTP</button>
                </>
              )
            }

            <p className={`${status === 200 ? 'text-green-400' : 'text-red-500'}`}>{message}</p>
           
          </div>

          <div className="flex flex-row items-center">
            <div className="h-[0.50px] bg-gray-300 w-full"></div>
            <p className="text-gray-500 text-sm text-center w-full">Or continue with:</p>
            <div className="h-[0.50px] bg-gray-300 w-full"></div>
          </div>

          <button type="button" className="bg-white text-[#171717] font-semibold text-center p-4 rounded-4xl w-full transition ease-in-out duration-300 hover:scale-101 hover:shadow-lg hover:cursor-pointer border-2 border-gray-200 flex flex-row justify-center items-center gap-4">
            <Image src={'/google_logo.webp'} width={30} height={30} alt="Google Logo" /> Continue with Google
          </button>
          
          <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
            <h2 className="text-xl font-semibold">Notice:</h2>
            <p className="m-4 w-100">A Random OTP has been sent to your provided email, please check and confirm.</p>
          </Modal>
          
        </div>
    </div>  
  );
}
