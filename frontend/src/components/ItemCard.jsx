import { Link } from "react-router-dom";
import { MapPin, Calendar, Tag, User } from "lucide-react";
import { format } from "date-fns";

export default function ItemCard({ item }) {
  return (
    <Link to={`/items/${item._id}`} className="card overflow-hidden group">
      <div className="relative h-48 overflow-hidden">
        <img
          src={
            item.image
              ? `${import.meta.env.VITE_API_URL}/uploads/${item.image}`
              : "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=800&h=500&fit=crop"
          }
          alt={item.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <span
          className={`absolute top-3 right-3 tag ${item.type === "lost" ? "bg-danger-100 text-danger-600 dark:bg-danger-900/30 dark:text-danger-400" : "bg-accent-100 text-accent-600 dark:bg-accent-900/30 dark:text-accent-400"}`}
        >
          {item.type.toUpperCase()}
        </span>
        {item.status === "resolved" && (
          <span className="absolute top-3 left-3 tag bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400">
            RESOLVED
          </span>
        )}
      </div>

      <div className="p-5">
        <h3 className="font-bold text-lg mb-3 line-clamp-1">{item.title}</h3>
        <div className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <MapPin size={14} />
            <span className="truncate">{item.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar size={14} />
            <span>{format(new Date(item.date), "MMM d, yyyy")}</span>
          </div>
          <div className="flex items-center gap-2">
            <Tag size={14} />
            <span>{item.category}</span>
          </div>
          <div className="flex items-center gap-2">
            <User size={14} />
            <span>{item.userId?.name || "Unknown"}</span>
          </div>
        </div>

        {item.claims?.some((c) => c.status === "pending") && (
          <div className="mt-3 flex items-center gap-2 text-warn-600 dark:text-warn-400 text-sm">
            <span className="w-2 h-2 rounded-full bg-warn-500 animate-pulse" />
            {item.claims.filter((c) => c.status === "pending").length} pending
            claim(s)
          </div>
        )}
      </div>
    </Link>
  );
}
