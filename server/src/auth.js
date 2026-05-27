import jwt from 'jsonwebtoken';
import { HttpError } from './errors.js';
import { config } from './config.js';

const cookieName = 'gbt_token';

export function createToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      name: user.name
    },
    config.jwtSecret,
    { expiresIn: '7d' }
  );
}

export function setAuthCookie(res, token, remember = true) {
  const options = {
    httpOnly: true,
    sameSite: 'strict',
    secure: config.isProduction
  };

  if (remember) {
    options.maxAge = 7 * 24 * 60 * 60 * 1000;
  }

  res.cookie(cookieName, token, options);
}

export function clearAuthCookie(res) {
  res.clearCookie(cookieName, {
    httpOnly: true,
    sameSite: 'strict',
    secure: config.isProduction
  });
}

export function requireAuth(req, _res, next) {
  const token = req.cookies?.[cookieName];

  if (!token) {
    return next(new HttpError(401, 'Autenticacao obrigatoria'));
  }

  try {
    req.user = jwt.verify(token, config.jwtSecret);
    return next();
  } catch {
    return next(new HttpError(401, 'Token invalido ou expirado'));
  }
}
