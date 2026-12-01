import React from "react";
import { useNavigate } from "react-router-dom";
import { Button, Container, Row, Col, Card, CardBody, Nav, Navbar, NavbarBrand, NavbarToggler, Collapse } from "reactstrap";
import { useState } from "react";

export default function CertificationLanding() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const toggle = () => setIsOpen(!isOpen);

  return (
    <div style={{ backgroundColor: "#fff" }}>
      {/* NAVBAR */}
      <Navbar color="light" light sticky="top" expand="md" className="shadow-sm">
        <Container>
          <NavbarBrand href="/" style={{ fontSize: "24px", fontWeight: "bold", color: "#667eea" }}>
            CertHub
          </NavbarBrand>
          <NavbarToggler onClick={toggle} />
          <Collapse isOpen={isOpen} navbar>
            <Nav className="ms-auto" navbar>
              <div className="d-flex gap-2">
                <Button
                  color="secondary"
                  outline
                  onClick={() => navigate("/certification-login")}
                  className="me-2"
                >
                  Login
                </Button>
                <Button
                  color="primary"
                  onClick={() => navigate("/certification-login")}
                >
                  Sign Up
                </Button>
              </div>
            </Nav>
          </Collapse>
        </Container>
      </Navbar>

      {/* HERO SECTION */}
      <div
        style={{
          minHeight: "100vh",
          backgroundImage: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          overflow: "hidden",
          paddingTop: "60px"
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: "url('https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&h=600&fit=crop')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            opacity: 0.2,
            zIndex: 0
          }}
        ></div>

        <Container style={{ position: "relative", zIndex: 1 }}>
          <Row className="text-center">
            <Col md="12">
              <h1 style={{
                fontSize: "56px",
                fontWeight: "bold",
                color: "#fff",
                marginBottom: "20px"
              }}>
                Showcase Your Professional Certifications
              </h1>
              <p style={{
                fontSize: "20px",
                color: "rgba(255,255,255,0.9)",
                marginBottom: "40px",
                maxWidth: "700px",
                margin: "0 auto 40px"
              }}>
                Build credibility, track your learning journey, and share your achievements with the world
              </p>
              <div style={{ display: "flex", gap: "20px", justifyContent: "center" }}>
                <Button
                  size="lg"
                  color="light"
                  onClick={() => navigate("/certification-login")}
                  style={{ padding: "15px 40px", fontSize: "16px" }}
                >
                  Get Started
                </Button>
                <Button
                  size="lg"
                  outline
                  style={{
                    padding: "15px 40px",
                    fontSize: "16px",
                    color: "#fff",
                    borderColor: "#fff"
                  }}
                  onClick={() => window.scrollTo({ top: window.innerHeight, behavior: "smooth" })}
                >
                  Learn More
                </Button>
              </div>
            </Col>
          </Row>
        </Container>
      </div>

      {/* FEATURES SECTION */}
      <div style={{ padding: "80px 0", backgroundColor: "#f8f9fa" }}>
        <Container>
          <Row className="text-center mb-5">
            <Col md="12">
              <h2 style={{ fontSize: "42px", fontWeight: "bold", marginBottom: "20px" }}>
                Why Choose CertHub?
              </h2>
              <p style={{ fontSize: "18px", color: "#666" }}>
                Everything you need to showcase your professional achievements
              </p>
            </Col>
          </Row>

          <Row style={{ marginTop: "60px" }}>
            <Col md="4" sm="6" xs="12" className="mb-4">
              <Card className="h-100 shadow-sm" style={{ border: "none", borderRadius: "12px" }}>
                <CardBody className="text-center p-4">
                  <div style={{
                    fontSize: "48px",
                    marginBottom: "20px"
                  }}>
                    🎓
                  </div>
                  <h5 style={{ fontWeight: "bold", marginBottom: "15px" }}>Secure Cloud Storage</h5>
                  <p style={{ color: "#666", lineHeight: "1.6" }}>
                    All your certifications safely stored in the cloud with enterprise-grade security
                  </p>
                </CardBody>
              </Card>
            </Col>

            <Col md="4" sm="6" xs="12" className="mb-4">
              <Card className="h-100 shadow-sm" style={{ border: "none", borderRadius: "12px" }}>
                <CardBody className="text-center p-4">
                  <div style={{
                    fontSize: "48px",
                    marginBottom: "20px"
                  }}>
                    🎨
                  </div>
                  <h5 style={{ fontWeight: "bold", marginBottom: "15px" }}>Beautiful Badges</h5>
                  <p style={{ color: "#666", lineHeight: "1.6" }}>
                    Custom badge uploads and professional showcase layouts to impress employers
                  </p>
                </CardBody>
              </Card>
            </Col>

            <Col md="4" sm="6" xs="12" className="mb-4">
              <Card className="h-100 shadow-sm" style={{ border: "none", borderRadius: "12px" }}>
                <CardBody className="text-center p-4">
                  <div style={{
                    fontSize: "48px",
                    marginBottom: "20px"
                  }}>
                    📱
                  </div>
                  <h5 style={{ fontWeight: "bold", marginBottom: "15px" }}>Shareable Profiles</h5>
                  <p style={{ color: "#666", lineHeight: "1.6" }}>
                    One-click sharing to LinkedIn, Twitter, and email. Your achievements go where you go
                  </p>
                </CardBody>
              </Card>
            </Col>

            <Col md="4" sm="6" xs="12" className="mb-4">
              <Card className="h-100 shadow-sm" style={{ border: "none", borderRadius: "12px" }}>
                <CardBody className="text-center p-4">
                  <div style={{
                    fontSize: "48px",
                    marginBottom: "20px"
                  }}>
                    ✨
                  </div>
                  <h5 style={{ fontWeight: "bold", marginBottom: "15px" }}>Track Progress</h5>
                  <p style={{ color: "#666", lineHeight: "1.6" }}>
                    See your learning journey at a glance with organized certification tracking
                  </p>
                </CardBody>
              </Card>
            </Col>

            <Col md="4" sm="6" xs="12" className="mb-4">
              <Card className="h-100 shadow-sm" style={{ border: "none", borderRadius: "12px" }}>
                <CardBody className="text-center p-4">
                  <div style={{
                    fontSize: "48px",
                    marginBottom: "20px"
                  }}>
                    🔐
                  </div>
                  <h5 style={{ fontWeight: "bold", marginBottom: "15px" }}>Privacy Control</h5>
                  <p style={{ color: "#666", lineHeight: "1.6" }}>
                    Your data is yours. Full control over what you share and with whom
                  </p>
                </CardBody>
              </Card>
            </Col>

            <Col md="4" sm="6" xs="12" className="mb-4">
              <Card className="h-100 shadow-sm" style={{ border: "none", borderRadius: "12px" }}>
                <CardBody className="text-center p-4">
                  <div style={{
                    fontSize: "48px",
                    marginBottom: "20px"
                  }}>
                    🚀
                  </div>
                  <h5 style={{ fontWeight: "bold", marginBottom: "15px" }}>Always Available</h5>
                  <p style={{ color: "#666", lineHeight: "1.6" }}>
                    Access your profile anytime, anywhere. Lightning-fast performance worldwide
                  </p>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>

      {/* CTA SECTION */}
      <div style={{
        padding: "80px 0",
        backgroundImage: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        color: "#fff",
        textAlign: "center"
      }}>
        <Container>
          <Row>
            <Col md="12">
              <h2 style={{ fontSize: "42px", fontWeight: "bold", marginBottom: "20px" }}>
                Ready to Showcase Your Achievements?
              </h2>
              <p style={{ fontSize: "18px", marginBottom: "40px" }}>
                Join thousands of professionals building their credibility today
              </p>
              <Button
                size="lg"
                color="light"
                onClick={() => navigate("/certification-login")}
                style={{ padding: "15px 50px", fontSize: "16px" }}
              >
                Get Started Free
              </Button>
            </Col>
          </Row>
        </Container>
      </div>

      {/* FOOTER */}
      <footer style={{ backgroundColor: "#2c2c2c", color: "#fff", padding: "40px 0", textAlign: "center" }}>
        <Container>
          <p style={{ marginBottom: "10px" }}>
            © 2026 CertHub. All rights reserved.
          </p>
          <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.7)" }}>
            Showcase your professional certifications with confidence
          </p>
        </Container>
      </footer>
    </div>
  );
}
