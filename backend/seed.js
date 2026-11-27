const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

const User = require('./models/User');
const Swipe = require('./models/Swipe');
const Match = require('./models/Match');
const Message = require('./models/Message');
const Report = require('./models/Report');

dotenv.config({ path: path.join(__dirname, '.env') });

const seedUsers = [
  {
    name: 'Admin Dating App',
    email: 'admin@gmail.com',
    password: '123456',
    role: 'admin',
    age: 30,
    gender: 'other',
    bio: 'Quản trị viên hệ thống Dating Web App.',
    interests: ['Technology', 'Management', 'Community'],
    city: 'Hà Nội',
    photos: ['https://i.pravatar.cc/400?img=12'],
    isActive: true,
  },
  {
    name: 'Nguyễn Minh Anh',
    email: 'vip1@gmail.com',
    password: '123456',
    role: 'premium',
    age: 25,
    gender: 'female',
    bio: 'Yêu du lịch, cà phê sữa đá và những buổi tối nghe nhạc acoustic.',
    interests: ['Travel', 'Coffee', 'Music', 'Photography'],
    city: 'Hồ Chí Minh',
    photos: [
      'https://i.pravatar.cc/400?img=5',
      'https://i.pravatar.cc/400?img=9',
    ],
    isActive: true,
  },
  {
    name: 'Trần Quốc Bảo',
    email: 'vip2@gmail.com',
    password: '123456',
    role: 'premium',
    age: 28,
    gender: 'male',
    bio: 'Software Engineer thích chạy bộ buổi sáng, nấu ăn và khám phá ẩm thực.',
    interests: ['Running', 'Cooking', 'Technology', 'Travel'],
    city: 'Hà Nội',
    photos: [
      'https://i.pravatar.cc/400?img=11',
      'https://i.pravatar.cc/400?img=13',
    ],
    isActive: true,
  },
  {
    name: 'Lê Thảo Vy',
    email: 'user1@gmail.com',
    password: '123456',
    role: 'standard',
    age: 23,
    gender: 'female',
    bio: 'Sinh viên thiết kế đồ họa, mê mèo, phim hoạt hình và trà sữa.',
    interests: ['Design', 'Cats', 'Movies', 'Coffee'],
    city: 'Hồ Chí Minh',
    photos: ['https://i.pravatar.cc/400?img=1'],
    isActive: true,
  },
  {
    name: 'Phạm Hoàng Nam',
    email: 'user2@gmail.com',
    password: '123456',
    role: 'standard',
    age: 26,
    gender: 'male',
    bio: 'Thích đá bóng cuối tuần, đọc sách và đi phượt Đà Lạt.',
    interests: ['Football', 'Reading', 'Travel', 'Photography'],
    city: 'Đà Nẵng',
    photos: ['https://i.pravatar.cc/400?img=3'],
    isActive: true,
  },
  {
    name: 'Vũ Khánh Linh',
    email: 'user3@gmail.com',
    password: '123456',
    role: 'standard',
    age: 24,
    gender: 'female',
    bio: 'Yoga mỗi sáng, thích làm bánh và tìm một người bạn đồng hành chân thành.',
    interests: ['Yoga', 'Baking', 'Music', 'Books'],
    city: 'Hà Nội',
    photos: ['https://i.pravatar.cc/400?img=16'],
    isActive: true,
  },
  {
    name: 'Đặng Tuấn Kiệt',
    email: 'user4@gmail.com',
    password: '123456',
    role: 'standard',
    age: 27,
    gender: 'male',
    bio: 'Chơi guitar, thích gym và xem phim sci-fi vào cuối tuần.',
    interests: ['Gym', 'Guitar', 'Movies', 'Gaming'],
    city: 'Hồ Chí Minh',
    photos: ['https://i.pravatar.cc/400?img=7'],
    isActive: true,
  },
];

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

    // Create users individually via User.create so pre('save') hashes passwords
    const createdUsers = [];
    for (const userData of seedUsers) {
      const user = await User.create(userData);
      createdUsers.push(user);
    }

    console.log(`Seeded ${createdUsers.length} users successfully:`);
    createdUsers.forEach((u) => {
      console.log(`  - [${u.role.toUpperCase()}] ${u.email} (password: 123456) | ${u.name}, ${u.age}, ${u.city}`);
    });

    await mongoose.connection.close();
    console.log('MongoDB connection closed.');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error.message);
    process.exit(1);
  }
};

seedDatabase();
