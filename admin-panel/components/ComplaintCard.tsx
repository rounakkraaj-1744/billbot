"use client"

import { useState } from "react";

export default function ComplaintCard() {
    const [status, setStatus] = useState(null);

    const handleAction = (action:any) => setStatus(action);

    const statusStyles = {
        completed: "bg-green-500 text-white",
        rejected: "bg-red-500 text-white",
        verified: "bg-blue-500 text-white",
    };

    return (
        <div className="flex justify-center items-center mt-15">
            <div className="bg-neutral-800 text-gray-100 rounded-xl shadow-2xl max-w-3xl w-full p-6 relative overflow-hidden transition-all">
                {/* Status Badge */}
                {status && (
                    <span
                        className={`absolute top-4 right-4 px-4 py-1 rounded-full text-sm font-semibold ${statusStyles[status]} animate-fadeIn`}
                    >
                        {status ? status.charAt(0).toUpperCase() + status.slice(1) : ''}
                    </span>
                )}

                {/* Complaint Title */}
                <h1 className="text-2xl font-bold mb-4">Complaint 1</h1>

                {/* Image */}
                <div className="mb-4">
                    <img
                        src="/billboard1.jpeg"
                        alt="Billboard"
                        className="rounded-lg w-full h-56 object-cover border border-gray-700"
                   />
                </div>

                {/* Complaint Details */}
                <div className="space-y-2 mb-6 text-gray-300">
                    <p><span className="font-semibold text-gray-100">Name:</span> Rounakk Raaj Sabat</p>
                    <p><span className="font-semibold text-gray-100">Phone:</span> 9999999999</p>
                    <p><span className="font-semibold text-gray-100">Address:</span> Baidyanath Nagar, Ayodhya Nagar, Berhampur-760004</p>
                    <p><span className="font-semibold text-gray-100">Complaint:</span> Billboard is occupying more space, causing traffic problems, and is not attached properly.</p>
                </div>

                {/* Action Buttons */}
                {!status && (
                    <div className="flex gap-3 items-center justify-end">
                        <button
                            onClick={() => handleAction("rejected")}
                            className="bg-red-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-600 transition-colors"
                        >
                            Reject
                        </button>
                        <button
                            onClick={() => handleAction("verified")}
                            className="bg-blue-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-600 transition-colors"
                        >
                            Verify
                        </button>
                        <button
                            onClick={() => handleAction("completed")}
                            className="bg-green-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-600 transition-colors"
                        >
                            Complete
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
