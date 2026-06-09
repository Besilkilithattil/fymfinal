interface DoorAccessAlertProps {
  memberName: string;
  onResume: () => void;
  onCancel: () => void;
  onAdjust: () => void;
  onAddNote: () => void;
  onClose: () => void;
}

export default function DoorAccessAlert({ memberName, onResume, onCancel, onAdjust, onAddNote, onClose }: DoorAccessAlertProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white border border-gray-200 rounded-xl w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200">
        <div className="px-6 py-5 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 flex items-center justify-center rounded-full bg-red-500/10 border border-red-500/20 flex-shrink-0">
              <i className="ri-alarm-warning-line text-red-500 text-xl" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Door Access Alert</h2>
              <p className="text-xs text-gray-500 mt-0.5">{memberName}</p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-start gap-3 p-4 rounded-lg bg-red-50 border border-red-200">
            <i className="ri-error-warning-line text-red-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-red-700">Door access detected during freeze.</p>
              <p className="text-xs text-red-600 mt-1">This member attempted to enter the gym while their membership is frozen. Immediate action required.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2">
            <button
              onClick={() => { onResume(); onClose(); }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-green-50 border border-green-200 hover:bg-green-100 transition-colors cursor-pointer text-left"
            >
              <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-green-500/10 flex-shrink-0">
                <i className="ri-play-circle-line text-green-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">Resume Membership</p>
                <p className="text-xs text-gray-500">Unfreeze and restore full access immediately</p>
              </div>
            </button>

            <button
              onClick={() => { onCancel(); onClose(); }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-red-50 border border-red-200 hover:bg-red-100 transition-colors cursor-pointer text-left"
            >
              <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-red-500/10 flex-shrink-0">
                <i className="ri-close-circle-line text-red-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">Cancel Freeze</p>
                <p className="text-xs text-gray-500">Terminate freeze period and charge penalty</p>
              </div>
            </button>

            <button
              onClick={() => { onAdjust(); onClose(); }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-yellow-50 border border-yellow-200 hover:bg-yellow-100 transition-colors cursor-pointer text-left"
            >
              <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-yellow-500/10 flex-shrink-0">
                <i className="ri-calendar-todo-line text-yellow-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">Adjust Remaining Freeze Days</p>
                <p className="text-xs text-gray-500">Reduce freeze days and keep access blocked</p>
              </div>
            </button>

            <button
              onClick={() => { onAddNote(); onClose(); }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 hover:bg-gray-100 transition-colors cursor-pointer text-left"
            >
              <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-500/10 flex-shrink-0">
                <i className="ri-sticky-note-line text-gray-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">Add Admin Note</p>
                <p className="text-xs text-gray-500">Log a note without changing freeze status</p>
              </div>
            </button>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-200 flex justify-end">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-500 border border-gray-200 rounded-lg hover:text-gray-700 transition-colors cursor-pointer">
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}