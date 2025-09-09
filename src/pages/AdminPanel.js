import { useEffect, useState } from 'react';
import { Container, Button, Table, Spinner, Badge, Alert, Modal, Form, InputGroup } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

const API = 'https://47zy1yget7.execute-api.us-west-2.amazonaws.com/production';

export default function AdminPanel() {
    
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState('');
    const [busyId, setBusyId] = useState(null);
    const [showAdd, setShowAdd] = useState(false);
    const [saving, setSaving] = useState(false);
    const navigate = useNavigate();
    
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [description, setDescription] = useState('');
    
    const php = (n) =>
        typeof n === 'number'
    ? new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(n)
    : '—';
    
    async function fetchAll() {
        try {
            setLoading(true);
            setErr('');
            const token = localStorage.getItem('token');
            const res = await fetch(`${API}/products/all`, {
                headers: token ? { Authorization: `Bearer ${token}` } : {},
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || `Failed (${res.status})`);
            if (!Array.isArray(data)) throw new Error('Unexpected response shape');
            setItems(data);
        } catch (e) {
            setErr(e.message || String(e));
        } finally {
            setLoading(false);
        }
    }
    
    useEffect(() => { fetchAll(); }, []);
    
    async function toggleActive(product) {
        const token = localStorage.getItem('token');
        if (!token) return;
        
        try {
            setBusyId(product._id);
            const path = product.isActive ? 'archive' : 'activate';
            const res = await fetch(`${API}/products/${product._id}/${path}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.message || `Failed (${res.status})`);
            await fetchAll();
        } catch (e) {
            setErr(e.message || String(e));
        } finally {
            setBusyId(null);
        }
    }
    
    function goUpdate(id) {
        navigate(`/admin/products/${id}/edit`);
    }
    
    const canSave =
    name.trim() !== '' &&
    description.trim() !== '' &&
    price !== '' &&
    !Number.isNaN(Number(price)) &&
    Number(price) >= 0;
    
    async function handleAddProduct(e) {
        e.preventDefault();
        if (!canSave) return;
        
        try {
            setSaving(true);
            const token = localStorage.getItem('token');
            const res = await fetch(`${API}/products`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({
                    name: name.trim(),
                    description: description.trim(),
                    price: Number(price),
                }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.message || `Failed (${res.status})`);
            
            await Swal.fire({ icon: 'success', title: 'Product created' });
            setShowAdd(false);
            setName(''); setPrice(''); setDescription('');
            fetchAll();
        } catch (e) {
            await Swal.fire({ icon: 'error', title: 'Create failed', text: e.message || String(e) });
        } finally {
            setSaving(false);
        }
    }
    
    return (
        <Container className="my-5">
            <h1 className="text-center mb-4">Admin Dashboard</h1>
            
            <div className="d-flex justify-content-center mb-4">
                <Button className="mx-1" variant="primary" onClick={() => setShowAdd(true)}>
                    Add New Product
                </Button>
                <Button className="mx-1" variant="success" onClick={() => navigate('/admin/orders')}>
                    Show User Orders
                </Button>
            </div>
            
            {loading ? (
                <div className="text-center py-5">
                    <Spinner animation="border" />
                </div>
                ) : err ? (
                <Alert variant="danger">Error: {err}</Alert>
                ) : (
                <Table responsive bordered hover>
                    <thead className="table-dark">
                        <tr>
                            <th style={{ minWidth: 220 }}>Name</th>
                            <th>Description</th>
                            <th style={{ width: 120 }}>Price</th>
                            <th style={{ width: 130 }}>Availability</th>
                            <th style={{ width: 140 }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map((p) => (
                            <tr key={p._id}>
                                <td className="align-middle">
                                    <span
                                    className="text-primary text-uppercase"
                                    role="button"
                                    onClick={() => navigate(`/products/${p._id}`)}
                                    >
                                    {p.name}
                                </span>
                            </td>
                            <td className="align-middle text-muted" style={{ whiteSpace: 'pre-wrap' }}>
                                {p.description || '—'}
                            </td>
                            <td className="align-middle fw-semibold">{php(p.price)}</td>
                            <td className="align-middle">
                                {p.isActive ? <Badge bg="success">Available</Badge> : <Badge bg="secondary">Archived</Badge>}
                            </td>
                            <td className="align-middle">
                                <div className="d-flex flex-column gap-2">
                                    <Button
                                    size="sm"
                                    variant="primary"
                                    onClick={() => goUpdate(p._id)}
                                    disabled={busyId === p._id}
                                    >
                                    Update
                                </Button>
                                <Button
                                size="sm"
                                variant={p.isActive ? 'danger' : 'success'}
                                onClick={() => toggleActive(p)}
                                disabled={busyId === p._id}
                                >
                                {p.isActive ? 'Disable' : 'Enable'}
                            </Button>
                        </div>
                    </td>
                </tr>
                ))}
            </tbody>
        </Table>
        )}
        
        {/* Add New Product Modal */}
        <Modal show={showAdd} onHide={() => setShowAdd(false)} centered>
            <Form onSubmit={handleAddProduct}>
                <Modal.Header closeButton>
                    <Modal.Title>Add New Product</Modal.Title>
                </Modal.Header>
                
                <Modal.Body>
                    <Form.Group className="mb-3" controlId="prodName">
                        <Form.Label>Name</Form.Label>
                        <Form.Control
                        type="text"
                        placeholder="Product name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        />
                    </Form.Group>
                    
                    <Form.Group className="mb-3" controlId="prodPrice">
                        <Form.Label>Price</Form.Label>
                        <InputGroup>
                            <InputGroup.Text>₱</InputGroup.Text>
                            <Form.Control
                            type="number"
                            min="0"
                            step="1"
                            placeholder="0"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            required
                            />
                        </InputGroup>
                    </Form.Group>
                    
                    <Form.Group className="mb-0" controlId="prodDesc">
                        <Form.Label>Description</Form.Label>
                        <Form.Control
                        as="textarea"
                        rows={4}
                        placeholder="Write a short description…"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        required
                        />
                    </Form.Group>
                </Modal.Body>
                
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowAdd(false)} disabled={saving}>
                        Cancel
                    </Button>
                    <Button variant="primary" type="submit" disabled={!canSave || saving}>
                        {saving ? 'Saving…' : 'Add Product'}
                    </Button>
                </Modal.Footer>
            </Form>
        </Modal>
    </Container>
    );
}