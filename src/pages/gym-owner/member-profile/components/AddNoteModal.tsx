import { useState } from "react";

interface AddNoteModalProps {
  memberName: string;
  memberId: string;
  createdBy: string;
  onClose: () => void;
  onSubmit: (data: any) => void;
}

const noteCategories = [
  "General",
  "Health",
  "Payment",
  "Attendance",
  "Complaint",
  "Trainer Note",
  "Special Instruction",
];

const priorityOptions = [
  { value: "Low", label: "Low", color: "bg-gray-100 text-gray-600 border-gray-200" },
  { value: "Medium", label: "Medium", color: "bg-yellow-50 text-yellow-600 border-yellow-200" },
  { value: "High", label: "High", color: "bg-orange-50 text-orange-600 border-orange-200" },
  { value: "Urgent", label: "Urgent", color: "bg-red-50 text-red-600 border-red-200" },
];

const visibleToOptions = [
  "All",
  "Manager",
  "Trainer",
  "Admin",
  "Owner Only",
];

export default function AddNoteModal({ memberName, memberId, createdBy, onClose, onSubmit }: AddNoteModalProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("General");
  const [priority, setPriority] = useState("Medium");
  const [note, setNote] = useState("");
  const [attachment, setAttachment] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [visibleTo, setVisibleTo] = useState("All");
  const [isImportant, setIsImportant] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!title.trim()) newErrors.title = "Title is required";
    if (!note.trim()) newErrors.note = "Note message is required";
    if (note.length > 500) newErrors.note = "Note must be 500 characters or less";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSubmit({
      title,
      category,
      priority,
      note,
      attachment,
      followUpDate,
      visibleTo,
      createdBy,
      isImportant,
    });
  };

  const handleUpload = () => {
    setAttachment("Note_Attachment.pdf");
  };

  const clearError = (field: string) => {
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/50 overflow-y-auto">
      <div className="bg-white border border-gray-200 rounded-xl w-full max-w-2xl my-8 max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-amber-500/10 border border-amber-500/20">
              <i className="ri-sticky-note-line text-amber-500 text-lg" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Add Note</h2>
              <p className="text-xs text-gray-500">{memberName} &middot; {memberId}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 transition-colors cursor-pointer">
            <i className="ri-close-line text-lg" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Member Info */}
          <div className="rounded-lg p-3 bg-gray-50 border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-700 text-xs font-bold">
                {memberName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">{memberName}</p>
                <p className="text-xs text-gray-500">{memberId} &middot; Created by: {createdBy}</p>
              </div>
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs text-gray-500 mb-1.5">Note Title <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={title}
              onChange={(e) => { setTitle(e.target.value); clearError("title"); }}
              placeholder="e.g. Payment follow-up, Progress update..."
              className={`syngh-input-3d w-full px-3 py-2 text-sm ${errors.title ? "border-red-400" : ""}`}
            />
            {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
          </div>

          {/* Category & Priority */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="syngh-input-3d w-full px-3 py-2 text-sm"
              >
                {noteCategories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Priority</label>
              <div className="flex items-center gap-2">
                {priorityOptions.map((p) => (
                  <button
                    key={p.value}
                    onClick={() => setPriority(p.value)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer whitespace-nowrap ${priority === p.value ? p.color + " ring-1 ring-offset-1" : "bg-gray-50 text-gray-500 border-gray-200 hover:text-gray-700"}`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Note Message */}
          <div>
            <label className="block text-xs text-gray-500 mb-1.5">Note Message <span className="text-red-500">*</span></label>
            <textarea
              value={note}
              onChange={(e) => { setNote(e.target.value); clearError("note"); }}
              placeholder="Enter your note here..."
              maxLength={500}
              rows={4}
              className="syngh-input-3d w-full px-3 py-2 text-sm resize-none"
            />
            <div className="flex items-center justify-between mt-1">
              {errors.note ? <p className="text-xs text-red-500">{errors.note}</p> : <span />}
              <span className="text-xs text-gray-400">{note.length}/500</span>
            </div>
          </div>

          {/* Attachment & Follow-up */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Attachment</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={attachment}
                  readOnly
                  placeholder="No file selected"
                  className="syngh-input-3d flex-1 px-3 py-2 text-sm opacity-70 cursor-not-allowed"
                />
                <button
                  onClick={handleUpload}
                  className="px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-700 hover:bg-amber-100 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <i className="ri-upload-2-line mr-1" /> Upload
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Follow-up Date</label>
              <input
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="syngh-input-3d w-full px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Visible To & Important */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1.5">Visible To</label>
              <select
                value={visibleTo}
                onChange={(e) => setVisibleTo(e.target.value)}
                className="syngh-input-3d w-full px-3 py-2 text-sm"
              >
                {visibleToOptions.map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <button
                onClick={() => setIsImportant(!isImportant)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm transition-all cursor-pointer whitespace-nowrap ${isImportant ? "bg-red-50 text-red-600 border-red-200" : "bg-gray-50 text-gray-500 border-gray-200 hover:text-gray-700"}`}
              >
                <i className={`${isImportant ? "ri-flag-fill" : "ri-flag-line"}`} />
                {isImportant ? "Marked Important" : "Mark Important"}
              </button>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3 sticky bottom-0 bg-white z-10">
          <button onClick={onClose} className="syngh-pill px-4 py-2 text-sm">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 text-sm font-medium rounded-lg syngh-btn-primary transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="ri-save-line mr-1" /> Save Note
          </button>
        </div>
      </div>
    </div>
  );
}