const mongoose = require('mongoose');
const Match = require('../models/Match');
const Message = require('../models/Message');
const User = require('../models/User');

const AUTO_REPLY_DEMO_EMAILS = new Set([
  'vip2@gmail.com',
  'user1@gmail.com',
  'user2@gmail.com',
  'user3@gmail.com',
  'user4@gmail.com',
]);

const normalizeText = (text) =>
  String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();

const getFirstName = (fullName) => {
  const parts = String(fullName || '').trim().split(/\s+/);
  return parts[parts.length - 1] || 'bạn';
};

const pickNonRepeating = (candidates, recentContents) => {
  const fresh = candidates.filter((item) => !recentContents.includes(item));
  const pool = fresh.length > 0 ? fresh : candidates;
  return pool[Math.floor(Math.random() * pool.length)];
};

const generateSmartReply = ({ incomingText, botUser, senderUser, recentBotMessages }) => {
  const norm = normalizeText(incomingText);
  const senderFirstName = getFirstName(senderUser?.name);
  const botFirstName = getFirstName(botUser?.name);
  const city = botUser?.city || 'Việt Nam';
  const age = botUser?.age || 23;
  const bio = botUser?.bio || 'thích khám phá những điều mới mẻ mỗi ngày';
  const interests =
    Array.isArray(botUser?.interests) && botUser.interests.length > 0
      ? botUser.interests
      : ['Cà phê', 'Du lịch', 'Âm nhạc'];
  const randomInterest = interests[Math.floor(Math.random() * interests.length)];
  const secondInterest = interests[1] || interests[0];

  // 1. Greeting
  if (
    /(^|\b)(hi|hello|hey|helo|alo|chao|xin chao|lo nha|chao ban|chao em|chao anh)(\b|$)/.test(
      norm
    )
  ) {
    const greetings = [
      `Chào ${senderFirstName} nha! 😊 Rất vui được Match với bạn đó, hôm nay của bạn thế nào rồi?`,
      `Hello ${senderFirstName}! Mình là ${botFirstName} ở ${city} nè, nãy thấy hồ sơ bạn ấn tượng quá nên quẹt liền luôn á ✨`,
      `Xin chào ${senderFirstName} nhé! Cuối cùng cũng có người mở lời trước rồi, bạn đang làm gì thế?`,
      `Hi ${senderFirstName}! Rất vui được kết nối với bạn. Không biết điều gì trên hồ sơ của mình làm bạn chú ý nhỉ? 😄`,
    ];
    return pickNonRepeating(greetings, recentBotMessages);
  }

  // 2. Ask about name, age, location, job, background
  if (
    /(o dau|que|nhieu tuoi|may tuoi|bao nhieu tuoi|sinh nam|lam gi|nghe gi|cong viec|hoc gi|ten gi|gioi thieu)/.test(
      norm
    )
  ) {
    const infoReplies = [
      `Mình là ${botUser.name}, năm nay ${age} tuổi và đang sống ở ${city} nè. ${bio} Còn ${senderFirstName} thì sao?`,
      `Hiện tại mình ${age} tuổi, đang ở ${city} bạn ơi! Trong bio mình có kể rồi đó: "${bio}" 😄 Bạn cũng ở gần ${city} hả?`,
      `Mình tên ${botFirstName} (${age} tuổi), đang sinh sống tại ${city}. Ngoài giờ bận rộn thì mình mê ${randomInterest} lắm! Bạn đang làm công việc gì thế?`,
      `Mình đang ở ${city}, ${age} tuổi nè ${senderFirstName}. Cuộc sống quanh mình gói gọn trong ${randomInterest} và ${secondInterest} thôi, còn bạn thì sao?`,
    ];
    return pickNonRepeating(infoReplies, recentBotMessages);
  }

  // 3. Ask about interests, hangout, coffee, movies, weekend date
  if (
    /(thich gi|so thich|ranh khong|ranh ko|di cafe|di ca phe|ca phe|cafe|xem phim|cuoi tuan|di choi|hen ho|an gi|tra sua|di an|uong gi)/.test(
      norm
    )
  ) {
    const hangoutReplies = [
      `Ôi trúng tủ rồi! Mình cực kỳ mê ${randomInterest} luôn á 😍 Cuối tuần này ở ${city} mà rảnh thì tụi mình làm kèo ${randomInterest} hoặc đi cà phê chill nha!`,
      `Hào hứng liền luôn ${senderFirstName} ơi! Bình thường rảnh là mình hay dành thời gian cho ${randomInterest} và ${secondInterest}. Bạn có quán ruột nào ở ${city} không?`,
      `Nghe hấp dẫn quá trời! Mình thích nhất là ${randomInterest} đó, nếu cuối tuần bạn rảnh thì nhắn mình hẹn giờ đi chơi nha ☕✨`,
      `Bắt sóng đúng tần số rồi nha! Mình ghiền ${randomInterest} cực kỳ. Hôm nào đẹp trời ở ${city} tụi mình hẹn một buổi gặp mặt cho vui nhé!`,
    ];
    return pickNonRepeating(hangoutReplies, recentBotMessages);
  }

  // 4. Compliments
  if (
    /(xinh|dep|de thuong|cute|cuon|ngau|xin|dang yeu|hop gu|de men|an tuong|me|thich ban|thich em|thich anh)/.test(
      norm
    )
  ) {
    const complimentReplies = [
      `Ui nghe ${senderFirstName} khen mà ngại đỏ cả mặt luôn á 😳 Cảm ơn bạn nhiều nha, bạn cũng cuốn không kém đâu đó!`,
      `Haha nói vậy là mình có lý do cười cả ngày hôm nay rồi nè 🙈 Bạn hay thả thính ngọt vậy với ai cũng thế hay chỉ mình mình thôi?`,
      `Trời ơi khéo miệng ghê chưa! Nghe mát lòng mát dạ quá, cộng cho ${senderFirstName} 10 điểm tinh tế nha 💯`,
      `Cảm ơn lời khen siêu dễ thương của bạn nhé 💕 Tự nhiên thấy quyết định quẹt phải hôm nay đúng đắn ghê luôn!`,
    ];
    return pickNonRepeating(complimentReplies, recentBotMessages);
  }

  // 5. General engaging & flirty conversation pool (20 unique templates)
  const openReplies = [
    `Nghe thú vị ghê á ${senderFirstName}! Kể mình nghe thêm đi, mình đang hóng lắm nè 😊`,
    `Haha đúng gu mình thích nói chuyện luôn đó! Bình thường buổi tối sau giờ làm/học bạn hay làm gì để thư giãn?`,
    `Nãy giờ nhắn với ${senderFirstName} thấy hợp vibe ghê. À, nếu được chọn 1 địa điểm đi du lịch ngay tuần này bạn sẽ đi đâu? ✈️`,
    `Thú thật là dạo này mình hơi lười lướt app, mà thấy Match với bạn nên bật dậy rep liền luôn đó 😄`,
    `Ở ${city} hôm nay thời tiết dễ chịu ghê, rất hợp để vừa nhâm nhi cà phê vừa nói chuyện với bạn nè ☕`,
    `Bạn thuộc team dậy sớm đón bình minh hay team cú đêm cày phim/nhạc vậy ${senderFirstName}? 🌙`,
    `Mình tò mò xíu: ấn tượng đầu tiên của bạn khi lướt trúng hồ sơ của ${botFirstName} là gì thế? 👀`,
    `Nghe bạn nói mà mình bật cười luôn á! Ngoài việc nói chuyện duyên ra bạn còn tài lẻ nào giấu kín không?`,
    `À mà bạn có thích ${randomInterest} không? Nếu có thì tụi mình có nguyên một chủ đề nói tới sáng luôn đó ✨`,
    `Hôm nay có chuyện gì vui xảy ra với ${senderFirstName} không, chia sẻ cho mình ké niềm vui với nào!`,
    `Mình thấy hai đứa mình có vẻ có nhiều điểm chung phết đó nha. Bạn thích hẹn hò kiểu đi dạo phố hay ngồi quán yên tĩnh trò chuyện?`,
    `Đọc tin nhắn của bạn tự nhiên hết mệt hẳn luôn á 💛 Bạn có hay đi khám phá mấy quán mới quanh ${city} không?`,
    `Nếu phải mô tả bản thân bằng 3 từ thì ${senderFirstName} sẽ chọn 3 từ nào? Mình trước nhé: chân thành, vui tính và mê ${randomInterest}!`,
    `Không biết bạn thích mèo hay thích cún hơn nhỉ? Câu này quan trọng lắm nha 🐱🐶`,
    `Mình đang nghe nhạc chill chill thì thấy thông báo tin nhắn của bạn hiện lên, trùng hợp ghê 🎵 Bạn hay nghe thể loại nhạc nào?`,
    `Nói chuyện nãy giờ thấy tự nhiên quá trời, không hề bị gượng gạo chút nào luôn! Bạn có thấy vậy không?`,
    `Hỏi nhỏ nha, ${senderFirstName} thích đồ ăn cay hay đồ ngọt hơn? Để hôm nào đi ăn mình biết đường chọn quán 😋`,
    `Công nhận có duyên mới Match được nhau giữa bao nhiêu người trên này ha! Hy vọng tụi mình sẽ có nhiều buổi trò chuyện thú vị nữa ✨`,
    `Mình vừa làm xong việc nên đang rảnh nè, ${senderFirstName} muốn chơi hỏi đáp nhanh để hiểu nhau hơn không?`,
    `Chốt nhẹ một câu là mình rất thích năng lượng tích cực từ bạn đó ${senderFirstName} 🌟 Kể mình nghe kế hoạch cuối tuần của bạn đi!`,
  ];

  return pickNonRepeating(openReplies, recentBotMessages);
};

const verifyMatchParticipant = async (matchId, userId, res) => {
  if (!mongoose.Types.ObjectId.isValid(matchId)) {
    res.status(400);
    throw new Error('Invalid match ID');
  }

  const match = await Match.findById(matchId);
  if (!match) {
    res.status(404);
    throw new Error('Match not found');
  }

  const isParticipant = match.users.some(
    (id) => id.toString() === userId.toString()
  );

  if (!isParticipant) {
    res.status(403);
    throw new Error('Access denied. You are not part of this match.');
  }

  return match;
};

// @desc    Get message history for a match
// @route   GET /api/messages/:matchId
// @access  Private
const getMessages = async (req, res, next) => {
  try {
    const { matchId } = req.params;
    await verifyMatchParticipant(matchId, req.user._id, res);

    const messages = await Message.find({ matchId })
      .populate('sender', 'name photos isBot')
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    next(error);
  }
};

// @desc    Send a new message in a match (+ Smart AI Auto-Reply for bot/demo accounts)
// @route   POST /api/messages/:matchId
// @access  Private
const sendMessage = async (req, res, next) => {
  try {
    const { matchId } = req.params;
    const { content } = req.body;

    const match = await verifyMatchParticipant(matchId, req.user._id, res);

    if (!content || !String(content).trim()) {
      res.status(400);
      return next(new Error('Message content cannot be empty'));
    }

    const trimmedContent = String(content).trim();

    const message = await Message.create({
      matchId,
      sender: req.user._id,
      content: trimmedContent,
    });

    const populatedMessage = await Message.findById(message._id).populate(
      'sender',
      'name photos isBot'
    );

    // Check if the other participant should send an automated smart reply
    const otherUserId = match.users.find(
      (id) => id.toString() !== req.user._id.toString()
    );

    let willAutoReply = false;

    if (otherUserId) {
      const otherUser = await User.findById(otherUserId).select(
        'name email age gender city bio interests isBot isActive'
      );

      if (
        otherUser &&
        otherUser.isActive &&
        (otherUser.isBot === true || AUTO_REPLY_DEMO_EMAILS.has(otherUser.email))
      ) {
        willAutoReply = true;
        const senderSnapshot = {
          _id: req.user._id,
          name: req.user.name,
        };

        setTimeout(async () => {
          try {
            const recentDocs = await Message.find({
              matchId,
              sender: otherUser._id,
            })
              .sort({ createdAt: -1 })
              .limit(10)
              .select('content');

            const recentBotMessages = recentDocs.map((d) => d.content);

            const replyContent = generateSmartReply({
              incomingText: trimmedContent,
              botUser: otherUser,
              senderUser: senderSnapshot,
              recentBotMessages,
            });

            await Message.create({
              matchId,
              sender: otherUser._id,
              content: replyContent,
            });
          } catch (autoErr) {
            console.error('AI Auto-Reply error:', autoErr.message);
          }
        }, 1500);
      }
    }

    res.status(201).json({
      ...populatedMessage.toObject(),
      willAutoReply,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMessages,
  sendMessage,
};
