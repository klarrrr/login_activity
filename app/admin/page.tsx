"use client";

import { useSearchParams } from "next/navigation";
import { ArrowLeft, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import Modal from "../components/Modal";

type User = {
    id: string;
    email: string;
    created_at: string;
    login_attempts: number;
    role: string;
};

const AdminPage = () => {
    const searchParams = useSearchParams();
    const email = searchParams.get("email") || "Admin";

    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [resettingId, setResettingId] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMsg, setModalMsg] = useState("");
    const [modalBtnEvent, setmodalBtnEvent] = useState<() => void>(() => { });

    const fetchUsers = async () => {
        try {
            const res = await fetch('/api/get-users', {
                method: "GET",
                headers: { "Content-Type": "application/json" },
            });

            if (!res.ok) throw new Error("Failed to fetch users");

            const data = await res.json();
            // console.log(typeof (data))
            setUsers(Array.isArray(data.data) ? data.data : []);
        } catch (error) {
            console.error("Error fetching users:", error);
            setUsers([]);
        } finally {
            setLoading(false);
        }
    };

    // Reset login attempts for a specific user
    const resetAttempts = async (userId: string) => {
        setResettingId(userId);

        try {
            const res = await fetch('/api/reset-attempts', {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: userId }),
            });

            if (res.ok) {
                // Refresh the table after successful reset
                await fetchUsers();
                setmodalBtnEvent(() => () => setIsModalOpen(false))
                // Set body message of modal
                setModalMsg("User's Login Attempt Count was successfully reset.");
                // Open the modal
                setIsModalOpen(true);
            } else {
                const errorData = await res.json();
                alert(errorData.error || "Failed to reset attempts");
            }
        } catch (error) {
            console.error("Reset failed:", error);
            alert("Something went wrong while resetting attempts");
        } finally {
            setResettingId(null);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white">
                <p className="text-xl">Loading users...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen w-full bg-white text-[#171717] p-32">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <Link
                    href="../"
                    className="flex items-center gap-2 hover:scale-105 transition duration-300"
                >
                    <ArrowLeft size={20} />
                    <span>Go Back</span>
                </Link>

                <h1 className="text-3xl font-bold">
                    Welcome Admin, <span className="text-4xl">{email}</span>
                </h1>

                <button
                    onClick={fetchUsers}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
                >
                    <RefreshCw size={18} />
                    Refresh
                </button>
            </div>

            {/* Dynamic Table */}
            <div className="overflow-x-auto rounded-xl border border-gray-200">
                <table className="w-full text-sm text-left">
                    <thead className="bg-gray-100 ">
                        <tr>
                            <th className="px-6 py-4 font-semibold">ID</th>
                            <th className="px-6 py-4 font-semibold">Email</th>
                            <th className="px-6 py-4 font-semibold">Role</th>
                            <th className="px-6 py-4 font-semibold text-center">Login Attempts</th>
                            <th className="px-6 py-4 font-semibold">Created At</th>
                            <th className="px-6 py-4 font-semibold text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {/* NO users */}
                        {users.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                                    No users found
                                </td>
                            </tr>
                        ) : (
                            // Map every user 
                            users.map((user) => (
                                <tr key={user.id} className="hover:bg-gray-50 transition">
                                    
                                    {/* User ID */}
                                    <td className="px-6 py-4 font-mono text-xs text-gray-500 break-all">
                                        {user.id}
                                    </td>

                                    {/* Email */}
                                    <td className="px-6 py-4">{user.email}</td>
                                    
                                    {/* Role */}
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-md text-xs font-medium ${user.role === 'admin'
                                                ? 'bg-purple-100 text-purple-700'
                                                : 'bg-blue-100 text-blue-700'
                                            }`}>
                                            {user.role}
                                        </span>
                                    </td>

                                    {/* Login Attempts Count */}
                                    <td className="px-6 py-4 text-center font-semibold">
                                        {user.login_attempts}
                                    </td>

                                    {/* Created At */}
                                    <td className="px-6 py-4 text-gray-500">
                                        {new Date(user.created_at).toLocaleDateString()}
                                        <br />
                                        <span className="text-xs">
                                            {new Date(user.created_at).toLocaleTimeString()}
                                        </span>
                                    </td>

                                    {/* Action button - Reset */}
                                    <td className="px-6 py-4 text-center">
                                        <button
                                            onClick={() => resetAttempts(user.id)}
                                            disabled={resettingId === user.id}
                                            className="flex items-center gap-2 mx-auto px-5 py-2 bg-black text-white rounded-lg hover:bg-gray-800 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all active:scale-95"
                                        >
                                            {resettingId === user.id ? (
                                                <>Processing...</>
                                            ) : (
                                                <>
                                                    <RefreshCw size={16} />
                                                    Reset Attempts
                                                </>
                                            )}
                                        </button>
                                    </td>

                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <Modal isOpen={isModalOpen} onClose={modalBtnEvent}>
                <h2 className="text-xl font-semibold">Notice:</h2>
                <p className="m-4 w-100">{modalMsg}</p>
            </Modal>
        </div>
    );
};

export default AdminPage;