import jwt from 'jsonwebtoken';

export interface JwtPayload {
  userId: number;
  role: string;
}

function getJwtSecret(): string {
  return process.env.JWT_SECRET || 'incubyte-event-booking-secret-key';
}

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: '24h' });
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, getJwtSecret()) as JwtPayload;
}
