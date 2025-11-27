import api from './api';
import type {
    LogSource,
    CreateLogSourceRequest,
    Collection,
    LogQueryRequest,
    PagedResult,
    LogEntry,
} from '../types';

export const logService = {
    // Log Sources
    getAllLogSources: async (): Promise<LogSource[]> => {
        const response = await api.get<LogSource[]>('/logsources');
        return response.data;
    },

    createLogSource: async (request: CreateLogSourceRequest): Promise<LogSource> => {
        const response = await api.post<LogSource>('/logsources', request);
        return response.data;
    },

    deleteLogSource: async (id: string): Promise<void> => {
        await api.delete(`/logsources/${id}`);
    },

    // Collections
    getCollections: async (logSourceId: string): Promise<Collection[]> => {
        const response = await api.get<Collection[]>(`/logsources/${logSourceId}/collections`);
        return response.data;
    },

    // Logs
    queryLogs: async (
        logSourceId: string,
        collectionName: string,
        request: LogQueryRequest
    ): Promise<PagedResult<LogEntry>> => {
        const response = await api.post<PagedResult<LogEntry>>(
            `/logsources/${logSourceId}/collections/${collectionName}/logs/query`,
            request
        );
        return response.data;
    },
};
