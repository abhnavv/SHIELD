"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Trash2, UserPlus, Shield, User as UserIcon, Eye, X, Calendar, Fingerprint, Mail, Key } from "lucide-react";
import { collection, getDocs, deleteDoc, doc, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

interface UserData {
    id: string;
    name: string;
    email: string;
    role: "admin" | "user";
    lastLogin?: Timestamp;
    createdAt?: Timestamp;
}

export default function UserManagement() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const [users, setUsers] = useState<UserData[]>([]);
    const [fetchingUsers, setFetchingUsers] = useState(true);

    const fetchUsers = async () => {
        try {
            setFetchingUsers(true);
            const querySnapshot = await getDocs(collection(db, "users"));
            const usersData: UserData[] = [];
            querySnapshot.forEach((doc) => {
                usersData.push({ id: doc.id, ...doc.data() } as UserData);
            });
            setUsers(usersData);
        } catch (error) {
            console.error("Error fetching users:", error);
        } finally {
            setFetchingUsers(false);
        }
    };

    useEffect(() => {
        if (!loading && user?.role !== "admin") {
            router.push("/");
        } else if (user?.role === "admin") {
            fetchUsers();
        }
    }, [user, loading, router]);

    if (loading || user?.role !== "admin") return null;

    const handleDelete = async (id: string) => {
        if (confirm("Are you sure you want to delete this user?")) {
            try {
                await deleteDoc(doc(db, "users", id));
                setUsers(users.filter((u) => u.id !== id));
            } catch (error) {
                console.error("Error deleting user:", error);
            }
        }
    };

    const [selectedUser, setSelectedUser] = useState<UserData | null>(null);

    const getStatus = (lastLogin?: Timestamp) => {
        if (!lastLogin) return { label: "Unknown", color: "bg-gray-500" };
        const now = Date.now();
        const last = lastLogin.toMillis();
        // If logged in within the last 5 minutes, consider "Online"
        if (now - last < 5 * 60 * 1000) {
            return { label: "Online", color: "bg-green-500 shadow-[0_0_5px_rgba(34,197,94,0.5)]" };
        }
        return { label: "Offline", color: "bg-gray-500" };
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">User Management</h1>
                    <p className="text-gray-400">Manage system access and roles</p>
                </div>
                {/* Add User button could link to a creation form, but for now we rely on registration */}
            </div>

            <div className="bg-[#0a0a16] border border-white/5 rounded-xl overflow-hidden">
                <table className="w-full text-left text-gray-400">
                    <thead className="bg-white/5 text-gray-300">
                        <tr>
                            <th className="p-4">Name</th>
                            <th className="p-4">Role</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Last Activity</th>
                            <th className="p-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {fetchingUsers ? (
                            <tr>
                                <td colSpan={5} className="p-8 text-center text-gray-500">
                                    Scanning Neutral Core for user profiles...
                                </td>
                            </tr>
                        ) : users.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="p-8 text-center text-gray-500">
                                    No users found in database.
                                </td>
                            </tr>
                        ) : (
                            users.map((u) => {
                                const status = getStatus(u.lastLogin);
                                return (
                                    <tr key={u.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-gray-400">
                                                    {u.role === 'admin' ? <Shield size={18} /> : <UserIcon size={18} />}
                                                </div>
                                                <div>
                                                    <div className="text-white font-medium">{u.name}</div>
                                                    <div className="text-xs text-gray-500">{u.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider ${u.role === 'admin' ? 'bg-purple-500/10 text-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.2)]' : 'bg-blue-500/10 text-blue-400'}`}>
                                                {u.role}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2">
                                                <div className={`w-2 h-2 rounded-full ${status.color}`} />
                                                <span>{status.label}</span>
                                            </div>
                                        </td>
                                        <td className="p-4 text-xs">
                                            {u.lastLogin ? u.lastLogin.toDate().toLocaleString() : "Never"}
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => setSelectedUser(u)}
                                                    className="p-2 hover:bg-cyan-500/10 text-gray-500 hover:text-cyan-400 rounded transition-colors"
                                                    title="View Details"
                                                >
                                                    <Eye size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(u.id)}
                                                    className="p-2 hover:bg-red-500/10 text-gray-500 hover:text-red-400 rounded transition-colors"
                                                    title="Delete User"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* User Detail Modal */}
            {selectedUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="bg-[#0a0a16] border border-white/10 w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl">
                        <div className="p-6 border-b border-white/5 flex items-center justify-between bg-gradient-to-r from-cyan-500/5 to-transparent">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-cyan-500/10 rounded-lg">
                                    <Shield className="w-5 h-5 text-cyan-400" />
                                </div>
                                <h2 className="text-xl font-bold text-white">Neural Identity Core</h2>
                            </div>
                            <button
                                onClick={() => setSelectedUser(null)}
                                className="p-2 hover:bg-white/5 rounded-full text-gray-400 hover:text-white transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-8 space-y-6">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-white/10 flex items-center justify-center text-3xl font-bold text-cyan-400 shadow-inner">
                                    {selectedUser.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <h3 className="text-2xl font-bold text-white tracking-tight">{selectedUser.name}</h3>
                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-[0.1em] border mt-1.5 ${selectedUser.role === 'admin'
                                            ? 'bg-purple-500/10 border-purple-500/20 text-purple-400'
                                            : 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400'
                                        }`}>
                                        {selectedUser.role} ACCESS
                                    </span>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4">
                                <DetailItem icon={<Fingerprint className="w-4 h-4" />} label="Unique Identifier" value={selectedUser.id} />
                                <DetailItem icon={<Mail className="w-4 h-4" />} label="Neural Address" value={selectedUser.email} />
                                <DetailItem
                                    icon={<Calendar className="w-4 h-4" />}
                                    label="Registration Date"
                                    value={selectedUser.createdAt ? selectedUser.createdAt.toDate().toLocaleString() : "Pre-System Migration"}
                                />
                                <DetailItem
                                    icon={<Key className="w-4 h-4" />}
                                    label="Last Session"
                                    value={selectedUser.lastLogin ? selectedUser.lastLogin.toDate().toLocaleString() : "Never Active"}
                                />
                            </div>

                            <div className="pt-4 flex justify-end">
                                <button
                                    onClick={() => setSelectedUser(null)}
                                    className="px-6 py-2 bg-cyan-500 hover:bg-cyan-600 text-[#0a0a16] font-bold rounded-xl transition-all hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(6,182,212,0.3)]"
                                >
                                    CLOSE INTERFACE
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function DetailItem({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
    return (
        <div className="bg-white/5 border border-white/10 p-4 rounded-xl space-y-1">
            <div className="flex items-center gap-2 text-xs text-gray-500 font-bold uppercase tracking-widest">
                {icon}
                <span>{label}</span>
            </div>
            <div className="text-sm text-gray-200 font-mono break-all">{value}</div>
        </div>
    );
}
