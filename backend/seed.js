const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

const User = require('./models/User');
const Swipe = require('./models/Swipe');
const Match = require('./models/Match');
const Message = require('./models/Message');
const Report = require('./models/Report');

dotenv.config({ path: path.join(__dirname, '.env') });

const coreUsers = [
  {
    name: 'Admin Dating App',
    email: 'admin@gmail.com',
    password: '123456',
    role: 'admin',
    age: 30,
    gender: 'other',
    bio: 'Quản trị viên hệ thống SparkMatch Dating Web App.',
    interests: ['Technology', 'Management', 'Community'],
    city: 'Hà Nội',
    photos: ['https://randomuser.me/api/portraits/men/1.jpg'],
    isActive: true,
    isBot: false,
  },
  {
    name: 'Nguyễn Minh Anh',
    email: 'vip1@gmail.com',
    password: '123456',
    role: 'premium',
    age: 25,
    gender: 'female',
    bio: 'Yêu du lịch, cà phê sữa đá và những buổi tối nghe nhạc acoustic.',
    interests: ['Du lịch', 'Cà phê', 'Âm nhạc', 'Chụp ảnh'],
    city: 'TP.HCM',
    photos: [
      'https://randomuser.me/api/portraits/women/44.jpg',
      'https://randomuser.me/api/portraits/women/68.jpg',
    ],
    isActive: true,
    isBot: false,
  },
  {
    name: 'Trần Quốc Bảo',
    email: 'vip2@gmail.com',
    password: '123456',
    role: 'premium',
    age: 28,
    gender: 'male',
    bio: 'Software Engineer thích chạy bộ buổi sáng, nấu ăn và khám phá ẩm thực.',
    interests: ['Chạy bộ', 'Nấu ăn', 'Công nghệ', 'Du lịch'],
    city: 'Hà Nội',
    photos: [
      'https://randomuser.me/api/portraits/men/32.jpg',
      'https://randomuser.me/api/portraits/men/33.jpg',
    ],
    isActive: true,
    isBot: false,
  },
  {
    name: 'Lê Thảo Vy',
    email: 'user1@gmail.com',
    password: '123456',
    role: 'standard',
    age: 23,
    gender: 'female',
    bio: 'Thiết kế đồ họa, mê mèo, phim hoạt hình và trà sữa ít đường.',
    interests: ['Thiết kế', 'Thú cưng', 'Xem phim', 'Cà phê'],
    city: 'TP.HCM',
    photos: ['https://randomuser.me/api/portraits/women/21.jpg'],
    isActive: true,
    isBot: false,
  },
  {
    name: 'Phạm Hoàng Nam',
    email: 'user2@gmail.com',
    password: '123456',
    role: 'standard',
    age: 26,
    gender: 'male',
    bio: 'Thích đá bóng cuối tuần, đọc sách và đi phượt Đà Lạt.',
    interests: ['Bóng đá', 'Đọc sách', 'Du lịch', 'Chụp ảnh'],
    city: 'Đà Nẵng',
    photos: ['https://randomuser.me/api/portraits/men/22.jpg'],
    isActive: true,
    isBot: false,
  },
  {
    name: 'Vũ Khánh Linh',
    email: 'user3@gmail.com',
    password: '123456',
    role: 'standard',
    age: 24,
    gender: 'female',
    bio: 'Yoga mỗi sáng, thích làm bánh và tìm một người bạn đồng hành chân thành.',
    interests: ['Yoga', 'Làm bánh', 'Âm nhạc', 'Đọc sách'],
    city: 'Hà Nội',
    photos: ['https://randomuser.me/api/portraits/women/24.jpg'],
    isActive: true,
    isBot: false,
  },
  {
    name: 'Đặng Tuấn Kiệt',
    email: 'user4@gmail.com',
    password: '123456',
    role: 'standard',
    age: 27,
    gender: 'male',
    bio: 'Chơi guitar, thích gym và xem phim sci-fi vào cuối tuần.',
    interests: ['Gym', 'Guitar', 'Xem phim', 'Gaming'],
    city: 'TP.HCM',
    photos: ['https://randomuser.me/api/portraits/men/25.jpg'],
    isActive: true,
    isBot: false,
  },
];

// 20 diverse Vietnamese AI demo profiles (10 female, 10 male, ages 19-28)
const botUsers = [
  {
    name: 'Trần Ngọc Hân',
    email: 'bot1@gmail.com',
    password: '123456',
    role: 'premium',
    age: 22,
    gender: 'female',
    bio: 'Cô gái thích săn hoàng hôn ở biển, mê chụp ảnh film và tìm bạn đi cà phê cuối tuần.',
    interests: ['Chụp ảnh', 'Du lịch', 'Cà phê', 'Âm nhạc'],
    city: 'TP.HCM',
    photos: [
      'https://randomuser.me/api/portraits/women/10.jpg',
      'https://randomuser.me/api/portraits/women/12.jpg',
    ],
    isActive: true,
    isBot: true,
  },
  {
    name: 'Nguyễn Gia Huy',
    email: 'bot2@gmail.com',
    password: '123456',
    role: 'premium',
    age: 26,
    gender: 'male',
    bio: 'Kiến trúc sư trẻ mê gym buổi sáng, thích nấu pasta và nghe jazz những ngày mưa.',
    interests: ['Gym', 'Nấu ăn', 'Âm nhạc', 'Kiến trúc'],
    city: 'Hà Nội',
    photos: [
      'https://randomuser.me/api/portraits/men/11.jpg',
      'https://randomuser.me/api/portraits/men/12.jpg',
    ],
    isActive: true,
    isBot: true,
  },
  {
    name: 'Phạm Bảo Trâm',
    email: 'bot3@gmail.com',
    password: '123456',
    role: 'standard',
    age: 21,
    gender: 'female',
    bio: 'Sinh viên Marketing năng động, nghiện trà đào cam sả và thích đi concert indie.',
    interests: ['Âm nhạc', 'Cà phê', 'Thời trang', 'Du lịch'],
    city: 'Đà Nẵng',
    photos: [
      'https://randomuser.me/api/portraits/women/15.jpg',
      'https://randomuser.me/api/portraits/women/16.jpg',
    ],
    isActive: true,
    isBot: true,
  },
  {
    name: 'Lê Minh Quân',
    email: 'bot4@gmail.com',
    password: '123456',
    role: 'standard',
    age: 25,
    gender: 'male',
    bio: 'Lập trình viên thân thiện, thích gaming giải trí, leo núi và tìm người hợp gu nói chuyện.',
    interests: ['Gaming', 'Công nghệ', 'Du lịch', 'Cà phê'],
    city: 'TP.HCM',
    photos: ['https://randomuser.me/api/portraits/men/15.jpg'],
    isActive: true,
    isBot: true,
  },
  {
    name: 'Võ Thanh Trúc',
    email: 'bot5@gmail.com',
    password: '123456',
    role: 'premium',
    age: 24,
    gender: 'female',
    bio: 'Content Creator thích đọc sách tâm lý, tập pilates và khám phá các quán ăn ngon.',
    interests: ['Đọc sách', 'Yoga', 'Ẩm thực', 'Chụp ảnh'],
    city: 'Biên Hòa',
    photos: [
      'https://randomuser.me/api/portraits/women/19.jpg',
      'https://randomuser.me/api/portraits/women/20.jpg',
    ],
    isActive: true,
    isBot: true,
  },
  {
    name: 'Hoàng Đức Anh',
    email: 'bot6@gmail.com',
    password: '123456',
    role: 'standard',
    age: 27,
    gender: 'male',
    bio: 'Photographer tự do, thích rong ruổi bằng xe máy và lưu giữ khoảnh khắc đẹp khắp Việt Nam.',
    interests: ['Chụp ảnh', 'Du lịch', 'Cà phê', 'Xem phim'],
    city: 'Đà Nẵng',
    photos: ['https://randomuser.me/api/portraits/men/18.jpg'],
    isActive: true,
    isBot: true,
  },
  {
    name: 'Đỗ Mai Phương',
    email: 'bot7@gmail.com',
    password: '123456',
    role: 'standard',
    age: 20,
    gender: 'female',
    bio: 'Thích vẽ tranh màu nước, nuôi hai bé mèo mướp và rất dễ bắt chuyện nếu bạn thích phim Ghibli.',
    interests: ['Vẽ tranh', 'Thú cưng', 'Xem phim', 'Âm nhạc'],
    city: 'Hà Nội',
    photos: ['https://randomuser.me/api/portraits/women/26.jpg'],
    isActive: true,
    isBot: true,
  },
  {
    name: 'Bùi Nhật Minh',
    email: 'bot8@gmail.com',
    password: '123456',
    role: 'premium',
    age: 28,
    gender: 'male',
    bio: 'Chuyên viên tài chính, yêu thể thao, thích chạy marathon và những buổi tối nấu ăn tại nhà.',
    interests: ['Gym', 'Chạy bộ', 'Nấu ăn', 'Đọc sách'],
    city: 'TP.HCM',
    photos: ['https://randomuser.me/api/portraits/men/29.jpg'],
    isActive: true,
    isBot: true,
  },
  {
    name: 'Huỳnh Như Ý',
    email: 'bot9@gmail.com',
    password: '123456',
    role: 'standard',
    age: 23,
    gender: 'female',
    bio: 'Cô gái miền Tây vui vẻ, thích bánh ngọt, cà phê sân vườn và những chuyến roadtrip cuối tuần.',
    interests: ['Ẩm thực', 'Cà phê', 'Du lịch', 'Làm bánh'],
    city: 'Cần Thơ',
    photos: ['https://randomuser.me/api/portraits/women/31.jpg'],
    isActive: true,
    isBot: true,
  },
  {
    name: 'Ngô Thành Đạt',
    email: 'bot10@gmail.com',
    password: '123456',
    role: 'standard',
    age: 24,
    gender: 'male',
    bio: 'Đam mê bóng rổ, chơi guitar đệm hát và luôn sẵn sàng cho một kèo xem phim tối thứ Sáu.',
    interests: ['Bóng rổ', 'Âm nhạc', 'Xem phim', 'Gaming'],
    city: 'Biên Hòa',
    photos: ['https://randomuser.me/api/portraits/men/35.jpg'],
    isActive: true,
    isBot: true,
  },
  {
    name: 'Dương Hải Yến',
    email: 'bot11@gmail.com',
    password: '123456',
    role: 'premium',
    age: 26,
    gender: 'female',
    bio: 'UI/UX Designer thích sự tối giản, mê cà phê pour-over và các triển lãm nghệ thuật.',
    interests: ['Thiết kế', 'Cà phê', 'Chụp ảnh', 'Đọc sách'],
    city: 'TP.HCM',
    photos: ['https://randomuser.me/api/portraits/women/36.jpg'],
    isActive: true,
    isBot: true,
  },
  {
    name: 'Lý Khải Phong',
    email: 'bot12@gmail.com',
    password: '123456',
    role: 'standard',
    age: 22,
    gender: 'male',
    bio: 'Sinh viên năm cuối mê cầu lông, boardgame và khám phá các quán ăn vặt ngon bổ rẻ.',
    interests: ['Cầu lông', 'Gaming', 'Ẩm thực', 'Du lịch'],
    city: 'Cần Thơ',
    photos: ['https://randomuser.me/api/portraits/men/41.jpg'],
    isActive: true,
    isBot: true,
  },
  {
    name: 'Tạ Phương Thảo',
    email: 'bot13@gmail.com',
    password: '123456',
    role: 'standard',
    age: 19,
    gender: 'female',
    bio: 'Cô nàng Gen Z năng lượng tích cực, thích nhảy dance cover, đi biển và nghe nhạc pop.',
    interests: ['Âm nhạc', 'Nhảy múa', 'Du lịch', 'Chụp ảnh'],
    city: 'Đà Nẵng',
    photos: ['https://randomuser.me/api/portraits/women/42.jpg'],
    isActive: true,
    isBot: true,
  },
  {
    name: 'Phan Việt Hoàng',
    email: 'bot14@gmail.com',
    password: '123456',
    role: 'standard',
    age: 27,
    gender: 'male',
    bio: 'Barista kiêm chủ tiệm cà phê nhỏ, tìm người cùng thưởng thức espresso và nói chuyện đêm khuya.',
    interests: ['Cà phê', 'Âm nhạc', 'Đọc sách', 'Nấu ăn'],
    city: 'Hà Nội',
    photos: ['https://randomuser.me/api/portraits/men/45.jpg'],
    isActive: true,
    isBot: true,
  },
  {
    name: 'Trương Quỳnh Nhi',
    email: 'bot15@gmail.com',
    password: '123456',
    role: 'premium',
    age: 25,
    gender: 'female',
    bio: 'Thích đi Đà Lạt tránh nóng, đọc tiểu thuyết trinh thám và tìm người đồng hành nghiêm túc.',
    interests: ['Du lịch', 'Đọc sách', 'Cà phê', 'Xem phim'],
    city: 'TP.HCM',
    photos: ['https://randomuser.me/api/portraits/women/49.jpg'],
    isActive: true,
    isBot: true,
  },
  {
    name: 'Cao Thiên Phúc',
    email: 'bot16@gmail.com',
    password: '123456',
    role: 'standard',
    age: 23,
    gender: 'male',
    bio: 'Thích bơi lội, tập gym và cày các tựa game nhập vai. Nói chuyện thoải mái, không toxic.',
    interests: ['Gym', 'Gaming', 'Bơi lội', 'Xem phim'],
    city: 'Biên Hòa',
    photos: ['https://randomuser.me/api/portraits/men/51.jpg'],
    isActive: true,
    isBot: true,
  },
  {
    name: 'Nguyễn Mỹ Duyên',
    email: 'bot17@gmail.com',
    password: '123456',
    role: 'standard',
    age: 24,
    gender: 'female',
    bio: 'Giáo viên tiếng Anh dịu dàng, thích cắm hoa, nghe podcast và đi dạo công viên cuối ngày.',
    interests: ['Đọc sách', 'Cà phê', 'Âm nhạc', 'Du lịch'],
    city: 'Cần Thơ',
    photos: ['https://randomuser.me/api/portraits/women/54.jpg'],
    isActive: true,
    isBot: true,
  },
  {
    name: 'Vũ Anh Tuấn',
    email: 'bot18@gmail.com',
    password: '123456',
    role: 'premium',
    age: 28,
    gender: 'male',
    bio: 'Product Manager thích trekking, cắm trại giữa rừng thông và chụp ảnh phong cảnh.',
    interests: ['Du lịch', 'Chụp ảnh', 'Gym', 'Cà phê'],
    city: 'Hà Nội',
    photos: ['https://randomuser.me/api/portraits/men/55.jpg'],
    isActive: true,
    isBot: true,
  },
  {
    name: 'Lâm Thùy Dương',
    email: 'bot19@gmail.com',
    password: '123456',
    role: 'standard',
    age: 21,
    gender: 'female',
    bio: 'Thích nấu các món Hàn Quốc, xem phim lãng mạn và sưu tập nến thơm.',
    interests: ['Nấu ăn', 'Xem phim', 'Âm nhạc', 'Thú cưng'],
    city: 'TP.HCM',
    photos: ['https://randomuser.me/api/portraits/women/60.jpg'],
    isActive: true,
    isBot: true,
  },
  {
    name: 'Đinh Hữu Nghĩa',
    email: 'bot20@gmail.com',
    password: '123456',
    role: 'standard',
    age: 26,
    gender: 'male',
    bio: 'Kỹ sư ô tô vui tính, mê tốc độ, thích uống cà phê muối và nghe nhạc rock nhẹ.',
    interests: ['Cà phê', 'Âm nhạc', 'Du lịch', 'Gaming'],
    city: 'Đà Nẵng',
    photos: ['https://randomuser.me/api/portraits/men/62.jpg'],
    isActive: true,
    isBot: true,
  },
];

const allSeedUsers = [...coreUsers, ...botUsers];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Swipe.deleteMany({}),
      Match.deleteMany({}),
      Message.deleteMany({}),
      Report.deleteMany({}),
    ]);
    console.log('Cleared existing collections.');

    // Create users individually via User.create so pre('save') hashes passwords once
    const createdUsers = [];
    const userByEmail = {};
    for (const userData of allSeedUsers) {
      const user = await User.create(userData);
      createdUsers.push(user);
      userByEmail[user.email] = user;
    }

    const vip1 = userByEmail['vip1@gmail.com'];
    const vip2 = userByEmail['vip2@gmail.com'];
    const user1 = userByEmail['user1@gmail.com'];
    const user2 = userByEmail['user2@gmail.com'];
    const user3 = userByEmail['user3@gmail.com'];
    const user4 = userByEmail['user4@gmail.com'];

    const sampleSwipes = [
      // Core demo incoming likes
      { fromUser: vip2._id, toUser: vip1._id, action: 'superlike' },
      { fromUser: user1._id, toUser: vip1._id, action: 'like' },
      { fromUser: user2._id, toUser: vip1._id, action: 'like' },

      { fromUser: vip2._id, toUser: user3._id, action: 'like' },
      { fromUser: user1._id, toUser: user3._id, action: 'like' },
      { fromUser: user2._id, toUser: user3._id, action: 'like' },

      { fromUser: user1._id, toUser: vip2._id, action: 'like' },

      // Mutual likes for pre-seeded match between vip1 and user4
      { fromUser: vip1._id, toUser: user4._id, action: 'like' },
      { fromUser: user4._id, toUser: vip1._id, action: 'like' },
    ];

    // 15 out of 20 AI bots (bot1..bot15) pre-liked vip1, vip2, and user1 for instant Matches!
    for (let i = 1; i <= 15; i += 1) {
      const bot = userByEmail[`bot${i}@gmail.com`];
      if (!bot) continue;
      sampleSwipes.push(
        {
          fromUser: bot._id,
          toUser: vip1._id,
          action: i % 5 === 0 ? 'superlike' : 'like',
        },
        {
          fromUser: bot._id,
          toUser: vip2._id,
          action: i % 4 === 0 ? 'superlike' : 'like',
        },
        {
          fromUser: bot._id,
          toUser: user1._id,
          action: 'like',
        }
      );
    }

    await Swipe.insertMany(sampleSwipes);

    // Pre-seeded Match & sample Messages between vip1 and user4
    const sampleMatch = await Match.create({
      users: [vip1._id, user4._id],
      matchedAt: new Date(Date.now() - 1000 * 60 * 45),
    });

    const sampleMessages = [
      {
        matchId: sampleMatch._id,
        sender: user4._id,
        content: 'Chào Minh Anh! Rất vui được Match với bạn trên SparkMatch 😊',
        createdAt: new Date(Date.now() - 1000 * 60 * 40),
        updatedAt: new Date(Date.now() - 1000 * 60 * 40),
      },
      {
        matchId: sampleMatch._id,
        sender: vip1._id,
        content: 'Chào Tuấn Kiệt nha! Mình thấy bạn thích chơi guitar và xem phim sci-fi à?',
        createdAt: new Date(Date.now() - 1000 * 60 * 35),
        updatedAt: new Date(Date.now() - 1000 * 60 * 35),
      },
      {
        matchId: sampleMatch._id,
        sender: user4._id,
        content: 'Đúng rồi! Cuối tuần này bạn có rảnh đi cà phê acoustic ở quận 1 không?',
        createdAt: new Date(Date.now() - 1000 * 60 * 25),
        updatedAt: new Date(Date.now() - 1000 * 60 * 25),
      },
    ];

    await Message.insertMany(sampleMessages);

    console.log(`Seeded ${createdUsers.length} users successfully (7 core + 20 AI bots):`);
    coreUsers.forEach((u) => {
      console.log(`  - [${u.role.toUpperCase()}] ${u.email} (password: 123456) | ${u.name}, ${u.age}, ${u.city}`);
    });
    console.log(`  - [AI BOTS] bot1@gmail.com .. bot20@gmail.com (password: 123456, isBot: true)`);
    console.log(`Seeded ${sampleSwipes.length} sample swipes (15 AI bots pre-liked vip1, vip2, user1).`);
    console.log(`Seeded 1 sample match & ${sampleMessages.length} messages between vip1@gmail.com and user4@gmail.com.`);

    await mongoose.connection.close();
    console.log('MongoDB connection closed.');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error.message);
    process.exit(1);
  }
};

seedDatabase();
