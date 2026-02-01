const router = require('express').Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Mock User DB (in-memory for simple prototype)
const users = [];

router.post('/register', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) return res.status(400).json({ message: 'Dados incompletos' });

        const existingUser = users.find(u => u.username === username);
        if (existingUser) return res.status(400).json({ message: 'Usuário já existe' });

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = { id: Date.now().toString(), username, password: hashedPassword };
        users.push(user);

        res.status(201).json({ message: 'Usuário criado com sucesso' });
    } catch (err) {
        res.status(500).json({ message: 'Erro no servidor' });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = users.find(u => u.username === username);

        // For prototype simplicity, let's also allow a default admin/admin
        if (username === 'admin' && password === 'admin') {
            const token = jwt.sign({ id: 'admin', username: 'admin' }, process.env.JWT_SECRET || 'secret');
            return res.json({ token, user: { id: 'admin', username: 'admin' } });
        }

        if (!user) return res.status(400).json({ message: 'Usuário ou senha inválidos' });

        const validPass = await bcrypt.compare(password, user.password);
        if (!validPass) return res.status(400).json({ message: 'Usuário ou senha inválidos' });

        const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET || 'secret');
        res.json({ token, user: { id: user.id, username: user.username } });
    } catch (err) {
        res.status(500).json({ message: 'Erro no servidor' });
    }
});

module.exports = router;
