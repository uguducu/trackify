export interface LoginRequest {
    username: string;
    password: string;
}

export interface LoginResponse {
    token: string;
    refreshToken: string;
    expiresIn: number;
    username: string;
}

export interface LogSource {
    id: string;
    projectName: string;
    description?: string;
    createdAt: string;
    createdBy: string;
}

export interface CreateLogSourceRequest {
    connectionString: string;
    projectName: string;
    description?: string;
}

export interface Collection {
    name: string;
    documentCount: number;
}

export enum LogLevel {
    DEBUG = 'DEBUG',
    INFO = 'INFO',
    WARN = 'WARN',
    ERROR = 'ERROR',
    FATAL = 'FATAL'
}

export interface LogQueryRequest {
    startDate?: string;
    endDate?: string;
    levels?: LogLevel[];
    text?: string;
    technologies?: string[];
    user?: string;
    ip?: string;
    pageNumber?: number;
    pageSize?: number;
    sortField?: string;
    sortOrder?: 'asc' | 'desc';
}

export interface LogEntry {
    id: string;
    timestamp?: string;
    level?: string;
    message?: string;
    title?: string;
    description?: string;
    technology?: string;
    duration?: string;
    logger?: string;
    user?: string;
    ip?: string;
    exception?: {
        message?: string;
        stackTrace?: string;
        type?: string;
    };
    rawDocument: Record<string, any>;
}

export interface PagedResult<T> {
    items: T[];
    totalCount: number;
    pageNumber: number;
    pageSize: number;
    totalPages: number;
}

