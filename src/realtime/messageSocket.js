import { io } from 'socket.io-client';
import { SERVER_BASE_URL } from '../api/axios';

/**
 * Connect to the SAWI Socket.IO server with a mobile USER access token.
 * Matches the mobile contract: io(origin, { auth: { token } }).
 */
export const createMessageSocket = (token) =>
    io(SERVER_BASE_URL, {
        auth: { token },
        transports: ['websocket'],
        reconnection: true,
        reconnectionAttempts: 10,
        reconnectionDelay: 1000,
    });
