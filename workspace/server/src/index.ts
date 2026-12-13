import express from 'express';
import topicsRouter from './routes/topics.js';
import { prisma } from './prisma.js';
import { authRouter } from './routes/auth.js';

const app = express();

app.use(express.json());

app.get('/', (req, res) => {
    res.send('Hello World');
});

app.use('/api/topics', topicsRouter);
app.use('/api/auth', authRouter);

async function start() {
    try {
        await prisma.$connect();
        console.log('Database connected');
        app.listen(3000, () => console.log('Server on http://localhost:3000'));
    } catch (err) {
        console.error('Database connection failed:', err);
        process.exit(1);
    }
}

start();
