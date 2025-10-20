// 农产品相关数据类型定义

// 用户类型枚举
export enum UserRole {
  FARMER = 'farmer', // 农户
  BUYER = 'buyer',   // 客户
  ADMIN = 'admin'    // 管理员
}

// 用户接口
export interface User {
  id: string;
  username: string;
  password: string; // 实际应用中应该存储加密后的密码
  role: UserRole;
  name: string;
  location?: string;
  avatar?: string; // 用户头像
  contactInfo?: string; // 联系方式
}

// 农产品价格数据接口
export interface AgriculturePriceData {
  id: string;
  name: string;
  category: string;
  highestPrice: number;
  lowestPrice: number;
  averagePrice: number;
  unit: string;
  timestamp: Date;
  location: string;
  source: string;
}

// 农产品历史价格数据接口
export interface HistoricalPriceData {
  date: string;
  price: number;
}

// 位置数据接口
export interface Location {
  id: string;
  name: string;
  lat: number;
  lng: number;
  address: string;
  type: 'farm' | 'market' | 'storage' | 'processing' | 'residential';
}

// 运输路线接口
export interface TransportationRoute {
  id: string;
  startLocation: Location;
  endLocation: Location;
  distance: number;
  estimatedTime: number;
  trafficCondition: 'excellent' | 'good' | 'fair' | 'poor' | 'bad';
  costEstimation: number;
  routePoints: {lat: number, lng: number}[];
  recommended: boolean;
}

// 农产品库存接口
export interface AgricultureInventory {
  id: string;
  productName: string;
  quantity: number;
  unit: string;
  locationId: string;
  freshness: number; // 0-100
  lastUpdated: Date;
}

// 竞拍状态类型
export type AuctionStatus = 'active' | 'completed' | 'upcoming' | 'cancelled' | 'refunded';

// 竞拍类型枚举
export enum AuctionType {
  DESCENDING = 'descending', // 降价竞拍
  STANDARD = 'standard' // 标准竞拍
}

// 竞拍项目接口
export interface AuctionItem {
  id: string;
  productId: string;
  productName: string;
  productCategory: string;
  description: string;
  quantity: number;
  unit: string;
  startingPrice: number;
  currentPrice: number;
  increment: number;
  startTime: Date;
  endTime: Date;
  status: AuctionStatus;
  sellerId: string;
  sellerName: string;
  locationId: string;
  imageUrl: string;
  auctionType: AuctionType; // 竞拍类型
  minPrice?: number; // 降价竞拍的最低价格
  priceDecrementRate?: number; // 降价速率（每分钟降价金额）
  refunded?: boolean; // 是否已退款
}

// 出价记录接口
export interface BidRecord {
  id: string;
  auctionId: string;
  bidderId: string;
  bidderName: string;
  bidAmount: number;
  bidTime: Date;
}

// 团购类型
export type GroupBuyStatus = 'active' | 'completed' | 'cancelled' | 'refunded';

// 团购接口
export interface GroupBuyItem {
  id: string;
  productId: string;
  productName: string;
  productCategory: string;
  description: string;
  originalPrice: number;
  groupPrice: number;
  minParticipants: number;
  maxParticipants: number;
  currentParticipants: number;
  quantityPerPerson: number;
  unit: string;
  startTime: Date;
  endTime: Date;
  status: GroupBuyStatus;
  sellerId: string;
  sellerName: string;
  locationId: string;
  imageUrl: string;
  participants: string[]; // 参与者ID列表
  refunded?: boolean; // 是否已退款
}

// 消息接口
export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: Date;
  isRead: boolean;
}

// 会话接口
export interface Conversation {
  id: string;
  participants: string[]; // 用户ID列表
  lastMessage: Message | null;
  unreadCount: number;
  updatedAt: Date;
}

// 货物运输状态类型
export type ShipmentStatus = 'pending' | 'in_transit' | 'delivered' | 'delayed';

// 货物追踪点接口
export interface TrackingPoint {
  id: string;
  timestamp: Date;
  location: string;
  status: 'departed' | 'in_transit' | 'arrived';
  latitude: number;
  longitude: number;
}

// 货物运输接口
export interface Shipment {
  id: string;
  orderId: string;
  productName: string;
  quantity: number;
  unit: string;
  status: ShipmentStatus;
  startLocation: string;
  endLocation: string;
  startTime: Date;
  estimatedDeliveryTime: Date | null;
  actualDeliveryTime: Date | null;
  trackingNumber: string;
  trackingPoints: TrackingPoint[];
  senderId: string;
  receiverId: string;
  carrier: string;
  driverName: string;
  vehicleNumber: string;
}

// 天津特色文创产品接口
export interface TianjinCulturalProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  category: string;
  stock: number;
  sales: number;
}

// 活动接口
export interface Activity {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  startTime: Date;
  endTime: Date;
  location: string;
  price: number;
  maxParticipants: number;
  currentParticipants: number;
  status: 'active' | 'completed' | 'cancelled';
  category: string;
}
// 竞拍取消申请接口
export interface AuctionCancelRequest {
  id: string;
  auctionId: string;
  farmerId: string;
  farmerName: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: Date;
  updatedAt?: Date;
  adminId?: string;
  adminRemark?: string;
}