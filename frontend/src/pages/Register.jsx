import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Flame,
  User as UserIcon,
  Mail,
  Lock,
  MapPin,
  Crown,
  Sparkles,
  Check,
  AlertCircle,
  Wand2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    age: 24,
    gender: 'female',
    city: 'Hồ Chí Minh',
    role: 'standard',
    bio: '',
    interests: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleQuickFill = () => {
    const rand = Math.floor(100 + Math.random() * 900);
    setFormData({
      name: `Minh Thư ${rand}`,
      email: `demo${rand}@gmail.com`,
      password: '123456',
      age: 24,
      gender: 'female',
      city: 'Hồ Chí Minh',
      role: 'premium',
      bio: 'Thích đi cà phê, du lịch cuối tuần và nghe nhạc indie.',
      interests: 'Coffee, Travel, Music, Photography',
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        ...formData,
        age: Number(formData.age),
      });
      navigate('/discover', { replace: true });
    } catch (err) {
      if (!err.response) {
        setError(
          'Không thể kết nối tới máy chủ Backend (http://localhost:5000). Vui lòng kiểm tra server backend đang chạy.'
        );
      } else {
        setError(
          err.response?.data?.message || 'Đăng ký thất bại. Vui lòng thử lại.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 py-8 bg-gradient-to-br from-rose-500 via-pink-500 to-orange-400 relative overflow-hidden">
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-yellow-300/20 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-xl bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl shadow-rose-900/25 p-6 sm:p-8 relative z-10 animate-pop-in">
        <div className="flex items-start justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-500 via-pink-500 to-orange-400 flex items-center justify-center shadow-md shadow-rose-200">
              <Flame className="w-7 h-7 text-white fill-white/25" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold bg-gradient-to-r from-rose-600 to-pink-600 bg-clip-text text-transparent">
                Tạo tài khoản mới
              </h1>
              <p className="text-xs sm:text-sm text-slate-500">
                Bắt đầu hành trình tìm một nửa của bạn
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleQuickFill}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors shrink-0 cursor-pointer"
          >
            <Wand2 className="w-3.5 h-3.5" />
            Điền mẫu
          </button>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-500" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Role selector for demo */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Chọn gói tài khoản (Demo)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFormData((p) => ({ ...p, role: 'standard' }))}
                className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                  formData.role === 'standard'
                    ? 'border-rose-500 bg-rose-50/70 shadow-sm'
                    : 'border-slate-200 hover:border-rose-200 bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-800">
                    <Sparkles className="w-4 h-4 text-rose-500" />
                    Standard
                  </span>
                  {formData.role === 'standard' && (
                    <span className="w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Quẹt thẻ, lọc cơ bản & nhắn tin với Match.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setFormData((p) => ({ ...p, role: 'premium' }))}
                className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                  formData.role === 'premium'
                    ? 'border-amber-500 bg-amber-50/80 shadow-sm'
                    : 'border-slate-200 hover:border-amber-200 bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-700">
                    <Crown className="w-4 h-4 text-amber-500" />
                    Premium VIP
                  </span>
                  {formData.role === 'premium' && (
                    <span className="w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Mở khóa Rewind, Super Like, Lọc nâng cao & Ai thích bạn.
                </p>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Họ và tên *
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Nguyễn Minh Anh"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-rose-400 focus:ring-4 focus:ring-rose-100 outline-none text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Email *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@gmail.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-rose-400 focus:ring-4 focus:ring-rose-100 outline-none text-sm"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Mật khẩu *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  name="password"
                  required
                  minLength={6}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Tối thiểu 6 ký tự"
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-rose-400 focus:ring-4 focus:ring-rose-100 outline-none text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Tuổi
              </label>
              <input
                type="number"
                name="age"
                min={18}
                max={100}
                value={formData.age}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-rose-400 focus:ring-4 focus:ring-rose-100 outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Giới tính
              </label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-rose-400 focus:ring-4 focus:ring-rose-100 outline-none text-sm"
              >
                <option value="female">Nữ</option>
                <option value="male">Nam</option>
                <option value="other">Khác</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Thành phố
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Hà Nội, Hồ Chí Minh..."
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-rose-400 focus:ring-4 focus:ring-rose-100 outline-none text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Sở thích (cách nhau dấu phẩy)
              </label>
              <input
                type="text"
                name="interests"
                value={formData.interests}
                onChange={handleChange}
                placeholder="Travel, Coffee, Music"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-rose-400 focus:ring-4 focus:ring-rose-100 outline-none text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Giới thiệu bản thân
            </label>
            <textarea
              name="bio"
              rows={2}
              value={formData.bio}
              onChange={handleChange}
              placeholder="Chia sẻ đôi chút về bạn..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-rose-400 focus:ring-4 focus:ring-rose-100 outline-none text-sm resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-rose-500 via-pink-500 to-orange-400 text-white font-bold text-sm shadow-lg shadow-rose-300/60 hover:opacity-95 active:scale-[0.99] transition-all disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'Đang tạo tài khoản...' : 'Tạo tài khoản & Khám phá'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-500">
          Đã có tài khoản?{' '}
          <Link
            to="/login"
            className="font-bold text-rose-600 hover:text-rose-700 hover:underline"
          >
            Đăng nhập ngay
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
