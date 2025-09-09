import { useState, useEffect, useContext } from 'react';
import { Form, Button, Card, Row, Col, InputGroup } from 'react-bootstrap';
import { Navigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import UserContext from '../UserContext';

export default function Register() {

	const {user} = useContext(UserContext);

    const [firstName,setFirstName] = useState("");
    const [lastName,setLastName] = useState("");
	const [email,setEmail] = useState("");
    const [mobileNo,setMobileNo] = useState("");
	const [password,setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");

	const [isActive, setIsActive] = useState(false);

    useEffect(() => {
        const allFilled =
        firstName.trim() &&
        lastName.trim() &&
        email.trim() &&
        mobileNo.trim() &&
        password &&
        confirmPassword;

        const pwMatch = password === confirmPassword;

        setIsActive(Boolean(allFilled && pwMatch));
    }, [firstName, lastName, email, mobileNo, password, confirmPassword]);

	async function registerUser(e) {
        e.preventDefault();

        try {
        const res = await fetch(
            'https://47zy1yget7.execute-api.us-west-2.amazonaws.com/production/users/register',
            {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                firstName,
                lastName,
                email,
                mobileNo,
                password,
            }),
            }
        );

        const data = await res.json();
        console.log('[register]', data);

        if (data.message === 'User registered successfully') {
            setFirstName('');
            setLastName('');
            setEmail('');
            setMobileNo('');
            setPassword('');
            setConfirmPassword('');

            Swal.fire({
            title: 'Registration Successful',
            icon: 'success',
            text: 'Thank you for registering!',
            });
        } else {
            Swal.fire({
            title: 'Registration failed',
            icon: 'error',
            text: data.message || 'Please check your details and try again.',
            });
        }
        } catch (err) {
        console.error(err);
        Swal.fire({
            title: 'Network error',
            icon: 'error',
            text: 'Unable to reach the server.',
        });
        }
    }
	
	if (user?.id) return <Navigate to="/" />;

	return (

		<Card className="mx-auto my-5 shadow-sm border-0" style={{ maxWidth: 520 }}>
            <Card.Body className="p-4 p-md-5">
                <h1 className="h3 text-center mb-4">Create your account</h1>

                <Form onSubmit={registerUser}>
                <Row className="g-3">
                    <Col md={6}>
                    <Form.Group controlId="firstName">
                        <Form.Label className="fw-semibold">First Name</Form.Label>
                        <Form.Control
                        type="text"
                        placeholder="Juan"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        autoComplete="given-name"
                        />
                    </Form.Group>
                    </Col>

                    <Col md={6}>
                    <Form.Group controlId="lastName">
                        <Form.Label className="fw-semibold">Last Name</Form.Label>
                        <Form.Control
                        type="text"
                        placeholder="Dela Cruz"
                        required
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        autoComplete="family-name"
                        />
                    </Form.Group>
                    </Col>
                </Row>

                <Form.Group className="mt-3" controlId="email">
                    <Form.Label className="fw-semibold">Email</Form.Label>
                    <InputGroup>
                    <InputGroup.Text>
                        <i className="bi bi-envelope"></i>
                    </InputGroup.Text>
                    <Form.Control
                        type="email"
                        placeholder="name@example.com"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                    />
                    </InputGroup>
                </Form.Group>

                <Form.Group className="mt-3" controlId="mobileNo">
                    <Form.Label className="fw-semibold">Mobile Number</Form.Label>
                    <InputGroup>
                    <InputGroup.Text>
                        <i className="bi bi-telephone"></i>
                    </InputGroup.Text>
                    <Form.Control
                        type="tel"
                        placeholder="0917 123 4567"
                        required
                        value={mobileNo}
                        onChange={(e) => setMobileNo(e.target.value)}
                    />
                    </InputGroup>
                </Form.Group>

                <Row className="g-3 mt-1">
                    <Col md={6}>
                    <Form.Group controlId="password">
                        <Form.Label className="fw-semibold">Password</Form.Label>
                        <InputGroup>
                        <InputGroup.Text>
                            <i className="bi bi-lock"></i>
                        </InputGroup.Text>
                        <Form.Control
                            type="password"
                            placeholder="Enter password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="new-password"
                        />
                        </InputGroup>
                        <Form.Text className="text-muted">Min. 8 characters</Form.Text>
                    </Form.Group>
                    </Col>

                    <Col md={6}>
                    <Form.Group controlId="confirmPassword">
                        <Form.Label className="fw-semibold">Confirm Password</Form.Label>
                        <InputGroup hasValidation>
                        <InputGroup.Text>
                            <i className="bi bi-lock-fill"></i>
                        </InputGroup.Text>
                        <Form.Control
                            type="password"
                            placeholder="Retype password"
                            required
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            autoComplete="new-password"
                            isInvalid={confirmPassword !== '' && confirmPassword !== password}
                        />
                        <Form.Control.Feedback type="invalid">
                            Passwords do not match.
                        </Form.Control.Feedback>
                        </InputGroup>
                    </Form.Group>
                    </Col>
                </Row>

                <Button
                    variant="primary"
                    type="submit"
                    disabled={!isActive}
                    className="w-100 mt-4 py-2"
                >
                    Create Account
                </Button>
                </Form>
            </Card.Body>
        </Card>

		
    )
}