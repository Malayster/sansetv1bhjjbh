import { createAuthClient } from 'better-auth/react';
import { getApiUrl } from './axios';

export const authClient = createAuthClient({
    baseURL: getApiUrl() || window.location.origin,
});

export const { useSession, signIn, signOut } = authClient;