import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  RotateCcw,
  X,
  Star,
  Heart,
  Lock,
  Crown,
  MapPin,
  Flag,
  SlidersHorizontal,
  RefreshCw,
  MessageCircle,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import api, { getImageUrl, handleImageError } from '../services/api';
import { useAuth } from '../context/AuthContext';

const REPORT_REASONS = [
  'Hồ sơ giả mạo / mạo danh',
  'Hình ảnh không phù hợp',
  'Ngôn từ thiếu tôn trọng / quấy rối',
  'Spam hoặc lừa đảo',
];

const GENDER_LABELS = {
  male: 'Nam',
  female: 'Nữ',
  other: 'Khác',
};

const Discover = () => {
  const { user, isPremium } = useAuth();
  const navigate = useNavigate();

  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [swiping, setSwiping] = useState(false);
  const [swipeDir, setSwipeDir] = useState(null);
  const [showFilters, setShowFilters] = useState(true);

  const [filters, setFilters] = useState({
    gender: '',
    minAge: '',
    maxAge: '',
    city: '',
    interest: '',
  });

  // Feedback / modals
  const [toast, setToast] = useState(null);
  const [vipModal, setVipModal] = useState(null);
  const [matchModal, setMatchModal] = useState(null);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reporting, setReporting] = useState(false);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  const fetchProfiles = useCallback(async (activeFilters = filters) => {
    setLoading(true);
    try {
      const params = {};
      if (activeFilters.gender) params.gender = activeFilters.gender;
      if (activeFilters.minAge) params.minAge = activeFilters.minAge;
      if (activeFilters.maxAge) params.maxAge = activeFilters.maxAge;
      if (isPremium && activeFilters.city.trim()) {
        params.city = activeFilters.city.trim();
      }
      if (isPremium && activeFilters.interest.trim()) {
        params.interest = activeFilters.interest.trim();
      }

      const { data } = await api.get('/users/discover', { params });
      setProfiles(data);
      setPhotoIdx(0);
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Không thể tải danh sách hồ sơ.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  }, [isPremium]);

  useEffect(() => {
    fetchProfiles(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentProfile = profiles[0] || null;
  const photos =
    currentProfile?.photos?.length > 0
      ? currentProfile.photos
      : [null];

  const handleApplyFilters = (e) => {
    e.preventDefault();
    fetchProfiles(filters);
  };

  const handleResetFilters = () => {
    const empty = { gender: '', minAge: '', maxAge: '', city: '', interest: '' };
    setFilters(empty);
    fetchProfiles(empty);
  };

  const handleSwipe = async (action) => {
    if (!currentProfile || swiping) return;

    if (action === 'superlike' && !isPremium) {
      setVipModal(
        'Super Like giúp bạn nổi bật ngay lập tức trước người ấy. Nâng cấp lên VIP Premium để sử dụng tính năng này!'
      );
      return;
    }

    setSwiping(true);
    setSwipeDir(action);

    try {
      const { data } = await api.post('/swipes', {
        toUser: currentProfile._id,
        action,
      });

      const swipedProfile = currentProfile;

      setTimeout(() => {
        setProfiles((prev) => prev.slice(1));
        setPhotoIdx(0);
        setSwipeDir(null);
        setSwiping(false);

        if (data.isMatch && data.match) {
          setMatchModal({
            matchId: data.match._id,
            partner: swipedProfile,
          });
        } else if (action === 'superlike') {
          showToast(`Đã gửi Super Like đến ${swipedProfile.name}!`, 'success');
        }
      }, 220);
    } catch (err) {
      setSwipeDir(null);
      setSwiping(false);
      showToast(err.response?.data?.message || 'Thao tác thất bại.', 'error');
    }
  };

  const handleRewind = async () => {
    if (!isPremium) {
      setVipModal(
        'Tính năng Hoàn tác (Rewind) giúp bạn quay lại hồ sơ vừa bỏ qua. Vui lòng nâng cấp lên VIP Premium!'
      );
      return;
    }

    try {
      const { data } = await api.delete('/swipes/rewind');
      const rewoundUser = data.rewoundSwipe?.toUser;
      showToast(
        rewoundUser
          ? `Đã hoàn tác lượt bỏ qua với ${rewoundUser.name}!`
          : 'Hoàn tác thành công!',
        'success'
      );
      fetchProfiles(filters);
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Không có lượt bỏ qua gần đây để hoàn tác.',
        'error'
      );
    }
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    if (!currentProfile || !reportReason.trim()) return;

    setReporting(true);
    try {
      await api.post('/users/report', {
        reportedUser: currentProfile._id,
        reason: reportReason.trim(),
      });
      setReportModalOpen(false);
      setReportReason('');
      showToast('Đã gửi báo cáo vi phạm. Cảm ơn bạn đã đóng góp!', 'success');
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Không thể gửi báo cáo.',
        'error'
      );
    } finally {
      setReporting(false);
    }
  };

  const getSwipeTransform = () => {
    if (swipeDir === 'pass') return '-translate-x-24 -rotate-6 opacity-0';
    if (swipeDir === 'like') return 'translate-x-24 rotate-6 opacity-0';
    if (swipeDir === 'superlike') return '-translate-y-20 scale-105 opacity-0';
    return 'translate-x-0 rotate-0 opacity-100';
  };

  return (
    <div className="max-w-5xl w-full mx-auto px-4 py-6 flex-1 flex flex-col">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-xl text-sm font-semibold flex items-center gap-2 animate-pop-in ${
            toast.type === 'error'
              ? 'bg-rose-600 text-white'
              : toast.type === 'success'
              ? 'bg-emerald-600 text-white'
              : 'bg-slate-800 text-white'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white rounded-3xl shadow-sm border border-rose-100 p-4 mb-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowFilters((p) => !p)}
            className="flex items-center gap-2 text-sm font-bold text-slate-800 cursor-pointer"
          >
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <span>Bộ lọc tìm kiếm</span>
            {!isPremium && (
              <span className="ml-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                <Crown className="w-3 h-3" /> Lọc nâng cao cần VIP
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={handleResetFilters}
            className="text-xs font-semibold text-rose-500 hover:text-rose-600 hover:underline cursor-pointer"
          >
            Đặt lại bộ lọc
          </button>
        </div>

        {showFilters && (
          <form
            onSubmit={handleApplyFilters}
            className="mt-4 pt-4 border-t border-rose-50 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 items-end"
          >
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                Giới tính
              </label>
              <select
                value={filters.gender}
                onChange={(e) =>
                  setFilters((p) => ({ ...p, gender: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 text-sm focus:bg-white focus:border-rose-400 outline-none"
              >
                <option value="">Tất cả</option>
                <option value="female">Nữ</option>
                <option value="male">Nam</option>
                <option value="other">Khác</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                Tuổi từ
              </label>
              <input
                type="number"
                min={18}
                max={99}
                placeholder="18"
                value={filters.minAge}
                onChange={(e) =>
                  setFilters((p) => ({ ...p, minAge: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 text-sm focus:bg-white focus:border-rose-400 outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                Đến tuổi
              </label>
              <input
                type="number"
                min={18}
                max={99}
                placeholder="45"
                value={filters.maxAge}
                onChange={(e) =>
                  setFilters((p) => ({ ...p, maxAge: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 text-sm focus:bg-white focus:border-rose-400 outline-none"
              />
            </div>

            {/* VIP City Filter */}
            <div
              onClick={() => {
                if (!isPremium) {
                  setVipModal(
                    'Lọc theo Thành phố là đặc quyền dành riêng cho thành viên VIP Premium!'
                  );
                }
              }}
            >
              <label className="flex items-center gap-1 text-[11px] font-bold uppercase text-slate-400 mb-1">
                <span>Thành phố</span>
                {!isPremium && <Lock className="w-3 h-3 text-amber-500" />}
              </label>
              <div className="relative">
                <input
                  type="text"
                  disabled={!isPremium}
                  placeholder={isPremium ? 'VD: Hà Nội' : 'Chỉ VIP'}
                  value={filters.city}
                  onChange={(e) =>
                    setFilters((p) => ({ ...p, city: e.target.value }))
                  }
                  className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${
                    isPremium
                      ? 'border-amber-200 bg-amber-50/30 focus:bg-white focus:border-amber-400'
                      : 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                />
              </div>
            </div>

            {/* VIP Interest Filter */}
            <div
              onClick={() => {
                if (!isPremium) {
                  setVipModal(
                    'Lọc theo Sở thích giúp bạn tìm người hợp gu nhanh hơn — dành riêng cho thành viên VIP Premium!'
                  );
                }
              }}
            >
              <label className="flex items-center gap-1 text-[11px] font-bold uppercase text-slate-400 mb-1">
                <span>Sở thích</span>
                {!isPremium && <Lock className="w-3 h-3 text-amber-500" />}
              </label>
              <input
                type="text"
                disabled={!isPremium}
                placeholder={isPremium ? 'VD: Travel' : 'Chỉ VIP'}
                value={filters.interest}
                onChange={(e) =>
                  setFilters((p) => ({ ...p, interest: e.target.value }))
                }
                className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${
                  isPremium
                    ? 'border-amber-200 bg-amber-50/30 focus:bg-white focus:border-amber-400'
                    : 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                }`}
              />
            </div>

            <button
              type="submit"
              className="w-full py-2 px-4 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 text-white text-sm font-bold shadow-md shadow-rose-200 hover:opacity-95 transition-opacity cursor-pointer"
            >
              Áp dụng
            </button>
          </form>
        )}
      </div>

      {/* Main Card Deck */}
      <div className="flex-1 flex flex-col items-center justify-center">
        {loading ? (
          <div className="w-full max-w-sm h-[520px] rounded-3xl bg-white border border-rose-100 shadow-xl flex flex-col items-center justify-center gap-3">
            <div className="w-12 h-12 rounded-full border-4 border-rose-200 border-t-rose-500 animate-spin" />
            <p className="text-sm font-medium text-slate-500">
              Đang tìm hồ sơ phù hợp quanh bạn...
            </p>
          </div>
        ) : !currentProfile ? (
          <div className="w-full max-w-md bg-white rounded-3xl border border-rose-100 shadow-xl p-8 text-center animate-pop-in">
            <div className="w-20 h-20 mx-auto rounded-full bg-rose-50 flex items-center justify-center mb-4">
              <Sparkles className="w-10 h-10 text-rose-400" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-800">
              Hết hồ sơ gợi ý rồi!
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              Bạn đã xem hết các hồ sơ phù hợp với bộ lọc hiện tại. Hãy thử mở rộng bộ lọc, tải lại hoặc hoàn tác lượt bỏ qua.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 text-white text-sm font-bold shadow-md shadow-rose-200 hover:opacity-95 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                Tải lại tất cả
              </button>
              <button
                type="button"
                onClick={handleRewind}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-sm font-bold hover:bg-amber-100 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Hoàn tác Pass
                {!isPremium && <Lock className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        ) : (
          <div className="w-full max-w-[400px] flex flex-col items-center">
            {/* Swipe Card */}
            <div
              className={`relative w-full h-[530px] rounded-[28px] overflow-hidden bg-slate-900 shadow-2xl shadow-rose-900/15 transition-all duration-200 ${getSwipeTransform()}`}
            >
              {/* Profile Photo */}
              <img
                src={getImageUrl(photos[photoIdx], currentProfile.name)}
                onError={handleImageError(currentProfile.name)}
                alt={currentProfile.name}
                className="w-full h-full object-cover select-none"
              />

              {/* Multi-photo progress bars */}
              {photos.length > 1 && (
                <>
                  <div className="absolute top-3 left-3 right-3 flex gap-1.5 z-20">
                    {photos.map((_, idx) => (
                      <div
                        key={idx}
                        className={`h-1 flex-1 rounded-full transition-all ${
                          idx === photoIdx ? 'bg-white shadow-xs' : 'bg-white/40'
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setPhotoIdx((p) => (p > 0 ? p - 1 : photos.length - 1))
                    }
                    className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/30 hover:bg-black/50 text-white flex items-center justify-center backdrop-blur-xs cursor-pointer"
                    aria-label="Ảnh trước"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setPhotoIdx((p) => (p < photos.length - 1 ? p + 1 : 0))
                    }
                    className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/30 hover:bg-black/50 text-white flex items-center justify-center backdrop-blur-xs cursor-pointer"
                    aria-label="Ảnh tiếp theo"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              {/* Top badges & Report button */}
              <div className="absolute top-6 left-4 right-4 flex items-center justify-between z-20">
                <div className="flex items-center gap-1.5">
                  {currentProfile.role === 'premium' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-md">
                      <Crown className="w-3.5 h-3.5" />
                      VIP
                    </span>
                  )}
                  {currentProfile.gender && (
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-black/35 text-white backdrop-blur-md">
                      {GENDER_LABELS[currentProfile.gender] || currentProfile.gender}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setReportModalOpen(true)}
                  title="Báo cáo vi phạm"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-black/40 hover:bg-rose-600 text-white/90 hover:text-white backdrop-blur-md transition-colors cursor-pointer"
                >
                  <Flag className="w-3 h-3" />
                  <span>Báo cáo</span>
                </button>
              </div>

              {/* Bottom Gradient Info Overlay */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent pt-24 pb-5 px-5 text-white">
                <div className="flex items-baseline gap-2">
                  <h2 className="text-2xl font-extrabold tracking-tight drop-shadow-xs">
                    {currentProfile.name}
                  </h2>
                  {currentProfile.age && (
                    <span className="text-xl font-medium text-white/90">
                      {currentProfile.age}
                    </span>
                  )}
                </div>

                {currentProfile.city && (
                  <p className="mt-1 text-sm text-white/85 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>{currentProfile.city}</span>
                  </p>
                )}

                {currentProfile.bio && (
                  <p className="mt-2.5 text-sm text-white/90 line-clamp-3 leading-relaxed">
                    {currentProfile.bio}
                  </p>
                )}

                {currentProfile.interests?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {currentProfile.interests.map((tag, idx) => (
                      <span
                        key={`${tag}-${idx}`}
                        className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white/20 backdrop-blur-md text-white border border-white/15"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* 4 Action Buttons */}
            <div className="mt-5 flex items-center justify-center gap-4 sm:gap-5">
              {/* Rewind */}
              <button
                type="button"
                onClick={handleRewind}
                title={isPremium ? 'Hoàn tác lượt bỏ qua gần nhất' : 'Cần nâng cấp VIP'}
                className={`relative w-13 h-13 rounded-full bg-white shadow-lg border flex items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-pointer ${
                  isPremium
                    ? 'border-amber-200 text-amber-500 hover:bg-amber-50'
                    : 'border-slate-200 text-slate-400 hover:border-amber-300'
                }`}
              >
                <RotateCcw className="w-5 h-5" />
                {!isPremium && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-xs">
                    <Lock className="w-3 h-3" />
                  </span>
                )}
              </button>

              {/* Pass */}
              <button
                type="button"
                onClick={() => handleSwipe('pass')}
                disabled={swiping}
                title="Bỏ qua (Pass)"
                className="w-16 h-16 rounded-full bg-white shadow-xl border border-rose-100 text-rose-500 hover:bg-rose-500 hover:text-white flex items-center justify-center transition-all hover:scale-110 active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                <X className="w-8 h-8 stroke-[2.75]" />
              </button>

              {/* Super Like */}
              <button
                type="button"
                onClick={() => handleSwipe('superlike')}
                disabled={swiping}
                title={isPremium ? 'Super Like' : 'Super Like (Chỉ VIP)'}
                className={`relative w-13 h-13 rounded-full bg-white shadow-lg border flex items-center justify-center transition-all hover:scale-110 active:scale-95 disabled:opacity-50 cursor-pointer ${
                  isPremium
                    ? 'border-sky-200 text-sky-500 hover:bg-sky-500 hover:text-white'
                    : 'border-slate-200 text-sky-400/70 hover:border-sky-300'
                }`}
              >
                <Star className="w-6 h-6 fill-current" />
                {!isPremium && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-xs">
                    <Lock className="w-3 h-3" />
                  </span>
                )}
              </button>

              {/* Like */}
              <button
                type="button"
                onClick={() => handleSwipe('like')}
                disabled={swiping}
                title="Thích (Like)"
                className="w-16 h-16 rounded-full bg-white shadow-xl border border-emerald-100 text-emerald-500 hover:bg-emerald-500 hover:text-white flex items-center justify-center transition-all hover:scale-110 active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                <Heart className="w-8 h-8 fill-current" />
              </button>
            </div>

            <p className="mt-3 text-xs text-slate-400">
              Còn <span className="font-bold text-rose-500">{profiles.length}</span> hồ sơ chờ bạn khám phá
            </p>
          </div>
        )}
      </div>

      {/* It's a Match Modal */}
      {matchModal && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-gradient-to-br from-rose-500 via-pink-500 to-orange-400 p-1 shadow-2xl animate-pop-in">
            <div className="bg-white rounded-[22px] p-7 text-center">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-600 text-xs font-bold uppercase tracking-wider mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                Tương hợp hoàn hảo
              </div>
              <h2 className="text-3xl font-extrabold bg-gradient-to-r from-rose-600 via-pink-600 to-orange-500 bg-clip-text text-transparent">
                It&apos;s a Match!
              </h2>
              <p className="text-sm text-slate-600 mt-1.5">
                Bạn và <span className="font-bold text-slate-800">{matchModal.partner.name}</span> đã thích nhau!
              </p>

              <div className="my-7 flex items-center justify-center">
                <img
                  src={getImageUrl(user?.photos?.[0], user?.name)}
                  onError={handleImageError(user?.name)}
                  alt={user?.name}
                  className="w-24 h-24 rounded-full object-cover ring-4 ring-rose-100 shadow-lg -mr-3"
                />
                <div className="w-11 h-11 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 text-white flex items-center justify-center shadow-lg z-10 animate-bounce">
                  <Heart className="w-5 h-5 fill-white" />
                </div>
                <img
                  src={getImageUrl(
                    matchModal.partner.photos?.[0],
                    matchModal.partner.name
                  )}
                  onError={handleImageError(matchModal.partner.name)}
                  alt={matchModal.partner.name}
                  className="w-24 h-24 rounded-full object-cover ring-4 ring-pink-100 shadow-lg -ml-3"
                />
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const targetMatchId = matchModal.matchId;
                    setMatchModal(null);
                    navigate('/matches', { state: { matchId: targetMatchId } });
                  }}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-rose-500 via-pink-500 to-orange-400 text-white font-bold text-sm shadow-lg shadow-rose-200 hover:opacity-95 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  Nhắn tin ngay
                </button>
                <button
                  type="button"
                  onClick={() => setMatchModal(null)}
                  className="w-full py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm transition-colors cursor-pointer"
                >
                  Tiếp tục khám phá
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIP Upgrade Info Modal */}
      {vipModal && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6 text-center animate-pop-in">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-tr from-amber-400 to-orange-500 text-white flex items-center justify-center shadow-lg shadow-amber-200 mb-4">
              <Crown className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-extrabold text-slate-800">
              Tính năng dành cho VIP
            </h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              {vipModal}
            </p>
            <div className="mt-5 p-3 rounded-2xl bg-amber-50 border border-amber-100 text-xs text-amber-800 text-left space-y-1">
              <p className="font-bold">Đặc quyền tài khoản Premium:</p>
              <p>• Hoàn tác (Rewind) lượt bỏ qua gần nhất</p>
              <p>• Gửi Super Like nổi bật</p>
              <p>• Lọc nâng cao theo Thành phố & Sở thích</p>
              <p>• Xem danh sách &quot;Ai đã thích bạn&quot;</p>
            </div>
            <button
              type="button"
              onClick={() => setVipModal(null)}
              className="mt-5 w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-white font-bold text-sm shadow-md hover:opacity-95 cursor-pointer"
            >
              Đã hiểu
            </button>
          </div>
        </div>
      )}

      {/* Report User Modal */}
      {reportModalOpen && currentProfile && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 animate-pop-in">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center">
                  <Flag className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-800">
                    Báo cáo vi phạm
                  </h3>
                  <p className="text-xs text-slate-500">
                    Hồ sơ: {currentProfile.name}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReportModalOpen(false)}
                className="p-1.5 rounded-full text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitReport} className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {REPORT_REASONS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setReportReason(preset)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      reportReason === preset
                        ? 'bg-rose-500 text-white border-rose-500'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-rose-300'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">
                  Lý do chi tiết *
                </label>
                <textarea
                  required
                  rows={3}
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  placeholder="Mô tả hành vi vi phạm để đội ngũ quản trị xử lý..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-rose-400 outline-none text-sm resize-none"
                />
              </div>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setReportModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={reporting || !reportReason.trim()}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 text-white font-bold text-sm shadow-md disabled:opacity-60 cursor-pointer"
                >
                  {reporting ? 'Đang gửi...' : 'Gửi báo cáo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Discover;
