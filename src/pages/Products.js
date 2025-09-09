// src/pages/Products.jsx
import { useEffect, useState } from 'react';
import { Container, Row, Col, Alert, Spinner } from 'react-bootstrap';
import ProductCard from '../components/ProductCard';

const API = 'https://47zy1yget7.execute-api.us-west-2.amazonaws.com/production';

export default function Products() {
    const [items, setItems] = useState([]);
    const [status, setStatus] = useState({ loading: true, error: '' });
    
    async function fetchProducts() {
        try {
            setStatus({ loading: true, error: '' });
            // Public or admin route? If admin-only, swap to /products/all with token
            const res = await fetch(`${API}/products/active`);
            const data = await res.json();
            if (!Array.isArray(data)) throw new Error(data.message || 'Unexpected response');
            setItems(data);
        } catch (e) {
            setStatus({ loading: false, error: e.message || String(e) });
            return;
        }
        setStatus({ loading: false, error: '' });
    }
    
    useEffect(() => { fetchProducts(); }, []);
    
    if (status.loading) {
        return (
            <Container className="py-5 text-center">
                <Spinner animation="border" /> <div className="mt-3">Loading products…</div>
            </Container>
        );
    }
    
    if (status.error) {
        return (
            <Container className="py-5">
                <Alert variant="danger">Failed to load products: {status.error}</Alert>
            </Container>
        );
    }
    
    return (
        <Container className="py-4">
        
            <Row className="g-4">
                {items.map((p) => (
                    <Col key={p._id} xs={12} sm={6} md={4} lg={3}>
                    <ProductCard product={p} onChange={fetchProducts} />
                    </Col>
                ))}
            </Row>
        </Container>
    );
}
