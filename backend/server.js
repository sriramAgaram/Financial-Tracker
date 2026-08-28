const express = require('express');
const app = express();
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');
const { globalLimiter, burstLimiter, authLimiter } = require('./middleware/rateLimiter');

app.set('trust proxy', 1); // for real users ip 
const authRoute = require('./router/auth.route');
const expencestypeRoute = require('./router/expencestype.route');
const transactionRoute = require('./router/transaction.route');
const limitRoute = require('./router/limit.route');
const dataRoute = require('./router/data.route');
const cronRoute = require('./router/cron.route');
const userRoute = require('./router/user.route');
const ledgerRoute = require('./router/ledger.route');

app.use(cors());
dotenv.config();
const port = process.env.PORT || 8080
// Logger middleware to print API calls in terminal
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${req.method}] ${req.originalUrl} - ${res.statusCode} (${duration}ms)`);
  });
  next();
});

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(burstLimiter);
app.use(globalLimiter);

app.use('/auth', authLimiter, authRoute);
app.use('/expencestype', expencestypeRoute);
app.use('/transaction', transactionRoute);
app.use('/limit', limitRoute);
app.use('/data', dataRoute);
app.use('/cron', cronRoute);
app.use('/user', userRoute);
app.use('/ledger', ledgerRoute);

app.listen(port, "0.0.0.0", () => {
  console.log(`Listening on ${port}`);
});