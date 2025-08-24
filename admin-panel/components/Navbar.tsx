export default function Navbar() {
    return (
        <nav className="flex items-center justify-between px-8 py-4 bg-neutral-800 text-white shadow-md">
            {/* Logo */}
            <div>
                <h1 className="text-3xl font-bold tracking-wide hover:text-red-400 transition-colors duration-300 cursor-pointer">
                    BillBot
                </h1>
            </div>

            {/* Navigation Links */}
            <div>
                <ul className="flex gap-10 text-lg font-medium">
                    <li className="hover:text-red-400 cursor-pointer transition-colors duration-200">
                        Home
                    </li>
                    <li className="hover:text-red-400 cursor-pointer transition-colors duration-200">
                        All Complaints
                    </li>
                </ul>
            </div>

            {/* Logout Button */}
            <div>
                <button
                    className="bg-gradient-to-r from-red-500 to-red-600 text-white font-semibold rounded-lg px-4 py-2 hover:from-red-600 hover:to-red-700 transition-colors duration-300 flex items-center gap-2"
                >
                    Log Out <span className="text-xl">&rarr;</span>
                </button>
            </div>
        </nav>
    );
}
