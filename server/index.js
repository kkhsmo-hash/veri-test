import express from 'express';
import initSqlJs from 'sql.js';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import cors from 'cors';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DB_PATH = join(__dirname, 'veri.db');

// ─────────────────────────────────────────────
// DB 초기화
// ─────────────────────────────────────────────
const SQL = await initSqlJs();
let db;

if (existsSync(DB_PATH)) {
    const buffer = readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
} else {
    db = new SQL.Database();
}

db.run(`
  CREATE TABLE IF NOT EXISTS results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type_code TEXT NOT NULL,
    axes_json TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  )
`);
saveDb();

function saveDb() {
    const data = db.export();
    const buffer = Buffer.from(data);
    writeFileSync(DB_PATH, buffer);
}

// 유효한 타입 코드
const VALID_TYPES = new Set([
    'DIAE', 'DIAR', 'DIME', 'DIMR',
    'DCAE', 'DCAR', 'DCME', 'DCMR',
    'SIAE', 'SIAR', 'SIME', 'SIMR',
    'SCAE', 'SCAR', 'SCME', 'SCMR',
]);

function getRarityLabel(pct) {
    if (pct <= 3) return { label: '매우 희귀', emoji: '💎', color: '#7c3aed' };
    if (pct <= 6) return { label: '희귀', emoji: '✨', color: '#2563eb' };
    if (pct <= 10) return { label: '독특한 편', emoji: '🌟', color: '#0891b2' };
    if (pct <= 15) return { label: '평균적', emoji: '📊', color: '#059669' };
    return { label: '흔한 편', emoji: '🌍', color: '#6b7280' };
}

function getDistribution() {
    const distribution = {};
    for (const t of VALID_TYPES) distribution[t] = 0;

    const rows = db.exec('SELECT type_code, COUNT(*) as count FROM results GROUP BY type_code ORDER BY count DESC');
    if (rows.length > 0) {
        rows[0].values.forEach(([code, count]) => {
            distribution[code] = count;
        });
    }

    const totalRows = db.exec('SELECT COUNT(*) FROM results');
    const total = totalRows.length > 0 ? totalRows[0].values[0][0] : 0;

    return { total, distribution };
}

// ─────────────────────────────────────────────
// Express 서버
// ─────────────────────────────────────────────
const app = express();
app.use(cors());
app.use(express.json());

// POST /api/results — 결과 저장
app.post('/api/results', (req, res) => {
    const { typeCode, axes } = req.body;

    if (!typeCode || !VALID_TYPES.has(typeCode)) {
        return res.status(400).json({ error: 'Invalid type code' });
    }

    try {
        db.run('INSERT INTO results (type_code, axes_json) VALUES (?, ?)',
            [typeCode, axes ? JSON.stringify(axes) : null]);
        saveDb();

        const { total, distribution } = getDistribution();
        const myCount = distribution[typeCode] || 0;
        const percentage = total > 0 ? Math.round((myCount / total) * 1000) / 10 : 0;

        const sorted = Object.entries(distribution).sort((a, b) => b[1] - a[1]);
        const rank = sorted.findIndex(([code]) => code === typeCode) + 1;

        res.json({
            total,
            distribution,
            myType: {
                code: typeCode,
                count: myCount,
                percentage,
                rank,
                rarity: getRarityLabel(percentage),
            },
        });
    } catch (err) {
        console.error('DB Error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/stats — 전체 통계
app.get('/api/stats', (req, res) => {
    try {
        const { total, distribution } = getDistribution();
        res.json({ total, distribution });
    } catch (err) {
        console.error('DB Error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`✅ VERI API server running on http://localhost:${PORT}`);
});
