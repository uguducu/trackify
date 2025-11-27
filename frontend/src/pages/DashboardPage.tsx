import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Database, Plus, Trash2, FolderOpen } from 'lucide-react';
import { logService } from '../services/logService';
import type { LogSource, CreateLogSourceRequest } from '../types';

export const DashboardPage = () => {
    const [logSources, setLogSources] = useState<LogSource[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        loadLogSources();
    }, []);

    const loadLogSources = async () => {
        try {
            const sources = await logService.getAllLogSources();
            setLogSources(sources);
        } catch (error) {
            console.error('Failed to load log sources:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string, projectName: string) => {
        if (!confirm(`Are you sure you want to delete "${projectName}"?`)) {
            return;
        }

        try {
            await logService.deleteLogSource(id);
            setLogSources(logSources.filter((s) => s.id !== id));
        } catch (error) {
            alert('Failed to delete log source');
        }
    };

    const handleAdd = async (request: CreateLogSourceRequest) => {
        try {
            const newSource = await logService.createLogSource(request);
            setLogSources([...logSources, newSource]);
            setShowAddModal(false);
        } catch (error: any) {
            alert(error.response?.data?.message || 'Failed to create log source');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="text-primary-600">Loading...</div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-primary-900 dark:text-primary-100">Log Sources</h1>
                    <p className="text-primary-600 dark:text-primary-400 mt-1">
                        Manage MongoDB log connections for your projects
                    </p>
                </div>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="btn-primary flex items-center gap-2"
                >
                    <Plus className="w-5 h-5" />
                    Add Log Source
                </button>
            </div>

            {logSources.length === 0 ? (
                <div className="card text-center py-12">
                    <Database className="w-16 h-16 text-primary-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-primary-800 dark:text-primary-200 mb-2">
                        No Log Sources Yet
                    </h3>
                    <p className="text-primary-600 dark:text-primary-400 mb-4">
                        Get started by adding your first MongoDB log source
                    </p>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="btn-primary inline-flex items-center gap-2"
                    >
                        <Plus className="w-5 h-5" />
                        Add Your First Source
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {logSources.map((source) => (
                        <div key={source.id} className="card hover:shadow-md transition-shadow">
                            <div className="flex items-start justify-between mb-4">
                                <div className="bg-accent-100 dark:bg-accent-900/30 p-2 rounded-lg">
                                    <Database className="w-6 h-6 text-accent-600 dark:text-accent-400" />
                                </div>
                                <button
                                    onClick={() => handleDelete(source.id, source.projectName)}
                                    className="text-primary-400 hover:text-red-600 transition-colors"
                                >
                                    <Trash2 className="w-5 h-5" />
                                </button>
                            </div>

                            <h3 className="text-lg font-semibold text-primary-900 dark:text-primary-100 mb-2">
                                {source.projectName}
                            </h3>

                            {source.description && (
                                <p className="text-sm text-primary-600 dark:text-primary-400 mb-4">
                                    {source.description}
                                </p>
                            )}

                            <div className="text-xs text-primary-500 dark:text-primary-400 space-y-1 mb-4">
                                <div>Created by: {source.createdBy}</div>
                                <div>Created: {new Date(source.createdAt).toLocaleDateString()}</div>
                            </div>

                            <button
                                onClick={() => navigate(`/sources/${source.id}/collections`)}
                                className="w-full btn-secondary flex items-center justify-center gap-2"
                            >
                                <FolderOpen className="w-4 h-4" />
                                View Collections
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {showAddModal && (
                <AddLogSourceModal
                    onClose={() => setShowAddModal(false)}
                    onAdd={handleAdd}
                />
            )}
        </div>
    );
};

interface AddLogSourceModalProps {
    onClose: () => void;
    onAdd: (request: CreateLogSourceRequest) => void;
}

const AddLogSourceModal = ({ onClose, onAdd }: AddLogSourceModalProps) => {
    const [projectName, setProjectName] = useState('');
    const [connectionString, setConnectionString] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setFormError(null);

        try {
            await onAdd({
                projectName: projectName.trim(),
                connectionString: connectionString.trim(),
                description: description.trim() ? description.trim() : undefined,
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="card max-w-lg w-full max-h-[90vh] overflow-y-auto transition-transform duration-200 ease-out">
                <h2 className="text-2xl font-bold text-primary-900 dark:text-primary-100 mb-6">
                    Add Log Source
                </h2>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-primary-700 dark:text-primary-200 mb-2">
                            Project Name *
                        </label>
                        <input
                            type="text"
                            value={projectName}
                            onChange={(e) => setProjectName(e.target.value)}
                            className="input-field"
                            placeholder="e.g., UrunSatis"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-primary-700 dark:text-primary-200 mb-2">
                            MongoDB Connection String *
                        </label>
                        <textarea
                            value={connectionString}
                            onChange={(e) => setConnectionString(e.target.value)}
                            className="input-field font-mono text-sm"
                            rows={3}
                            placeholder="mongodb://user:pass@host:port/database?authSource=admin"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-primary-700 dark:text-primary-200 mb-2">
                            Description
                        </label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="input-field"
                            rows={2}
                            placeholder="Optional description"
                        />
                    </div>

                    {formError && (
                        <div className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-400 dark:bg-red-950/40 dark:text-red-200">
                            {formError}
                        </div>
                    )}

                    <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="btn-secondary sm:w-auto"
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn-primary sm:w-auto"
                            disabled={loading}
                        >
                            {loading ? 'Adding...' : 'Add Source'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

