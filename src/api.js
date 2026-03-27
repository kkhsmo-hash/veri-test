const API_BASE = '/api';

export async function submitResult(typeCode, axes) {
    try {
        const res = await fetch(`${API_BASE}/results`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ typeCode, axes }),
        });
        if (!res.ok) throw new Error('Failed to submit');
        return await res.json();
    } catch (err) {
        console.error('API Error (submit):', err);
        return null;
    }
}

export async function getStats() {
    try {
        const res = await fetch(`${API_BASE}/stats`);
        if (!res.ok) throw new Error('Failed to fetch stats');
        return await res.json();
    } catch (err) {
        console.error('API Error (stats):', err);
        return null;
    }
}
