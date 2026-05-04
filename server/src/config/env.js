// Configuracion centralizada (no usamos dotenv para mantener simplicidad y operacion local)
export const PORT = Number(process.env.PORT || 4000);
export const JWT_SECRET = process.env.JWT_SECRET || 'crediplus-dev-secret-change-in-prod';
export const JWT_EXPIRES_IN = '12h';
export const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
