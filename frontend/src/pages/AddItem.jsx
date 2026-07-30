import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from 'react-query'
import { ArrowLeft, Camera } from 'lucide-react'
import api from '../api'
import toast from 'react-hot-toast'

const CATEGORIES = ['Electronics', 'ID/Documents', 'Keys', 'Wallet', 'Personal Items', 'Clothing', 'Books', 'Other']

export default function AddItem({ type }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [form, setForm] = useState({
    title: '', category: '', location: '', date: new Date().toISOString().split('T')[0],
    description: '', image: null,
  })

  const mutation = useMutation(
  (data) =>
    api.post("/items", data, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }),
  {
    onSuccess: () => {
      toast.success(`${type === "lost" ? "Lost" : "Found"} item reported!`);
      queryClient.invalidateQueries("items");
      navigate(type === "lost" ? "/lost" : "/found");
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || "Failed to submit"),
  }
);

const handleSubmit = (e) => {
  e.preventDefault();

  const formData = new FormData();

  formData.append("title", form.title);
  formData.append("category", form.category);
  formData.append("location", form.location);
  formData.append("date", form.date);
  formData.append("description", form.description);
  formData.append("type", type);

  if (form.image) {
    formData.append("image", form.image);
  }

  mutation.mutate(formData);
};

  return (
    <div className="max-w-2xl">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 mb-6">
        <ArrowLeft size={18} />
        Back
      </button>

      <h1 className="text-3xl font-bold mb-2">Report {type === 'lost' ? 'Lost' : 'Found'} Item</h1>
      <p className="text-slate-500 dark:text-slate-400 mb-8">Provide as much detail as possible to help reunite items with their owners.</p>

      <form onSubmit={handleSubmit} className="card p-8 space-y-6">
        <div>
          <label className="block text-sm font-medium mb-2">Item Title *</label>
          <input type="text" required className="input" placeholder="e.g., Blue Backpack"
            value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium mb-2">Category *</label>
            <select required className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              <option value="">Select category</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Location *</label>
            <input type="text" required className="input" placeholder="e.g., Library 2nd Floor"
              value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium mb-2">Date {type === 'lost' ? 'Lost' : 'Found'} *</label>
            <input type="date" required className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                Upload Image
              </label>

              <input
                type="file"
                accept="image/*"
                className="input"
                onChange={(e) =>
                  setForm({
                    ...form,
                    image: e.target.files[0],
                  })
                }
              />

              {form.image && (
                <p className="text-sm mt-2">
                  {form.image.name}
                </p>
              )}
            </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Description *</label>
          <textarea required rows={4} className="input resize-none" placeholder="Describe the item, identifying marks, colors, etc."
            value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>

        <div className="flex gap-4 pt-2">
          <button type="submit" disabled={mutation.isLoading} className="btn-primary flex-1">
            {mutation.isLoading ? 'Submitting...' : 'Submit Report'}
          </button>
          <button type="button" onClick={() => navigate(-1)} className="btn-outline">Cancel</button>
        </div>
      </form>
    </div>
  )
}
