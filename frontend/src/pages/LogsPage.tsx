import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, ChevronLeft, ChevronRight, X, Clock, AlertCircle, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { logService } from '../services/logService';
import type { LogEntry, LogQueryRequest, LogLevel } from '../types';

export const LogsPage = () => {
    const { logSourceId, collectionName } = useParams<{ logSourceId: string; collectionName: string }>();
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [loading, setLoading] = useState(false);
    const [totalCount, setTotalCount] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize] = useState(50);
    const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null);
    const navigate = useNavigate();

    // Filters
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [selectedLevels, setSelectedLevels] = useState<LogLevel[]>([]);
    const [searchText, setSearchText] = useState('');
    const [sortField, setSortField] = useState<'timestamp' | 'technology' | 'duration'>('timestamp');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

    useEffect(() => {
        if (logSourceId && collectionName) {
            loadLogs(currentPage);
        }
    }, [logSourceId, collectionName, currentPage, sortField, sortOrder]);

    const loadLogs = async (page = currentPage) => {
        setLoading(true);
        try {
            const request: LogQueryRequest = {
                pageNumber: page,
                pageSize,
                startDate: startDate || undefined,
                endDate: endDate || undefined,
                levels: selectedLevels.length > 0 ? selectedLevels : undefined,
                text: searchText || undefined,
                sortField,
                sortOrder,
            };

            const result = await logService.queryLogs(logSourceId!, collectionName!, request);
            setLogs(result.items);
            setTotalCount(result.totalCount);
        } catch (error) {
            console.error('Failed to load logs:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = () => {
        if (currentPage !== 1) {
            setCurrentPage(1);
        } else {
            loadLogs(1);
        }
    };

    const getLevelColor = (level?: string) => {
        switch (level?.toUpperCase()) {
            case 'ERROR':
            case 'FATAL':
                return 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800';
            case 'WARN':
                return 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-800';
            case 'INFO':
                return 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800';
            case 'DEBUG':
                return 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700';
            default:
                return 'bg-primary-100 text-primary-800 border-primary-200 dark:bg-primary-900/30 dark:text-primary-300 dark:border-primary-800';
        }
    };

    const totalPages = Math.ceil(totalCount / pageSize);

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate(`/sources/${logSourceId}/collections`)}
                    className="p-2 hover:bg-primary-100 dark:hover:bg-primary-800 rounded-lg transition-colors text-primary-600 dark:text-primary-400"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                    <h1 className="text-3xl font-bold text-primary-900 dark:text-primary-100">{collectionName}</h1>
                    <p className="text-primary-600 dark:text-primary-400 mt-1">
                        {totalCount.toLocaleString()} total logs
                    </p>
                </div>
            </div>

            {/* Filters */}
            <div className="card space-y-5">
                <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-primary-900 dark:text-primary-100 flex items-center gap-2">
                        <Search className="w-4 h-4" />
                        Filtreler
                    </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-primary-700 dark:text-primary-200 mb-2">
                            Başlangıç Tarihi
                        </label>
                        <input
                            type="datetime-local"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="input-field"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-primary-700 dark:text-primary-200 mb-2">
                            Bitiş Tarihi
                        </label>
                        <input
                            type="datetime-local"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="input-field"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-primary-700 dark:text-primary-200 mb-2">
                            Metin Arama
                        </label>
                        <div className="relative">
                            <input
                                type="text"
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleSearch();
                                    }
                                }}
                                placeholder="Mesaj, başlık veya detaylarda ara..."
                                className="input-field pl-10"
                            />
                            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-primary-400" />
                        </div>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-primary-700 dark:text-primary-200 mb-2">
                        Log Seviyeleri
                    </label>
                    <div className="flex gap-2 flex-wrap">
                        {['DEBUG', 'INFO', 'WARN', 'ERROR', 'FATAL'].map((level) => (
                            <button
                                key={level}
                                onClick={() => {
                                    const levelEnum = level as LogLevel;
                                    setSelectedLevels(prev =>
                                        prev.includes(levelEnum)
                                            ? prev.filter(l => l !== levelEnum)
                                            : [...prev, levelEnum]
                                    );
                                    setCurrentPage(1);
                                }}
                                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors border ${selectedLevels.includes(level as LogLevel)
                                        ? 'bg-accent-600 text-white border-accent-600 shadow-sm'
                                        : 'bg-white dark:bg-primary-800 text-primary-700 dark:text-primary-300 border-primary-200 dark:border-primary-700 hover:bg-primary-50 dark:hover:bg-primary-700'
                                    }`}
                            >
                                {level}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end pt-2 border-t border-primary-100 dark:border-primary-800">
                    <div>
                        <label className="block text-sm font-medium text-primary-700 dark:text-primary-200 mb-2">
                            Sıralama
                        </label>
                        <div className="flex gap-2">
                            <select
                                value={sortField}
                                onChange={(e) => {
                                    const value = e.target.value as 'timestamp' | 'technology' | 'duration';
                                    setSortField(value);
                                    setCurrentPage(1);
                                }}
                                className="input-field flex-1"
                            >
                                <option value="timestamp">Tarih</option>
                                <option value="technology">Teknoloji</option>
                                <option value="duration">Süre</option>
                            </select>
                            <select
                                value={sortOrder}
                                onChange={(e) => {
                                    const value = e.target.value as 'asc' | 'desc';
                                    setSortOrder(value);
                                    setCurrentPage(1);
                                }}
                                className="input-field w-32"
                            >
                                <option value="desc">Azalan</option>
                                <option value="asc">Artan</option>
                            </select>
                        </div>
                    </div>
                    <div className="md:col-start-3 flex justify-end">
                        <button
                            type="button"
                            onClick={handleSearch}
                            className="btn-primary flex items-center justify-center gap-2 w-full md:w-auto"
                            disabled={loading}
                        >
                            <Search className="w-4 h-4" />
                            {loading ? 'Aranıyor...' : 'Filtreleri Uygula'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Results */}
            <div className="card overflow-hidden p-0">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-primary-50 dark:bg-primary-900/60 border-b border-primary-200 dark:border-primary-800">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-primary-600 dark:text-primary-300 uppercase tracking-wider">
                                    Zaman / Seviye
                                </th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-primary-600 dark:text-primary-300 uppercase tracking-wider">
                                    Mesaj / Detay
                                </th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-primary-600 dark:text-primary-300 uppercase tracking-wider w-48">
                                    Metadata
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-primary-100 dark:divide-primary-800">
                            {logs.length === 0 ? (
                                <tr>
                                    <td colSpan={3} className="px-6 py-12 text-center text-primary-500 dark:text-primary-400">
                                        <div className="flex flex-col items-center justify-center">
                                            <AlertCircle className="w-12 h-12 mb-3 opacity-50" />
                                            <p className="text-lg font-medium">{loading ? 'Yükleniyor...' : 'Kayıt bulunamadı'}</p>
                                            <p className="text-sm mt-1">Filtrelerinizi kontrol edip tekrar deneyin.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                logs.map((log) => (
                                    <tr
                                        key={log.id}
                                        onClick={() => setSelectedLog(log)}
                                        className="group hover:bg-primary-50 dark:hover:bg-primary-800/50 cursor-pointer transition-colors"
                                    >
                                        <td className="px-6 py-4 align-top">
                                            <div className="flex flex-col gap-2">
                                                <div className="flex items-center gap-2 text-sm text-primary-900 dark:text-primary-100 font-mono">
                                                    <Clock className="w-3 h-3 text-primary-400" />
                                                    {log.timestamp ? format(new Date(log.timestamp), 'HH:mm:ss.SSS') : '-'}
                                                </div>
                                                <div className="text-xs text-primary-500 dark:text-primary-400">
                                                    {log.timestamp ? format(new Date(log.timestamp), 'yyyy-MM-dd') : '-'}
                                                </div>
                                                <div>
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getLevelColor(log.level)}`}>
                                                        {log.level || 'UNKNOWN'}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 align-top">
                                            <div className="space-y-1">
                                                <div className="text-sm font-medium text-primary-900 dark:text-primary-100 line-clamp-2">
                                                    {log.title || log.message || 'No Content'}
                                                </div>
                                                {log.title && log.message && log.title !== log.message && (
                                                    <div className="text-sm text-primary-600 dark:text-primary-400 line-clamp-2">
                                                        {log.message}
                                                    </div>
                                                )}
                                                {log.exception && (
                                                    <div className="mt-2 inline-flex items-center gap-1 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-2 py-1 rounded">
                                                        <AlertCircle className="w-3 h-3" />
                                                        Exception: {log.exception.type || 'Error'}
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 align-top">
                                            <div className="flex flex-col gap-2 text-xs">
                                                {log.technology && (
                                                    <div className="flex items-center gap-2 text-primary-600 dark:text-primary-300">
                                                        <span className="font-medium">Tech:</span>
                                                        <span className="bg-primary-100 dark:bg-primary-800 px-2 py-0.5 rounded">
                                                            {log.technology}
                                                        </span>
                                                    </div>
                                                )}
                                                {log.duration && (
                                                    <div className="flex items-center gap-2 text-primary-600 dark:text-primary-300">
                                                        <span className="font-medium">Duration:</span>
                                                        <span>{log.duration}</span>
                                                    </div>
                                                )}
                                                {log.user && (
                                                    <div className="flex items-center gap-2 text-primary-600 dark:text-primary-300">
                                                        <span className="font-medium">User:</span>
                                                        <span className="truncate max-w-[100px]" title={log.user}>{log.user}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between px-6 py-4 border-t border-primary-200 dark:border-primary-800 bg-primary-50/50 dark:bg-primary-900/20">
                        <div className="text-sm text-primary-600 dark:text-primary-400">
                            Sayfa {currentPage} / {totalPages}
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                                className="p-2 rounded-lg hover:bg-white dark:hover:bg-primary-800 border border-transparent hover:border-primary-200 dark:hover:border-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>
                            <button
                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                disabled={currentPage === totalPages}
                                className="p-2 rounded-lg hover:bg-white dark:hover:bg-primary-800 border border-transparent hover:border-primary-200 dark:hover:border-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Log Detail Modal */}
            {selectedLog && (
                <LogDetailModal log={selectedLog} onClose={() => setSelectedLog(null)} />
            )}
        </div>
    );
};

interface LogDetailModalProps {
    log: LogEntry;
    onClose: () => void;
}

const LogDetailModal = ({ log, onClose }: LogDetailModalProps) => {
    const [viewMode, setViewMode] = useState<'pretty' | 'raw'>('pretty');

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-primary-900 rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col border border-primary-200 dark:border-primary-700">
                <div className="p-6 border-b border-primary-200 dark:border-primary-800 flex items-center justify-between bg-primary-50/50 dark:bg-primary-800/50">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-accent-100 dark:bg-accent-900/30 rounded-lg">
                            <FileText className="w-6 h-6 text-accent-600 dark:text-accent-400" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-primary-900 dark:text-primary-100">Log Detayı</h2>
                            <p className="text-sm text-primary-500 dark:text-primary-400 font-mono">ID: {log.id}</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <div className="flex bg-primary-100 dark:bg-primary-800 rounded-lg p-1">
                            <button
                                onClick={() => setViewMode('pretty')}
                                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === 'pretty'
                                        ? 'bg-white dark:bg-primary-700 text-primary-900 dark:text-primary-100 shadow-sm'
                                        : 'text-primary-600 dark:text-primary-400 hover:text-primary-900 dark:hover:text-primary-200'
                                    }`}
                            >
                                Görünüm
                            </button>
                            <button
                                onClick={() => setViewMode('raw')}
                                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === 'raw'
                                        ? 'bg-white dark:bg-primary-700 text-primary-900 dark:text-primary-100 shadow-sm'
                                        : 'text-primary-600 dark:text-primary-400 hover:text-primary-900 dark:hover:text-primary-200'
                                    }`}
                            >
                                JSON
                            </button>
                        </div>
                        <button 
                            onClick={onClose} 
                            className="p-2 hover:bg-primary-100 dark:hover:bg-primary-800 rounded-lg transition-colors text-primary-500 dark:text-primary-400"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>
                </div>

                <div className="p-6 overflow-auto custom-scrollbar">
                    {viewMode === 'pretty' ? (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-xs font-semibold text-primary-500 dark:text-primary-400 uppercase tracking-wider">Zaman</label>
                                        <div className="mt-1 text-primary-900 dark:text-primary-100 font-mono">
                                            {log.timestamp ? format(new Date(log.timestamp), 'yyyy-MM-dd HH:mm:ss.SSS') : '-'}
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-primary-500 dark:text-primary-400 uppercase tracking-wider">Seviye</label>
                                        <div className="mt-1">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium border border-primary-200 dark:border-primary-700 bg-primary-50 dark:bg-primary-800 text-primary-900 dark:text-primary-100">
                                                {log.level || 'UNKNOWN'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    {log.technology && (
                                        <div>
                                            <label className="text-xs font-semibold text-primary-500 dark:text-primary-400 uppercase tracking-wider">Teknoloji</label>
                                            <div className="mt-1 text-primary-900 dark:text-primary-100">{log.technology}</div>
                                        </div>
                                    )}
                                    {log.duration && (
                                        <div>
                                            <label className="text-xs font-semibold text-primary-500 dark:text-primary-400 uppercase tracking-wider">Süre</label>
                                            <div className="mt-1 text-primary-900 dark:text-primary-100">{log.duration}</div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="border-t border-primary-100 dark:border-primary-800 pt-6">
                                <label className="text-xs font-semibold text-primary-500 dark:text-primary-400 uppercase tracking-wider">Mesaj</label>
                                <div className="mt-2 p-4 bg-primary-50 dark:bg-primary-800/50 rounded-lg border border-primary-100 dark:border-primary-800 text-primary-900 dark:text-primary-100 font-mono text-sm whitespace-pre-wrap">
                                    {log.message || '-'}
                                </div>
                            </div>

                            {log.exception && (
                                <div className="border-t border-primary-100 dark:border-primary-800 pt-6">
                                    <label className="text-xs font-semibold text-red-500 dark:text-red-400 uppercase tracking-wider flex items-center gap-2">
                                        <AlertCircle className="w-4 h-4" />
                                        Hata Detayı
                                    </label>
                                    <div className="mt-2 p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-100 dark:border-red-900/50">
                                        {log.exception.type && (
                                            <div className="font-semibold text-red-900 dark:text-red-200 mb-2">
                                                {log.exception.type}
                                            </div>
                                        )}
                                        {log.exception.message && (
                                            <div className="text-red-800 dark:text-red-300 mb-4">{log.exception.message}</div>
                                        )}
                                        {log.exception.stackTrace && (
                                            <pre className="text-xs text-red-700 dark:text-red-400 overflow-x-auto font-mono whitespace-pre-wrap">
                                                {log.exception.stackTrace}
                                            </pre>
                                        )}
                                    </div>
                                </div>
                            )}

                            <div className="border-t border-primary-100 dark:border-primary-800 pt-6">
                                <label className="text-xs font-semibold text-primary-500 dark:text-primary-400 uppercase tracking-wider">Diğer Alanlar</label>
                                <div className="mt-2 grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {log.logger && (
                                        <div>
                                            <span className="text-xs text-primary-500 dark:text-primary-400">Logger:</span>
                                            <div className="text-sm text-primary-900 dark:text-primary-100 truncate" title={log.logger}>{log.logger}</div>
                                        </div>
                                    )}
                                    {log.user && (
                                        <div>
                                            <span className="text-xs text-primary-500 dark:text-primary-400">User:</span>
                                            <div className="text-sm text-primary-900 dark:text-primary-100 truncate" title={log.user}>{log.user}</div>
                                        </div>
                                    )}
                                    {log.ip && (
                                        <div>
                                            <span className="text-xs text-primary-500 dark:text-primary-400">IP:</span>
                                            <div className="text-sm text-primary-900 dark:text-primary-100">{log.ip}</div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <pre className="text-xs font-mono bg-primary-900 text-primary-100 p-4 rounded-lg overflow-x-auto border border-primary-800">
                            {JSON.stringify(log.rawDocument, null, 2)}
                        </pre>
                    )}
                </div>
            </div>
        </div>
    );
};
