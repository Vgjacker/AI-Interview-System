function Navbar() {

    return (
  
      <div className="w-full min-h-16 bg-slate-900 border-b border-slate-700 flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
  
        <h1 className="text-2xl font-bold text-cyan-400">
          AI Interview System
        </h1>
  
        <div className="flex flex-wrap gap-4 sm:gap-6 text-slate-300 text-sm sm:text-base">
  
          <p className="hover:text-cyan-400 cursor-pointer">
            Dashboard
          </p>
  
          <p className="hover:text-cyan-400 cursor-pointer">
            Interview
          </p>
  
          <p className="hover:text-cyan-400 cursor-pointer">
            Reports
          </p>
  
        </div>
  
      </div>
    );
  }
  
  export default Navbar;
