// 模拟农产品价格数据
import { AgriculturePriceData, HistoricalPriceData, Location, TransportationRoute, AgricultureInventory, AuctionItem, BidRecord, AuctionStatus, AuctionType, User, UserRole, GroupBuyItem, GroupBuyStatus, Conversation, Message, Shipment, ShipmentStatus, TianjinCulturalProduct, Activity, AuctionCancelRequest } from "@/types/agriculture";

// 模拟用户数据
export const mockUsers: User[] = [
  {
    id: 'user-1',
    username: 'farmer1',
    password: 'password123',
    role: UserRole.FARMER,
    name: '西青农场主',
    location: '天津市西青区',
    contactInfo: '13800138001',
    avatar: 'https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E4%B8%AD%E5%B9%B4%E7%94%B7%E6%80%A7%20%E5%86%9C%E6%B0%91%20%E5%A4%B4%E5%83%8F&sign=558de2d2494c342f07b1d48c6a4719c9'
  },
  {
    id: 'user-2',
    username: 'farmer2',
    password: 'password123',
    role: UserRole.FARMER,
    name: '北辰种植户',
    location: '天津市北辰区',
    contactInfo: '13800138002',
    avatar: 'https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E8%80%81%E5%B9%B4%E7%94%B7%E6%80%A7%20%E5%86%9C%E6%B0%91%20%E5%A4%B4%E5%83%8F&sign=425e00e9364a4823faf6db484b31e44f'
  },
  {
    id: 'user-3',
    username: 'buyer1',
    password: 'password123',
    role: UserRole.BUYER,
    name: '张三',
    contactInfo: '13800138003',
    avatar: 'https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E4%B8%AD%E5%B9%B4%E7%94%B7%E6%80%A7%20%E5%95%86%E4%BA%BA%20%E5%A4%B4%E5%83%8F&sign=1e40103022ef98c4d170b30cb73e3fb9'
  },
  {
    id: 'user-4',
    username: 'buyer2',
    password: 'password123',
    role: UserRole.BUYER,
    name: '李四',
    contactInfo: '13800138004',
    avatar: 'https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E5%B9%B4%E8%BD%BB%E7%94%B7%E6%80%A7%20%E5%95%86%E4%BA%BA%20%E5%A4%B4%E5%83%8F&sign=c38f88c9a1c4ed70a1f9a99ce5ebae62'
  },
  {
    id: 'user-5',
    username: 'admin',
    password: 'admin123',
    role: UserRole.ADMIN,
    name: '平台管理员',
    avatar: 'https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E4%B8%AD%E5%B9%B4%E7%94%B7%E6%80%A7%20%E7%AE%A1%E7%90%86%E5%91%98%20%E5%A4%B4%E5%83%8F&sign=57b605f0fdb023b156411a6538f2a792'
  }
];

// 模拟货物运输数据
export const generateShipments = (userId: string): Shipment[] => {
  const statuses: ShipmentStatus[] = ['pending', 'in_transit', 'delivered', 'delayed'];
  const products = ['有机大白菜', '新鲜西红柿', '优质黄瓜', '红富士苹果', '东北大米', '散养猪肉'];
  const locations = ['天津西青农场', '天津北辰农产品批发市场', '天津东丽仓储中心', '天津津南果蔬基地', '天津武清食品加工厂', '滨海新区农贸市场'];
  
  const shipments: Shipment[] = [];
  
  // 为用户生成3-5个运输记录
  const count = Math.floor(Math.random() * 3) + 3;
  for (let i = 0; i < count; i++) {
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const productName = products[Math.floor(Math.random() * products.length)];
    const startLocation = locations[Math.floor(Math.random() * locations.length)];
    let endLocation = locations[Math.floor(Math.random() * locations.length)];
    while (endLocation === startLocation) {
      endLocation = locations[Math.floor(Math.random() * locations.length)];
    }
    
    // 生成时间
    const now = new Date();
    const startDate = new Date(now.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000); // 过去7天内的随机时间
    
    // 根据状态确定预计送达时间和实际送达时间
    let estimatedDeliveryDate: Date | null = null;
    let actualDeliveryDate: Date | null = null;
    
    if (status === 'delivered' || status === 'delayed') {
      // 已送达或延迟的货物，有实际送达时间
      const deliveryDelay = Math.random() * 3 * 24 * 60 * 60 * 1000; // 最多延迟3天
      actualDeliveryDate = new Date(startDate.getTime() + Math.random() * 5 * 24 * 60 * 60 * 1000 + deliveryDelay);
      estimatedDeliveryDate = new Date(startDate.getTime() + 3 * 24 * 60 * 60 * 1000); // 预计3天送达
    } else if (status === 'in_transit') {
      // 运输中的货物，只有预计送达时间
      estimatedDeliveryDate = new Date(startDate.getTime() + 3 * 24 * 60 * 60 * 1000); // 预计3天送达
    }
    
    // 生成运输轨迹
    const trackingPoints = [];
    const pointCount = Math.floor(Math.random() * 3) + 3; // 3-5个点
    
    for (let j = 0; j <= pointCount; j++) {
      const progress = j / pointCount;
      const timestamp = new Date(startDate.getTime() + progress * (estimatedDeliveryDate?.getTime() || now.getTime() - startDate.getTime()));
      
      let location = '';
      if (j === 0) {
        location = startLocation;
      } else if (j === pointCount) {
        location = endLocation;
      } else {
        location = `运输途中 - ${Math.floor(progress * 100)}%`;
      }
      
      let status = 'departed';
      if (j === 0) {
        status = 'departed';
      } else if (j === pointCount) {
        status = 'arrived';
      } else {
        status = 'in_transit';
      }
      
      trackingPoints.push({
        id: `point-${i}-${j}`,
        timestamp,
        location,
        status,
        latitude: 39.0 + Math.random() * 0.8, // 天津大致纬度范围
        longitude: 117.0 + Math.random() * 0.8 // 天津大致经度范围
      });
    }
    
    shipments.push({
      id: `shipment-${userId}-${i}`,
      orderId: `order-${Date.now()}-${i}`,
      productName,
      quantity: Math.floor(Math.random() * 500) + 100,
      unit: '公斤',
      status,
      startLocation,
      endLocation,
      startTime: startDate,
      estimatedDeliveryTime: estimatedDeliveryDate,
      actualDeliveryTime: actualDeliveryDate,
      trackingNumber: `TRK${Date.now()}${i}`,
      trackingPoints,
      senderId: userId,
      receiverId: userId, // 在实际应用中应该是不同的用户ID
      carrier: '天津农产品物流',
      driverName: ['张师傅', '李师傅', '王师傅', '赵师傅'][Math.floor(Math.random() * 4)],
      vehicleNumber: `津${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)]}${Math.floor(Math.random() * 9000) + 1000}`
    });
  }
  
  return shipments;
};

// 模拟天津特色文创产品数据
export const generateTianjinCulturalProducts = (): TianjinCulturalProduct[] => {
  const products: TianjinCulturalProduct[] = [
    {
      id: 'tianjin-1',
      name: '杨柳青年画',
      description: '天津传统民间艺术，国家级非物质文化遗产，色彩鲜艳，寓意吉祥',
      price: 198,
      imageUrl: 'https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E6%9D%A8%E6%A0%91%E9%9D%92%E5%B9%B4%E7%94%BB%20%E5%A4%A9%E6%B4%A5%E7%89%B9%E8%89%B2%E6%96%87%E5%88%9B%E4%BA%A7%E5%93%81&sign=0c7197a48a8f2cd36e04237625278cd6',
      category: '传统工艺',
      stock: 50,
      sales: 120
    },
    {
      id: 'tianjin-2',
      name: '泥人张彩塑',
      description: '天津著名民间艺术，以泥巴为原料塑造各种栩栩如生的人物形象',
      price: 299,
      imageUrl: 'https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E6%B3%A5%E4%BA%BA%E5%BC%A0%E5%BD%A9%E5%A1%91%20%E5%A4%A9%E6%B4%A5%E7%89%B9%E8%89%B2%E6%96%87%E5%88%9B%E4%BA%A7%E5%93%81&sign=c45a85365fa7a8651bc6b07cbe8fb0ae',
      category: '传统工艺',
      stock: 30,
      sales: 80
    },
    {
      id: 'tianjin-3',
      name: '天津麻花礼盒',
      description: '天津传统名点，香甜酥脆，口感独特，是馈赠亲友的佳品',
      price: 88,
      imageUrl: 'https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E5%A4%A9%E6%B4%A5%E9%BA%BB%E8%8A%B1%20%E7%9B%B8%E6%9C%8B%E7%A4%BC%E5%90%88&sign=36f7775d6367b18dfd2a27e0b359ba7c',
      category: '特色食品',
      stock: 100,
      sales: 200
    },
    {
      id: 'tianjin-4',
      name: '天津包子手账本',
      description: '以天津传统美食狗不理包子为主题设计的文创手账本，创意十足',
      price: 39,
      imageUrl: 'https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E5%A4%A9%E6%B4%A5%E5%8C%85%E5%AD%90%E6%89%8B%E8%B4%A6%E6%9C%AC%20%E6%96%87%E5%88%9B%E4%BA%A7%E5%93%81&sign=a014264c0f4537d132a62f9ccb77c263',
      category: '文具',
      stock: 80,
      sales: 150
    },
    {
      id: 'tianjin-5',
      name: '五大道建筑模型',
      description: '以天津五大道欧式建筑为原型制作的精致模型，具有收藏价值',
      price: 399,
      imageUrl: 'https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E4%BA%94%E5%A4%A7%E9%81%93%E5%BB%BA%E7%AD%91%E6%A8%A1%E5%9E%8B%20%E5%A4%A9%E6%B4%A5%E6%96%87%E5%88%9B%E4%BA%A7%E5%93%81&sign=12e9361a9a907f78cd52c3831fa7214f',
      category: '工艺品',
      stock: 20,
      sales: 40
    },
    {
      id: 'tianjin-6',
      name: '海河风光丝巾',
      description: '印有天津海河风光的丝绸围巾，质地柔软，图案精美',
      price: 158,
      imageUrl: 'https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E6%B5%B7%E6%B2%B3%E9%A3%8E%E5%85%89%E4%B8%9D%E5%B7%BE%20%E5%A4%A9%E6%B4%A5%E6%96%87%E5%88%9B%E4%BA%A7%E5%93%81&sign=b85ad48a440ea4063a6975bf616283bc',
      category: '服饰',
      stock: 40,
      sales: 90
    }
  ];
  
  return products;
};

// 模拟天津特色活动数据
export const generateActivities = (): Activity[] => {
  const activities: Activity[] = [
    {
      id: 'activity-1',
      name: '七里海湿地抓螃蟹体验',
      description: '在天津著名的七里海湿地体验抓螃蟹的乐趣，了解湿地生态环境',
      imageUrl: 'https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E4%B8%AD%E5%9B%BD%E6%B5%B7%E5%8C%BA%E6%8A%93%E8%9E%83%E8%9F%B9%20%E7%94%9F%E6%B4%BB%E4%BD%93%E9%AA%8C&sign=56f8954cebdc06a521071b8a023c4413',
      startTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7天后开始
      endTime: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14天后结束
      location: '天津市宁河区七里海湿地',
      price: 168,
      maxParticipants: 50,
      currentParticipants: 23,
      status: 'active',
      category: '生态体验'
    },
    {
      id: 'activity-2',
      name: '天津农学院生态研学之旅',
      description: '参观天津农学院实验基地，学习现代农业知识，体验种植乐趣',
      imageUrl: 'https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E5%86%9C%E4%B8%9A%E9%A3%8E%E6%99%AF%20%E7%94%9F%E6%85%88%E7%A0%94%E5%AD%A6%E4%B9%8B%E6%97%85&sign=cbab1616d597a91ab2c14b3ac0ab8e86',
      startTime: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10天后开始
      endTime: new Date(Date.now() + 11 * 24 * 60 * 60 * 1000), // 11天后结束
      location: '天津农学院',
      price: 120,
      maxParticipants: 30,
      currentParticipants: 15,
      status: 'active',
      category: '教育研学'
    },
    {
      id: 'activity-3',
      name: '天津古文化街民俗体验',
      description: '游览天津古文化街，体验传统手工艺制作，品尝地道天津美食',
      imageUrl: 'https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E5%A4%A9%E6%B4%A5%E5%8F%A4%E6%96%87%E5%8C%96%E8%A1%97%20%E6%B0%91%E4%BF%97%E4%BD%93%E9%AA%8C&sign=09947b29449f4c8395bee806111f95bc',
      startTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3天后开始
      endTime: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000), // 4天后结束
      location: '天津古文化街',
      price: 88,
      maxParticipants: 40,
      currentParticipants: 32,
      status: 'active',
      category: '文化体验'
    },
    {
      id: 'activity-4',
      name: '蓟县山地采摘体验',
      description: '前往天津蓟县，在山地果园体验采摘新鲜水果的乐趣',
      imageUrl: 'https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E6%A0%B9%E5%9C%B0%E6%9E%9C%E5%9B%AD%E6%89%8B%E6%91%A9%20%E6%A4%8D%E7%A7%8D%E4%BD%93%E9%AA%8C&sign=dcf7ac7ca59f0ad375a4590d42705c27',
      startTime: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15天后开始
      endTime: new Date(Date.now() + 16 * 24 * 60 * 60 * 1000), // 16天后结束
      location: '天津市蓟州区',
      price: 98,
      maxParticipants: 35,
      currentParticipants: 10,
      status: 'active',
      category: '生态体验'
    }
  ];
  
  return activities;
};

// 模拟会话数据
export const mockConversations: Conversation[] = [
  {
    id: 'conv-1',
    participants: ['user-1', 'user-3'],
    lastMessage: {
      id: 'msg-1',
      conversationId: 'conv-1',
      senderId: 'user-3',
      receiverId: 'user-1',
      content: '您好，我对您的有机大白菜很感兴趣，想了解更多细节',
      timestamp: new Date(Date.now() - 3600000), // 1小时前
      isRead: true
    },
    unreadCount: 0,
    updatedAt: new Date(Date.now() - 3600000)
  },
  {
    id: 'conv-2',
    participants: ['user-2', 'user-4'],
    lastMessage: {
      id: 'msg-2',
      conversationId: 'conv-2',
      senderId: 'user-2',
      receiverId: 'user-4',
      content: '我们的西红柿明天会有新一批到货，您需要预订吗？',
      timestamp: new Date(Date.now() - 7200000), // 2小时前
      isRead: false
    },
    unreadCount: 1,
    updatedAt: new Date(Date.now() - 7200000)
  }
];

// 模拟消息数据
export const mockMessages: Record<string, Message[]> = {
  'conv-1': [
    {
      id: 'msg-0',
      conversationId: 'conv-1',
      senderId: 'user-1',
      receiverId: 'user-3',
      content: '您好，欢迎咨询！我们的有机大白菜是纯天然种植，没有使用农药化肥',
      timestamp: new Date(Date.now() - 7200000), // 2小时前
      isRead: true
    },
    {
      id: 'msg-1',
      conversationId: 'conv-1',
      senderId: 'user-3',
      receiverId: 'user-1',
      content: '您好，我对您的有机大白菜很感兴趣，想了解更多细节',
      timestamp: new Date(Date.now() - 3600000), // 1小时前
      isRead: true
    }
  ],
  'conv-2': [
    {
      id: 'msg-2',
      conversationId: 'conv-2',
      senderId: 'user-2',
      receiverId: 'user-4',
      content: '我们的西红柿明天会有新一批到货，您需要预订吗？',
      timestamp: new Date(Date.now() - 7200000), // 2小时前
      isRead: false
    }
  ]
};

// 生成模拟的农产品价格数据
export const generatePriceData = (): AgriculturePriceData[] => {
  const categories = ['蔬菜', '水果', '粮食', '肉类', '水产'];
  const products = [
    { name: '大白菜', category: '蔬菜', unit: '元/公斤' },
    { name: '西红柿', category: '蔬菜', unit: '元/公斤' },
    { name: '黄瓜', category: '蔬菜', unit: '元/公斤' },
    { name: '苹果', category: '水果', unit: '元/公斤' },
    { name: '香蕉', category: '水果', unit: '元/公斤' },
    { name: '大米', category: '粮食', unit: '元/公斤' },
    { name: '小麦', category: '粮食', unit: '元/公斤' },
    { name: '猪肉', category: '肉类', unit: '元/公斤' },
    { name: '牛肉', category: '肉类', unit: '元/公斤' },
    { name: '鲤鱼', category: '水产', unit: '元/公斤' },
  ];
  
  const locations = ['天津西青区', '天津北辰区', '天津东丽区', '天津津南区', '天津武清区'];
  const sources = ['批发市场', '超市', '农贸市场', '电商平台'];
  
  return products.map((product, index) => {
    const basePrice = Math.random() * 10 + 2;
    const highestPrice = basePrice * (1 + Math.random() * 0.3);
    const lowestPrice = basePrice * (1 - Math.random() * 0.2);
    const averagePrice = (highestPrice + lowestPrice) / 2;
    
    return {
      id: `price-${index}`,
      name: product.name,
      category: product.category,
      highestPrice: parseFloat(highestPrice.toFixed(2)),
      lowestPrice: parseFloat(lowestPrice.toFixed(2)),
      averagePrice: parseFloat(averagePrice.toFixed(2)),
      unit: product.unit,
      timestamp: new Date(),
      location: locations[Math.floor(Math.random() * locations.length)],
      source: sources[Math.floor(Math.random() * sources.length)],
    };
  });
};

// 生成历史价格数据
export const generateHistoricalData = (productName: string): HistoricalPriceData[] => {
  const data: HistoricalPriceData[] = [];
  const today = new Date();
  
  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    
    const basePrice = Math.random() * 5 + 3;
    const variation = (Math.random() - 0.5) * 2;
    const price = parseFloat((basePrice + variation).toFixed(2));
    
    data.push({
      date: date.toISOString().split('T')[0],
      price: price
    });
  }
  
  return data;
};

// 模拟位置数据 - 全国范围的农贸市场和主要住宅区
export const locations: Location[] = [
  // 天津地区原有位置
  {
    id: 'loc-1',
    name: '西青农场',
    lat: 39.124,
    lng: 117.095,
    address: '天津市西青区',
    type: 'farm'
  },
  {
    id: 'loc-2',
    name: '北辰农产品批发市场',
    lat: 39.248,
    lng: 117.123,
    address: '天津市北辰区',
    type: 'market'
  },
  {
    id: 'loc-3',
    name: '东丽仓储中心',
    lat: 39.105,
    lng: 117.321,
    address: '天津市东丽区',
    type: 'storage'
  },
  {
    id: 'loc-4',
    name: '津南果蔬基地',
    lat: 38.972,
    lng: 117.335,
    address: '天津市津南区',
    type: 'farm'
  },
  {
    id: 'loc-5',
    name: '武清食品加工厂',
    lat: 39.403,
    lng: 117.058,
    address: '天津市武清区',
    type: 'processing'
  },
  {
    id: 'loc-6',
    name: '滨海新区农贸市场',
    lat: 38.963,
    lng: 117.731,
    address: '天津市滨海新区',
    type: 'market'
  },
  
  // 北京地区
  {
    id: 'loc-7',
    name: '新发地农产品批发市场',
    lat: 39.829,
    lng: 116.373,
    address: '北京市丰台区',
    type: 'market'
  },
  {
    id: 'loc-8',
    name: '望京住宅区',
    lat: 39.990,
    lng: 116.471,
    address: '北京市朝阳区',
    type: 'residential'
  },
  
  // 上海地区
  {
    id: 'loc-9',
    name: '江桥批发市场',
    lat: 31.240,
    lng: 121.336,
    address: '上海市嘉定区',
    type: 'market'
  },
  {
    id: 'loc-10',
    name: '陆家嘴住宅区',
    lat: 31.230,
    lng: 121.500,
    address: '上海市浦东新区',
    type: 'residential'
  },
  
  // 广州地区
  {
    id: 'loc-11',
    name: '江南果菜批发市场',
    lat: 23.137,
    lng: 113.319,
    address: '广州市白云区',
    type: 'market'
  },
  {
    id: 'loc-12',
    name: '天河住宅区',
    lat: 23.130,
    lng: 113.330,
    address: '广州市天河区',
    type: 'residential'
  },
  
  // 深圳地区
  {
    id: 'loc-13',
    name: '布吉农产品批发市场',
    lat: 22.609,
    lng: 114.112,
    address: '深圳市龙岗区',
    type: 'market'
  },
  {
    id: 'loc-14',
    name: '南山住宅区',
    lat: 22.543,
    lng: 113.935,
    address: '深圳市南山区',
    type: 'residential'
  },
  
  // 成都地区
  {
    id: 'loc-15',
    name: '白家农产品批发市场',
    lat: 30.535,
    lng: 104.032,
    address: '成都市双流区',
    type: 'market'
  },
  {
    id: 'loc-16',
    name: '锦江区住宅区',
    lat: 30.657,
    lng: 104.066,
    address: '成都市锦江区',
    type: 'residential'
  },
  
  // 武汉地区
  {
    id: 'loc-17',
    name: '白沙洲农副产品大市场',
    lat: 30.540,
    lng: 114.275,
    address: '武汉市洪山区',
    type: 'market'
  },
  {
    id: 'loc-18',
    name: '江汉区住宅区',
    lat: 30.576,
    lng: 114.281,
    address: '武汉市江汉区',
    type: 'residential'
  },
  
  // 西安地区
  {
    id: 'loc-19',
    name: '欣桥农产品批发市场',
    lat: 34.221,
    lng: 108.851,
    address: '西安市未央区',
    type: 'market'
  },
  {
    id: 'loc-20',
    name: '雁塔区住宅区',
    lat: 34.225,
    lng: 108.950,
    address: '西安市雁塔区',
    type: 'residential'
  },
  
  // 南京地区
  {
    id: 'loc-21',
    name: '众彩农副产品批发市场',
    lat: 32.016,
    lng: 118.953,
    address: '南京市江宁区',
    type: 'market'
  },
  {
    id: 'loc-22',
    name: '鼓楼区住宅区',
    lat: 32.065,
    lng: 118.791,
    address: '南京市鼓楼区',
    type: 'residential'
  },
  
  // 杭州地区
  {
    id: 'loc-23',
    name: '勾庄农副产品物流中心',
    lat: 30.331,
    lng: 120.115,
    address: '杭州市余杭区',
    type: 'market'
  },
  {
    id: 'loc-24',
    name: '西湖区住宅区',
    lat: 30.274,
    lng: 120.155,
    address: '杭州市西湖区',
    type: 'residential'
  }
];

// 生成运输路线
export const generateRoutes = (startId: string, endId: string): TransportationRoute[] => {
  const startLocation = locations.find(loc => loc.id === startId);
  const endLocation = locations.find(loc => loc.id === endId);
  
  if (!startLocation || !endLocation) {
    return [];
  }
  
  const routes: TransportationRoute[] = [];
  const baseDistance = 20 + Math.random() * 30; // 基础距离20-50公里
  
  for (let i = 0; i < 3; i++) {
    const distance = parseFloat((baseDistance + i * 5).toFixed(2));
    const estimatedTime = parseFloat(((distance / 40) * 60).toFixed(0)); // 假设平均速度40km/h
    const trafficConditions: ('excellent' | 'good' | 'fair' | 'poor' | 'bad')[] = ['excellent', 'good', 'fair', 'poor', 'bad'];
    const trafficCondition = trafficConditions[Math.floor(Math.random() * trafficConditions.length)];
    const costEstimation = parseFloat((distance * 2.5).toFixed(2)); // 假设每公里2.5元
    
    // 生成路线点
    const routePoints = [];
    const pointCount = Math.floor(Math.random() * 3) + 3; // 3-5个点
    
    for (let j = 0; j <= pointCount; j++) {
      const progress = j / pointCount;
      const lat = startLocation.lat + (endLocation.lat - startLocation.lat) * progress + (Math.random() - 0.5) * 0.1;
      const lng = startLocation.lng + (endLocation.lng - startLocation.lng) * progress + (Math.random() - 0.5) * 0.1;
      
      routePoints.push({ lat, lng });
    }
    
    routes.push({
      id: `route-${startId}-${endId}-${i}`,
      startLocation,
      endLocation,
      distance,
      estimatedTime,
      trafficCondition,
      costEstimation,
      routePoints,
      recommended: i === 0 // 第一条路线推荐
    });
  }
  
  return routes;
};

// 模拟库存数据
export const generateInventory = (): AgricultureInventory[] => {
  const products = ['大白菜', '西红柿', '黄瓜', '苹果', '香蕉', '大米', '小麦', '猪肉', '牛肉', '鲤鱼'];
  const inventory: AgricultureInventory[] = [];
  
  products.forEach((product, index) => {
    inventory.push({
      id: `inventory-${index}`,
      productName: product,
      quantity: Math.floor(Math.random() * 1000) + 100,
      unit: '公斤',
      locationId: locations[Math.floor(Math.random() * locations.length)].id,
      freshness: Math.floor(Math.random() * 30) + 70, // 70-100的新鲜度
      lastUpdated: new Date()
    });
  });
  
  return inventory;
};

// 预定义的产品名称、类别和对应的图片URL
export const productInfoMap: Record<string, { category: string, imageUrl: string }> = {
  '有机大白菜': { 
    category: '蔬菜', 
    imageUrl: "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E6%9C%89%E6%9C%BA%E5%A4%A7%E7%99%BD%E8%8F%9C%20%E6%96%B0%E9%B2%9C%E5%86%9C%E4%BA%A7%E5%93%81&sign=45c20d7ddebdfad9d6a9485f760a695b"
  },
  '新鲜西红柿': { 
    category: '蔬菜', 
    imageUrl: "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E6%96%B0%E9%B2%9C%E8%A5%BF%E7%BA%A2%E6%9F%BF%20%E6%96%B0%E9%B2%9C%E5%86%9C%E4%BA%A7%E5%93%81&sign=067a910fb57157dbf68bb9bb92a3af24"
  },
  '优质黄瓜': { 
    category: '蔬菜', 
    imageUrl: "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E4%BC%98%E8%B4%A8%E9%BB%84%E7%93%B6%20%E6%96%B0%E9%B2%9C%E5%86%9C%E4%BA%A7%E5%93%81&sign=9064a7fe49fa3355119c04e8f11206b5"
  },
  '红富士苹果': { 
    category: '水果', 
    imageUrl: "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E7%BA%A2%E5%AF%8C%E5%A3%AB%E8%8B%B9%E6%9E%9C%20%E6%96%B0%E9%B2%9C%E5%86%9C%E4%BA%A7%E5%93%81&sign=d911af9f2f3f33536ae4be94eb5aa00a"
  },
  '进口香蕉': { 
    category: '水果', 
    imageUrl: "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E8%BF%9B%E5%8F%A3%E9%A6%99%E8%95%89%20%E6%96%B0%E9%B2%9C%E5%86%9C%E4%BA%A7%E5%93%81&sign=b7831160b0bfc77c98a187b8f0d3d21b"
  },
  '东北大米': { 
    category: '粮食', 
    imageUrl: "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E4%B8%9C%E5%8C%97%E5%A4%A7%E7%B1%B3%20%E6%96%B0%E9%B2%9C%E5%86%9C%E4%BA%A7%E5%93%81&sign=5f7ac94fdcdd7eef90d95335de1eedbb"
  },
  '优质小麦': { 
    category: '粮食', 
    imageUrl: "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E4%BC%98%E8%B4%A8%E5%B0%8F%E9%BA%A6%20%E6%96%B0%E9%B2%9C%E5%86%9C%E4%BA%A7%E5%93%81&sign=9816dcec76be17068449130f493b83d2"
  },
  '散养猪肉': { 
    category: '肉类', 
    imageUrl: "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E6%99%AE%E9%80%9A%E7%8C%AA%E8%82%89%20%E6%96%B0%E9%B2%9C%E5%86%9C%E4%BA%A7%E5%93%81&sign=3e6ab137a1290212dbeb572ffae85c45"
  },
  '黄牛肉': { 
    category: '肉类', 
    imageUrl: "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E6%99%AE%E9%80%9A%E7%89%9B%E8%82%89%20%E6%96%B0%E9%B2%9C%E5%86%9C%E4%BA%A7%E5%93%81&sign=48cd15a68d766e260d701c65bfcd0593"
  },
  '新鲜鲤鱼': { 
    category: '水产', 
    imageUrl: "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E6%96%B0%E9%B2%9C%E9%B2%A5%E9%B1%BC%20%E6%96%B0%E9%B2%9C%E5%86%9C%E4%BA%A7%E5%93%81&sign=28ddd30852d33f75e77a8795bb44164d"
  }
};

// 生成竞拍项目数据
export const generateAuctionItems = (): AuctionItem[] => {
  const products = Object.keys(productInfoMap);
  const sellers = ['西青农场', '北辰农业合作社', '东丽种植基地', '津南农产品公司', '武清养殖中心'];
  const auctionTypes = [AuctionType.STANDARD, AuctionType.DESCENDING];
  
  const auctionItems: AuctionItem[] = [];
  
  // 确保生成8个唯一的产品类型
  const usedProductIndices = new Set<number>();
  while (auctionItems.length < 8) {
    // 随机选择一个产品，但确保不重复
    let productIndex = Math.floor(Math.random() * products.length);
    while (usedProductIndices.has(productIndex)) {
      productIndex = Math.floor(Math.random() * products.length);
    }
    
    // 对于第5-8个竞拍项目，允许重复，但使用不同的卖家和参数
    if (auctionItems.length >= 4) {
      productIndex = Math.floor(Math.random() * products.length);
    } else {
      usedProductIndices.add(productIndex);
    }
    
    const productName = products[productIndex];
    const productInfo = productInfoMap[productName];
    const category = productInfo.category; // 根据产品名称自动匹配类别
    const imageUrl = productInfo.imageUrl; // 获取与产品匹配的图片URL
    
    const sellerName = sellers[Math.floor(Math.random() * sellers.length)];
    const location = locations[Math.floor(Math.random() * locations.length)];
    const auctionType = auctionTypes[Math.floor(Math.random() * auctionTypes.length)];
    
    // 生成随机的开始和结束时间
    const now = new Date();
    const startTime = new Date(now.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000); // 过去7天内的随机时间
    const endTime = new Date(startTime.getTime() + Math.random() * 7 * 24 * 60 * 60 * 1000); // 竞拍持续1-7天
    
    // 确定竞拍状态
    let status: AuctionStatus = 'active';
    if (endTime < now) {
      status = 'completed';
    } else if (startTime > now) {
      status = 'upcoming';
    }
    
    const startingPrice = parseFloat((Math.random() * 10 + 5).toFixed(2));
    const increment = parseFloat((Math.random() * 2 + 0.5).toFixed(2));
    
    let currentPrice = startingPrice;
    let minPrice = undefined;
    let priceDecrementRate = undefined;
    
    if (auctionType === AuctionType.STANDARD) {
      // 标准竞拍，当前价格可能高于起拍价
      currentPrice = status === 'active' 
        ? parseFloat((startingPrice + Math.random() * 15).toFixed(2)) 
        : startingPrice;
    } else if (auctionType === AuctionType.DESCENDING) {
      // 降价竞拍，当前价格可能低于起拍价
      minPrice = parseFloat((startingPrice * 0.5).toFixed(2)); // 最低价格为起拍价的50%
      priceDecrementRate = parseFloat((Math.random() * 0.5 + 0.1).toFixed(2)); // 每分钟降价0.1-0.6元
      
      if (status === 'active') {
        // 计算当前应该的价格
        const elapsedMinutes = (now.getTime() - startTime.getTime()) / (1000 * 60);
        const priceDrop = Math.min(elapsedMinutes * priceDecrementRate, startingPrice - minPrice);
        currentPrice = parseFloat((startingPrice - priceDrop).toFixed(2));
      } else {
        currentPrice = startingPrice;
      }
    }
    
    // 根据竞拍类型生成不同的描述
    let description = `${productName}，产自${sellerName}，新鲜采摘，品质保证，量大从优。`;
    if (auctionType === AuctionType.DESCENDING) {
      description += ' 本竞拍为降价模式，价格随时间递减，先出价者得。';
    }
    
    auctionItems.push({
      id: `auction-${auctionItems.length}`,
      productId: `product-${auctionItems.length}`,
      productName,
      productCategory: category,
      description,
      quantity: Math.floor(Math.random() * 500) + 100,
      unit: '公斤',
      startingPrice,
      currentPrice,
      increment,
      startTime,
      endTime,
      status,
      sellerId: `seller-${auctionItems.length}`,
      sellerName,
      locationId: location.id,
      imageUrl, // 使用与产品匹配的图片URL
      auctionType,
      minPrice,
      priceDecrementRate
    });
  }
  
  return auctionItems;
};

// 生成出价记录数据
export const generateBidRecords = (auctionId: string, count: number = 5): BidRecord[] => {
  const bidders = ['张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十'];
  const bidRecords: BidRecord[] = [];
  
  for (let i = 0; i < count; i++) {
    const bidderName = bidders[Math.floor(Math.random() * bidders.length)];
    const bidAmount = parseFloat((Math.random() * 20 + 10).toFixed(2));
    const bidTime = new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000); // 过去24小时内的随机时间
    
    bidRecords.push({
      id: `bid-${auctionId}-${i}`,
      auctionId,
      bidderId: `bidder-${Math.floor(Math.random() * 1000)}`,
      bidderName,
      bidAmount,
      bidTime
    });
  }
  
  // 按出价时间排序
  return bidRecords.sort((a, b) => b.bidTime.getTime() - a.bidTime.getTime());
};

// 预定义团购产品图片URL
const groupBuyImageUrls: Record<string, string> = {
  '有机大白菜': "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E6%9C%89%E6%9C%BA%E5%A4%A7%E7%99%BD%E8%8F%9C%20%E6%96%B0%E9%B2%9C%E5%86%9C%E4%BA%A7%E5%93%81&sign=45c20d7ddebdfad9d6a9485f760a695b",
  '新鲜西红柿': "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E6%96%B0%E9%B2%9C%E8%A5%BF%E7%BA%A2%E6%9F%BF%20%E6%96%B0%E9%B2%9C%E5%86%9C%E4%BA%A7%E5%93%81&sign=067a910fb57157dbf68bb9bb92a3af24",
  '优质黄瓜': "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E4%BC%98%E8%B4%A8%E9%BB%84%E7%93%B6%20%E6%96%B0%E9%B2%9C%E5%86%9C%E4%BA%A7%E5%93%81&sign=9064a7fe49fa3355119c04e8f11206b5",
  '红富士苹果': "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E7%BA%A2%E5%AF%8C%E5%A3%AB%E8%8B%B9%E6%9E%9C%20%E6%96%B0%E9%B2%9C%E5%86%9C%E4%BA%A7%E5%93%81&sign=d911af9f2f3f33536ae4be94eb5aa00a",
  '进口香蕉': "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E8%BF%9B%E5%8F%A3%E9%A6%99%E8%95%89%20%E6%96%B0%E9%B2%9C%E5%86%9C%E4%BA%A7%E5%93%81&sign=b7831160b0bfc77c98a187b8f0d3d21b",
  '东北大米': "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E4%B8%9C%E5%8C%97%E5%A4%A7%E7%B1%B3%20%E6%96%B0%E9%B2%9C%E5%86%9C%E4%BA%A7%E5%93%81&sign=5f7ac94fdcdd7eef90d95335de1eedbb",
  '优质小麦': "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E4%BC%98%E8%B4%A8%E5%B0%8F%E9%BA%A6%20%E6%96%B0%E9%B2%9C%E5%86%9C%E4%BA%A7%E5%93%81&sign=9816dcec76be17068449130f493b83d2",
  '散养猪肉': "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E6%95%A3%E5%85%BB%E7%8C%AA%E8%82%89%20%E6%96%B0%E9%B2%9C%E5%86%9C%E4%BA%A7%E5%93%81&sign=7a01f3d2b2bcd3c5104d53c51a1f17b1",
  '黄牛肉': "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E6%99%AE%E9%80%9A%E7%89%9B%E8%82%89%20%E6%96%B0%E9%B2%9C%E5%86%9C%E4%BA%A7%E5%93%81&sign=48cd15a68d766e260d701c65bfcd0593",
  '新鲜鲤鱼': "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E6%96%B0%E9%B2%9C%E9%B2%A5%E9%B1%BC%20%E6%96%B0%E9%B2%9C%E5%86%9C%E4%BA%A7%E5%93%81&sign=28ddd30852d33f75e77a8795bb44164d"
};

// 获取产品对应的图片URL
const getImageUrlForProduct = (productName: string): string => {
  // 首先尝试精确匹配产品名称
  if (groupBuyImageUrls[productName]) {
    return groupBuyImageUrls[productName];
  }
  
  // 如果没有精确匹配，尝试根据关键词匹配
  if (productName.includes('白菜') || productName.includes('蔬菜')) {
    return groupBuyImageUrls['有机大白菜'];
  } else if (productName.includes('西红柿')) {
    return groupBuyImageUrls['新鲜西红柿'];
  } else if (productName.includes('瓜') || productName.includes('黄瓜')) {
    return groupBuyImageUrls['优质黄瓜'];
  } else if (productName.includes('苹果')) {
    return groupBuyImageUrls['红富士苹果'];
  } else if (productName.includes('香蕉')) {
    return groupBuyImageUrls['进口香蕉'];
  } else if (productName.includes('米') || productName.includes('粮食')) {
    return groupBuyImageUrls['东北大米'];
  } else if (productName.includes('肉') || productName.includes('猪')) {
    return groupBuyImageUrls['散养猪肉'];
  } else if (productName.includes('牛')) {
    return groupBuyImageUrls['黄牛肉'];
  } else if (productName.includes('鱼') || productName.includes('水产')) {
    return groupBuyImageUrls['新鲜鲤鱼'];
  }
  
  // 默认图片
  return groupBuyImageUrls['有机大白菜'];
};

// 生成团购项目数据
export const generateGroupBuyItems = (): GroupBuyItem[] => {
  const products = ['有机大白菜', '新鲜西红柿', '优质黄瓜', '红富士苹果', '进口香蕉', '东北大米', '优质小麦', '散养猪肉', '黄牛肉', '新鲜鲤鱼'];
  const categories = ['蔬菜', '水果', '粮食', '肉类', '水产'];
  const sellers = ['西青农场', '北辰农业合作社', '东丽种植基地', '津南农产品公司', '武清养殖中心'];
  
  const groupBuyItems: GroupBuyItem[] = [];
  
  for (let i = 0; i < 6; i++) {
    const productName = products[Math.floor(Math.random() * products.length)];
    const category = categories[Math.floor(Math.random() * categories.length)];
    const sellerName = sellers[Math.floor(Math.random() * sellers.length)];
    const location = locations[Math.floor(Math.random() * locations.length)];
    
    // 生成随机的开始和结束时间
    const now = new Date();
    const startTime = new Date(now.getTime() - Math.random() * 3 * 24 * 60 * 60 * 1000); // 过去3天内的随机时间
    const endTime = new Date(startTime.getTime() + Math.random() * 5 * 24 * 60 * 60 * 1000); // 团购持续1-5天
    
    // 确定团购状态
    let status: GroupBuyStatus = 'active';
    if (endTime < now) {
      status = 'completed';
    }
    
    const originalPrice = parseFloat((Math.random() * 10 + 5).toFixed(2));
    const groupPrice = parseFloat((originalPrice * (0.6 + Math.random() * 0.3)).toFixed(2)); // 团购价为原价的6-9折
    const minParticipants = Math.floor(Math.random() * 10) + 5; // 5-15人
    const maxParticipants = minParticipants + Math.floor(Math.random() * 15) + 10; // 比最小人数多10-25人
    const currentParticipants = status === 'active' 
      ? Math.floor(Math.random() * (maxParticipants - minParticipants)) + minParticipants 
      : maxParticipants; // 活跃的团购参与人数在最小和最大之间
    const quantityPerPerson = Math.floor(Math.random() * 10) + 5; // 每人限购5-15份
    
    // 使用预定义的图片URL，而不是动态生成
    const imageUrl = getImageUrlForProduct(productName);
    
    // 生成参与者ID列表
    const participants: string[] = [];
    for (let j = 0; j < currentParticipants; j++) {
      participants.push(`buyer-${Math.floor(Math.random() * 1000)}`);
    }
    
    groupBuyItems.push({
      id: `groupbuy-${i}`,
      productId: `product-${i}`,
      productName,
      productCategory: category,
      description: `${productName}，产自${sellerName}，新鲜采摘，品质保证，团购优惠！`,
      originalPrice,
      groupPrice,
      minParticipants,
      maxParticipants,
      currentParticipants,
      quantityPerPerson,
      unit: '公斤',
      startTime,
      endTime,
      status,
      sellerId: `seller-${i}`,
      sellerName,
      locationId: location.id,
      imageUrl,
      participants
    });
  }
  
  return groupBuyItems;
};

// 存储当前登录用户信息到localStorage
export const saveUserToLocalStorage = (user: User | null) => {
  if (user) {
    localStorage.setItem('currentUser', JSON.stringify(user));
  } else {
    localStorage.removeItem('currentUser');
  }
};

// 从localStorage获取当前登录用户信息
export const getUserFromLocalStorage = (): User | null => {
  const userJson = localStorage.getItem('currentUser');
  if (userJson) {
    try {
      const user = JSON.parse(userJson);
      // 恢复Date对象
      return user;
    } catch (error) {
      console.error('解析用户信息失败:', error);
    }
  }
  return null;
};

// 生成交易统计数据
export const generateTransactionStats = () => {
  const stats = {
    totalTransactions: 0,
    totalAmount: 0,
    transactionsByType: {
      auction: 0,
      groupBuy: 0
    },
    amountByType: {
      auction: 0,
      groupBuy: 0
    },
    monthlyData: [] as Array<{ month: string; amount: number; transactions: number }>
  };
  
  // 生成模拟统计数据
  stats.totalTransactions = Math.floor(Math.random() * 500) + 500;
  stats.totalAmount = parseFloat((Math.random() * 100000 + 50000).toFixed(2));
  
  // 分配交易类型
  const auctionTransactions = Math.floor(stats.totalTransactions * (0.6 + Math.random() * 0.3));
  stats.transactionsByType.auction = auctionTransactions;
  stats.transactionsByType.groupBuy = stats.totalTransactions - auctionTransactions;
  
  // 分配金额
  const auctionAmount = parseFloat((stats.totalAmount * (0.5 + Math.random() * 0.3)).toFixed(2));
  stats.amountByType.auction = auctionAmount;
  stats.amountByType.groupBuy = stats.totalAmount - auctionAmount;
  
  // 生成月度数据
  const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
  for (let i = 0; i < months.length; i++) {
    const monthAmount = parseFloat((Math.random() * 20000 + 5000).toFixed(2));
    const monthTransactions = Math.floor(Math.random() * 100) + 50;
    
    stats.monthlyData.push({
      month: months[i],
      amount: monthAmount,
      transactions: monthTransactions
    });
  }
  
  return stats;
};

// 存储会话数据到localStorage
export const saveConversationsToLocalStorage = (conversations: Conversation[]) => {
  localStorage.setItem('conversations', JSON.stringify(conversations));
};

// 从localStorage获取会话数据
export const getConversationsFromLocalStorage = (): Conversation[] => {
  const conversationsJson = localStorage.getItem('conversations');
  if (conversationsJson) {
    try {
      return JSON.parse(conversationsJson);
    } catch (error) {
      console.error('解析会话数据失败:', error);
    }
  }
  return mockConversations;
};

// 存储消息数据到localStorage
export const saveMessagesToLocalStorage = (messages: Record<string, Message[]>) => {
  localStorage.setItem('messages', JSON.stringify(messages));
};

// 从localStorage获取消息数据
export const getMessagesFromLocalStorage = (): Record<string, Message[]> => {
  const messagesJson = localStorage.getItem('messages');
  if (messagesJson) {
    try {
      return JSON.parse(messagesJson);
    } catch (error) {
      console.error('解析消息数据失败:', error);
    }
  }
  return mockMessages;
};

// 存储竞拍取消申请到localStorage
export const saveCancelRequestsToLocalStorage = (requests: AuctionCancelRequest[]) => {
  localStorage.setItem('cancelRequests', JSON.stringify(requests));
};

// 从localStorage获取竞拍取消申请
export const getCancelRequestsFromLocalStorage = (): AuctionCancelRequest[] => {
  const requestsJson = localStorage.getItem('cancelRequests');
  if (requestsJson) {
    try {
      // 恢复Date对象
      const requests = JSON.parse(requestsJson);
      return requests.map((request: any) => ({
        ...request,
        createdAt: new Date(request.createdAt),
        updatedAt: request.updatedAt ? new Date(request.updatedAt) : undefined
      }));
    } catch (error) {
      console.error('解析取消申请数据失败:', error);
    }
  }
  return [];
};