"use client";

import { Jockey_One } from "next/font/google";
import Image from "next/image";
import { useEffect, useState } from "react";
import { TriangleAlert, ArrowLeft } from "lucide-react";
import Modal from "../components/Modal";
import { useRouter } from 'next/navigation';
import Link from "next/link";

const jockey_one = Jockey_One({
    subsets: ["latin"],
    weight: '400'
});

export default function Home() {
    
    // Values

    const logoSize = 30;
    const router = useRouter();

    // States

    // Three input
    const [email, setEmail] = useState("");
    const [Upass, setUPass] = useState("");
    const [rePass, setRePass] = useState("");

    const [isDisabled, setIsDisabled] = useState(false);
    const [bgColor, setBgColor] = useState("bg-gray-500");
    const [textColor, setTextColor] = useState("text-gray-500");
    
    // Constraints
    const [is12Chars, setIs12Chars] = useState(false);
    const [has1Cap, setHas1Cap] = useState(false);
    const [has1Smol, setHas1Smol] = useState(false);
    const [has1Num, setHas1Num] = useState(false);
    const [has1Spec, setHas1Spec] = useState(false);

    const [barLevel, setBarLevel] = useState(0);
    const [passLevelStatus, setPassLevelStatus] = useState("Bad")
    const [isInvalid, setIsInvalid] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");

    // Modal
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMsg, setModalMsg] = useState("");
    const [modalBtnEvent, setmodalBtnEvent] = useState<() => void>(() => { });

    // Effects

    // Reading Password Strength Constraints
    useEffect(()=>{
        const passStrength: number = Number(is12Chars) + Number(has1Cap) + Number(has1Smol) + Number(has1Num) + Number(has1Spec);
        setBarLevel(passStrength);
    }, [is12Chars, has1Cap, has1Smol, has1Num, has1Spec]);

    // Updating Bar Levels
    useEffect(()=>{
        switch (barLevel) {
            case 1:
                setBgColor("bg-red-500");
                setTextColor("text-red-500");
                setPassLevelStatus("Poor")
                break;
            case 2:
                setBgColor("bg-orange-500");
                setTextColor("text-orange-500");
                setPassLevelStatus("Fair")
                break;
            case 3:
                setBgColor("bg-yellow-700");
                setTextColor("text-yellow-700");
                setPassLevelStatus("Fairly Good")
                break;
            case 4:
                setBgColor("bg-yellow-500");
                setTextColor("text-yellow-500");
                setPassLevelStatus("Great")
                break;
            case 5:
                setBgColor("bg-green-500");
                setTextColor("text-green-500");
                setPassLevelStatus("Excellent")
                break;
            default:
                setBgColor("bg-gray-500");
                setTextColor("text-gray-500");
                setPassLevelStatus("Bad")
                break;
        }
    }, [barLevel])

    // Functions

    const has12Chars = (pass : string) => {
        return pass.length >= 12;
    }

    const hasCapitalLetter = (pass : string) => {
        return /[A-Z]+/.test(pass);
    }

    const hasSmallLetter = (pass : string) => {
        return /[a-z]+/.test(pass);
    }

    const hasNumChar = (pass : string) => {
        return /[0-9]+/.test(pass);
    }

    const hasSpecialChar = (pass : string) => {
        return /[^a-zA-Z0-9 ]+/.test(pass);
    }

    const registerUser = async (email : string, pass : string, rePass : string) => {
        try {
            setIsDisabled(true);
            const res = await fetch("/api/register-user", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, pass, rePass })
            });
            let data;
            try {
                data = await res.json();                
            } catch (error) {
                data = { error: "Unexpected server error"}
            }
            setErrorMsg(data.error || data.message);
            setIsInvalid(true);
            if (res.ok) {
                // Set to false to hide error msg
                setIsInvalid(false);
                // Set button to close modal when clicked
                setmodalBtnEvent(() => () => {
                    setIsModalOpen(false);
                    router.push("../");
                })
                // Set body message of modal
                setModalMsg("User successfully registered, redirecting back to login page.");
                // Open the modal
                setIsModalOpen(true);
            }
        } catch (error) {
            console.log(error)
        }finally{
            setIsDisabled(false);
        }
    }

    return (
        <div className="min-h-screen w-full flex justify-center relative bg-green">
            <Image src={'/bright-pop-landscape-design.jpg'} alt="Bright Pop Landscape Design Bg" fill className="w-full h-full -z-10 absolute aspect-auto" />

            {/* Darken Background DONT DELETE */}
            <div className="w-full h-full -z-10 bg-black opacity-50 absolute"></div>

            {/* Card Middle */}

            <div className="bg-white text-black rounded-2xl p-8 px-16 w-150 m-8 flex flex-col justify-between gap-8">

                {/* Back Button */}

                <Link href={"../"} className="flex flex-row gap-2 hover:scale-101 transition duration-300 ease-in-out "><ArrowLeft />  Go Back</Link>

                {/* Header */}

                <div className="flex flex-col gap-2 items-center">

                    <div className="flex flex-row gap-5 w-full items-center justify-center">

                        {/* Logo */}

                        <div className="flex flex-row items-center text-xl gap-2 transition duration-300 ease-in-out hover:scale-105 cursor-default">

                            <Image src={'/KCOM_IT3C_LOGO-black.svg'} alt="KCOM LOGO" width={logoSize} height={logoSize} className="aspect-square" />
                            <h1 className={`${jockey_one.className} text-3xl`}>KCOM</h1>

                        </div>

                        {/* Back to Website */}

                        {/* <a href="" className="transition duration-300 ease-in-out hover:scale-105">← Back to Website</a> */}

                    </div>

                    <h1 className="font-semibold text-xl uppercase">Registration</h1>
                </div>

                {/* login Form */}

                <div className="flex flex-col gap-4">
                    {/* Email Input */}

                    <div className="flex flex-col gap-2">
                        <p className="font-medium">Email</p>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="border-2 rounded-lg border-gray-200 p-4 w-full transition ease-in-out duration-300 hover:scale-101 outline-0" placeholder="Input your email" />
                    </div>

                    {/* Password Input */}

                    <div className="flex flex-col gap-2">
                        <div className="flex flex-row justify-between">
                            <p className="font-medium">Password</p>
                            <p className={`font-medium ${textColor}`}>{passLevelStatus}</p>
                        </div>
                        <input type="password" value={Upass} onChange={async (e) => {

                            // the entered strings
                            const pass: string = e.target.value;

                            // Set the value of password (using react states) from entered strings
                            setUPass(pass);

                            // 1st Constraint: are characters 12?
                            if (has12Chars(pass)) setIs12Chars(true);
                            else setIs12Chars(false)
                            
                            // 2nd Constraint: does contain atleast 1 capital letter?
                            if (hasCapitalLetter(pass)) setHas1Cap(true)
                            else setHas1Cap(false)
                            
                            // 3rd Constraint: does contain atleast 1 small letter?
                            if (hasSmallLetter(pass)) setHas1Smol(true)
                            else setHas1Smol(false)

                            // 4th Constraint:does contain atleast 1 number?
                            if (hasNumChar(pass)) setHas1Num(true)
                            else setHas1Num(false)

                            if (hasSpecialChar(pass)) setHas1Spec(true)
                            else setHas1Spec(false)

                        }} className="border-2 rounded-lg border-gray-200 p-4 w-full transition ease-in-out duration-300 hover:scale-101 outline-0" placeholder="Input your password" onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                // Add a register api function here
                            }
                        }} />
                        {/* Bars */}
                        <div className="flex flex-row gap-2">
                            <div className={`h-2 w-full ${barLevel >= 1 ? bgColor : "bg-gray-500"}`}></div>
                            <div className={`h-2 w-full ${barLevel >= 2 ? bgColor : "bg-gray-500"}`}></div>
                            <div className={`h-2 w-full ${barLevel >= 3 ? bgColor : "bg-gray-500"}`}></div>
                            <div className={`h-2 w-full ${barLevel >= 4 ? bgColor : "bg-gray-500"}`}></div>
                            <div className={`h-2 w-full ${barLevel >= 5 ? bgColor : "bg-gray-500"}`}></div>
                        </div>
                    </div>

                    {/* Password Re-Input */}

                    <div className="flex flex-col gap-2">
                        <p className="font-medium">Re-Enter Password</p>
                        <input type="password" onChange={(e) => setRePass(e.target.value)} className="border-2 rounded-lg border-gray-200 p-4 w-full transition ease-in-out duration-300 hover:scale-101 outline-0" placeholder="Re-input your password" onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                // Add a register api function here
                            }
                        }} />
                    </div>

                    {/* Error Message  */}
                    <div className={`${isInvalid ? "flex" : "hidden"} flex-row gap-2 justify-center text-center border border-red-500 rounded-lg p-4`}>
                        <TriangleAlert className="text-red-500" strokeWidth={1.25}/>
                        <p className="text-red-500">
                            {errorMsg}
                        </p>
                    </div>
                </div>

                {/* Instructions */}
                <div className="flex flex-col gap-2">
                    <p className={`text-red-500 ${has12Chars(Upass) ? "hidden" : "static"} `}>*Password must have 12 or more characters</p>
                    <p className={`text-red-500 ${has1Cap ? "hidden" : "static"} `}>*Password must have 1 or more capital letter</p>
                    <p className={`text-red-500 ${has1Smol ? "hidden" : "static"} `}>*Password must have 1 or more small letter</p>
                    <p className={`text-red-500 ${has1Num ? "hidden" : "static"} `}>*Password must have 1 or more number character</p>
                    <p className={`text-red-500 ${has1Spec ? "hidden" : "static"} `}>*Password must have 1 or more special character</p>
                </div>

                <button disabled={isDisabled} type="button" className={`bg-black text-white font-semibold text-center p-4 rounded-4xl w-full transition ease-in-out duration-300 hover:scale-101 hover:shadow-lg hover:cursor-pointer 
                disabled:bg-gray-300
                disabled:text-gray-500
                  disabled:cursor-not-allowed
                  disabled:hover:scale-100
                  disabled:hover:shadow-none
                  disabled:opacity-60`}
                    onClick={()=>registerUser(email, Upass, rePass)}
                >Register</button>

            </div>

            <Modal isOpen={isModalOpen} onClose={modalBtnEvent}>
                <h2 className="text-xl font-semibold text-black">Notice:</h2>
                <p className="m-4 w-100 text-black">{modalMsg}</p>
            </Modal>
        </div>
    );
}
