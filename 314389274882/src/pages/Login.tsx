import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "@/contexts/authContext";
import { UserRole } from "@/types/agriculture";
import { useTheme } from "@/hooks/useTheme";

const Login: React.FC = () => {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [role, setRole] = useState<UserRole>(UserRole.BUYER);
    const [isRegistering, setIsRegistering] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const {
        login,
        register
    } = useContext(AuthContext);

    const navigate = useNavigate();

    const {
        theme,
        toggleTheme
    } = useTheme();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (isRegistering && role === UserRole.ADMIN) {
            alert("管理员账户不允许注册");
            return;
        }

        if (isRegistering) {
            if (!username || !password || !name) {
                alert("请填写完整信息");
                return;
            }

            setIsLoading(true);

            setTimeout(() => {
                const success = register(username, password, role, name);
                setIsLoading(false);

                if (success) {
                    navigate("/");
                }
            }, 800);
        } else {
            if (!username || !password) {
                alert("请输入用户名和密码");
                return;
            }

            setIsLoading(true);

            setTimeout(() => {
                let success = login(username, password, role);

                if (!success) {
                    success = login(username, password);
                }

                setIsLoading(false);

                if (success) {
                    navigate("/");
                }
            }, 800);
        }
    };

    const mockCredentials = [{
        username: "farmer1",
        password: "password123",
        role: UserRole.FARMER,
        desc: "农户账户"
    }, {
        username: "farmer2",
        password: "password123",
        role: UserRole.FARMER,
        desc: "农户账户"
    }, {
        username: "buyer1",
        password: "password123",
        role: UserRole.BUYER,
        desc: "客户账户"
    }, {
        username: "buyer2",
        password: "password123",
        role: UserRole.BUYER,
        desc: "客户账户"
    }, {
        username: "admin",
        password: "admin123",
        role: UserRole.ADMIN,
        desc: "管理员账户"
    }];

    const fillCredentials = (user: typeof mockCredentials[0]) => {
        setUsername(user.username);
        setPassword(user.password);
        setRole(user.role);
    };

    return (
        <div className={`min-h-screen flex items-center justify-center p-4 ${theme}`}>
            <div
                className="w-full max-w-md bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
                <div className="flex justify-end p-4">
                    <button
                        onClick={toggleTheme}
                        className="p-2 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                        aria-label="Toggle theme">
                        {theme === "light" ? <i className="fa-solid fa-moon"></i> : <i className="fa-solid fa-sun"></i>}
                    </button>
                </div>
                <div className="px-6 py-8">
                    <div className="text-center">
                           <div className="flex justify-center mb-6">
                             <div
                                    className="w-20 h-20 flex items-center justify-center">
                                       <img src="https://lf-code-agent.coze.cn/obj/x-ai-cn/314389274882/attachment/37abbc61507b0_透明图_20251018213452.png" alt="天津农产品信息平台" className="w-full h-full object-contain" />
                                 </div>
                          </div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                            {isRegistering ? "注册账号" : "登录"}
                        </h2>
                        <p className="text-gray-500 dark:text-gray-400 mb-6">
                            {isRegistering ? "加入我们的农产品平台" : "欢迎回到农产品平台"}
                        </p>
                    </div>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {}
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">用户类型
                                              </label>
                            <div className="flex flex-wrap gap-4">
                                <label className="inline-flex items-center cursor-pointer">
                                    <input
                                        type="radio"
                                        name="role"
                                        value={UserRole.BUYER}
                                        checked={role === UserRole.BUYER}
                                        onChange={() => setRole(UserRole.BUYER)}
                                        className="form-radio h-4 w-4 text-blue-600 dark:text-blue-400" />
                                    <span className="ml-2 text-gray-700 dark:text-gray-300">客户</span>
                                </label>
                                <label className="inline-flex items-center cursor-pointer">
                                    <input
                                        type="radio"
                                        name="role"
                                        value={UserRole.FARMER}
                                        checked={role === UserRole.FARMER}
                                        onChange={() => setRole(UserRole.FARMER)}
                                        className="form-radio h-4 w-4 text-green-600 dark:text-green-400" />
                                    <span className="ml-2 text-gray-700 dark:text-gray-300">农户</span>
                                </label>
                            </div>
                        </div>
                        {}
                        <div>
                            <label
                                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">用户名
                                              </label>
                            <input
                                type="text"
                                value={username}
                                onChange={e => setUsername(e.target.value)}
                                className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                placeholder="请输入用户名"
                                disabled={isLoading} />
                        </div>
                        {}
                        <div>
                            <label
                                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">密码
                                              </label>
                            <input
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                placeholder="请输入密码"
                                disabled={isLoading} />
                        </div>
                        {}
                        {isRegistering && <div>
                            <label
                                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">姓名
                                                </label>
                            <input
                                type="text"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                placeholder="请输入您的真实姓名"
                                disabled={isLoading} />
                        </div>}
                        {}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-all flex items-center justify-center">
                            {isLoading ? <>
                                <i className="fa-solid fa-spinner fa-spin mr-2"></i>
                                {isRegistering ? "注册中..." : "登录中..."}
                            </> : <>
                                {isRegistering ? "注册" : "登录"}
                            </>}
                        </button>
                        {}
                        <div className="text-center mt-4">
                            <button
                                type="button"
                                onClick={() => setIsRegistering(!isRegistering)}
                                className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 text-sm font-medium">
                                {isRegistering ? "已有账号？立即登录" : "没有账号？立即注册"}
                            </button>
                        </div>
                    </form>
                    {}
                    <div className="mt-8">
                        <p className="text-sm text-gray-500 dark:text-gray-400 text-center mb-4">快速登录体验（模拟数据）
                                        </p>
                        <div className="grid grid-cols-2 gap-3">
                            {mockCredentials.map((user, index) => <button
                                key={index}
                                onClick={() => fillCredentials(user)}
                                className="py-2 px-3 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                                {user.username}({user.desc})
                                                  </button>)}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;