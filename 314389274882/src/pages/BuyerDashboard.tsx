import React, { useState, useEffect, useContext } from "react";
import ReactDOM from "react-dom";

import {
    generatePriceData,
    generateInventory,
    generateAuctionItems,
    generateHistoricalData,
    generateGroupBuyItems,
    mockUsers,
    getConversationsFromLocalStorage,
    getMessagesFromLocalStorage,
    saveConversationsToLocalStorage,
    saveMessagesToLocalStorage,
    mockConversations,
    mockMessages,
    generateShipments,
    generateTianjinCulturalProducts,
    generateActivities,
    productInfoMap } from "@/mocks/agricultureData";

import {
    AgriculturePriceData,
    AgricultureInventory,
    AuctionItem,
    GroupBuyItem,
    GroupBuyStatus,
    Conversation,
    Message,
    Shipment,
    ShipmentStatus,
    TianjinCulturalProduct,
    Activity,
} from "@/types/agriculture";

import PriceCard from "@/components/PriceCard";
import PriceChart from "@/components/PriceChart";
import RoutePlanner from "@/components/RoutePlanner";
import CategoryFilter from "@/components/CategoryFilter";
import AuctionList from "@/components/AuctionList";
import AuctionDetail from "@/components/AuctionDetail";
import { useTheme } from "@/hooks/useTheme";
import { AuthContext } from "@/contexts/authContext";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import AIAssistant from "@/components/AIAssistant";

const BuyerDashboard: React.FC = () => {
    const [priceData, setPriceData] = useState<AgriculturePriceData[]>([]);
    const [inventoryData, setInventoryData] = useState<AgricultureInventory[]>([]);
    const [auctionData, setAuctionData] = useState<AuctionItem[]>([]);
    const [groupBuyData, setGroupBuyData] = useState<GroupBuyItem[]>([]);
    const [selectedProduct, setSelectedProduct] = useState<AgriculturePriceData | null>(null);
    const [selectedAuction, setSelectedAuction] = useState<AuctionItem | null>(null);
    const [selectedGroupBuy, setSelectedGroupBuy] = useState<GroupBuyItem | null>(null);
    const [selectedCategory, setSelectedCategory] = useState<string>("all");
    const [historicalData, setHistoricalData] = useState<any[]>([]);
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [messages, setMessages] = useState<Record<string, Message[]>>({});
    const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
    const [newMessage, setNewMessage] = useState("");
    const [showChat, setShowChat] = useState(false);

    const {
        theme,
        toggleTheme
    } = useTheme();

    const {
        isAuthenticated,
        user,
        logout
    } = useContext(AuthContext);

    const navigate = useNavigate();

    useEffect(() => {
        if (!isAuthenticated || !user || user.role !== "buyer") {
            navigate("/login");
        }
    }, [isAuthenticated, user, navigate]);

    const categories = Array.from(new Set(priceData.map(item => item.category)));
    const filteredProducts = selectedCategory === "all" ? priceData : priceData.filter(item => item.category === selectedCategory);

    useEffect(() => {
        const data = generatePriceData();
        setPriceData(data);
        setSelectedProduct(data[0] || null);
        setInventoryData(generateInventory());
        const auctionItems = generateAuctionItems();
        setAuctionData(auctionItems);
        setSelectedAuction(auctionItems[0] || null);
        const groupBuyItems = generateGroupBuyItems();
        setGroupBuyData(groupBuyItems);
        setSelectedGroupBuy(groupBuyItems[0] || null);
        const savedConversations = getConversationsFromLocalStorage();
        const savedMessages = getMessagesFromLocalStorage();
        setConversations(savedConversations);
        setMessages(savedMessages);
    }, []);

    useEffect(() => {
        if (selectedProduct) {
            const data = generateHistoricalData(selectedProduct.name);
            setHistoricalData(data);
        }
    }, [selectedProduct]);

    const refreshData = () => {
        const newData = generatePriceData();
        setPriceData(newData);
        setInventoryData(generateInventory());

        if (selectedProduct) {
            const updatedProduct = newData.find(item => item.name === selectedProduct.name);

            if (updatedProduct) {
                setSelectedProduct(updatedProduct);
                setHistoricalData(generateHistoricalData(updatedProduct.name));
            } else {
                setSelectedProduct(newData[0] || null);
                setHistoricalData(newData.length > 0 ? generateHistoricalData(newData[0].name) : []);
            }
        }

        const newAuctionData = generateAuctionItems();
        setAuctionData(newAuctionData);

        if (selectedAuction) {
            const updatedAuction = newAuctionData.find(item => item.id === selectedAuction.id);

            if (updatedAuction) {
                setSelectedAuction(updatedAuction);
            } else {
                setSelectedAuction(newAuctionData[0] || null);
            }
        }

        const newGroupBuyData = generateGroupBuyItems();
        setGroupBuyData(newGroupBuyData);

        if (selectedGroupBuy) {
            const updatedGroupBuy = newGroupBuyData.find(item => item.id === selectedGroupBuy.id);

            if (updatedGroupBuy) {
                setSelectedGroupBuy(updatedGroupBuy);
            } else {
                setSelectedGroupBuy(newGroupBuyData[0] || null);
            }
        }

        toast.success("数据已刷新");
    };

    const handleSelectAuction = (auction: AuctionItem) => {
        setSelectedAuction(auction);
    };

    const handlePlaceBid = (auctionId: string, bidAmount: number) => {
        setAuctionData(prev => prev.map(auction => auction.id === auctionId ? {
            ...auction,
            currentPrice: bidAmount
        } : auction));

        if (selectedAuction?.id === auctionId) {
            setSelectedAuction(prev => prev ? {
                ...prev,
                currentPrice: bidAmount
            } : null);
        }
    };

    const handleSelectGroupBuy = (groupBuy: GroupBuyItem) => {
        setSelectedGroupBuy(groupBuy);
    };

    const handleJoinGroupBuy = (groupBuyId: string) => {
        const updatedGroupBuys = groupBuyData.map(groupBuy => {
            if (groupBuy.id === groupBuyId && groupBuy.status === "active" && groupBuy.currentParticipants < groupBuy.maxParticipants) {
                if (groupBuy.participants.includes(user?.id || "")) {
                    toast.warning("您已经参与了这个团购");
                    return groupBuy;
                }

                const updatedGroupBuy = {
                    ...groupBuy,
                    currentParticipants: groupBuy.currentParticipants + 1,
                    participants: [...groupBuy.participants, user?.id || ""]
                };

                if (updatedGroupBuy.currentParticipants >= updatedGroupBuy.minParticipants) {
                    updatedGroupBuy.status = "completed";
                }

                toast.success("参团成功！");
                return updatedGroupBuy;
            } else if (groupBuy.id === groupBuyId && groupBuy.currentParticipants >= groupBuy.maxParticipants) {
                toast.warning("团购人数已满");
                return groupBuy;
            }

            return groupBuy;
        });

        setGroupBuyData(updatedGroupBuys);

        if (selectedGroupBuy?.id === groupBuyId) {
            const updatedSelectedGroupBuy = updatedGroupBuys.find(item => item.id === groupBuyId);

            if (updatedSelectedGroupBuy) {
                setSelectedGroupBuy(updatedSelectedGroupBuy);
            }
        }
    };

    const handleSelectConversation = (conversationId: string) => {
        setSelectedConversation(conversationId);
        setShowChat(true);
    };

    const handleSendMessage = () => {
        if (!newMessage.trim() || !selectedConversation || !user)
            return;

        const conversation = conversations.find(c => c.id === selectedConversation);

        if (!conversation)
            return;

        const receiverId = conversation.participants.find(id => id !== user.id) || "";

        const message: Message = {
            id: `msg-${Date.now()}`,
            conversationId: selectedConversation,
            senderId: user.id,
            receiverId,
            content: newMessage.trim(),
            timestamp: new Date(),
            isRead: false
        };

        const updatedMessages = {
            ...messages,
            [selectedConversation]: [...(messages[selectedConversation] || []), message]
        };

        const updatedConversations = conversations.map(c => {
            if (c.id === selectedConversation) {
                return {
                    ...c,
                    lastMessage: message,
                    unreadCount: 0,
                    updatedAt: new Date()
                };
            }

            return c;
        });

        setMessages(updatedMessages);
        setConversations(updatedConversations);
        saveMessagesToLocalStorage(updatedMessages);
        saveConversationsToLocalStorage(updatedConversations);
        setNewMessage("");
    };

    const getConversationParticipant = (conversation: Conversation) => {
        const participantId = conversation.participants.find(id => id !== user?.id);
        return mockUsers.find(u => u.id === participantId);
    };

    const getGroupBuyStatusStyle = (status: GroupBuyStatus) => {
        switch (status) {
        case "active":
            return {
                bg: "bg-green-100 dark:bg-green-900",
                text: "text-green-800 dark:text-green-200",
                label: "进行中"
            };
        case "completed":
            return {
                bg: "bg-blue-100 dark:bg-blue-900",
                text: "text-blue-800 dark:text-blue-200",
                label: "已完成"
            };
        case "cancelled":
            return {
                bg: "bg-gray-100 dark:bg-gray-700",
                text: "text-gray-800 dark:text-gray-200",
                label: "已取消"
            };
        default:
            return {
                bg: "bg-gray-100 dark:bg-gray-700",
                text: "text-gray-800 dark:text-gray-200",
                label: "未知"
            };
        }
    };

    const [culturalProducts] = useState(() => generateTianjinCulturalProducts());
    const [activities] = useState(() => generateActivities());

    return (
        <div
            className={`min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 ${theme}`}>
     <AIAssistant role="buyer" />
  <header className="bg-white dark:bg-gray-800 shadow-md sticky top-0 z-10">
                <div className="container mx-auto px-4 py-4 flex justify-between items-center">
                       <div className="flex items-center space-x-2">
                              <div className="w-8 h-8 rounded-lg bg-green-600 text-white flex items-center justify-center">
                            <i className="fa-solid fa-shopping-cart"></i>
                         </div>
                           <h1 className="text-xl font-bold text-gray-900 dark:text-white">天津农产品信息平台 - 客户端</h1>
                       </div>
                    <div className="flex items-center space-x-4">
                        <button
                            onClick={refreshData}
                            className="flex items-center px-3 py-1.5 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-200 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors">
                            <i className="fa-solid fa-arrows-rotate mr-2"></i>
                            <span className="text-sm">刷新数据</span>
                        </button>
                        <button
                            onClick={() => {
                                const element = document.getElementById("cultural-products-section");

                                if (element) {
                                    element.scrollIntoView({
                                        behavior: "smooth"
                                    });
                                }
                            }}
                            className="flex items-center px-3 py-1.5 bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-200 rounded-lg hover:bg-purple-200 dark:hover:bg-purple-800 transition-colors">
                            <i className="fa-solid fa-gift mr-2"></i>
                            <span className="text-sm">文创产品</span>
                        </button>
                        <button
                            onClick={() => {
                                const element = document.getElementById("activities-section");

                                if (element) {
                                    element.scrollIntoView({
                                        behavior: "smooth"
                                    });
                                }
                            }}
                            className="flex items-center px-3 py-1.5 bg-orange-100 dark:bg-orange-900 text-orange-600 dark:text-orange-200 rounded-lg hover:bg-orange-200 dark:hover:bg-orange-800 transition-colors">
                            <i className="fa-solid fa-calendar-days mr-2"></i>
                            <span className="text-sm">特色活动</span>
                        </button>
                        <button
                            onClick={() => setShowChat(!showChat)}
                            className="relative p-2 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                            aria-label="Messages">
                            <i className="fa-solid fa-comment-dots"></i>
                            {conversations.some(c => c.unreadCount > 0) && <span
                                className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs flex items-center justify-center rounded-full">
                                {conversations.reduce((sum, c) => sum + c.unreadCount, 0)}
                            </span>}
                        </button>
                        <button
                            onClick={toggleTheme}
                            className="p-2 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                            aria-label="Toggle theme">
                            {theme === "light" ? <i className="fa-solid fa-moon"></i> : <i className="fa-solid fa-sun"></i>}
                        </button>
                        <div className="relative group">
                            <button
                                className="flex items-center space-x-2 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                                <i className="fa-solid fa-user text-gray-600 dark:text-gray-300"></i>
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{user?.name}</span>
                            </button>
                            <div
                                className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg py-2 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300">
                                <button
                                    onClick={logout}
                                    className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700">
                                    <i className="fa-solid fa-sign-out-alt mr-2"></i>退出登录
                                                    </button>
                            </div>
                        </div>
                    </div>
                </div>
            </header>
            {}
            <main className="container mx-auto px-4 py-8">
                {}
                <></>
                {}
                <div
                    className="bg-gradient-to-r from-blue-500 to-green-500 dark:from-blue-700 dark:to-green-700 rounded-xl shadow-lg p-6 text-white mb-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between">
                        <div className="mb-4 md:mb-0">
                            <h2 className="text-2xl font-bold mb-2">农产品采购平台</h2>
                            <p className="text-blue-50 dark:text-blue-100">欢迎回来，{user?.name}！您可以在这里查看实时农产品价格、新鲜度，参与竞拍交易、团购，以及规划最佳运输路线。
                                              </p>
                        </div>
                        <div className="flex flex-col items-start md:items-end">
                            <div className="text-right">
                                <p className="text-sm opacity-80">数据更新时间</p>
                                <p className="font-medium">{new Date().toLocaleString("zh-CN")}</p>
                            </div>
                        </div>
                    </div>
                </div>
                {}
                <section className="mb-12">
                    <div
                        className="flex flex-col md:flex-row md:items-center justify-between mb-4">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">农产品竞拍交易
                                              </h2>
                            <p className="text-gray-500 dark:text-gray-400">参与实时农产品竞拍，获取最优价格和品质
                                              </p>
                        </div>
                        <div className="mt-2 md:mt-0">
                            <div
                                className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-2 inline-flex">
                                <span className="text-sm text-gray-500 dark:text-gray-400 mr-2">竞拍项目:</span>
                                <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">{auctionData.length}</span>
                            </div>
                        </div>
                    </div>
                    {}
                       {/* 竞拍列表区域 */}
                       <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-5 mb-6">
                         <AuctionList
                           onSelectAuction={handleSelectAuction}
                           selectedAuctionId={selectedAuction?.id || null}
                           farmerOnly={false}
                         />
                       </div>
                    
                    {/* 竞拍详情区域 - 当选择竞拍后显示 */}
                    {selectedAuction && (
                      <AuctionDetail 
                        auction={selectedAuction} 
                        onPlaceBid={handlePlaceBid} 
                      />
                    )}
                </section>
                {}
                <section className="mb-12">
                    <div
                        className="flex flex-col md:flex-row md:items-center justify-between mb-4">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">农产品团购
                                              </h2>
                            <p className="text-gray-500 dark:text-gray-400">参与团购，享受更多优惠价格
                                              </p>
                        </div>
                        <div className="mt-2 md:mt-0">
                            <div
                                className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-2 inline-flex">
                                <span className="text-sm text-gray-500 dark:text-gray-400 mr-2">团购项目:</span>
                                <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">{groupBuyData.length}</span>
                            </div>
                        </div>
                    </div>
                    {}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {groupBuyData.map(groupBuy => {
                            const statusStyle = getGroupBuyStatusStyle(groupBuy.status);
                            const isSelected = selectedGroupBuy?.id === groupBuy.id;
                            const isJoined = groupBuy.participants.includes(user?.id || "");
                            const progressPercentage = groupBuy.currentParticipants / groupBuy.minParticipants * 100;

                            return (
                                <div
                                    key={groupBuy.id}
                                    className={cn(
                                        "bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden transition-all duration-300 cursor-pointer",
                                        "hover:shadow-xl border-2 border-transparent",
                                        isSelected && "border-blue-500 dark:border-blue-400 bg-blue-50 dark:bg-gray-750"
                                    )}
                                    onClick={() => handleSelectGroupBuy(groupBuy)}>
                                    {}
                                    <div className="h-48 overflow-hidden bg-gray-100 dark:bg-gray-700">
                                      <img
  src={groupBuy.imageUrl || "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E8%8C%9C%E8%8F%9C%20%E6%B0%91%E8%8D%9A%E4%BA%A7%E5%93%81&sign=11f3a7237f60d977f484cfcd34f9e388"}
  alt={groupBuy.productName}
  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
  onError={e => {
    (e.target as HTMLImageElement).src = "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E8%8C%9C%E8%8F%9C%20%E6%B0%91%E8%8D%9A%E4%BA%A7%E5%93%81&sign=11f3a7237f60d977f484cfcd34f9e388";
  }} />
                                    </div>
                                    {}
                                    <div className="p-5">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h3 className="text-xl font-bold text-gray-900 dark:text-white">{groupBuy.productName}</h3>
                                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{groupBuy.productCategory}</p>
                                            </div>
                                            <span
                                                className={`${statusStyle.bg} ${statusStyle.text} text-xs font-medium px-2.5 py-0.5 rounded-full`}>
                                                {statusStyle.label}
                                            </span>
                                        </div>
                                        {}
                                        <div className="mt-4">
                                            <div className="flex items-center space-x-3">
                                                <p className="text-sm text-gray-500 dark:text-gray-400 line-through">{groupBuy.originalPrice}元/{groupBuy.unit}</p>
                                                <p className="text-2xl font-bold text-red-600 dark:text-red-400">{groupBuy.groupPrice}元/{groupBuy.unit}</p>
                                                <span
                                                    className="bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 text-xs font-medium px-2 py-0.5 rounded">
                                                    {Math.round((1 - groupBuy.groupPrice / groupBuy.originalPrice) * 100)}% OFF
                                                                            </span>
                                            </div>
                                        </div>
                                        {}
                                        <div className="mt-4">
                                            <div className="flex justify-between items-center mb-1">
                                                <p className="text-sm text-gray-500 dark:text-gray-400">参团进度</p>
                                                <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                    {groupBuy.currentParticipants}/{groupBuy.minParticipants}人
                                                                            </p>
                                            </div>
                                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                                                <div
                                                    className={`h-2.5 rounded-full ${groupBuy.currentParticipants >= groupBuy.minParticipants ? "bg-green-500" : "bg-blue-500"}`}
                                                    style={{
                                                        width: `${Math.min(progressPercentage, 100)}%`
                                                    }}></div>
                                            </div>
                                            {groupBuy.currentParticipants < groupBuy.minParticipants && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">还差 {groupBuy.minParticipants - groupBuy.currentParticipants}人成团
                                                                        </p>}
                                        </div>
                                        {}
                                        <div className="mt-4 grid grid-cols-2 gap-3">
                                            <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                                                <p className="text-xs text-gray-500 dark:text-gray-400">每人限购</p>
                                                <p className="text-base font-bold text-gray-900 dark:text-white">{groupBuy.quantityPerPerson} {groupBuy.unit}</p>
                                            </div>
                                            <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                                                <p className="text-xs text-gray-500 dark:text-gray-400">卖家</p>
                                                <p className="text-base font-bold text-gray-900 dark:text-white">{groupBuy.sellerName}</p>
                                            </div>
                                        </div>
                                        {}
                                        <button
                                            onClick={e => {
                                                e.stopPropagation();
                                                handleJoinGroupBuy(groupBuy.id);
                                            }}
                                            disabled={groupBuy.status !== "active" || isJoined || groupBuy.currentParticipants >= groupBuy.maxParticipants}
                                            className={`w-full mt-4 py-2 px-4 rounded-lg font-medium transition-all flex items-center justify-center ${groupBuy.status === "active" && !isJoined && groupBuy.currentParticipants < groupBuy.maxParticipants ? "bg-green-600 hover:bg-green-700 text-white" : isJoined ? "bg-gray-400 text-white cursor-not-allowed" : "bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed"}`}>
                                            {isJoined ? "已参团" : groupBuy.status === "active" && groupBuy.currentParticipants < groupBuy.maxParticipants ? "立即参团" : "无法参团"}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    {}
                    {selectedGroupBuy && <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-5 mt-6">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {}
                            <div className="lg:col-span-2 space-y-6">
                                <div className="flex flex-col md:flex-row gap-6">
                                    {}
                                    <div
                                        className="md:w-1/2 h-64 overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-700">
                     <img
  src={selectedGroupBuy.imageUrl || "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E8%8C%9C%E8%8F%9C%20%E6%B0%91%E8%8D%9A%E4%BA%A7%E5%93%81&sign=11f3a7237f60d977f484cfcd34f9e388"}
  alt={selectedGroupBuy.productName}
  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
  onError={e => {
    (e.target as HTMLImageElement).src = "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E8%8C%9C%E8%8F%9C%20%E6%B0%91%E8%8D%9A%E4%BA%A7%E5%93%81&sign=11f3a7237f60d977f484cfcd34f9e388";
  }} />
                                    </div>
                                    {}
                                    <div className="md:w-1/2 space-y-4">
                                        <div>
                                            <div className="flex justify-between items-start">
                                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{selectedGroupBuy.productName}</h2>
                                                <span
                                                    className={`${getGroupBuyStatusStyle(selectedGroupBuy.status).bg} ${getGroupBuyStatusStyle(selectedGroupBuy.status).text} text-xs font-medium px-2.5 py-0.5 rounded-full`}>
                                                    {getGroupBuyStatusStyle(selectedGroupBuy.status).label}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{selectedGroupBuy.productCategory}</p>
                                        </div>
                                        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                            <div className="flex items-center space-x-3">
                                                <p className="text-sm text-gray-500 dark:text-gray-400 line-through">{selectedGroupBuy.originalPrice}元/{selectedGroupBuy.unit}</p>
                                                <p className="text-3xl font-bold text-red-600 dark:text-red-400">{selectedGroupBuy.groupPrice}元/{selectedGroupBuy.unit}</p>
                                                <span
                                                    className="bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 text-xs font-medium px-2 py-0.5 rounded">
                                                    {Math.round((1 - selectedGroupBuy.groupPrice / selectedGroupBuy.originalPrice) * 100)}% OFF
                                                                              </span>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                                                <p className="text-xs text-gray-500 dark:text-gray-400">成团人数</p>
                                                <p className="text-lg font-bold text-gray-900 dark:text-white">{selectedGroupBuy.minParticipants}人</p>
                                            </div>
                                            <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                                                <p className="text-xs text-gray-500 dark:text-gray-400">当前人数</p>
                                                <p className="text-lg font-bold text-gray-900 dark:text-white">{selectedGroupBuy.currentParticipants}人</p>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                                                <p className="text-xs text-gray-500 dark:text-gray-400">每人限购</p>
                                                <p className="text-lg font-bold text-gray-900 dark:text-white">{selectedGroupBuy.quantityPerPerson} {selectedGroupBuy.unit}</p>
                                            </div>
                                            <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                                                <p className="text-xs text-gray-500 dark:text-gray-400">卖家</p>
                                                <p className="text-lg font-bold text-gray-900 dark:text-white">{selectedGroupBuy.sellerName}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                {}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                        <p className="text-sm text-gray-500 dark:text-gray-400">开始时间</p>
                                        <p className="text-base font-semibold text-gray-900 dark:text-white">
                                            {selectedGroupBuy.startTime.toLocaleString("zh-CN")}
                                        </p>
                                    </div>
                                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                        <p className="text-sm text-gray-500 dark:text-gray-400">结束时间</p>
                                        <p className="text-base font-semibold text-gray-900 dark:text-white">
                                            {selectedGroupBuy.endTime.toLocaleString("zh-CN")}
                                        </p>
                                    </div>
                                </div>
                                {}
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">产品描述</h3>
                                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                        <p className="text-gray-700 dark:text-gray-300">{selectedGroupBuy.description}</p>
                                        <p className="text-gray-700 dark:text-gray-300 mt-2">本产品通过严格质量检测，确保新鲜度和品质。团购成功后，请在24小时内完成交易，否则将视为自动放弃。
                                                                  </p>
                                    </div>
                                </div>
                            </div>
                            {}
                            <div className="space-y-6">
                                {}
                                <div
                                    className="bg-gradient-to-r from-green-500 to-blue-500 dark:from-green-700 dark:to-blue-700 p-5 rounded-xl text-white">
                                    <h3 className="text-lg font-bold mb-4">团购进度</h3>
                                    <div className="space-y-4">
                                        <div>
                                            <div className="flex justify-between items-center mb-1">
                                                <p className="text-sm">已参团人数</p>
                                                <p className="text-base font-bold">{selectedGroupBuy.currentParticipants}/{selectedGroupBuy.minParticipants}人</p>
                                            </div>
                                            <div className="w-full bg-white/30 rounded-full h-3">
                                                <div
                                                    className="h-3 rounded-full bg-white"
                                                    style={{
                                                        width: `${Math.min(
    selectedGroupBuy.currentParticipants / selectedGroupBuy.minParticipants * 100,
    100
)}%`
                                                    }}></div>
                                            </div>
                                        </div>
                                        {selectedGroupBuy.currentParticipants < selectedGroupBuy.minParticipants && <p className="text-sm text-white/80">还差 {selectedGroupBuy.minParticipants - selectedGroupBuy.currentParticipants}人即可成团
                                                                    </p>}
                                    </div>
                                </div>
                                {}
                                <div className="bg-gray-50 dark:bg-gray-700 p-5 rounded-xl">
                                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">参团</h3>
                                    <div className="mb-6">
                                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">团购价</p>
                                        <div className="flex items-center space-x-3">
                                            <span className="text-3xl font-bold text-red-600 dark:text-red-400">{selectedGroupBuy.groupPrice}</span>
                                            <span className="text-gray-900 dark:text-white">元/{selectedGroupBuy.unit}</span>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleJoinGroupBuy(selectedGroupBuy.id)}
                                        disabled={selectedGroupBuy.status !== "active" || selectedGroupBuy.participants.includes(user?.id || "") || selectedGroupBuy.currentParticipants >= selectedGroupBuy.maxParticipants}
                                        className={`w-full py-3 px-4 rounded-lg font-medium transition-all flex items-center justify-center ${selectedGroupBuy.status === "active" && !selectedGroupBuy.participants.includes(user?.id || "") && selectedGroupBuy.currentParticipants < selectedGroupBuy.maxParticipants ? "bg-green-600 hover:bg-green-700 text-white" : selectedGroupBuy.participants.includes(user?.id || "") ? "bg-gray-400 text-white cursor-not-allowed" : "bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed"}`}>
                                        {selectedGroupBuy.participants.includes(user?.id || "") ? "已参团" : selectedGroupBuy.status === "active" && selectedGroupBuy.currentParticipants < selectedGroupBuy.maxParticipants ? "立即参团" : "无法参团"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>}
                </section>
                {}
                <section className="mb-12">
                    <div
                        className="flex flex-col md:flex-row md:items-center justify-between mb-4">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">农产品实时价格
                                              </h2>
                            <p className="text-gray-500 dark:text-gray-400">天津地区农产品市场实时成交价格数据
                                              </p>
                        </div>
                        <div className="mt-2 md:mt-0">
                            <div
                                className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-2 inline-flex">
                                <span className="text-sm text-gray-500 dark:text-gray-400 mr-2">产品数量:</span>
                                <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">{filteredProducts.length}</span>
                            </div>
                        </div>
                    </div>
                    {}
                    <CategoryFilter
                        categories={categories}
                        selectedCategory={selectedCategory}
                        onSelectCategory={setSelectedCategory} />
                    {}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredProducts.map(product => <PriceCard
                            key={product.id}
                            data={product}
                            isSelected={selectedProduct?.id === product.id}
                            onClick={() => {
                                setSelectedProduct(product);
                                setHistoricalData(generateHistoricalData(product.name));
                            }} />)}
                    </div>
                    {}
                    {selectedProduct && historicalData.length > 0 && <PriceChart
                        data={historicalData}
                        productName={selectedProduct.name}
                        unit={selectedProduct.unit} />}
                </section>
                {}
                <section className="mb-12">
                    <div className="mb-4">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">北斗卫星定位运输路线规划
                                        </h2>
                        <p className="text-gray-500 dark:text-gray-400">基于北斗卫星定位系统，规划农产品最佳运输路线
                                        </p>
                    </div>
                    <RoutePlanner />
                </section>
                {}
                <section>
                    <div className="mb-4">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">农产品库存信息
                                        </h2>
                        <p className="text-gray-500 dark:text-gray-400">天津主要农产品库存情况和新鲜度
                                        </p>
                    </div>
                    <div
                        className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-750">
                                    <tr>
                                        <th
                                            scope="col"
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">产品名称
                                                                </th>
                                        <th
                                            scope="col"
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">库存数量
                                                                </th>
                                        <th
                                            scope="col"
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">存储地点
                                                                </th>
                                        <th
                                            scope="col"
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">新鲜度
                                                                </th>
                                        <th
                                            scope="col"
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">更新时间
                                                                </th>
                                    </tr>
                                </thead>
                                <tbody
                                    className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                    {inventoryData.map((inventory, index) => <tr
                                        key={inventory.id}
                                        className={index % 2 === 0 ? "bg-white dark:bg-gray-800" : "bg-gray-50 dark:bg-gray-750"}>
                                        <td
                                            className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                                            {inventory.productName}
                                        </td>
                                        <td
                                            className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                            {inventory.quantity} {inventory.unit}
                                        </td>
                                        <td
                                            className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                            {}天津{index % 5 === 0 ? "西青区" : index % 5 === 1 ? "北辰区" : index % 5 === 2 ? "东丽区" : index % 5 === 3 ? "津南区" : "武清区"}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                                                    <div
                                                        className={`h-2.5 rounded-full ${inventory.freshness > 90 ? "bg-green-500" : inventory.freshness > 70 ? "bg-yellow-500" : "bg-orange-500"}`}
                                                        style={{
                                                            width: `${inventory.freshness}%`
                                                        }}></div>
                                                </div>
                                                <span className="ml-2 text-sm text-gray-500 dark:text-gray-400">{inventory.freshness}%</span>
                                            </div>
                                        </td>
                                        <td
                                            className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                            {new Date(inventory.lastUpdated).toLocaleTimeString()}
                                        </td>
                                    </tr>)}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>
                {}
                <section id="cultural-products-section" className="mb-12">
                    <div className="mb-4">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">天津特色文创产品
                                          </h2>
                        <p className="text-gray-500 dark:text-gray-400">探索天津非物质文化遗产与特色文创
                                          </p>
                    </div>
                    <div
                        className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
                        <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {culturalProducts.map(product => <div
                                    key={product.id}
                                    className="bg-gray-50 dark:bg-gray-750 rounded-lg overflow-hidden transition-all duration-300 hover:shadow-lg">
                                    <div className="h-48 overflow-hidden">
                                        <img
                                            src={product.imageUrl}
                                            alt={product.name}
                                            className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                                            onError={e => {
                                                (e.target as HTMLImageElement).src = "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E5%A4%A9%E6%B4%A5%E7%89%B9%E8%89%B2%E6%96%87%E5%88%9B%E4%BA%A7%E5%93%81&sign=aef34e9b6e1bfe1db3d4403bea6c7d73";
                                            }} />
                                    </div>
                                    <div className="p-4">
                                        <div className="flex justify-between items-start">
                                            <h4 className="font-medium text-gray-900 dark:text-white">{product.name}</h4>
                                            <span
                                                className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs font-medium px-2.5 py-0.5 rounded-full">
                                                {product.category}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">{product.description}</p>
                                        <div className="flex justify-between items-center mt-4">
                                            <p className="text-lg font-bold text-red-600 dark:text-red-400">¥{product.price}</p>
                                            <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                                                <span className="mr-3">库存: {product.stock}</span>
                                                <span>销量: {product.sales}</span>
                                            </div>
                                        </div>
                                        <button
                                            className="w-full mt-4 py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">立即购买
                                                                    </button>
                                    </div>
                                </div>)}
                            </div>
                        </div>
                    </div>
                </section>
                {}
                <section id="activities-section" className="mb-12">
                    <div className="mb-4">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">天津特色活动
                                          </h2>
                        <p className="text-gray-500 dark:text-gray-400">体验天津乡村生活与文化
                                          </p>
                    </div>
                    <div
                        className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
                        <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {activities.map(activity => {
                                    const remainingSpots = activity.maxParticipants - activity.currentParticipants;
                                    const progressPercentage = activity.currentParticipants / activity.maxParticipants * 100;

                                    return (
                                        <div
                                            key={activity.id}
                                            className="bg-gray-50 dark:bg-gray-750 rounded-lg overflow-hidden transition-all duration-300 hover:shadow-lg">
                                            <div className="h-48 overflow-hidden relative">
                                                <img
                                                    src={activity.imageUrl}
                                                    alt={activity.name}
                                                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                                                    onError={e => {
                                                        (e.target as HTMLImageElement).src = "https://space.coze.cn/api/coze_space/gen_image?image_size=landscape_16_9&prompt=%E5%A4%A9%E6%B4%A5%E7%94%9F%E6%B4%BB%E4%BD%93%E9%AA%8C%E6%B4%BB%E5%8A%A8&sign=2beaa62f18695268c252e6eef0a419c9";
                                                    }} />
                                                <div
                                                    className="absolute top-3 right-3 bg-green-500 text-white text-xs font-medium px-2.5 py-0.5 rounded-full">
                                                    {activity.category}
                                                </div>
                                            </div>
                                            <div className="p-4">
                                                <h4 className="font-medium text-gray-900 dark:text-white text-lg">{activity.name}</h4>
                                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">{activity.description}</p>
                                                <div className="grid grid-cols-2 gap-3 mt-4">
                                                    <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-lg">
                                                        <p className="text-xs text-gray-500 dark:text-gray-400">活动时间</p>
                                                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                            {activity.startTime.toLocaleDateString("zh-CN")}
                                                        </p>
                                                    </div>
                                                    <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-lg">
                                                        <p className="text-xs text-gray-500 dark:text-gray-400">活动地点</p>
                                                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{activity.location}</p>
                                                    </div>
                                                </div>
                                                <div className="mt-4">
                                                    <div className="flex justify-between items-center mb-1">
                                                        <p className="text-sm text-gray-500 dark:text-gray-400">报名进度</p>
                                                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                            {activity.currentParticipants}/{activity.maxParticipants}人
                                                                                          </p>
                                                    </div>
                                                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                                                        <div
                                                            className="h-2.5 rounded-full bg-green-500"
                                                            style={{
                                                                width: `${progressPercentage}%`
                                                            }}></div>
                                                    </div>
                                                </div>
                                                <div className="flex justify-between items-center mt-4">
                                                    <p className="text-lg font-bold text-red-600 dark:text-red-400">¥{activity.price}</p>
                                                    <button
                                                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                                                        disabled={activity.status !== "active" || remainingSpots <= 0}>
                                                        {activity.status !== "active" ? "活动已结束" : remainingSpots <= 0 ? "名额已满" : "立即报名"}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </section>
            </main>
            {}
            <footer className="bg-white dark:bg-gray-800 shadow-inner py-6 mt-12">
                <div className="container mx-auto px-4">
                    <div className="flex flex-col md:flex-row justify-between items-center"><div className="mb-4 md:mb-0">
                               <div className="flex items-center space-x-2">
                       <div className="w-8 h-8 rounded-lg bg-green-600 text-white flex items-center justify-center">
                           <i className="fa-solid fa-seedling"></i>
                                    </div>
                                  <span className="text-gray-700 dark:text-gray-300 font-medium">天津农产品信息平台</span>
                              </div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">提供天津地区农产品实时价格、竞拍交易和运输路线规划服务
                                              </p>
                        </div>
                        <div className="flex space-x-6">
                            <a
                                href="#"
                                className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors">
                                <i className="fa-solid fa-circle-info"></i>
                                <span className="ml-1 text-sm">关于我们</span>
                            </a>
                            <a
                                href="#"
                                className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors">
                                <i className="fa-solid fa-question-circle"></i>
                                <span className="ml-1 text-sm">帮助中心</span>
                            </a>
                            <a
                                href="#"
                                className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors">
                                <i className="fa-solid fa-envelope"></i>
                                <span className="ml-1 text-sm">联系我们</span>
                            </a>
                        </div>
                    </div>
                    <div
                        className="border-t border-gray-200 dark:border-gray-700 mt-6 pt-6 text-center text-sm text-gray-500 dark:text-gray-400">© {new Date().getFullYear()}天津农产品信息平台 版权所有
                                  </div>
                </div>
            </footer>
            {}
            {showChat && <div
                className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                <div
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
                    {}
                    <div
                        className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">消息中心</h3>
                        <button
                            onClick={() => setShowChat(false)}
                            className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300">
                            <i className="fa-solid fa-times"></i>
                        </button>
                    </div>
                    <div className="flex flex-1 overflow-hidden">
                        {}
                        <div
                            className="w-1/3 border-r border-gray-200 dark:border-gray-700 overflow-y-auto">
                            <div className="p-4 bg-gray-50 dark:bg-gray-750">
                                <div className="relative">
                                    <input
                                        type="text"
                                        placeholder="搜索消息..."
                                        className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
                                    <i
                                        className="fa-solid fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                                </div>
                            </div>
                            <div className="space-y-1">
                                {conversations.map(conversation => {
                                    const participant = getConversationParticipant(conversation);
                                    const isSelected = conversation.id === selectedConversation;

                                    return (
                                        <div
                                            key={conversation.id}
                                            className={`p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors ${isSelected ? "bg-blue-50 dark:bg-blue-900/20" : ""}`}
                                            onClick={() => setSelectedConversation(conversation.id)}>
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center space-x-3">
                                                    <div
                                                        className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                                                        {participant?.avatar ? <img
                                                            src={participant.avatar}
                                                            alt={participant.name}
                                                            className="w-full h-full object-cover rounded-full" /> : <i className="fa-solid fa-user text-gray-400"></i>}
                                                    </div>
                                                    <div>
                                                        <h4 className="font-medium text-gray-900 dark:text-white">{participant?.name}</h4>
                                                        <p
                                                            className="text-sm text-gray-500 dark:text-gray-400 truncate max-w-[120px]">
                                                            {conversation.lastMessage?.content || "暂无消息"}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                                        {conversation.lastMessage && new Date(conversation.lastMessage.timestamp).toLocaleTimeString()}
                                                    </p>
                                                    {conversation.unreadCount > 0 && <span
                                                        className="inline-flex items-center justify-center w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full mt-1">
                                                        {conversation.unreadCount}
                                                    </span>}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                        {}
                        <div className="w-2/3 flex flex-col">
                            {selectedConversation ? <>
                                {}
                                <div
                                    className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center space-x-3">
                                    <div
                                        className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                                        {getConversationParticipant(
                                            conversations.find(c => c.id === selectedConversation) || mockConversations[0]
                                        )?.avatar ? <img
                                            src={getConversationParticipant(
                                                conversations.find(c => c.id === selectedConversation) || mockConversations[0]
                                            )?.avatar}
                                            alt={getConversationParticipant(
                                                conversations.find(c => c.id === selectedConversation) || mockConversations[0]
                                            )?.name}
                                            className="w-full h-full object-cover rounded-full" /> : <i className="fa-solid fa-user text-gray-400"></i>}
                                    </div>
                                    <div>
                                        <h4 className="font-medium text-gray-900 dark:text-white">
                                            {getConversationParticipant(
                                                conversations.find(c => c.id === selectedConversation) || mockConversations[0]
                                            )?.name}
                                        </h4>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">在线</p>
                                    </div>
                                </div>
                                {}
                                <div className="flex-1 overflow-y-auto p-4 bg-gray-50 dark:bg-gray-900">
                                    <div className="space-y-4">
                                        {(messages[selectedConversation] || []).map(message => {
                                            const isOwnMessage = message.senderId === user?.id;

                                            return (
                                                <div
                                                    key={message.id}
                                                    className={`flex ${isOwnMessage ? "justify-end" : "justify-start"}`}>
                                                    <div className={`max-w-[70%] ${isOwnMessage ? "order-2" : "order-1"}`}>
                                                        <div
                                                            className={`p-3 rounded-lg ${isOwnMessage ? "bg-blue-600 text-white rounded-br-none" : "bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-bl-none"}`}>
                                                            <p>{message.content}</p>
                                                        </div>
                                                        <p
                                                            className={`text-xs mt-1 ${isOwnMessage ? "text-right text-blue-400" : "text-left text-gray-500 dark:text-gray-400"}`}>
                                                            {new Date(message.timestamp).toLocaleTimeString()}
                                                        </p>
                                                    </div>
                                                    {!isOwnMessage && <div
                                                        className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex-shrink-0 mr-2 flex items-center justify-center order-0">
                                                        {mockUsers.find(u => u.id === message.senderId)?.avatar ? <img
                                                            src={mockUsers.find(u => u.id === message.senderId)?.avatar}
                                                            alt={mockUsers.find(u => u.id === message.senderId)?.name}
                                                            className="w-full h-full object-cover rounded-full" /> : <i className="fa-solid fa-user text-xs text-gray-400"></i>}
                                                    </div>}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                                {}
                                <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                                    <div className="flex items-center space-x-2">
                                        <input
                                            type="text"
                                            value={newMessage}
                                            onChange={e => setNewMessage(e.target.value)}
                                            onKeyDown={e => e.key === "Enter" && handleSendMessage()}
                                            placeholder="输入消息..."
                                            className="flex-1 px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
                                        <button
                                            onClick={handleSendMessage}
                                            disabled={!newMessage.trim()}
                                            className={`p-2 rounded-lg transition-all ${newMessage.trim() ? "bg-blue-600 text-white hover:bg-blue-700" : "bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed"}`}>
                                            <i className="fa-solid fa-paper-plane"></i>
                                        </button>
                                    </div>
                                </div>
                            </> : <div className="flex-1 flex items-center justify-center">
                                <p className="text-gray-500 dark:text-gray-400">请选择一个会话</p>
                            </div>}
                        </div>
                    </div>
                </div>
            </div>}
        </div>
    );
};

const ShipmentTracker: React.FC = () => {
    const [shipments, setShipments] = useState<Shipment[]>([]);
    const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);

    const {
        user
    } = useContext(AuthContext);

    useEffect(() => {
        const mockShipments = generateShipments(user?.id || "");
        setShipments(mockShipments);
        setSelectedShipment(mockShipments[0] || null);
    }, [user]);

    const getShipmentStatusStyle = (status: ShipmentStatus) => {
        switch (status) {
        case "pending":
            return {
                bg: "bg-yellow-100 dark:bg-yellow-900",
                text: "text-yellow-800 dark:text-yellow-200",
                label: "待发货"
            };
        case "in_transit":
            return {
                bg: "bg-blue-100 dark:bg-blue-900",
                text: "text-blue-800 dark:text-blue-200",
                label: "运输中"
            };
        case "delivered":
            return {
                bg: "bg-green-100 dark:bg-green-900",
                text: "text-green-800 dark:text-green-200",
                label: "已送达"
            };
        case "delayed":
            return {
                bg: "bg-red-100 dark:bg-red-900",
                text: "text-red-800 dark:text-red-200",
                label: "已延迟"
            };
        default:
            return {
                bg: "bg-gray-100 dark:bg-gray-700",
                text: "text-gray-800 dark:text-gray-200",
                label: "未知"
            };
        }
    };

    const renderSimpleMap = () => {
        if (!selectedShipment)
            return null;

        return (
            <div
                className="relative bg-gray-100 dark:bg-gray-700 rounded-lg h-64 mb-4 overflow-hidden">
                {}
                <div className="absolute inset-0 grid grid-cols-8 grid-rows-8">
                    {Array.from({
                        length: 64
                    }).map(
                        (_, i) => <div key={i} className="border border-gray-200 dark:border-gray-600" />
                    )}
                </div>
                {}
                <div
                    className="absolute"
                    style={{
                        top: "20%",
                        left: "20%",
                        transform: "translate(-50%, -50%)"
                    }}>
                    <div
                        className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">起</div>
                    <div className="mt-1 text-xs text-center whitespace-nowrap">{selectedShipment.startLocation}</div>
                </div>
                <div
                    className="absolute"
                    style={{
                        top: "80%",
                        left: "80%",
                        transform: "translate(-50%, -50%)"
                    }}>
                    <div
                        className={`w-6 h-6 ${selectedShipment.status === "delivered" ? "bg-green-500" : "bg-red-500"} rounded-full flex items-center justify-center text-white font-bold`}>终</div>
                    <div className="mt-1 text-xs text-center whitespace-nowrap">{selectedShipment.endLocation}</div>
                </div>
                {}
                <svg className="absolute inset-0 w-full h-full">
                    <path
                        d="M 60,20 C 100,40 180,30 220,80 C 240,120 260,160 280,200"
                        fill="none"
                        stroke={selectedShipment.status === "delivered" ? "#10b981" : "#3b82f6"}
                        strokeWidth={2}
                        strokeDasharray="5,5" />
                </svg>
                {}
                {selectedShipment.status === "in_transit" && <div
                    className="absolute"
                    style={{
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)"
                    }}>
                    <div
                        className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white">
                        <i className="fa-solid fa-truck"></i>
                    </div>
                    <div
                        className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-blue-500 text-white text-xs px-2 py-1 rounded whitespace-nowrap">当前位置
                                    </div>
                </div>}
            </div>
        );
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-5 mt-6">
            <div className="flex flex-col md:flex-row gap-6">
                {}
                <div className="md:w-1/3">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">我的货物运输</h3>
                    <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                        {shipments.map(shipment => {
                            const statusStyle = getShipmentStatusStyle(shipment.status);
                            const isSelected = selectedShipment?.id === shipment.id;

                            return (
                                <div
                                    key={shipment.id}
                                    className={cn("bg-gray-50 dark:bg-gray-750 p-3 rounded-lg cursor-pointer transition-all",
                                        isSelected && "border-2 border-blue-500 dark:border-blue-400 bg-blue-50 dark:bg-blue-900/20"
                                    )}
                                    onClick={() => setSelectedShipment(shipment)}>
                                    <div className="flex justify-between items-start mb-2">
                                        <h4 className="font-medium text-gray-900 dark:text-white">{shipment.productName}</h4>
                                        <span
                                            className={`${statusStyle.bg} ${statusStyle.text}text-xs font-medium px-2.5 py-0.5 rounded-full`}>
                                            {statusStyle.label}
                                        </span>
                                    </div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                                        {shipment.startLocation}→ {shipment.endLocation}
                                    </div>
                                    <div className="flex justify-between text-xs">
                                        <span className="text-gray-500 dark:text-gray-400">数量: {shipment.quantity} {shipment.unit}
                                        </span>
                                        <span className="text-gray-500 dark:text-gray-400">运单号: {shipment.trackingNumber}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
                {}
                <div className="md:w-2/3">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">货物详情</h3>
                    {selectedShipment ? <>
                        {}
                        {renderSimpleMap()}
                        {}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                <p className="text-xs text-gray-500 dark:text-gray-400">货物名称</p>
                                <p className="text-base font-semibold text-gray-900 dark:text-white">{selectedShipment.productName}</p>
                            </div>
                            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                <p className="text-xs text-gray-500 dark:text-gray-400">货物数量</p>
                                <p className="text-base font-semibold text-gray-900 dark:text-white">{selectedShipment.quantity} {selectedShipment.unit}</p>
                            </div>
                            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                <p className="text-xs text-gray-500 dark:text-gray-400">运单号</p>
                                <p className="text-base font-semibold text-gray-900 dark:text-white">{selectedShipment.trackingNumber}</p>
                            </div>
                            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                <p className="text-xs text-gray-500 dark:text-gray-400">运输状态</p>
                                <p className="text-base font-semibold">
                                    <span
                                        className={`${getShipmentStatusStyle(selectedShipment.status).bg} ${getShipmentStatusStyle(selectedShipment.status).text} inline-flex text-xs font-medium px-2.5 py-0.5 rounded-full`}>
                                        {getShipmentStatusStyle(selectedShipment.status).label}
                                    </span>
                                </p>
                            </div>
                        </div>
                        {}
                        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg mb-6">
                            <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">运输信息</h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">物流公司</p>
                                    <p className="text-sm font-medium text-gray-900 dark:text-white">{selectedShipment.carrier}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">司机姓名</p>
                                    <p className="text-sm font-medium text-gray-900 dark:text-white">{selectedShipment.driverName}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">车牌号</p>
                                    <p className="text-sm font-medium text-gray-900 dark:text-white">{selectedShipment.vehicleNumber}</p>
                                </div>
                            </div>
                        </div>
                        {}
                        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg mb-6">
                            <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">时间信息</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">发货时间</p>
                                    <p className="text-sm font-medium text-gray-900 dark:text-white">{selectedShipment.startTime.toLocaleString("zh-CN")}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">预计送达</p>
                                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                                        {selectedShipment.estimatedDeliveryTime ? selectedShipment.estimatedDeliveryTime.toLocaleString("zh-CN") : "未确定"}
                                    </p>
                                </div>
                                {selectedShipment.actualDeliveryTime && <div className="md:col-span-2">
                                    <p className="text-xs text-gray-500 dark:text-gray-400">实际送达</p>
                                    <p className="text-sm font-medium text-green-600 dark:text-green-400">{selectedShipment.actualDeliveryTime.toLocaleString("zh-CN")}</p>
                                </div>}
                            </div>
                        </div>
                        {}
                        <div>
                            <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">运输轨迹</h4>
                            <div className="space-y-4">
                                {selectedShipment.trackingPoints.map((point, index) => {
                                    const isLast = index === selectedShipment.trackingPoints.length - 1;

                                    return (
                                        <div key={point.id} className="flex">
                                            <div className="mr-4 flex flex-col items-center">
                                                <div
                                                    className={`w-3 h-3 rounded-full ${isLast ? "bg-green-500" : "bg-blue-500"}`}></div>
                                                {!isLast && <div className="w-0.5 h-full bg-blue-200 dark:bg-blue-700 mt-1"></div>}
                                            </div>
                                            <div className="flex-1 pb-6">
                                                <p className="text-sm font-medium text-gray-900 dark:text-white">{point.location}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{point.timestamp.toLocaleString("zh-CN")}</p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </> : <div className="flex flex-col items-center justify-center h-96">
                        <i className="fa-solid fa-truck-fast text-gray-400 text-4xl mb-4"></i>
                        <p className="text-gray-500 dark:text-gray-400">请选择一个货物查看详情</p>
                    </div>}
                </div>
            </div>
        </div>
    );
};

const TianjinCulturalProducts: React.FC = () => {
    const culturalProducts = generateTianjinCulturalProducts();

    return (
        <div
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">天津特色文创产品</h3>
                <p className="text-gray-500 dark:text-gray-400 mt-1">探索天津非物质文化遗产与特色文创</p>
            </div>
            <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {culturalProducts.map(product => <div
                        key={product.id}
                        className="bg-gray-50 dark:bg-gray-750 rounded-lg overflow-hidden transition-all duration-300 hover:shadow-lg">
                        <div className="h-48 overflow-hidden">
                            <img
                                src={product.imageUrl}
                                alt={product.name}
                                className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                                onError={e => {
                                    (e.target as HTMLImageElement).src = "https://space.coze.cn/api/coze_space/gen_image?image_size=square_hd&prompt=%E5%A4%A9%E6%B4%A5%E7%89%B9%E8%89%B2%E6%96%87%E5%88%9B%E4%BA%A7%E5%93%81&sign=aef34e9b6e1bfe1db3d4403bea6c7d73";
                                }} />
                        </div>
                        <div className="p-4">
                            <div className="flex justify-between items-start">
                                <h4 className="font-medium text-gray-900 dark:text-white">{product.name}</h4>
                                <span
                                    className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs font-medium px-2.5 py-0.5 rounded-full">
                                    {product.category}
                                </span>
                            </div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">{product.description}</p>
                            <div className="flex justify-between items-center mt-4">
                                <p className="text-lg font-bold text-red-600 dark:text-red-400">¥{product.price}</p>
                                <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                                    <span className="mr-3">库存: {product.stock}</span>
                                    <span>销量: {product.sales}</span>
                                </div>
                            </div>
                            <button
                                className="w-full mt-4 py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">立即购买
                                                </button>
                        </div>
                    </div>)}
                </div>
            </div>
        </div>
    );
};

const TianjinActivities: React.FC = () => {
    const activities = generateActivities();

    return (
        <div
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">天津特色活动</h3>
                <p className="text-gray-500 dark:text-gray-400 mt-1">体验天津乡村生活与文化</p>
            </div>
            <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {activities.map(activity => {
                        const remainingSpots = activity.maxParticipants - activity.currentParticipants;
                        const progressPercentage = activity.currentParticipants / activity.maxParticipants * 100;

                        return (
                            <div
                                key={activity.id}
                                className="bg-gray-50 dark:bg-gray-750 rounded-lg overflow-hidden transition-all duration-300 hover:shadow-lg">
                                <div className="h-48 overflow-hidden relative">
                                    <img
                                        src={activity.imageUrl}
                                        alt={activity.name}
                                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                                        onError={e => {
                                            (e.target as HTMLImageElement).src = "https://space.coze.cn/api/coze_space/gen_image?image_size=landscape_16_9&prompt=%E5%A4%A9%E6%B4%A5%E7%94%9F%E6%B4%BB%E4%BD%93%E9%AA%8C%E6%B4%BB%E5%8A%A8&sign=2beaa62f18695268c252e6eef0a419c9";
                                        }} />
                                    <div
                                        className="absolute top-3 right-3 bg-green-500 text-white text-xs font-medium px-2.5 py-0.5 rounded-full">
                                        {activity.category}
                                    </div>
                                </div>
                                <div className="p-4">
                                    <h4 className="font-medium text-gray-900 dark:text-white text-lg">{activity.name}</h4>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">{activity.description}</p>
                                    <div className="grid grid-cols-2 gap-3 mt-4">
                                        <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-lg">
                                            <p className="text-xs text-gray-500 dark:text-gray-400">活动时间</p>
                                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                {activity.startTime.toLocaleDateString("zh-CN")}
                                            </p>
                                        </div>
                                        <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-lg">
                                            <p className="text-xs text-gray-500 dark:text-gray-400">活动地点</p>
                                            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{activity.location}</p>
                                        </div>
                                    </div>
                                    <div className="mt-4">
                                        <div className="flex justify-between items-center mb-1">
                                            <p className="text-sm text-gray-500 dark:text-gray-400">报名进度</p>
                                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                {activity.currentParticipants}/{activity.maxParticipants}人
                                                                      </p>
                                        </div>
                                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                                            <div
                                                className="h-2.5 rounded-full bg-green-500"
                                                style={{
                                                    width: `${progressPercentage}%`
                                                }}></div>
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-center mt-4">
                                        <p className="text-lg font-bold text-red-600 dark:text-red-400">¥{activity.price}</p>
                                        <button
                                            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                                            disabled={activity.status !== "active" || remainingSpots <= 0}>
                                            {activity.status !== "active" ? "活动已结束" : remainingSpots <= 0 ? "名额已满" : "立即报名"}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default BuyerDashboard;