"use client";

import { useEffect } from "react";

interface modalProps {
    isOpen: boolean;
    onClose: () => void;
    children: React.ReactNode;
}

const Modal = ({isOpen, onClose, children}: modalProps) => {
    useEffect(() => {
        const handleEsc = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };
        document.addEventListener("keydown", handleEsc);
        return () => document.removeEventListener("keydown", handleEsc);
    }, [onClose]);

    if (!isOpen) return null;

    return (
        <div className="absolute w-full h-full backdrop-blur-2xl left-0 top-0 flex flex-col justify-center items-center" onClick={onClose}>
            <div className="bg-black opacity-50 w-full h-full absolute -z-10"></div> 
            <div className="bg-white p-8 rounded-2xl flex flex-col gap-4">
            {children}
                <button
                    onClick={onClose}
                    className="mt-4 px-4 py-2 bg-[#171717] text-white rounded transition ease-in-out duration-300 hover:scale-103 hover:cursor-pointer"
                    >
                    Close
                </button>
            </div>
        </div>
    )
}

export default Modal
