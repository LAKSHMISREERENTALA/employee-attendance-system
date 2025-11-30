function Nav() {
  const { user, logout } = useStore();

  return (
    <nav className="p-4 bg-slate-800 text-white flex justify-between items-center">
      <div className="font-bold text-lg">Attendance App</div>

      <div className="flex items-center gap-6"> 
        {/* gap-6 = perfect spacing between menu items */}

        {user ? (
          <>
            <Link to="/" className="hover:text-blue-300 transition">
              Home
            </Link>

            {user.role === "manager" && (
              <Link to="/manager" className="hover:text-blue-300 transition">
                Manager
              </Link>
            )}

            <Link to="/profile" className="hover:text-blue-300 transition">
              Profile
            </Link>

            <button
              onClick={logout}
              className="bg-red-500 px-3 py-1 rounded hover:bg-red-600 transition"
            >
              Logout
            </button>
          </>
        ) : (
          <Link
            to="/login"
            className="px-3 py-1 rounded bg-blue-600 hover:bg-blue-700"
          >
            Login
          </Link>
        )}
      </div>
    </nav>
  );
}
