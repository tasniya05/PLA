import express from 'express';
import topicsRouter from './routes/topics.js';
import { prisma } from './prisma.js';

const app = express();

app.use(express.json());

app.get('/', (req, res) => {
    res.send('Hello World');
});

app.use('/api/topics', topicsRouter);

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
