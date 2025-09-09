// src/components/ProductCard.jsx
import { useState } from 'react';
import { Card, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

const API = 'https://47zy1yget7.execute-api.us-west-2.amazonaws.com/production';

export default function ProductCard({ product, onChange = () => {} }) {
    const { _id, name, description, price } = product;
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    
    const php = (n) =>
        typeof n === 'number'
    ? new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(n)
    : '—';
    
    async function api(path, { method = 'GET', body } = {}) {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API}/products${path}`, {
            method,
            headers: {
                'Content-Type': 'application/json',
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: body ? JSON.stringify(body) : undefined,
        });
        const text = await res.text();
        let data = {};
        try {
            data = text ? JSON.parse(text) : {};
        } catch {}
        if (!res.ok) throw new Error(data.error || data.message || `Request failed (${res.status})`);
        return data;
    }
    
    return (
        <Card className="h-100 shadow-sm border">
        <Card.Body className="d-flex flex-column">
        <Card.Title className="text-uppercase text-primary text-center mb-3">
        {name}
        </Card.Title>
        
        <Card.Text className="text-muted mb-4">{description || '—'}</Card.Text>
        
        <div className="mt-auto">
        <div className="fw-semibold fs-5 text-warning">{php(price)}</div>
        </div>
        </Card.Body>
        
        <Card.Footer className="bg-light border-0 p-0">
        <Button
        variant="primary"
        className="w-100 rounded-0 py-2"
        onClick={() => navigate(`/products/${_id}`)}
        disabled={loading}
        >
        Details
        </Button>
        </Card.Footer>
        </Card>
    );
}
