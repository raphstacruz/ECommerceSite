import { useContext } from 'react';
import Container from 'react-bootstrap/Container';
import Navbar from 'react-bootstrap/Navbar';
import Nav from 'react-bootstrap/Nav';
import Button from "react-bootstrap/Button";
import { Link, NavLink } from 'react-router-dom';
import UserContext from '../UserContext';

export default function AppNavbar() {

    const { user } = useContext(UserContext);

    return (
        <Navbar bg="light" expand="lg" data-bs-theme="light">
            <Container className="position-relative">
                <Navbar.Brand as={Link} to="/" className="text-primary">Products</Navbar.Brand>

                <Navbar.Toggle aria-controls="basic-navbar-nav" />
                
                <Navbar.Collapse id="basic-navbar-nav">
                    <Nav className="position-absolute top-50 start-50 translate-middle">
                        <Nav.Link as={NavLink} to="/" end className="px-4">Home</Nav.Link> {/* ✅ v6 uses `end` */}
                        <Nav.Link as={NavLink} to="/products" className="px-4">Products</Nav.Link>
                        {user.id && (
                            <Nav.Link as={NavLink} to="/profile" className="px-4">
                                Profile
                            </Nav.Link>
                        )}
                        {user.isAdmin && (
                            <Nav.Link as={NavLink} to="/admin-dashboard" className="px-4">
                                Admin Dashboard
                            </Nav.Link>
                        )}
                    </Nav>

                    <div className="ms-auto d-flex align-items-center">
                        <Button as={NavLink} to="/cart" variant="outline-primary" className='me-2'>
                            Cart
                        </Button>
                        {user.id ? (
                        <Button as={NavLink} to="/logout" variant="outline-danger">
                            Logout
                        </Button>
                        ) : (
                            <>
                                <Button as={NavLink} to="/register" variant="outline-primary" className='me-2'>
                                    Register
                                </Button>
                                <Button as={NavLink} to="/login" variant="primary">
                                    Login
                                </Button>
                            </>
                        )}
                    </div>

                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
}