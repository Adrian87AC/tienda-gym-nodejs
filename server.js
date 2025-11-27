const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const cors = require('cors');


const app = express();
const PORT = process.env.PORT || 3000;


app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));


app.use(session({
secret: 'cambiame_por_una_clave_secreta',
resave: false,
saveUninitialized: false,
cookie: { secure: false }
}));


function loadProducts(){
const raw = fs.readFileSync(path.join(__dirname, 'products.json'));
return JSON.parse(raw);
}


// API: obtener productos
app.get('/api/products', (req, res) => {
const products = loadProducts();
res.json(products);
});


// API: login (demo - no bcrypt, solo ejemplo)
const demoUsers = [{ username: 'admin', password: 'password', name: 'Administrador' }];


app.post('/api/login', (req, res) => {
const { username, password } = req.body;
const user = demoUsers.find(u => u.username === username && u.password === password);
if(!user) return res.status(401).json({ error: 'Credenciales inválidas' });
req.session.user = { username: user.username, name: user.name };
res.json({ ok: true, user: req.session.user });
});


app.post('/api/logout', (req, res) => {
req.session.destroy(err => {
res.json({ ok: true });
});
});


app.get('/api/me', (req, res) => {
res.json({ user: req.session.user || null });
});


// Endpoint de checkout: validar carrito en servidor
app.post('/api/checkout', (req, res) => {
const { items } = req.body; // [{id, qty, price}]
if(!Array.isArray(items)) return res.status(400).json({ error: 'Formato inválido' });
const products = loadProducts();
let serverTotal = 0;
for(const it of items){
const p = products.find(x => x.id === it.id);
if(!p) return res.status(400).json({ error: `Producto no válido: ${it.id}` });
if(p.price !== it.price) return res.status(400).json({ error: `Precio modificado para: ${it.id}` });
serverTotal += p.price * (it.qty || 1);
}
// AQUI iría la lógica de pago/orden real
res.json({ ok: true, total: serverTotal });
});

function loadUsers() {
  const raw = fs.readFileSync(path.join(__dirname, 'users.json'));
  return JSON.parse(raw);
}

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  const users = loadUsers();
  const user = users.find(u => u.username === username && u.password === password);
  if (!user) return res.status(401).json({ error: 'Credenciales inválidas' });
  req.session.user = { id: user.id, username: user.username, name: user.name, role: user.role };
  res.json({ ok: true, user: req.session.user });
});


app.listen(PORT, () => console.log(`Server escuchando en http://localhost:${PORT}`));