import { useState, useEffect } from 'react';
import {
  Camera,
  Save,
  MapPin,
  Crown,
  ShieldCheck,
  X,
  Plus,
  CheckCircle2,
  AlertCircle,
  Trash2,
} from 'lucide-react';
import api, { getImageUrl, handleImageError } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { user, updateLocalUser, refreshUser } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'other',
    city: '',
    bio: '',
  });
  const [interests, setInterests] = useState([]);
  const [interestInput, setInterestInput] = useState('');
  const [existingPhotos, setExistingPhotos] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [previews, setPreviews] = useState([]);

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        age: user.age || '',
        gender: user.gender || 'other',
        city: user.city || '',
        bio: user.bio || '',
      });
      setInterests(Array.isArray(user.interests) ? user.interests : []);
      setExistingPhotos(Array.isArray(user.photos) ? user.photos : []);
    }
  }, [user]);

  useEffect(() => {
    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previews]);

  const handleAddInterest = () => {
    const trimmed = interestInput.trim();
    if (!trimmed) return;
    if (!interests.includes(trimmed)) {
      setInterests((prev) => [...prev, trimmed]);
    }
    setInterestInput('');
  };

  const handleInterestKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddInterest();
    }
  };

  const handleRemoveInterest = (tag) => {
    setInterests((prev) => prev.filter((item) => item !== tag));
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setNewFiles((prev) => [...prev, ...files]);
    const urls = files.map((file) => URL.createObjectURL(file));
    setPreviews((prev) => [...prev, ...urls]);
  };

  const handleRemoveExistingPhoto = (photoUrl) => {
    setExistingPhotos((prev) => prev.filter((p) => p !== photoUrl));
  };

  const handleRemoveNewFile = (idx) => {
    URL.revokeObjectURL(previews[idx]);
    setNewFiles((prev) => prev.filter((_, i) => i !== idx));
    setPreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const payload = new FormData();
      payload.append('name', formData.name.trim());
      if (formData.age !== '') payload.append('age', formData.age);
      if (formData.gender) payload.append('gender', formData.gender);
      payload.append('city', formData.city.trim());
      payload.append('bio', formData.bio);
      payload.append('interests', JSON.stringify(interests));
      payload.append('photos', JSON.stringify(existingPhotos));

      newFiles.forEach((file) => {
        payload.append('photos', file);
      });

      const { data } = await api.put('/users/profile', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      updateLocalUser(data);
      await refreshUser();
      setNewFiles([]);
      setPreviews([]);
      setFeedback({
        type: 'success',
        message: 'Cập nhật hồ sơ thành công!',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err.response?.data?.message || 'Cập nhật thất bại. Vui lòng thử lại.',
      });
    } finally {
      setSaving(false);
    }
  };

  const mainPhoto =
    previews[0] || getImageUrl(existingPhotos[0], formData.name || user?.name);

  return (
    <div className="max-w-5xl w-full mx-auto px-4 py-6">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800">
          Hồ sơ cá nhân
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Hoàn thiện hồ sơ và ảnh đại diện để tăng cơ hội ghép đôi
        </p>
      </div>

      {feedback && (
        <div
          className={`mb-5 p-4 rounded-2xl border text-sm font-semibold flex items-center gap-2.5 animate-pop-in ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
              : 'bg-rose-50 border-rose-200 text-rose-700'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Live Profile Preview Card */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-3xl shadow-lg shadow-rose-900/5 border border-rose-100 overflow-hidden">
            <div className="relative h-80 bg-slate-900">
              <img
                src={mainPhoto}
                onError={handleImageError(formData.name || user?.name)}
                alt={formData.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3">
                {user?.role === 'premium' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-md">
                    <Crown className="w-3.5 h-3.5" /> VIP PREMIUM
                  </span>
                )}
                {user?.role === 'admin' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-md">
                    <ShieldCheck className="w-3.5 h-3.5" /> ADMIN
                  </span>
                )}
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 pt-16 text-white">
                <h2 className="text-xl font-extrabold">
                  {formData.name || 'Tên của bạn'}
                  {formData.age ? `, ${formData.age}` : ''}
                </h2>
                {formData.city && (
                  <p className="text-xs text-white/85 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-rose-400" />
                    {formData.city}
                  </p>
                )}
              </div>
            </div>

            <div className="p-4 space-y-3">
              <p className="text-sm text-slate-600 leading-relaxed">
                {formData.bio || 'Chưa có giới thiệu bản thân.'}
              </p>
              {interests.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {interests.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-600 border border-rose-100"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              <p className="text-xs text-slate-400 pt-2 border-t border-slate-100">
                Email: {user?.email}
              </p>
            </div>
          </div>
        </div>

        {/* Edit Profile Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 bg-white rounded-3xl shadow-lg shadow-rose-900/5 border border-rose-100 p-6 space-y-5"
        >
          {/* Photo Upload & Gallery */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
              Ảnh đại diện & Bộ sưu tập ảnh
            </label>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {existingPhotos.map((photoUrl, idx) => (
                <div
                  key={`${photoUrl}-${idx}`}
                  className="relative aspect-square rounded-2xl overflow-hidden border border-slate-200 group"
                >
                  <img
                    src={getImageUrl(photoUrl, formData.name)}
                    onError={handleImageError(formData.name)}
                    alt={`Photo ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveExistingPhoto(photoUrl)}
                    className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-black/60 hover:bg-rose-600 text-white flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
                    title="Xóa ảnh"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {previews.map((previewUrl, idx) => (
                <div
                  key={`preview-${idx}`}
                  className="relative aspect-square rounded-2xl overflow-hidden border-2 border-rose-400 group"
                >
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded-md bg-rose-500 text-white text-[10px] font-bold">
                    Mới
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveNewFile(idx)}
                    className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-black/60 hover:bg-rose-600 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {/* Upload Trigger */}
              <label className="aspect-square rounded-2xl border-2 border-dashed border-rose-300 bg-rose-50/40 hover:bg-rose-50 flex flex-col items-center justify-center gap-1.5 text-rose-500 cursor-pointer transition-colors">
                <Camera className="w-6 h-6" />
                <span className="text-[11px] font-bold text-center px-1">
                  Tải ảnh lên
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Họ và tên *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, name: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-rose-400 focus:ring-4 focus:ring-rose-100 outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Thành phố
              </label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, city: e.target.value }))
                }
                placeholder="Hà Nội, Hồ Chí Minh, Đà Nẵng..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-rose-400 focus:ring-4 focus:ring-rose-100 outline-none text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Tuổi
              </label>
              <input
                type="number"
                min={18}
                max={100}
                value={formData.age}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, age: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-rose-400 focus:ring-4 focus:ring-rose-100 outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Giới tính
              </label>
              <select
                value={formData.gender}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, gender: e.target.value }))
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-rose-400 focus:ring-4 focus:ring-rose-100 outline-none text-sm"
              >
                <option value="female">Nữ</option>
                <option value="male">Nam</option>
                <option value="other">Khác</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Giới thiệu bản thân (Bio)
            </label>
            <textarea
              rows={3}
              maxLength={500}
              value={formData.bio}
              onChange={(e) =>
                setFormData((p) => ({ ...p, bio: e.target.value }))
              }
              placeholder="Viết vài dòng thú vị về bạn..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-rose-400 focus:ring-4 focus:ring-rose-100 outline-none text-sm resize-none"
            />
          </div>

          {/* Interests Editor */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Sở thích
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={interestInput}
                onChange={(e) => setInterestInput(e.target.value)}
                onKeyDown={handleInterestKeyDown}
                placeholder="Nhập sở thích rồi nhấn Thêm (VD: Travel, Coffee...)"
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-rose-400 outline-none text-sm"
              />
              <button
                type="button"
                onClick={handleAddInterest}
                className="px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-sm flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Thêm
              </button>
            </div>

            {interests.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {interests.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveInterest(tag)}
                      className="text-rose-400 hover:text-rose-700 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto px-7 py-3 rounded-xl bg-gradient-to-r from-rose-500 via-pink-500 to-orange-400 text-white font-bold text-sm shadow-lg shadow-rose-200 hover:opacity-95 active:scale-[0.99] transition-all inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Đang lưu...' : 'Lưu thay đổi'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
