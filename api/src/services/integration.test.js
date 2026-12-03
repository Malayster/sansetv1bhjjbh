import { describe, it, expect, beforeEach } from 'vitest';
import {
    encryptConfig, decryptConfig, mask,
    invalidateIntegrationCache, applyOverrides, readIntegrations
} from './integrationService.js';
import { config } from '../config.js';

const SECRET = 'unit-test-master-secret-0123456789';

function fakeEnv(blob) {
    return {
        BETTER_AUTH_SECRET: SECRET,
        DB: {
            prepare: () => ({
                first: async () => ({ kunci_integrasi: blob, updatedAt: '2026-12-03 00:00:00' })
            })
        }
    };
}

describe('integrationService enkripsi', () => {
    it('round-trip encrypt → decrypt mengekalkan data', async () => {
        const data = { toyyibpay: { userSecretKey: 'abcd-efgh-1234-5678', categoryCode: 'b4gn1lj7' } };
        const blob = await encryptConfig(data, SECRET);
        expect(blob).not.toContain('abcd-efgh');
        const back = await decryptConfig(blob, SECRET);
        expect(back).toEqual(data);
    });

    it('secret salah gagal nyahsulit', async () => {
        const blob = await encryptConfig({ a: 1 }, SECRET);
        await expect(decryptConfig(blob, 'lain-secret-berbeza-panjang')).rejects.toBeTruthy();
    });

    it('mask hanya tunjuk 4 aksara terakhir', () => {
        expect(mask('buy5h8p1-0jls-utf16y')).toBe('••••f16y');
        expect(mask('')).toBe('');
        expect(mask(undefined)).toBe('');
    });
});

describe('integrationService overrides', () => {
    beforeEach(() => invalidateIntegrationCache());

    it('applyOverrides suntik DB ke config singleton', async () => {
        const blob = await encryptConfig({
            toyyibpay: { userSecretKey: 'db-key-123456', categoryCode: 'dbcat99' },
            easyparcel: { clientId: 'epid123', clientSecret: 'epsecret123456' }
        }, SECRET);
        const env = fakeEnv(blob);
        const applied = await applyOverrides(env);
        expect(applied).toBe(true);
        expect(config.toyyibpay.userSecretKey).toBe('db-key-123456');
        expect(config.toyyibpay.categoryCode).toBe('dbcat99');
        expect(config.easyparcelClientId).toBe('epid123');
        expect(config.easyparcelClientSecret).toBe('epsecret123456');
    });

    it('tiada lajur / tanpa secret → null, config tidak diusik', async () => {
        invalidateIntegrationCache();
        expect(await readIntegrations(fakeEnv(null))).toBeNull();
        invalidateIntegrationCache();
        expect(await readIntegrations({ DB: fakeEnv('x').DB })).toBeNull();
    });

    it('cache diinvalidasi selepas tulis semula', async () => {
        const blob1 = await encryptConfig({ toyyibpay: { userSecretKey: 'key-one-000000' } }, SECRET);
        const env = fakeEnv(blob1);
        await applyOverrides(env);
        expect(config.toyyibpay.userSecretKey).toBe('key-one-000000');

        const blob2 = await encryptConfig({ toyyibpay: { userSecretKey: 'key-two-000000' } }, SECRET);
        env.DB.prepare = () => ({ first: async () => ({ kunci_integrasi: blob2, updatedAt: 'x' }) });
        await applyOverrides(env); // cache masih segar → masih nilai lama
        expect(config.toyyibpay.userSecretKey).toBe('key-one-000000');

        invalidateIntegrationCache();
        await applyOverrides(env);
        expect(config.toyyibpay.userSecretKey).toBe('key-two-000000');
    });
});