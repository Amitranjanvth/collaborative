import dotenv from 'dotenv';

dotenv.config();

export const config = {
    port: process.env.PORT || 8000,
    corsOrigin: process.env.CORS_ORIGIN || '*',
    maxHistoryPerRoom: 1000
};
