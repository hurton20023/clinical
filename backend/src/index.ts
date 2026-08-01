import express from 'express';
import cors from 'cors';
import * as dotenv from 'dotenv';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import authRoutes from './modules/auth/presentation/AuthRoutes';
import patientRoutes from './modules/patient/presentation/PatientRoutes';
import db from './shared/infrastructure/db';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Security Middlewares
app.use(helmet()); // Sets various HTTP headers for security (XSS, Clickjacking, etc)

// Rate Limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Trop de requêtes depuis cette IP, veuillez réessayer après 15 minutes.'
});
app.use('/api/', apiLimiter); // Apply rate limiter to all /api/ routes

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);

app.get('/health', (req, res) => {
  res.send('API is running');
});

async function checkDatabase(): Promise<void> {
  const host = process.env.DB_HOST || 'localhost';
  const port = process.env.DB_PORT || '5432';
  const name = process.env.DB_NAME || 'medical_records';

  try {
    await db.raw('SELECT 1');
    console.log('✅ Database connected');
    console.log(`   ↳ Host : ${host}:${port}`);
    console.log(`   ↳ DB   : ${name}`);
  } catch (err: any) {
    console.error('❌ Database connection FAILED');
    console.error(`   ↳ Host : ${host}:${port}`);
    console.error(`   ↳ DB   : ${name}`);
    console.error(`   ↳ Error: ${err.message}`);
    process.exit(1); // stop the server if DB is unreachable
  }
}

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, async () => {
    console.log('');
    console.log('🚀 Server started');
    console.log(`   ↳ Port : ${PORT}`);
    console.log(`   ↳ Env  : ${process.env.NODE_ENV || 'development'}`);
    await checkDatabase();
    console.log('');
  });
}

export default app;
