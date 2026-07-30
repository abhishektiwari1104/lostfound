import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "react-query";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Tag,
  User,
  MessageSquare,
  Phone,
  Mail,
} from "lucide-react";
import { format } from "date-fns";
import api from "../api";
import { useAuthStore } from "../store";
import LoadingSpinner from "../components/LoadingSpinner";
import toast from "react-hot-toast";

export default function ItemDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const [claimMessage, setClaimMessage] = useState("");
  const [showClaimForm, setShowClaimForm] = useState(false);

  const { data: item, isLoading } = useQuery(["item", id], () =>
    api.get(`/items/${id}`).then((res) => res.data),
  );

  const claimMutation = useMutation(
    () => api.post(`/claims/items/${id}/claims`, { message: claimMessage }),
    {
      onSuccess: () => {
        toast.success("Claim submitted!");
        setClaimMessage("");
        setShowClaimForm(false);
        queryClient.invalidateQueries(["item", id]);
      },
      onError: (err) =>
        toast.error(err.response?.data?.message || "Failed to submit claim"),
    },
  );

  if (isLoading) return <LoadingSpinner />;
  if (!item) return <div className="text-center py-20">Item not found</div>;

  const isOwner = user?.id === item.userId?._id;
  const hasClaimed = item.claims?.some((c) => c.userId?._id === user?.id);
  const canClaim =
    !isOwner &&
    item.type === "found" &&
    item.status !== "resolved" &&
    !hasClaimed;

  return (
    <div className="max-w-3xl">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 mb-6"
      >
        <ArrowLeft size={18} />
        Back
      </button>

      <div className="card overflow-hidden">
        <div className="relative h-72">
          <img
            src={
              item.image
                ? `${import.meta.env.VITE_API_URL}/uploads/${item.image}`
                : "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=800&h=500&fit=crop"
            }
            alt={item.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute top-4 right-4 flex gap-2">
            <span
              className={`tag ${item.type === "lost" ? "bg-danger-100 text-danger-600 dark:bg-danger-900/80 dark:text-danger-300" : "bg-accent-100 text-accent-600 dark:bg-accent-900/80 dark:text-accent-300"}`}
            >
              {item.type.toUpperCase()}
            </span>
            {item.status === "resolved" && (
              <span className="tag bg-primary-100 text-primary-600 dark:bg-primary-900/80 dark:text-primary-300">
                RESOLVED
              </span>
            )}
          </div>
        </div>

        <div className="p-8">
          <h1 className="text-3xl font-bold mb-6">{item.title}</h1>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
              <MapPin size={18} className="text-primary-500" />
              <span>{item.location}</span>
            </div>
            <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
              <Calendar size={18} className="text-primary-500" />
              <span>{format(new Date(item.date), "MMMM d, yyyy")}</span>
            </div>
            <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
              <Tag size={18} className="text-primary-500" />
              <span>{item.category}</span>
            </div>
            <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
              <User size={18} className="text-primary-500" />
              <span>Posted by {item.userId?.name}</span>
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-700/30 rounded-xl p-6 mb-8">
            <h3 className="font-semibold mb-3">Description</h3>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              {item.description}
            </p>
          </div>

          {!isOwner && item.type === "lost" && item.status !== "resolved" && (
            <div className="bg-primary-50 dark:bg-primary-900/20 rounded-xl p-6">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Phone size={18} />
                Contact Owner
              </h3>
              <div className="space-y-2 text-sm">
                <p className="flex items-center gap-2">
                  <Mail size={14} className="text-primary-500" />
                  {item.userId?.email}
                </p>
                {item.userId?.phone && (
                  <p className="flex items-center gap-2">
                    <Phone size={14} className="text-primary-500" />
                    {item.userId.phone}
                  </p>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">
                Always meet in public campus areas when returning items.
              </p>
            </div>
          )}

          {canClaim && (
            <div className="mt-6">
              {!showClaimForm ? (
                <button
                  onClick={() => setShowClaimForm(true)}
                  className="btn-primary"
                >
                  <MessageSquare size={18} />
                  Claim This Item
                </button>
              ) : (
                <div className="bg-slate-50 dark:bg-slate-700/30 rounded-xl p-6">
                  <h3 className="font-semibold mb-3">Submit Claim</h3>
                  <textarea
                    rows={3}
                    className="input resize-none mb-4"
                    placeholder="Why is this yours? Describe identifying details..."
                    value={claimMessage}
                    onChange={(e) => setClaimMessage(e.target.value)}
                  />
                  <div className="flex gap-3">
                    <button
                      onClick={() => claimMutation.mutate()}
                      disabled={!claimMessage.trim() || claimMutation.isLoading}
                      className="btn-primary"
                    >
                      {claimMutation.isLoading
                        ? "Submitting..."
                        : "Submit Claim"}
                    </button>
                    <button
                      onClick={() => setShowClaimForm(false)}
                      className="btn-outline"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {hasClaimed && (
            <div className="mt-6 p-4 bg-accent-50 dark:bg-accent-900/20 rounded-xl text-accent-700 dark:text-accent-300 text-sm">
              You have already submitted a claim for this item.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
