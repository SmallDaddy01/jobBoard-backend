const mongoose = require('mongoose');
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const jobRoutes = require('./routes/jobRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const testEmailRoutes = require('./routes/testEmailRoutes');
const adminRoutes = require('./routes/adminRoutes');
const conversationRoutes = require("./routes/conversationRoutes");
const cookieParser = require('cookie-parser');
dotenv.config();


const app = express();
app.use(express.urlencoded({ extended: true }));


// Middlewares
app.use(cors());
app.use(express.json()); 
app.use(cookieParser());

// Routes
app.get('/', (req, res) => res.send('JobBoard API Running'));
app.use('/api/admin', adminRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes); 
app.use('/api/test', testEmailRoutes);
app.use("/api/conversations", conversationRoutes)



// DB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log(err));


// Start server 
const PORT = process.env.PORT || 2000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
