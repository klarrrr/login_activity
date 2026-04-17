"use client";

import { Jockey_One } from "next/font/google";
import Image from "next/image";
import { useState } from "react";
import Modal from "./components/Modal";
import { useRouter } from 'next/navigation';
import Link from "next/link";
import { TriangleAlert } from "lucide-react";


const jockey_one = Jockey_One({
    subsets: ["latin"],
    weight: '400'
});

type Step = "LOGIN" | "OTP";

export default function Home() {
    const [email, setEmail] = useState("");
    const [Upass, setUPass] = useState("");
    const [otp, setOtp] = useState("");
    const [step, setStep] = useState<Step>("LOGIN");
    const [message, setMessage] = useState("");
    const [status, setStatus] = useState(0);
    const logoSize = 50;
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMsg, setModalMsg] = useState("");
    const [isInvalid, setIsInvalid] = useState(false);
    const [modalBtnEvent, setmodalBtnEvent] = useState<() => void>(() => { });
    const router = useRouter();

    const goToDashboard = async () => {
        // Determine what role based on email
        const res = await fetch('/api/determine-role',{
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email })
        });
        let data;
        try {
            data = await res.json();
        } catch {
            data = { error: "Unexpected server error" };
        }
        console.log("ROLE: ", data.role);
        if (res.ok) {
            router.push(`/${data.role}?email=${encodeURIComponent(email)}`);
        } 
    };
    
    const [isDisabled, setIsDisabled] = useState(false);

    const sendOtp = async () => {
        setIsDisabled(true);
        setIsInvalid(false);
        try {
            const res = await fetch("/api/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, Upass })
            });

            let data;

            try {
                data = await res.json();
            } catch {
                data = { error: "Unexpected server error" };
            }

            console.log(data);

            if (data.message) {
                setMessage(data.message);
                setIsInvalid(false);
            }else if (data.error) {
                setMessage(data.error);
                setIsInvalid(true);
            }

            console.log("STATUS: " + data.status);
            setStatus(data.status);
            if (res.ok) {
                // Set button to close modal when clicked
                setmodalBtnEvent(() => () => setIsModalOpen(false))
                // Set body message of modal
                setModalMsg("A Random OTP has been sent to your provided email, please check and confirm.");
                // Open the modal
                setIsModalOpen(true);

                // Hide the Email and Pass
                // Go to OTP Input Box
                setStep("OTP");
            }
        } catch (err) {
            console.log(err);
        } finally {
            setIsDisabled(false)
        }
    };

    const verifyOtp = async () => {
        setIsDisabled(true);
        try {
            const res = await fetch("/api/verify-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, otp })
            });
            let data;
            try {
                data = await res.json();
            } catch {
                data = { error: "Unexpected server error" };
            }
            setMessage(data.message || data.error);
            setStatus(data.status);
            if (res.ok) {
                // After verifying bring up modal with new message
                setModalMsg("OTP Verified - Redirecting to Dashboard");
                setIsModalOpen(true);
                // set modal btn event to redirect to login page
                setmodalBtnEvent(() => goToDashboard);
            }
        } catch (err) {
            setMessage("Error verifying OTP");
        } finally {
            setIsDisabled(false);
        }
    };

    return (
        <div className="min-h-screen w-full flex relative">
            <Image src={'/bright-pop-landscape-design.jpg'} alt="Bright Pop Landscape Design Bg" fill className="w-full h-full -z-10 absolute aspect-auto" />
            <div className="w-full h-full -z-10 bg-black opacity-50 absolute"></div>
            {/* left */}
            <div className="flex flex-col justify-between flex-3/5">

                {/* Top part */}

                <div className="flex flex-row gap-5 w-full items-center justify-between pl-16 pr-8 pt-16 pb-16">
                    {/* Logo */}
                    <div className="flex flex-row items-center text-xl gap-2 justify-baseline transition duration-300 ease-in-out hover:scale-105 cursor-default">
                        <Image src={'/KCOM_IT3C_LOGO-white.svg'} alt="KCOM LOGO" width={logoSize} height={logoSize} className="aspect-square" />
                        <h1 className={`${jockey_one.className} text-4xl`}>KCOM</h1>
                    </div>

                    {/* Back to Website */}

                    {/* <a href="" className="transition duration-300 ease-in-out hover:scale-105">← Back to Website</a> */}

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
                        step === "LOGIN" && (
                            <>

                                {/* Email Input */}

                                <div className="flex flex-col gap-2">
                                    <p className="font-medium">Email</p>
                                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="border-2 rounded-lg border-gray-200 p-4 w-full transition ease-in-out duration-300 hover:scale-101 outline-0" placeholder="Input your email" />
                                </div>

                                {/* Password Input */}

                                <div className="flex flex-col gap-2">
                                    <p className="font-medium">Password</p>
                                    <input type="password" value={Upass} onChange={(e) => setUPass(e.target.value)} className="border-2 rounded-lg border-gray-200 p-4 w-full transition ease-in-out duration-300 hover:scale-101 outline-0" placeholder="Input your password" onKeyDown={(e) => { if (e.key === "Enter") { sendOtp(); } }} />
                                </div>

                                {/* TODO: Register Page */}

                                <div className="flex flex-col gap-2 w-full items-end">
                                    <Link className="hover:underline w-fit" href="/register"><p className="font-light text-violet-900">Don't have an Account?</p></Link>
                                </div>

                                {/* Button */}

                                <button disabled={isDisabled} type="button" className={`bg-black text-white font-semibold text-center p-4 rounded-4xl w-full transition ease-in-out duration-300 hover:scale-101 hover:shadow-lg hover:cursor-pointer 
                disabled:bg-gray-300
                disabled:text-gray-500
                  disabled:cursor-not-allowed
                  disabled:hover:scale-100
                  disabled:hover:shadow-none
                  disabled:opacity-60`} onClick={sendOtp}>Login</button>

                                {/* Continue with - p */}

                                <div className="flex flex-row items-center">
                                    <div className="h-[0.50px] bg-gray-300 w-full"></div>
                                    <p className="text-gray-500 text-sm text-center w-full">Or continue with:</p>
                                    <div className="h-[0.50px] bg-gray-300 w-full"></div>
                                </div>

                                {/* Continue with Google BTN */}

                                <button type="button" className="bg-white text-[#171717] font-semibold text-center p-4 rounded-4xl w-full transition ease-in-out duration-300 hover:scale-101 hover:shadow-lg hover:cursor-pointer border-2 border-gray-200 flex flex-row justify-center items-center gap-4">
                                    <Image src={'/google_logo.webp'} width={30} height={30} className="aspect-square" alt="Google Logo" /> Continue with Google
                                </button>
                            </>
                        )}
                    {
                        step === "OTP" && (
                            <>

                                {/* Input OTP Here */}

                                <div className="flex flex-col gap-2">
                                    <p className="font-medium">OTP</p>
                                    <input type="text" name="otp" id="" value={otp} onChange={(e) => setOtp(e.target.value)} className="border-2 rounded-lg border-gray-200 p-4 w-full transition ease-in-out duration-300 hover:scale-101 outline-0" placeholder="Input the OTP" maxLength={10} />
                                </div>

                                {/* Verify OTP Button */}

                                <button disabled={isDisabled} type="button" className="bg-black text-white font-semibold text-center p-4 rounded-4xl w-full transition ease-in-out duration-300 hover:scale-101 hover:shadow-lg hover:cursor-pointer
                  disabled:bg-gray-300
                 disabled:text-gray-500
                  disabled:cursor-not-allowed
                  disabled:hover:scale-100
                  disabled:hover:shadow-none
                  disabled:opacity-60
                  " onClick={verifyOtp}>Verify OTP</button>
                            </>
                        )
                    }
                    
                    <div className={`${isInvalid ? "flex" : "hidden"} flex-row gap-2 justify-center text-center border ${status === 200 ? 'border-green-400' : 'border-red-500'} rounded-lg p-4`}>
                        <TriangleAlert className="text-red-500" strokeWidth={1.25} />
                        <p className={`${status === 200 ? 'text-green-400' : 'text-red-500'}`}>
                            {message}
                        </p>
                    </div>
                </div>

                <Modal isOpen={isModalOpen} onClose={modalBtnEvent}>
                    <h2 className="text-xl font-semibold">Notice:</h2>
                    <p className="m-4 w-100">{modalMsg}</p>
                </Modal>

            </div>
        </div>
    );
}
