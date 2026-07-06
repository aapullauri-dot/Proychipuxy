import { useState, useEffect } from "react";
import { Bell, X, Check, Package, TrendingUp, Trash2, Edit2, Plus, RefreshCw } from "lucide-react";
import { api, Notification } from "../lib/api";

const ACTION_ICON: Record<string, React.ElementType> = {
  "creó":      Plus,
  "actualizó": TrendingUp,
  "eliminó":   Trash2,
  "modificó":  Edit2,
  "repuso":    RefreshCw,
};

function getIcon(action: string) {
  for (const [key, Icon] of Object.entries(ACTION_ICON)) {
    if (action.toLowerCase().includes(key)) return Icon;
  }
  return Package;
}

function getColor(action: string) {
  if (action.includes("elimin"))  return { bg: "#FEF2F2", color: "#DC2626" };
  if (action.includes("repuso") || action.includes("actualizó")) return { bg: "#F0FDF4", color: "#16A34A" };
  if (action.includes("creó"))    return { bg: "#EEF3FF", color: "#2563EB" };
  return { bg: "#F5F3FF", color: "#7C3AED" };
}

interface Props {
  onClose: () => void;
  onReadAll?: () => void; // callback para actualizar badge en Layout
}

export default function NotificationsPanel({ onClose, onReadAll }: Props) {
  const [notifs,  setNotifs]  = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.notifications.getAll()
      .then(n => setNotifs([...n].reverse()))
      .finally(() => setLoading(false));
  }, []);

  const markAllRead = async () => {
    await api.notifications.markRead();
    setNotifs(n => n.map(x => ({ ...x, read: true })));
    onReadAll?.(); // actualiza el badge en el Layout
  };

  const unread = notifs.filter(n => !n.read).length;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" onClick={onClose}>
      <div
        className="w-full max-w-sm h-full bg-white shadow-2xl border-l border-slate-100 flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <Bell size={20} className="text-slate-700" />
            <div>
              <h2 className="text-slate-800 font-extrabold text-base">Notificaciones</h2>
              <p className="text-slate-400 text-xs">{unread > 0 ? `${unread} sin leer` : "Todo leído"}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {unread > 0 && (
              <button
                onClick={markAllRead}
                className="flex items-center gap-1 text-blue-600 text-xs font-semibold hover:text-blue-700 px-2 py-1 rounded-lg hover:bg-blue-50 transition-all"
              >
                <Check size={13} /> Marcar leídas
              </button>
            )}
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 transition-colors">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Lista */}
        <div className="flex-1 overflow-y-auto">
          {loading && (
            <div className="flex items-center justify-center py-16">
              <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          )}
          {!loading && notifs.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <Bell size={36} className="text-slate-200" />
              <p className="text-slate-400 text-sm">Sin notificaciones aún</p>
            </div>
          )}
          {!loading && notifs.map((n, i) => {
            const Icon = getIcon(n.action);
            const { bg, color } = getColor(n.action);
            return (
              <div
                key={i}
                className={`flex gap-3 px-5 py-4 border-b border-slate-50 transition-colors ${!n.read ? "bg-blue-50/40" : "hover:bg-slate-50"}`}
              >
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: bg }}>
                  <Icon size={16} style={{ color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-slate-800 text-sm leading-snug">
                    <span className="font-bold">{n.user}</span>{" "}
                    <span className="text-slate-600">{n.action}</span>{" "}
                    {n.product && <span className="font-semibold text-slate-800">"{n.product}"</span>}
                  </p>
                  {n.detail && <p className="text-slate-400 text-xs mt-0.5">{n.detail}</p>}
                  <p className="text-slate-400 text-xs mt-1">{n.date} · {n.time}</p>
                </div>
                {!n.read && <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 mt-1.5" />}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
