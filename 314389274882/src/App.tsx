import { Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import FarmerDashboard from "@/pages/FarmerDashboard";
import BuyerDashboard from "@/pages/BuyerDashboard";
import { useState, useEffect } from "react";
import { AuthContext } from '@/contexts/authContext';
import { User, UserRole } from "@/types/agriculture";
import { mockUsers, getUserFromLocalStorage, saveUserToLocalStorage } from "@/mocks/agricultureData";
import AdminDashboard from "@/pages/AdminDashboard";
import { toast } from "sonner";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  // 组件加载时从localStorage读取用户信息
  useEffect(() => {
    const savedUser = getUserFromLocalStorage();
    if (savedUser) {
      setUser(savedUser);
      setIsAuthenticated(true);
    }
  }, []);

  // 用户登录 - 支持自动识别管理员账号
  const login = (username: string, password: string, role?: UserRole): boolean => {
    // 如果提供了角色，则按角色查找用户
    if (role) {
      const foundUser = mockUsers.find(
        u => u.username === username && u.password === password && u.role === role
      );
      
      if (foundUser) {
        setUser(foundUser);
        setIsAuthenticated(true);
        saveUserToLocalStorage(foundUser);
        toast.success(`欢迎，${foundUser.name}!`);
        return true;
      }
    } else {
      // 如果没有提供角色，则自动识别用户角色
      const foundUser = mockUsers.find(
        u => u.username === username && u.password === password
      );
      
      if (foundUser) {
        setUser(foundUser);
        setIsAuthenticated(true);
        saveUserToLocalStorage(foundUser);
        toast.success(`欢迎，${foundUser.name}!`);
        return true;
      }
    }
    
    toast.error("用户名、密码不正确");
    return false;
  };

  // 用户注册
  const register = (username: string, password: string, role: UserRole, name: string): boolean => {
    // 检查用户名是否已存在
    const existingUser = mockUsers.find(u => u.username === username);
    
    if (existingUser) {
      toast.error("用户名已存在");
      return false;
    }
    
    // 创建新用户
    const newUser: User = {
      id: `user-${Date.now()}`,
      username,
      password,
      role,
      name,
    };
    
    // 添加到模拟用户列表
    mockUsers.push(newUser);
    
    // 自动登录新用户
    setUser(newUser);
    setIsAuthenticated(true);
    saveUserToLocalStorage(newUser);
    
    toast.success("注册成功，欢迎使用!");
    return true;
  };

  // 用户登出
  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    saveUserToLocalStorage(null);
    toast.success("已成功登出");
  };

  return (
    <AuthContext.Provider
      value={{ 
        isAuthenticated, 
        user, 
        login, 
        register, 
        logout,
        setUser
      }}
    >
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={
          isAuthenticated ? 
            (user?.role === UserRole.FARMER ? <FarmerDashboard /> : 
             user?.role === UserRole.BUYER ? <BuyerDashboard /> : 
             <AdminDashboard />) : 
            <Login />
        } />
        <Route path="/farmer" element={isAuthenticated && user?.role === UserRole.FARMER ? <FarmerDashboard /> : <Login />} />
        <Route path="/buyer" element={isAuthenticated && user?.role === UserRole.BUYER ? <BuyerDashboard /> : <Login />} />
        <Route path="/admin" element={isAuthenticated && user?.role === UserRole.ADMIN ? <AdminDashboard /> : <Login />} />
        <Route path="/other" element={<div className="text-center text-xl">Other Page - Coming Soon</div>} />
      </Routes>
    </AuthContext.Provider>
  );
}
