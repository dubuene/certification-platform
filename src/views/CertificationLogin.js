import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { auth, googleProvider, microsoftProvider } from "config/firebaseConfig";
import { Button, Card, CardBody, Container, Form, FormGroup, Input, Label, Row, Col, Alert } from "reactstrap";

export default function CertificationLogin() {
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      navigate("/certification-dashboard");
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const handleMicrosoftSignIn = async () => {
    setLoading(true);
    try {
      await signInWithPopup(auth, microsoftProvider);
      navigate("/certification-dashboard");
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (isSignUp && password !== confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      navigate("/certification-dashboard");
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div className="page-header" style={{ minHeight: "100vh", display: "flex", alignItems: "center" }}>
      <div
        className="page-header-image"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&h=600&fit=crop')",
          backgroundSize: "cover",
          backgroundPosition: "center"
        }}
      ></div>
      <Container>
        <Row className="justify-content-center">
          <Col md="6" lg="5">
            <Card className="shadow-lg">
              <CardBody className="p-5">
                <h2 className="text-center mb-4" style={{ color: "#333" }}>
                  {isSignUp ? "Create Account" : "Welcome Back"}
                </h2>
                <p className="text-center text-muted mb-5">
                  {isSignUp
                    ? "Join the certification community"
                    : "Sign in to manage your certifications"}
                </p>

                {error && (
                  <Alert color="danger" className="mb-4">
                    {error}
                  </Alert>
                )}

                <Form onSubmit={handleEmailAuth}>
                  <FormGroup>
                    <Label for="email" className="font-weight-bold">
                      Email Address
                    </Label>
                    <Input
                      type="email"
                      name="email"
                      id="email"
                      placeholder="your@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </FormGroup>

                  <FormGroup>
                    <Label for="password" className="font-weight-bold">
                      Password
                    </Label>
                    <Input
                      type="password"
                      name="password"
                      id="password"
                      placeholder="Enter password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </FormGroup>

                  {isSignUp && (
                    <FormGroup>
                      <Label for="confirmPassword" className="font-weight-bold">
                        Confirm Password
                      </Label>
                      <Input
                        type="password"
                        name="confirmPassword"
                        id="confirmPassword"
                        placeholder="Confirm password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                      />
                    </FormGroup>
                  )}

                  <Button
                    color="primary"
                    block
                    className="mb-3"
                    disabled={loading}
                  >
                    {loading ? "Loading..." : isSignUp ? "Sign Up" : "Sign In"}
                  </Button>
                </Form>

                <div className="text-center my-4">
                  <span className="text-muted">or continue with</span>
                </div>

                <Button
                  color="light"
                  block
                  className="mb-3 border"
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                >
                  <i className="fab fa-google mr-2"></i> Google
                </Button>

                <Button
                  color="light"
                  block
                  className="mb-4 border"
                  onClick={handleMicrosoftSignIn}
                  disabled={loading}
                >
                  <i className="fab fa-microsoft mr-2"></i> Microsoft
                </Button>

                <div className="text-center">
                  <span className="text-muted">
                    {isSignUp ? "Already have an account? " : "Don't have an account? "}
                  </span>
                  <button
                    className="btn-link"
                    style={{ background: "none", border: "none", color: "#51cbce", cursor: "pointer" }}
                    onClick={() => {
                      setIsSignUp(!isSignUp);
                      setError("");
                    }}
                  >
                    {isSignUp ? "Sign In" : "Sign Up"}
                  </button>
                </div>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}
