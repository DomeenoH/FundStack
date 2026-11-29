import { SignJWT, jwtVerify } from 'jose';

export const secretKey = process.env.JWT_SECRET;
export const adminPassword = process.env.ADMIN_PASSWORD;

const ALG = 'HS256';

function getKey(): Uint8Array {
    if (!secretKey) {
        throw new Error('JWT_SECRET environment variable is not defined');
    }
    return new TextEncoder().encode(secretKey);
}

export async function encrypt(payload: any) {
    return await new SignJWT(payload)
        .setProtectedHeader({ alg: ALG })
        .setIssuedAt()
        .setExpirationTime('24h')
        .sign(getKey());
}

export async function decrypt(input: string): Promise<any> {
    const { payload } = await jwtVerify(input, getKey(), {
        algorithms: [ALG],
    });
    return payload;
}

export function checkAdminPassword(password: string): boolean {
    return Boolean(adminPassword) && password === adminPassword;
}
