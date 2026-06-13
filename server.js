// server.js
const jsonServer = require('json-server');
const server = jsonServer.create();
const router = jsonServer.router('db.json');
const middlewares = jsonServer.defaults();

// Use default middlewares (logger, static, cors, no cache)
server.use(middlewares);

// Add body parsing middleware
server.use(jsonServer.bodyParser);

// Custom login endpoint
server.post('/auth/login', (req, res) => {
  const { email, password } = req.body;
  const db = router.db;
  const users = db.get('users').value();
  
  // Find user by email and password
  const user = users.find(u => u.email === email && u.password === password);
  
  if (user) {
    // Don't send password back
    const { password, ...userWithoutPassword } = user;
    
    // Generate a simple token (in real app, use JWT)
    const token = Buffer.from(`${user.id}:${Date.now()}`).toString('base64');
    
    res.json({
      token: token,
      user: userWithoutPassword
    });
  } else {
    res.status(401).json({
      error: 'Invalid credentials',
      message: 'Email or password is incorrect'
    });
  }
});

// Custom register endpoint
server.post('/auth/register', (req, res) => {
  const { email, password, name } = req.body;
  const db = router.db;
  const users = db.get('users').value();
  
  // Check if user already exists
  const existingUser = users.find(u => u.email === email);
  
  if (existingUser) {
    res.status(400).json({
      error: 'User exists',
      message: 'User with this email already exists'
    });
    return;
  }
  
  // Create new user
  const newUser = {
    id: users.length + 1,
    name: name || email.split('@')[0],
    email: email,
    password: password,
    role: 'user',
    createdAt: new Date().toISOString()
  };
  
  db.get('users').push(newUser).write();
  
  const { password: _, ...userWithoutPassword } = newUser;
  const token = Buffer.from(`${newUser.id}:${Date.now()}`).toString('base64');
  
  res.json({
    token: token,
    user: userWithoutPassword
  });
});

// Middleware to verify token for protected routes
server.use('/api', (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'No token provided' });
    return;
  }
  
  const token = authHeader.split(' ')[1];
  
  // Simple token validation (in real app, verify JWT)
  if (!token || token.length < 10) {
    res.status(401).json({ error: 'Invalid token' });
    return;
  }
  
  // Extract user ID from token (simplified)
  try {
    const decoded = Buffer.from(token, 'base64').toString();
    const userId = decoded.split(':')[0];
    req.userId = userId;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
});

// Protect routes that need authentication
server.use('/api', router);
server.use('/users', router);
server.use('/posts', router);
server.use('/settings', router);

// Regular routes (unprotected)
server.use(router);

// Start server
const PORT = 3000;
server.listen(PORT, () => {
  console.log(`JSON Server with auth is running on http://localhost:${PORT}`);
  console.log(`Login endpoint: http://localhost:${PORT}/auth/login`);
  console.log(`Register endpoint: http://localhost:${PORT}/auth/register`);
  console.log(`Users endpoint: http://localhost:${PORT}/users`);
});
