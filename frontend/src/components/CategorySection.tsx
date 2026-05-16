import { motion } from "framer-motion";

interface Category {
  name: string;
  emoji: string;
  query: string;
  gradient: string;
  description: string;
}

const CATEGORIES: Category[] = [
  { name: "Fashion",     emoji: "👗", query: "fashion clothing zara",   gradient: "from-pink-600 to-rose-600",     description: "Clothes & accessories" },
  { name: "Electronics", emoji: "💻", query: "electronics best buy",    gradient: "from-blue-600 to-cyan-600",     description: "Gadgets & tech" },
  { name: "Food",        emoji: "🍕", query: "food delivery doordash",  gradient: "from-orange-500 to-amber-500",  description: "Restaurants & delivery" },
  { name: "Travel",      emoji: "✈️", query: "travel hotels flights",   gradient: "from-emerald-600 to-teal-600",  description: "Hotels & flights" },
  { name: "Beauty",      emoji: "💄", query: "beauty sephora skincare", gradient: "from-purple-600 to-pink-600",   description: "Skincare & makeup" },
  { name: "Sports",      emoji: "👟", query: "sports nike adidas",      gradient: "from-green-600 to-emerald-600", description: "Fitness & gear" },
  { name: "Gaming",      emoji: "🎮", query: "gaming steam playstation",gradient: "from-violet-600 to-purple-600", description: "Games & consoles" },
  { name: "Home",        emoji: "🏠", query: "home furniture ikea",     gradient: "from-amber-600 to-orange-600",  description: "Furniture & decor" },
  { name: "Health",      emoji: "💊", query: "health pharmacy vitamins", gradient: "from-teal-600 to-cyan-600",    description: "Pharmacy & wellness" },
  { name: "Books",       emoji: "📚", query: "books amazon audible",    gradient: "from-indigo-600 to-blue-600",   description: "Books & learning" },
];

interface Props {
  onSelect: (query: string) => void;
}

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

const item = {
  hidden: { opacity: 0, y: 30 },
  show:   { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 200, damping: 20 } },
};

export default function CategorySection({ onSelect }: Props) {
  return (
    <section className="mt-16 mb-8">
      <motion.h2
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-center text-base font-jarvis font-bold text-gray-900 mb-2 tracking-widest"
      >
        BROWSE BY CATEGORY
      </motion.h2>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.45 }}
        className="text-center text-gray-500 text-xs mb-8 font-hud-mono tracking-wide"
      >
        SELECT A SECTOR — COPEON WILL SCAN FOR ACTIVE COUPONS
      </motion.p>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3"
      >
        {CATEGORIES.map((cat) => (
          <motion.button
            key={cat.name}
            variants={item}
            whileHover={{ scale: 1.06, y: -4 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onSelect(cat.query)}
            className="relative overflow-hidden rounded-2xl p-4 text-left group cursor-pointer bg-white border border-red-100"
          >
            {/* Gradient tint on hover */}
            <div className={`absolute inset-0 bg-gradient-to-br ${cat.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
            <div className="absolute inset-0 rounded-2xl border border-transparent group-hover:border-red-200 transition-colors" />

            {/* Glow on hover */}
            <div className={`absolute -inset-1 bg-gradient-to-br ${cat.gradient} opacity-0 group-hover:opacity-15 blur-xl transition-opacity duration-300`} />

            <div className="relative z-10">
              <span className="text-3xl block mb-2 animate-float" style={{ animationDelay: `${Math.random() * 2}s` }}>
                {cat.emoji}
              </span>
              <p className="font-jarvis font-bold text-gray-900 text-xs tracking-widest">{cat.name.toUpperCase()}</p>
              <p className="text-gray-500 text-xs mt-0.5 font-hud-mono">{cat.description}</p>
            </div>
          </motion.button>
        ))}
      </motion.div>
    </section>
  );
}
