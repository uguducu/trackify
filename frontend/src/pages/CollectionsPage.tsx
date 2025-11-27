import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FolderOpen, FileText, ArrowLeft } from 'lucide-react';
import { logService } from '../services/logService';
import type { Collection } from '../types';

export const CollectionsPage = () => {
    const { logSourceId } = useParams<{ logSourceId: string }>();
    const [collections, setCollections] = useState<Collection[]>([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        if (logSourceId) {
            loadCollections();
        }
    }, [logSourceId]);

    const loadCollections = async () => {
        try {
            const data = await logService.getCollections(logSourceId!);
            setCollections(data);
        } catch (error) {
            console.error('Failed to load collections:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="text-primary-600">Loading collections...</div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate('/')}
                    className="p-2 hover:bg-primary-100 rounded-lg transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                    <h1 className="text-3xl font-bold text-primary-900">Collections</h1>
                    <p className="text-primary-600 mt-1">
                        Select a collection to view logs
                    </p>
                </div>
            </div>

            {collections.length === 0 ? (
                <div className="card text-center py-12">
                    <FolderOpen className="w-16 h-16 text-primary-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-primary-800 mb-2">
                        No Collections Found
                    </h3>
                    <p className="text-primary-600">
                        This MongoDB database has no collections
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {collections.map((collection) => (
                        <button
                            key={collection.name}
                            onClick={() => navigate(`/sources/${logSourceId}/collections/${collection.name}/logs`)}
                            className="card text-left hover:shadow-md transition-all hover:scale-105"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="bg-accent-100 p-2 rounded-lg">
                                    <FileText className="w-6 h-6 text-accent-600" />
                                </div>
                                <div className="text-xs text-primary-500">
                                    {collection.documentCount.toLocaleString()} docs
                                </div>
                            </div>

                            <h3 className="text-lg font-semibold text-primary-900 mb-2">
                                {collection.name}
                            </h3>

                            <div className="text-sm text-primary-600">
                                Click to view logs
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};
