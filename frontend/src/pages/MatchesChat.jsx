import { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import {
  MessageCircle,
  Heart,
  Crown,
  Lock,
  Send,
  Star,
  MapPin,
  X,
  ArrowLeft,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import api, { getImageUrl, handleImageError } from '../services/api';
import { useAuth } from '../context/AuthContext';

const formatTime = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getPartner = (match, currentUserId) => {
  if (!match) return null;
  if (match.otherUser && String(match.otherUser._id) !== String(currentUserId)) {
    return match.otherUser;
  }
  if (Array.isArray(match.users)) {
    return (
      match.users.find(
        (u) => u && String(u._id || u) !== String(currentUserId)
      ) || null
    );
  }
  return null;
};

const BLUR_PLACEHOLDERS = [
  { name: 'Minh Anh', age: 24, city: 'Hồ Chí Minh', img: 'https://i.pravatar.cc/300?img=5' },
  { name: 'Khánh Linh', age: 23, city: 'Hà Nội', img: 'https://i.pravatar.cc/300?img=16' },
  { name: 'Hoàng Nam', age: 26, city: 'Đà Nẵng', img: 'https://i.pravatar.cc/300?img=3' },
  { name: 'Thảo Vy', age: 22, city: 'Hồ Chí Minh', img: 'https://i.pravatar.cc/300?img=1' },
];

const MatchesChat = () => {
  const { user, isPremium } = useAuth();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState('matches'); // 'matches' | 'likes'
  const [matches, setMatches] = useState([]);
  const [whoLikedMe, setWhoLikedMe] = useState([]);
  const [loadingMatches, setLoadingMatches] = useState(true);
  const [loadingLikes, setLoadingLikes] = useState(false);

  const [selectedMatchId, setSelectedMatchId] = useState(
    location.state?.matchId || null
  );
  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [actionMsg, setActionMsg] = useState('');

  const messagesEndRef = useRef(null);
  const prevMsgCountRef = useRef(0);
  const typingTimerRef = useRef(null);

  const fetchMatches = useCallback(async (preferredMatchId = null) => {
    setLoadingMatches(true);
    try {
      const { data } = await api.get('/matches');
      const normalized = Array.isArray(data) ? data : [];
      setMatches(normalized);
      setSelectedMatchId((prev) => {
        if (preferredMatchId && normalized.some((m) => m._id === preferredMatchId)) {
          return preferredMatchId;
        }
        if (prev && normalized.some((m) => m._id === prev)) return prev;
        return normalized[0]?._id || null;
      });
    } catch (err) {
      console.error('Failed to fetch matches:', err);
    } finally {
      setLoadingMatches(false);
    }
  }, []);

  const fetchWhoLikedMe = useCallback(async () => {
    if (!isPremium) return;
    setLoadingLikes(true);
    try {
      const { data } = await api.get('/swipes/who-liked-me');
      setWhoLikedMe(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch who liked me:', err);
    } finally {
      setLoadingLikes(false);
    }
  }, [isPremium]);

  useEffect(() => {
    fetchMatches(location.state?.matchId || null);
    if (isPremium) {
      fetchWhoLikedMe();
    }
  }, [fetchMatches, fetchWhoLikedMe, isPremium, location.key, location.state?.matchId]);

  const fetchMessages = useCallback(async (matchId, silent = false) => {
    if (!matchId) return;
    if (!silent) setLoadingMessages(true);
    try {
      const { data } = await api.get(`/messages/${matchId}`);
      setMessages(data);
    } catch (err) {
      console.error('Failed to load messages:', err);
    } finally {
      if (!silent) setLoadingMessages(false);
    }
  }, []);

  // Load & poll messages every 3 seconds
  useEffect(() => {
    setIsBotTyping(false);
    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }

    if (!selectedMatchId) {
      setMessages([]);
      return;
    }

    prevMsgCountRef.current = 0;
    fetchMessages(selectedMatchId, false);

    const intervalId = setInterval(() => {
      fetchMessages(selectedMatchId, true);
    }, 3000);

    return () => {
      clearInterval(intervalId);
      if (typingTimerRef.current) {
        clearTimeout(typingTimerRef.current);
        typingTimerRef.current = null;
      }
    };
  }, [selectedMatchId, fetchMessages]);

  // Auto-scroll when new messages arrive or bot starts typing
  useEffect(() => {
    if (messages.length > prevMsgCountRef.current || isBotTyping) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
    prevMsgCountRef.current = messages.length;
  }, [messages, isBotTyping]);

  const selectedMatch = matches.find((m) => m._id === selectedMatchId) || null;
  const selectedPartner = getPartner(selectedMatch, user?._id);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!selectedMatchId || !newMessage.trim() || sending) return;

    const currentMatchId = selectedMatchId;
    const content = newMessage.trim();
    setSending(true);
    try {
      const { data } = await api.post(`/messages/${currentMatchId}`, {
        content,
      });
      setMessages((prev) => [...prev, data]);
      setNewMessage('');
      // Update lastMessage preview in match list
      setMatches((prev) =>
        prev.map((m) =>
          m._id === currentMatchId ? { ...m, lastMessage: data } : m
        )
      );

      // Show natural 1.5s "Đang nhập..." indicator when partner will auto-reply
      if (data.willAutoReply || selectedPartner?.isBot) {
        setIsBotTyping(true);
        if (typingTimerRef.current) {
          clearTimeout(typingTimerRef.current);
        }
        typingTimerRef.current = setTimeout(async () => {
          try {
            const { data: latestMsgs } = await api.get(
              `/messages/${currentMatchId}`
            );
            setMessages(latestMsgs);
            const newest = latestMsgs[latestMsgs.length - 1];
            if (newest) {
              setMatches((prev) =>
                prev.map((m) =>
                  m._id === currentMatchId ? { ...m, lastMessage: newest } : m
                )
              );
            }
          } catch (pollErr) {
            console.error('Failed to fetch AI reply:', pollErr);
          } finally {
            setIsBotTyping(false);
            typingTimerRef.current = null;
          }
        }, 1700);
      }
    } catch (err) {
      console.error('Send message failed:', err);
    } finally {
      setSending(false);
    }
  };

  const handleRespondToLike = async (targetUserId, action) => {
    try {
      const { data } = await api.post('/swipes', {
        toUser: targetUserId,
        action,
      });
      setWhoLikedMe((prev) =>
        prev.filter((item) => item.fromUser?._id !== targetUserId)
      );

      if (data.isMatch && data.match) {
        setActionMsg('Ghép đôi thành công! Bạn có thể nhắn tin ngay.');
        setTimeout(() => setActionMsg(''), 3000);
        await fetchMatches();
        setSelectedMatchId(data.match._id);
        setActiveTab('matches');
      }
    } catch (err) {
      console.error('Respond to like error:', err);
    }
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-4 py-5 flex-1 flex flex-col">
      {actionMsg && (
        <div className="mb-4 px-4 py-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-semibold flex items-center gap-2 animate-pop-in">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{actionMsg}</span>
        </div>
      )}

      <div className="flex-1 bg-white rounded-3xl shadow-xl shadow-rose-900/5 border border-rose-100 overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[600px] max-h-[calc(100vh-120px)]">
        {/* Left Sidebar */}
        <aside
          className={`md:col-span-4 lg:col-span-4 border-r border-rose-100 flex flex-col bg-rose-50/20 overflow-hidden ${
            selectedMatchId ? 'hidden md:flex' : 'flex'
          }`}
        >
          {/* Sidebar Tabs */}
          <div className="p-3 bg-white border-b border-rose-100 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab('matches');
                fetchMatches(selectedMatchId);
              }}
              className={`py-2.5 px-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'matches'
                  ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-md shadow-rose-200'
                  : 'text-slate-600 hover:bg-rose-50'
              }`}
            >
              <MessageCircle className="w-4 h-4" />
              <span>Match ({matches.length})</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('likes');
                if (isPremium) fetchWhoLikedMe();
              }}
              className={`py-2.5 px-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'likes'
                  ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-md shadow-amber-200'
                  : 'text-slate-600 hover:bg-amber-50'
              }`}
            >
              <Heart className="w-4 h-4" />
              <span>Ai thích bạn</span>
              {!isPremium && <Lock className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {activeTab === 'matches' ? (
              loadingMatches ? (
                <div className="py-12 text-center text-sm text-slate-400">
                  Đang tải danh sách Match...
                </div>
              ) : matches.length === 0 ? (
                <div className="py-14 px-4 text-center">
                  <div className="w-14 h-14 mx-auto rounded-full bg-rose-100/70 text-rose-500 flex items-center justify-center mb-3">
                    <Heart className="w-7 h-7" />
                  </div>
                  <p className="font-bold text-slate-700 text-sm">
                    Chưa có lượt Match nào
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Hãy quay lại trang Khám phá để quẹt thích những người bạn ấn tượng!
                  </p>
                </div>
              ) : (
                matches.map((match) => {
                  const partner = getPartner(match, user?._id);
                  if (!partner) return null;
                  const isSelected = match._id === selectedMatchId;

                  return (
                    <button
                      key={match._id}
                      type="button"
                      onClick={() => setSelectedMatchId(match._id)}
                      className={`w-full p-3 rounded-2xl flex items-center gap-3 text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-gradient-to-r from-rose-500/10 to-pink-500/10 border border-rose-300 shadow-xs'
                          : 'bg-white hover:bg-rose-50/60 border border-transparent'
                      }`}
                    >
                      <div className="relative shrink-0">
                        <img
                          src={getImageUrl(partner.photos?.[0], partner.name)}
                          onError={handleImageError(partner.name)}
                          alt={partner.name}
                          className="w-12 h-12 rounded-full object-cover ring-2 ring-white shadow-xs"
                        />
                        {partner.isBot && (
                          <span
                            title="AI Demo Online"
                            className="absolute top-0 right-0 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white"
                          />
                        )}
                        {partner.role === 'premium' && (
                          <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-amber-400 text-white flex items-center justify-center ring-2 ring-white">
                            <Crown className="w-2.5 h-2.5" />
                          </span>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <p className="font-bold text-sm text-slate-800 truncate">
                              {partner.name}
                            </p>
                            {partner.isBot && (
                              <span className="shrink-0 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                AI Demo
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-400 shrink-0">
                            {formatTime(
                              match.lastMessage?.createdAt || match.matchedAt
                            )}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 truncate mt-0.5">
                          {match.lastMessage
                            ? match.lastMessage.content
                            : 'Các bạn vừa Match! Hãy gửi lời chào 👋'}
                        </p>
                      </div>
                    </button>
                  );
                })
              )
            ) : !isPremium ? (
              /* Blurred Premium Paywall for Standard Users */
              <div className="relative h-full min-h-[380px] rounded-2xl overflow-hidden">
                <div className="grid grid-cols-2 gap-2.5 blur-md opacity-75 pointer-events-none select-none p-1">
                  {BLUR_PLACEHOLDERS.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl overflow-hidden bg-slate-200 aspect-[3/4] relative"
                    >
                      <img
                        src={item.img}
                        alt="Blurred"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/70 to-transparent text-white text-xs font-bold">
                        {item.name}, {item.age}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="absolute inset-0 bg-white/70 backdrop-blur-[2px] flex flex-col items-center justify-center p-5 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-400 to-orange-500 text-white flex items-center justify-center shadow-lg shadow-amber-200 mb-3">
                    <Crown className="w-7 h-7" />
                  </div>
                  <h3 className="text-base font-extrabold text-slate-800">
                    Mở khóa &quot;Ai đã thích bạn&quot;
                  </h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed max-w-[240px]">
                    Nâng cấp lên tài khoản <span className="font-bold text-amber-600">VIP Premium</span> để xem ngay những người đã thả tim cho bạn và ghép đôi tức thì!
                  </p>
                  <div className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs font-bold shadow-md">
                    <Lock className="w-3.5 h-3.5" />
                    Chỉ dành cho thành viên VIP
                  </div>
                </div>
              </div>
            ) : loadingLikes ? (
              <div className="py-12 text-center text-sm text-slate-400">
                Đang kiểm tra lượt thích...
              </div>
            ) : whoLikedMe.length === 0 ? (
              <div className="py-14 px-4 text-center">
                <div className="w-14 h-14 mx-auto rounded-full bg-amber-100 text-amber-500 flex items-center justify-center mb-3">
                  <Sparkles className="w-7 h-7" />
                </div>
                <p className="font-bold text-slate-700 text-sm">
                  Chưa có lượt thích mới
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Cập nhật hồ sơ thật ấn tượng để thu hút nhiều người thích bạn hơn nhé!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2.5">
                {whoLikedMe.map((swipe) => {
                  const admirer = swipe.fromUser;
                  if (!admirer) return null;

                  return (
                    <div
                      key={swipe._id}
                      className="bg-white rounded-2xl p-3 border border-rose-100 shadow-xs flex items-center gap-3"
                    >
                      <img
                        src={getImageUrl(admirer.photos?.[0], admirer.name)}
                        onError={handleImageError(admirer.name)}
                        alt={admirer.name}
                        className="w-14 h-14 rounded-2xl object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="font-bold text-sm text-slate-800 truncate">
                            {admirer.name}
                            {admirer.age ? `, ${admirer.age}` : ''}
                          </p>
                          {swipe.action === 'superlike' && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-600">
                              <Star className="w-2.5 h-2.5 fill-current" />
                              Super
                            </span>
                          )}
                        </div>
                        {admirer.city && (
                          <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3 text-rose-400" />
                            {admirer.city}
                          </p>
                        )}
                        <div className="mt-2 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleRespondToLike(admirer._id, 'like')
                            }
                            className="flex-1 py-1.5 px-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 text-white text-xs font-bold flex items-center justify-center gap-1 hover:opacity-95 cursor-pointer"
                          >
                            <Heart className="w-3.5 h-3.5 fill-white" />
                            Thích lại
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleRespondToLike(admirer._id, 'pass')
                            }
                            className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 cursor-pointer"
                            title="Bỏ qua"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>

        {/* Right Chat Area */}
        <section
          className={`md:col-span-8 lg:col-span-8 flex flex-col bg-white overflow-hidden ${
            selectedMatchId ? 'flex' : 'hidden md:flex'
          }`}
        >
          {!selectedMatch || !selectedPartner ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-gradient-to-b from-white to-rose-50/40">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-rose-500 to-pink-500 text-white flex items-center justify-center shadow-lg shadow-rose-200 mb-4 animate-float-slow">
                <MessageCircle className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-extrabold text-slate-800">
                Bắt đầu cuộc trò chuyện
              </h3>
              <p className="text-sm text-slate-500 mt-1.5 max-w-sm">
                Chọn một người từ danh sách Match ở cột bên trái để gửi tin nhắn và hẹn hò!
              </p>
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div className="px-4 sm:px-6 py-3.5 border-b border-rose-100 bg-white flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => setSelectedMatchId(null)}
                    className="md:hidden p-2 -ml-2 rounded-full text-slate-500 hover:bg-rose-50 cursor-pointer"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>

                  <img
                    src={getImageUrl(
                      selectedPartner.photos?.[0],
                      selectedPartner.name
                    )}
                    onError={handleImageError(selectedPartner.name)}
                    alt={selectedPartner.name}
                    className="w-11 h-11 rounded-full object-cover ring-2 ring-rose-100"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-extrabold text-slate-800 truncate">
                        {selectedPartner.name}
                        {selectedPartner.age
                          ? `, ${selectedPartner.age}`
                          : ''}
                      </h3>
                      {selectedPartner.role === 'premium' && (
                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700">
                          <Crown className="w-2.5 h-2.5" /> VIP
                        </span>
                      )}
                      {selectedPartner.isBot && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          AI Demo
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                      {isBotTyping ? (
                        <span className="text-rose-500 font-semibold italic">
                          Đang nhập...
                        </span>
                      ) : (
                        <span>
                          {selectedPartner.city || 'Đã kết nối Match'} · Đang hoạt động
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400 bg-slate-50 px-3 py-1 rounded-full border border-slate-100">
                  Tự động cập nhật mỗi 3s
                </span>
              </div>

              {/* Messages Container */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3 bg-gradient-to-b from-rose-50/30 to-white">
                {loadingMessages ? (
                  <div className="py-12 text-center text-sm text-slate-400">
                    Đang tải lịch sử tin nhắn...
                  </div>
                ) : messages.length === 0 ? (
                  <div className="py-14 text-center">
                    <img
                      src={getImageUrl(
                        selectedPartner.photos?.[0],
                        selectedPartner.name
                      )}
                      onError={handleImageError(selectedPartner.name)}
                      alt={selectedPartner.name}
                      className="w-20 h-20 mx-auto rounded-full object-cover ring-4 ring-rose-100 shadow-md mb-3"
                    />
                    <p className="font-bold text-slate-700">
                      Bạn đã Match với {selectedPartner.name}!
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Hãy phá băng bằng một lời chào thật dễ thương nhé.
                    </p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const senderId =
                      typeof msg.sender === 'object' ? msg.sender._id : msg.sender;
                    const isMine = String(senderId) === String(user?._id);

                    return (
                      <div
                        key={msg._id}
                        className={`flex items-end gap-2 ${
                          isMine ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        {!isMine && (
                          <img
                            src={getImageUrl(
                              selectedPartner.photos?.[0],
                              selectedPartner.name
                            )}
                            onError={handleImageError(selectedPartner.name)}
                            alt="Partner"
                            className="w-7 h-7 rounded-full object-cover shrink-0 mb-1"
                          />
                        )}
                        <div
                          className={`max-w-[75%] sm:max-w-[68%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-xs ${
                            isMine
                              ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-br-sm'
                              : 'bg-white border border-slate-200/80 text-slate-800 rounded-bl-sm'
                          }`}
                        >
                          <p className="whitespace-pre-wrap break-words">
                            {msg.content}
                          </p>
                          <p
                            className={`text-[10px] mt-1 text-right ${
                              isMine ? 'text-white/75' : 'text-slate-400'
                            }`}
                          >
                            {formatTime(msg.createdAt)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}

                {isBotTyping && (
                  <div className="flex items-end gap-2 justify-start animate-pop-in">
                    <img
                      src={getImageUrl(
                        selectedPartner.photos?.[0],
                        selectedPartner.name
                      )}
                      onError={handleImageError(selectedPartner.name)}
                      alt={selectedPartner.name}
                      className="w-7 h-7 rounded-full object-cover shrink-0 mb-1"
                    />
                    <div className="px-4 py-2.5 rounded-2xl rounded-bl-sm bg-white border border-rose-100 shadow-xs flex items-center gap-2">
                      <span className="text-xs font-medium text-slate-500 italic">
                        Đang nhập...
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-bounce [animation-delay:0ms]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-bounce [animation-delay:150ms]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-bounce [animation-delay:300ms]" />
                      </span>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <form
                onSubmit={handleSendMessage}
                className="p-3 sm:p-4 bg-white border-t border-rose-100 flex items-center gap-2.5"
              >
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder={`Nhắn tin cho ${selectedPartner.name}...`}
                  className="flex-1 px-4 py-3 rounded-full border border-slate-200 bg-slate-50/80 focus:bg-white focus:border-rose-400 focus:ring-4 focus:ring-rose-100 outline-none text-sm transition-all"
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim() || sending}
                  className="w-11 h-11 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 text-white flex items-center justify-center shadow-md shadow-rose-200 hover:opacity-95 active:scale-95 disabled:opacity-50 transition-all shrink-0 cursor-pointer"
                  aria-label="Gửi tin nhắn"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
};

export default MatchesChat;
