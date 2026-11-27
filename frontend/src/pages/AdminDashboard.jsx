import { useState, useEffect, useCallback } from 'react';
import {
  Users,
  Flag,
  Crown,
  Lock,
  Unlock,
  CheckCircle2,
  ShieldCheck,
  Search,
  RefreshCw,
  ArrowUpCircle,
  ArrowDownCircle,
  AlertCircle,
} from 'lucide-react';
import api, { getImageUrl, handleImageError } from '../services/api';
import { useAuth } from '../context/AuthContext';

const AdminDashboard = () => {
  const { user: currentAdmin } = useAuth();

  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'reports'
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [reportFilter, setReportFilter] = useState('all'); // 'all' | 'pending' | 'resolved'
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [usersRes, reportsRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/reports'),
      ]);
      setUsers(usersRes.data);
      setReports(reportsRes.data);
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Không thể tải dữ liệu quản trị.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleToggleStatus = async (targetUser) => {
    try {
      const { data } = await api.patch(`/admin/users/${targetUser._id}/status`, {
        isActive: !targetUser.isActive,
      });
      setUsers((prev) =>
        prev.map((u) => (u._id === targetUser._id ? data.user : u))
      );
      showToast(
        data.user.isActive
          ? `Đã mở khóa tài khoản ${targetUser.name}`
          : `Đã khóa tài khoản ${targetUser.name}`
      );
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Cập nhật trạng thái thất bại.',
        'error'
      );
    }
  };

  const handleChangeRole = async (targetUser, newRole) => {
    try {
      const { data } = await api.patch(`/admin/users/${targetUser._id}/role`, {
        role: newRole,
      });
      setUsers((prev) =>
        prev.map((u) => (u._id === targetUser._id ? data.user : u))
      );
      showToast(
        `Đã chuyển ${targetUser.name} sang gói ${
          newRole === 'premium' ? 'VIP Premium' : 'Standard'
        }`
      );
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Cập nhật quyền thất bại.',
        'error'
      );
    }
  };

  const handleResolveReport = async (reportId) => {
    try {
      const { data } = await api.patch(`/admin/reports/${reportId}`, {
        status: 'resolved',
      });
      setReports((prev) =>
        prev.map((r) => (r._id === reportId ? data.report : r))
      );
      showToast('Đã đánh dấu báo cáo là đã xử lý.');
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Không thể cập nhật báo cáo.',
        'error'
      );
    }
  };

  const filteredUsers = users.filter((u) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.city?.toLowerCase().includes(q)
    );
  });

  const filteredReports = reports.filter((r) => {
    if (reportFilter === 'all') return true;
    return r.status === reportFilter;
  });

  const totalUsers = users.length;
  const vipCount = users.filter((u) => u.role === 'premium').length;
  const lockedCount = users.filter((u) => !u.isActive).length;
  const pendingReportsCount = reports.filter((r) => r.status === 'pending').length;

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-xl text-sm font-semibold flex items-center gap-2 animate-pop-in ${
            toast.type === 'error'
              ? 'bg-rose-600 text-white'
              : 'bg-emerald-600 text-white'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-rose-500 to-pink-500 text-white flex items-center justify-center shadow-md shadow-rose-200">
              <ShieldCheck className="w-6 h-6" />
            </span>
            Admin Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Quản lý người dùng, phân quyền VIP và xử lý báo cáo vi phạm
          </p>
        </div>

        <button
          type="button"
          onClick={fetchData}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 text-sm font-bold shadow-xs cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Làm mới
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-2xl p-4 border border-rose-100 shadow-xs">
          <p className="text-xs font-bold uppercase text-slate-400">Tổng người dùng</p>
          <p className="text-2xl font-extrabold text-slate-800 mt-1">{totalUsers}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-amber-100 shadow-xs">
          <p className="text-xs font-bold uppercase text-amber-500">Thành viên VIP</p>
          <p className="text-2xl font-extrabold text-amber-600 mt-1">{vipCount}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-rose-100 shadow-xs">
          <p className="text-xs font-bold uppercase text-rose-400">Tài khoản bị khóa</p>
          <p className="text-2xl font-extrabold text-rose-600 mt-1">{lockedCount}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-orange-100 shadow-xs">
          <p className="text-xs font-bold uppercase text-orange-500">Báo cáo chờ xử lý</p>
          <p className="text-2xl font-extrabold text-orange-600 mt-1">
            {pendingReportsCount}
          </p>
        </div>
      </div>

      {/* Tabs & Content Container */}
      <div className="bg-white rounded-3xl shadow-lg shadow-rose-900/5 border border-rose-100 overflow-hidden">
        <div className="p-4 border-b border-rose-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('users')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'users'
                  ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-md shadow-rose-200'
                  : 'bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-600'
              }`}
            >
              <Users className="w-4 h-4" />
              Quản lý Người dùng ({users.length})
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('reports')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'reports'
                  ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-md shadow-rose-200'
                  : 'bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-600'
              }`}
            >
              <Flag className="w-4 h-4" />
              Báo cáo vi phạm ({pendingReportsCount} chờ)
            </button>
          </div>

          {activeTab === 'users' ? (
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm tên, email, thành phố..."
                className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-rose-400 outline-none text-sm"
              />
            </div>
          ) : (
            <div className="flex gap-1.5">
              {[
                { key: 'all', label: 'Tất cả' },
                { key: 'pending', label: 'Chờ xử lý' },
                { key: 'resolved', label: 'Đã xử lý' },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setReportFilter(item.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    reportFilter === item.key
                      ? 'bg-rose-100 text-rose-700'
                      : 'text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="py-16 text-center text-sm text-slate-400">
              Đang tải dữ liệu...
            </div>
          ) : activeTab === 'users' ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-rose-50/50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-rose-100">
                  <th className="py-3.5 px-4">Người dùng</th>
                  <th className="py-3.5 px-4">Vai trò</th>
                  <th className="py-3.5 px-4">Thành phố</th>
                  <th className="py-3.5 px-4">Trạng thái</th>
                  <th className="py-3.5 px-4 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredUsers.map((u) => {
                  const isSelf = u._id === currentAdmin?._id;
                  const isAdminUser = u.role === 'admin';

                  return (
                    <tr
                      key={u._id}
                      className="hover:bg-rose-50/30 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={getImageUrl(u.photos?.[0], u.name)}
                            onError={handleImageError(u.name)}
                            alt={u.name}
                            className="w-10 h-10 rounded-full object-cover ring-2 ring-rose-100 shrink-0"
                          />
                          <div>
                            <p className="font-bold text-slate-800">{u.name}</p>
                            <p className="text-xs text-slate-500">{u.email}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        {u.role === 'admin' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-violet-100 text-violet-700">
                            <ShieldCheck className="w-3.5 h-3.5" /> Admin
                          </span>
                        )}
                        {u.role === 'premium' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700">
                            <Crown className="w-3.5 h-3.5" /> Premium VIP
                          </span>
                        )}
                        {u.role === 'standard' && (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">
                            Standard
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-slate-600">
                        {u.city || '—'}
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                            u.isActive
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              u.isActive ? 'bg-emerald-500' : 'bg-rose-500'
                            }`}
                          />
                          {u.isActive ? 'Hoạt động' : 'Đã khóa'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        {isSelf || isAdminUser ? (
                          <span className="block text-right text-xs text-slate-400 italic">
                            Tài khoản quản trị
                          </span>
                        ) : (
                          <div className="flex items-center justify-end gap-2 flex-wrap">
                            {u.role === 'standard' ? (
                              <button
                                type="button"
                                onClick={() => handleChangeRole(u, 'premium')}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 transition-colors cursor-pointer"
                              >
                                <ArrowUpCircle className="w-3.5 h-3.5" />
                                Nâng cấp VIP
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleChangeRole(u, 'standard')}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                              >
                                <ArrowDownCircle className="w-3.5 h-3.5" />
                                Hạ Standard
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleToggleStatus(u)}
                              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                                u.isActive
                                  ? 'bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200'
                                  : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200'
                              }`}
                            >
                              {u.isActive ? (
                                <>
                                  <Lock className="w-3.5 h-3.5" />
                                  Khóa
                                </>
                              ) : (
                                <>
                                  <Unlock className="w-3.5 h-3.5" />
                                  Mở khóa
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : filteredReports.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-400">
              Không có báo cáo vi phạm nào trong mục này.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-rose-50/50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-rose-100">
                  <th className="py-3.5 px-4">Người báo cáo</th>
                  <th className="py-3.5 px-4">Người bị báo cáo</th>
                  <th className="py-3.5 px-4">Lý do vi phạm</th>
                  <th className="py-3.5 px-4">Thời gian</th>
                  <th className="py-3.5 px-4">Trạng thái</th>
                  <th className="py-3.5 px-4 text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredReports.map((report) => (
                  <tr
                    key={report._id}
                    className="hover:bg-rose-50/30 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-800">
                        {report.reporter?.name || 'Đã xóa'}
                      </p>
                      <p className="text-xs text-slate-500">
                        {report.reporter?.email}
                      </p>
                    </td>

                    <td className="py-3.5 px-4">
                      <p className="font-bold text-rose-700">
                        {report.reportedUser?.name || 'Đã xóa'}
                      </p>
                      <p className="text-xs text-slate-500">
                        {report.reportedUser?.email}
                      </p>
                    </td>

                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="text-slate-700 leading-snug">
                        {report.reason}
                      </p>
                    </td>

                    <td className="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap">
                      {new Date(report.createdAt).toLocaleString('vi-VN')}
                    </td>

                    <td className="py-3.5 px-4">
                      {report.status === 'resolved' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Đã xử lý
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-orange-50 text-orange-700">
                          Chờ xử lý
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      {report.status === 'pending' ? (
                        <button
                          type="button"
                          onClick={() => handleResolveReport(report._id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-xs hover:opacity-95 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Đánh dấu đã xử lý
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">Hoàn tất</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
