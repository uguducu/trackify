import { type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Database, Sun, Moon } from 'lucide-react';
import { authService } from '../services/authService';
import { useTheme } from '../contexts/ThemeContext';

interface LayoutProps {
    children: ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
    const navigate = useNavigate();
    const username = authService.getUsername();
    const { theme, toggleTheme } = useTheme();

    const handleLogout = () => {
        authService.logout();
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
            {/* Header */}
            <header className="bg-white dark:bg-gray-900 border-b border-primary-200 dark:border-primary-800 sticky top-0 z-40 transition-colors duration-300">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center gap-3">
                            <div className="bg-accent-600 dark:bg-accent-500 p-2 rounded-lg">
                                <Database className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-primary-900 dark:text-primary-100">Log Monitoring</h1>
                                <p className="text-xs text-primary-600 dark:text-primary-400">Enterprise Log Viewer</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 sm:gap-4">
                            <button
                                onClick={toggleTheme}
                                className="p-2 text-primary-700 dark:text-primary-200 hover:bg-primary-100 dark:hover:bg-primary-800 rounded-lg transition-all duration-200"
                                aria-label={theme === 'dark' ? 'Aydınlık temaya geç' : 'Karanlık temaya geç'}
                            >
                                {theme === 'dark' ? (
                                    <Sun className="w-5 h-5" />
                                ) : (
                                    <Moon className="w-5 h-5" />
                                )}
                            </button>
                            <div className="text-sm text-primary-700 dark:text-primary-200 hidden sm:block">
                                <span className="font-medium">{username}</span>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 px-3 sm:px-4 py-2 text-sm text-primary-700 dark:text-primary-200 hover:bg-primary-100 dark:hover:bg-primary-800 rounded-lg transition-colors"
                            >
                                <LogOut className="w-4 h-4" />
                                <span className="hidden sm:inline">Logout</span>
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {children}
            </main>
        </div>
    );
};
