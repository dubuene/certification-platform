import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button, Container, Row, Col, Card, CardBody } from "reactstrap";
import { doc, getDoc } from "firebase/firestore";
import { db } from "config/firebaseConfig";
import BadgeCard from "components/Certifications/BadgeCard";
import WhiteNavbar from "components/Navbars/WhiteNavbar";
import FooterDefault from "components/Footers/FooterDefault";

export default function CertificationProfile() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [certifications, setCertifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      navigate("/certification-dashboard");
      return;
    }
    loadProfile();
  }, [userId, navigate]);

  const loadProfile = async () => {
    try {
      const userDoc = await getDoc(doc(db, "users", userId));
      if (userDoc.exists()) {
        setProfile(userDoc.data());
        setCertifications(userDoc.data().certifications || []);
      }
    } catch (err) {
      console.error("Error loading profile:", err);
    }
    setLoading(false);
  };

  if (loading) {
    return <div className="text-center py-5">Loading profile...</div>;
  }

  if (!profile) {
    return (
      <>
        <WhiteNavbar />
        <Container className="py-5">
          <Card>
            <CardBody className="text-center">
              <p className="text-muted">Profile not found</p>
              <Button color="primary" onClick={() => navigate("/certification-dashboard")}>
                Back to Dashboard
              </Button>
            </CardBody>
          </Card>
        </Container>
        <FooterDefault />
      </>
    );
  }

  return (
    <>
      <WhiteNavbar />
      <div className="page-header" style={{ paddingTop: "120px", paddingBottom: "60px", minHeight: "auto" }}>
        <div
          className="page-header-image"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&h=600&fit=crop')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            opacity: 0.5
          }}
        ></div>
        <Container>
          <Row className="align-items-center">
            <Col md="12">
              <div className="text-center">
                {profile.photoURL && (
                  <img
                    src={profile.photoURL}
                    alt={profile.displayName}
                    style={{
                      width: "120px",
                      height: "120px",
                      borderRadius: "50%",
                      marginBottom: "20px",
                      border: "4px solid white"
                    }}
                  />
                )}
                <h1 className="title">{profile.displayName || "Profile"}</h1>
                {profile.title && <p className="category">{profile.title}</p>}
                {profile.company && <p className="text-muted">{profile.company}</p>}
                {profile.bio && <p className="description">{profile.bio}</p>}
              </div>
            </Col>
          </Row>
        </Container>
      </div>

      <Container className="py-5">
        <Row className="mb-5">
          <Col md="12">
            <h3 className="mb-4">Certifications ({certifications.length})</h3>
            {certifications.length === 0 ? (
              <Card>
                <CardBody className="text-center py-5">
                  <p className="text-muted">No certifications yet</p>
                </CardBody>
              </Card>
            ) : (
              <Row>
                {certifications.map((cert) => (
                  <Col md="4" sm="6" xs="12" key={cert.id} className="mb-4">
                    <BadgeCard
                      badge={cert}
                      earned={true}
                      onView={() => {
                        if (cert.credentialUrl) {
                          window.open(cert.credentialUrl, "_blank");
                        }
                      }}
                      onShare={() => {
                        const url = `${window.location.href}?cert=${cert.id}`;
                        navigator.clipboard.writeText(url);
                        alert("Badge link copied!");
                      }}
                    />
                  </Col>
                ))}
              </Row>
            )}
          </Col>
        </Row>

        <Row>
          <Col md="12">
            <Card>
              <CardBody className="text-center py-4">
                <h5>Share This Profile</h5>
                <p className="text-muted small mb-3">Copy the link below to share</p>
                <div className="input-group">
                  <input
                    type="text"
                    className="form-control"
                    value={window.location.href}
                    readOnly
                  />
                  <div className="input-group-append">
                    <Button
                      color="primary"
                      outline
                      onClick={() => {
                        navigator.clipboard.writeText(window.location.href);
                        alert("Profile link copied to clipboard!");
                      }}
                    >
                      Copy
                    </Button>
                  </div>
                </div>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>

      <FooterDefault />
    </>
  );
}
