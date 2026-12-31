import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_find_my_tailor_jwt_token_key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

export interface TokenPayload {
  userId: string;
  email: string;
  role: 'CUSTOMER' | 'TAILOR';
  tailorProfileId?: string;
}

export interface AdminTokenPayload {
  email: string;
  isAdmin: true;
}

export const signToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, process.env.JWT_SECRET || JWT_SECRET, {
    expiresIn: (process.env.JWT_EXPIRES_IN || JWT_EXPIRES_IN) as any,
  });
};

export const verifyToken = (token: string): TokenPayload => {
  return jwt.verify(token, process.env.JWT_SECRET || JWT_SECRET) as TokenPayload;
};

export const signAdminToken = (email: string): string => {
  return jwt.sign({ email, isAdmin: true } as AdminTokenPayload, process.env.JWT_SECRET || JWT_SECRET, {
    expiresIn: '12h',
  });
};

export const verifyAdminToken = (token: string): AdminTokenPayload => {
  const decoded = jwt.verify(token, process.env.JWT_SECRET || JWT_SECRET) as Partial<AdminTokenPayload>;
  if (!decoded || decoded.isAdmin !== true) {
    throw new Error('Invalid admin token');
  }
  return decoded as AdminTokenPayload;
};
