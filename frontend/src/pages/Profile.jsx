import { useState } from "react";
import { useMutation } from "react-query";
import { User, Package, Backpack, CheckCircle, Save } from "lucide-react";
import { useAuthStore } from "../store";
import api from "../api";
import toast from "react-hot-toast";

export default function Profile() {
  const { user, updateUser } = useAuthStore();
  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    avatar: user?.avatar || "",
  });

  const stats = [
    {
      label: "Lost Reports",
      icon: Package,
      value: 0,
      color: "text-danger-500",
    },
    {
      label: "Found Reports",
      icon: Backpack,
      value: 0,
      color: "text-accent-500",
    },
    {
      label: "Resolved",
      icon: CheckCircle,
      value: 0,
      color: "text-primary-500",
    },
  ];

  const mutation = useMutation(
    (data) =>
      api.put("/users/profile", data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }),
    {
      onSuccess: (res) => {
  updateUser(res.data);

  setForm({
    name: res.data.name,
    phone: res.data.phone || "",
    avatar: res.data.avatar || "",
  });

  toast.success("Profile updated!");
},
      onError: (err) => {
        console.log(err.response?.data);
        toast.error("Failed to update profile");
      },
    },
  );

  const handleSubmit = (e) => {
    e.preventDefault();

    const formData = new FormData();

    formData.append("name", form.name);
    formData.append("phone", form.phone);

    if (form.avatar instanceof File) {
      formData.append("avatar", form.avatar);
    }

    mutation.mutate(formData);
    console.log(user);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <div className="relative inline-block">
          <img
            src={
              form.avatar instanceof File
                ? URL.createObjectURL(form.avatar)
                : user?.avatar
                  ? `${import.meta.env.VITE_API_URL}/uploads/${user.avatar}`
                  : `https://ui-avatars.com/api/?name=${user?.name}&background=3b82f6&color=fff&size=128`
            }
            alt="Profile"
            className="w-32 h-32 rounded-full object-cover border-4 border-primary-500 shadow-lg"
          />
          <div className="absolute bottom-0 right-0 w-8 h-8 bg-accent-500 rounded-full border-4 border-white dark:border-slate-800" />
        </div>
        <h1 className="text-2xl font-bold mt-4">{user?.name}</h1>
        <p className="text-slate-500 dark:text-slate-400">{user?.email}</p>
        <span className="inline-block mt-2 px-3 py-1 bg-slate-100 dark:bg-slate-700 rounded-full text-xs font-medium capitalize">
          {user?.role}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="card p-4 text-center">
            <stat.icon className={`mx-auto mb-2 ${stat.color}`} size={24} />
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="card p-8 space-y-6">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <User size={20} />
          Edit Profile
        </h2>

        <div>
          <label className="block text-sm font-medium mb-2">Full Name</label>
          <input
            type="text"
            className="input"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Phone Number</label>
          <input
            type="tel"
            className="input"
            placeholder="Add phone number"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </div>

        <label className="block text-sm font-medium mb-2">
          Profile Picture
        </label>

        <input
          type="file"
          accept="image/*"
          className="input"
          onChange={(e) =>
            setForm({
              ...form,
              avatar: e.target.files[0],
            })
          }
        />

        <button
          type="submit"
          disabled={mutation.isLoading}
          className="btn-primary w-full"
        >
          <Save size={18} />
          {mutation.isLoading ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
