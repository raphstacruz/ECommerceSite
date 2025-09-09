import { useState, useContext, useEffect } from 'react';
import { Form, Button, Card, InputGroup } from 'react-bootstrap';
import { useNavigate } from "react-router-dom";
import Swal from 'sweetalert2';
import UserContext from '../UserContext';

export default function Login() {
    const { setUser } = useContext(UserContext);
    const navigate = useNavigate();
    
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isActive, setIsActive] = useState(false);
    
    async function authenticate(e) {
        e.preventDefault();
        
        try {
            const res = await fetch('https://47zy1yget7.execute-api.us-west-2.amazonaws.com/production/users/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            
            const data = await res.json().catch(() => ({}));
            
            if (!res.ok || !data.access) {
                await Swal.fire({
                    title: 'Authentication failed',
                    icon: 'error',
                    text: data.error || 'Check your login details and try again.'
                });
                return;
            }
            
            localStorage.setItem('token', data.access);
            
            const profile = await retrieveUserDetails(data.access);
            if (profile?.user?._id) {
                setUser({ id: profile.user._id, isAdmin: profile.user.isAdmin });
                await Swal.fire({ title: 'Login Successful', icon: 'success', text: 'Welcome to Zuitt!' });
                navigate('/', { replace: true });
            } else {
                await Swal.fire({ title: 'Login ok, but profile failed', icon: 'warning' });
            }
        } catch (err) {
            await Swal.fire({ title: 'Network error', icon: 'error', text: String(err) });
        } finally {
            setEmail('');
            setPassword('');
        }
    }
    
    const retrieveUserDetails = async (token) => {
        const res = await fetch('https://47zy1yget7.execute-api.us-west-2.amazonaws.com/production/users/details', {
            headers: { Authorization: `Bearer ${token}` }
        });
        
        if (!res.ok) return null;
        
        const data = await res.json().catch(() => ({}));
        if (!data || !data.user) return null;
        
        return data;
    };
    
    useEffect(() => {
        setIsActive(email !== '' && password !== '');
    }, [email, password]);
    
    return (
        <Card className="mx-auto my-5 shadow-sm border-0" style={{ maxWidth: 420 }}>
            <Card.Body className="p-4 p-md-5">
            <h1 className="h3 text-center mb-4">Login</h1>
            
                <Form onSubmit={authenticate}>
                    {/* Email */}
                    <Form.Group className="mb-3" controlId="userEmail">
                    <Form.Label className="fw-semibold">Email address</Form.Label>
                    <InputGroup>
                        <InputGroup.Text>
                            <i className="bi bi-envelope"></i>
                        </InputGroup.Text>
                        <Form.Control
                            type="email"
                            placeholder="Enter email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            autoComplete="email"
                        />
                    </InputGroup>
                    </Form.Group>
                
                    {/* Password */}
                    <Form.Group className="mb-4" controlId="password">
                    <Form.Label className="fw-semibold">Password</Form.Label>
                    <InputGroup>
                        <InputGroup.Text>
                            <i className="bi bi-lock"></i>
                        </InputGroup.Text>
                        <Form.Control
                            type="password"
                            placeholder="Enter password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            autoComplete="current-password"
                        />
                    </InputGroup>
                    </Form.Group>
                
                    <Button
                        variant="primary"
                        type="submit"
                        disabled={!isActive}
                        className="w-100 py-2"
                    >
                        Sign In
                    </Button>
                </Form>
            </Card.Body>
        </Card>
    );
}
