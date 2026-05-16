import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Repulsor, ArcReactor } from "./IronManIcons";

interface Props {
  onSearch: (query: string) => void;
  loading: boolean;
}

const PLACEHOLDERS = [
  'Try "Nike shoes"…',
  'Try "H&M fashion"…',
  'Try "Cloudtilt shoes"…',
  'Try "Sephora beauty"…',
  'Try "DoorDash food"…',
];

export default function SearchBar({ onSearch, loading }: Props) {
  const [value, setValue] = useState("");
  const [phIndex] = useState(() => Math.floor(Math.random() * PLACEHOLDERS.length));

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const q = value.trim();
    if (q) onSearch(q);
  }

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
      className="flex gap-3 w-full max-w-2xl mx-auto"
    >
      <div className="flex-1 relative">
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={PLACEHOLDERS[phIndex]}
          className="w-full bg-white border-2 border-red-200 focus:border-red-500 rounded-2xl px-5 py-4 text-gray-900 placeholder-gray-400 text-sm focus:outline-none transition-all shadow-sm focus:shadow-red-100 focus:shadow-lg pr-12"
        />
        {value && (
          <button
            type="button"
            onClick={() => setValue("")}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 text-xl transition-colors"
          >
            ×
          </button>
        )}
      </div>

      <motion.button
        type="submit"
        disabled={loading || !value.trim()}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        className="relative overflow-hidden bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-jarvis font-bold px-7 py-4 rounded-2xl text-xs tracking-widest transition-all whitespace-nowrap shadow-lg shadow-red-200"
      >
        {/* Gold shimmer sweep on hover */}
        <span className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-400/20 to-transparent -translate-x-full hover:translate-x-full transition-transform duration-700" />
        {loading ? (
          <span className="flex items-center gap-2">
            <ArcReactor size={18} className="animate-spin" />
            Scanning…
          </span>
        ) : (
          <span className="flex items-center gap-2">
            <Repulsor size={18} />
            Find Coupons
          </span>
        )}
      </motion.button>
    </motion.form>
  );
}
