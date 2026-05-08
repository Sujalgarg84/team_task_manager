const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

const { connectDB } = require('./config/db');

const app = express();

connectDB();

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/tasks', require('./routes/tasks'));



if (process.env.NODE_ENV === 'production') {

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get("/", (_req, res) => {
    res.send("Team Task Manager Backend Running");
  });

}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`server on port ${PORT}`));
