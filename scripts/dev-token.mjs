import 'dotenv/config';
import { JwtService } from '@nestjs/jwt';
import pg from 'pg';

const username = process.argv[2] ?? 'tester';

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
const result = await db.query(
  `INSERT INTO "User" (username, email, "passwordHash")
   VALUES ($1, $2, 'bukan-password-asli')
   ON CONFLICT (username) DO UPDATE SET username = EXCLUDED.username
   RETURNING id`,
  [username, `${username}@test.local`],
);
await db.end();

const { id } = result.rows[0];
const token = new JwtService().sign(
  { sub: id },
  { secret: process.env.JWT_SECRET, expiresIn: '7d' },
);

console.log(`User "${username}" (id ${id})`);
console.log(token);
