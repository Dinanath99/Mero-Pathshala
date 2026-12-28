import { Link } from "react-router-dom";
import { Github } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#10151e] text-slate-300">
      <div className="max-w-7xl mx-auto px-6 py-10 flex flex-wrap gap-6 items-center text-sm">
        <Link to="/" className="font-bold text-lg text-white mr-auto">MeroPathshala</Link>
        <Link to="/course/search">Browse courses</Link>
        <Link to="/my-learning">My learning</Link>
        <a href="https://github.com/Dinanath99/Mero-Pathshala/tree/deploy-vercel" className="flex items-center gap-2"><Github size={17}/>Source code</a>
      </div>
    </footer>
  );
}
