const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// SERVIR ARQUIVOS DO FRONT (HTML, CSS, JS, manifest, service-worker)
app.use(express.static(path.join(__dirname, 'public')));

const db = new sqlite3.Database('./banco.db');

// LISTAR
app.get('/gastos', (req, res) => {
    db.all('SELECT * FROM gastos ORDER BY id DESC', [], (err, rows) => {
        if (err) return res.status(500).json(err);
        res.json(rows);
    });
});

// CRIAR
app.post('/gastos', (req, res) => {
    const { descricao, valor, tipo, data } = req.body;

    const dataFinal = data || new Date().toISOString().split('T')[0];

    db.run(
        'INSERT INTO gastos (descricao, valor, data, tipo) VALUES (?,?,?,?)',
        [descricao, valor, dataFinal, tipo || 'saida'],
        function (err) {
            if (err) return res.status(500).json(err);
            res.json({ id: this.lastID });
        }
    );
});

// EDITAR
app.put('/gastos/:id', (req, res) => {
    const { descricao, valor, tipo, data } = req.body;
    const id = req.params.id;

    db.run(
        'UPDATE gastos SET descricao=?, valor=?, tipo=?, data=? WHERE id=?',
        [descricao, valor, tipo, data, id],
        function(err) {
            if (err) return res.status(500).json(err);
            res.json({ atualizado: this.changes });
        }
    );
});

// EXCLUIR
app.delete('/gastos/:id', (req, res) => {
    db.run('DELETE FROM gastos WHERE id=?', [req.params.id], (err) => {
        if (err) return res.status(500).json(err);
        res.sendStatus(200);
    });
});

app.listen(3000, () => console.log('Servidor rodando em http://localhost:3000'));