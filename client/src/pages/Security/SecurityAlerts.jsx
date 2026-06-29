import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { Siren, AlertTriangle, Clock, Filter, RefreshCw } from 'lucide-react';

// UnblockMeButton: logs in as admin and unblocks the current client IP
function UnblockMeButton() {
  const [status, setStatus] = useState('');
  const token = localStorage.getItem('jwt'); // assumes JWT stored in localStorage

  const handleUnblock = async () => {
    try {
      const ip = '127.0.0.1'; // adjust if needed for production
      await axios.delete(`/api/blocked-ips/${ip}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStatus('IP unblocked');
    } catch (e) {
      setStatus(e.response?.data?.message || 'Failed to unblock');
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={handleUnblock}
        className="px-3 py-1 text-xs rounded bg-emerald-600 text-white hover:bg-emerald-700 transition"
      >
        Un‑block My IP
      </button>
      {status && <span className="text-sm text-emerald-200">{status}</span>}
    </div>
  );
}


const SEVERITY_BADGE = {
  critical: 'bg-red-500/20 text-red-400 border-red-500/30',
  high: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  low: 'bg-green-500/20 text-green-400 border-green-500/30'
};

export default function SecurityAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/notifications');
      setAlerts(res.data.notifications || []);
    } catch (err) {
      console.error('SecurityAlerts fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAlerts(); }, []);

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read');
      setAlerts([]);
    } catch (err) {
      console.error('Mark read error:', err.message);
    }
  };

  const filtered = filter === 'all' ? alerts : alerts.filter(a => a.severity === filter);

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Siren className="h-7 w-7 text-red-400" />
            Security Alerts
          </h1>
          <p className="text-sm text-zinc-500 mt-1">Live feed of unread security notifications from the WAF engine.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchAlerts} className="flex items-center gap-2 px-3 py-2 text-xs rounded-lg bg-zinc-800 text-zinc-300 hover:bg-zinc-700 border border-zinc-700 transition-all">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
          {alerts.length > 0 && (
            <button onClick={markAllRead} className="flex items-center gap-2 px-3 py-2 text-xs rounded-lg bg-accent-blue/20 text-accent-blue hover:bg-accent-blue/30 border border-accent-blue/30 transition-all">
              Mark All Read
            </button>
          )}
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex items-center gap-2 flex-wrap">
        <Filter className="h-4 w-4 text-zinc-500" />
        {['all', 'critical', 'high', 'medium', 'low'].map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all capitalize ${
              filter === s ? 'bg-accent-blue/20 text-accent-blue border-accent-blue/40' : 'bg-zinc-800 text-zinc-400 border-zinc-700 hover:border-zinc-600'
            }`}
          >{s}</button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin h-8 w-8 border-2 border-accent-blue border-t-transparent rounded-full" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 bg-zinc-900 border border-zinc-800 rounded-xl">
          <Siren className="h-10 w-10 text-zinc-700 mx-auto mb-3" />
          <p className="text-zinc-500 font-medium">No active alerts.</p>
          <p className="text-zinc-600 text-sm mt-1">The system is currently operating securely.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(alert => (
            <div key={alert.id} className="flex items-start gap-4 bg-zinc-900 border border-zinc-800 rounded-xl p-4 hover:border-zinc-700 transition-all">
              <AlertTriangle className={`h-5 w-5 mt-0.5 flex-shrink-0 ${
                alert.severity === 'critical' ? 'text-red-400' :
                alert.severity === 'high' ? 'text-orange-400' :
                alert.severity === 'medium' ? 'text-yellow-400' : 'text-green-400'
              }`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-zinc-200 font-medium">{alert.message}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase ${SEVERITY_BADGE[alert.severity] || ''}`}>
                    {alert.severity}
                  </span>
                  <span className="text-[10px] text-zinc-600 font-mono flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(alert.timestamp).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
