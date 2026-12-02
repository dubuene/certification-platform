import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Container, Row, Col, Card, CardBody, Badge as BadgeUI, Modal, ModalBody, ModalHeader, Form, FormGroup, Input, Label } from "reactstrap";
import { useAuth } from "context/AuthContext";
import BadgeCard from "components/Certifications/BadgeCard";
import { doc, getDoc, updateDoc, arrayUnion } from "firebase/firestore";
import { db, storage } from "config/firebaseConfig";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import WhiteNavbar from "components/Navbars/WhiteNavbar";
import FooterDefault from "components/Footers/FooterDefault";

export default function CertificationDashboard() {
  const navigate = useNavigate();
  const { user, userProfile, logout, loading: authLoading } = useAuth();
  const [certifications, setCertifications] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedBadge, setSelectedBadge] = useState(null);
  const [newCert, setNewCert] = useState({
    title: "",
    issuer: "",
    earnedDate: new Date().toISOString().split("T")[0],
    credentialUrl: ""
  });
  const [badgeImage, setBadgeImage] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (authLoading) {
      return;
    }
    if (!user) {
      navigate("/certification-login");
      return;
    }
    loadCertifications();
  }, [user, authLoading, navigate]);

  const loadCertifications = async () => {
    if (!user) return;
    try {
      const userDoc = await getDoc(doc(db, "users", user.uid));
      if (userDoc.exists()) {
        setCertifications(userDoc.data().certifications || []);
      }
    } catch (err) {
      console.error("Error loading certifications:", err);
    }
  };

  const handleAddCertification = async (e) => {
    e.preventDefault();
    if (!user) return;

    setUploading(true);
    let badgeImageUrl = "https://via.placeholder.com/150?text=" + newCert.issuer;

    try {
      // Upload image if provided
      if (badgeImage) {
        const storageRef = ref(storage, `badges/${user.uid}/${Date.now()}_${badgeImage.name}`);
        await uploadBytes(storageRef, badgeImage);
        badgeImageUrl = await getDownloadURL(storageRef);
      }

      const cert = {
        id: Date.now().toString(),
        ...newCert,
        badgeImageUrl: badgeImageUrl,
        description: "Professional Certification",
        earnedDate: new Date(newCert.earnedDate).getTime()
      };

      await updateDoc(doc(db, "users", user.uid), {
        certifications: arrayUnion(cert)
      });
      setCertifications([...certifications, cert]);
      setShowAddModal(false);
      setNewCert({ title: "", issuer: "", earnedDate: new Date().toISOString().split("T")[0], credentialUrl: "" });
      setBadgeImage(null);
    } catch (err) {
      console.error("Error adding certification:", err);
    } finally {
      setUploading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/certification-login");
  };

  if (!user || !userProfile) {
    return <div>Loading...</div>;
  }

  return (
    <>
      <WhiteNavbar />
      <div className="page-header" style={{ paddingTop: "120px", paddingBottom: "60px", minHeight: "auto" }}>
        <Container>
          <Row className="align-items-center">
            <Col md="6">
              <h1 className="title">Certification Dashboard</h1>
              <p className="category">Welcome back, {userProfile.displayName || user.email}!</p>
            </Col>
            <Col md="6" className="text-right">
              <Button
                color="primary"
                onClick={() => setShowAddModal(true)}
                className="mr-2"
              >
                <i className="fas fa-plus mr-2"></i>Add Certification
              </Button>
              <Button
                color="secondary"
                outline
                onClick={() => navigate("/certification-profile")}
                className="mr-2"
              >
                View Profile
              </Button>
              {user.email === "dubeune@gmail.com" && (
                <Button
                  color="warning"
                  outline
                  onClick={() => navigate("/admin")}
                  className="mr-2"
                >
                  <i className="fas fa-cog mr-2"></i>Admin
                </Button>
              )}
              <Button
                color="danger"
                outline
                onClick={handleLogout}
              >
                Logout
              </Button>
            </Col>
          </Row>
        </Container>
      </div>

      <Container className="mb-5 pb-5">
        <Row className="mb-5">
          <Col md="3">
            <Card>
              <CardBody className="text-center">
                <h3 className="text-primary">{certifications.length}</h3>
                <p className="text-muted">Total Certifications</p>
              </CardBody>
            </Card>
          </Col>
          <Col md="3">
            <Card>
              <CardBody className="text-center">
                <h3 className="text-info">{certifications.filter(c => c.issuer === "Google").length}</h3>
                <p className="text-muted">Google Certifications</p>
              </CardBody>
            </Card>
          </Col>
          <Col md="3">
            <Card>
              <CardBody className="text-center">
                <h3 className="text-success">{certifications.filter(c => c.issuer === "Salesforce").length}</h3>
                <p className="text-muted">Salesforce Certifications</p>
              </CardBody>
            </Card>
          </Col>
          <Col md="3">
            <Card>
              <CardBody className="text-center">
                <h3 className="text-warning">{certifications.filter(c => c.issuer === "Other").length}</h3>
                <p className="text-muted">Other Certifications</p>
              </CardBody>
            </Card>
          </Col>
        </Row>

        <h3 className="mb-4">Your Certifications</h3>
        {certifications.length === 0 ? (
          <Card>
            <CardBody className="text-center py-5">
              <p className="text-muted mb-3">No certifications added yet.</p>
              <Button color="primary" onClick={() => setShowAddModal(true)}>
                Add Your First Certification
              </Button>
            </CardBody>
          </Card>
        ) : (
          <Row>
            {certifications.map((cert) => (
              <Col md="4" sm="6" xs="12" key={cert.id} className="mb-4">
                <BadgeCard
                  badge={cert}
                  earned={true}
                  onView={(badge) => {
                    setSelectedBadge(badge);
                    setShowDetailsModal(true);
                  }}
                  onShare={(badge) => {
                    const profileUrl = `${window.location.origin}/certification-profile/${user.uid}?cert=${badge.id}`;
                    navigator.clipboard.writeText(profileUrl);
                    alert("Badge link copied to clipboard!");
                  }}
                />
              </Col>
            ))}
          </Row>
        )}
      </Container>

      <Modal isOpen={showAddModal} toggle={() => setShowAddModal(false)} size="lg">
        <ModalHeader toggle={() => setShowAddModal(false)}>
          Add a Certification
        </ModalHeader>
        <ModalBody>
          <Form onSubmit={handleAddCertification}>
            <FormGroup>
              <Label for="title">Certification Title</Label>
              <Input
                type="text"
                name="title"
                id="title"
                placeholder="e.g., Google Cloud Professional Data Engineer"
                value={newCert.title}
                onChange={(e) => setNewCert({ ...newCert, title: e.target.value })}
                required
              />
            </FormGroup>
            <FormGroup>
              <Label for="issuer">Issuer</Label>
              <Input
                type="select"
                name="issuer"
                id="issuer"
                value={newCert.issuer}
                onChange={(e) => setNewCert({ ...newCert, issuer: e.target.value })}
                required
              >
                <option value="">Select issuer</option>
                <option value="Google">Google Cloud</option>
                <option value="Salesforce">Salesforce</option>
                <option value="Scrum.org">Scrum.org</option>
                <option value="Other">Other</option>
              </Input>
            </FormGroup>
            <FormGroup>
              <Label for="earnedDate">Date Earned</Label>
              <Input
                type="date"
                name="earnedDate"
                id="earnedDate"
                value={newCert.earnedDate}
                onChange={(e) => setNewCert({ ...newCert, earnedDate: e.target.value })}
                required
              />
            </FormGroup>
            <FormGroup>
              <Label for="credentialUrl">Credential URL (optional)</Label>
              <Input
                type="url"
                name="credentialUrl"
                id="credentialUrl"
                placeholder="https://..."
                value={newCert.credentialUrl}
                onChange={(e) => setNewCert({ ...newCert, credentialUrl: e.target.value })}
              />
            </FormGroup>
            <FormGroup>
              <Label for="badgeImage">Badge Image (optional)</Label>
              <Input
                type="file"
                name="badgeImage"
                id="badgeImage"
                accept="image/*"
                onChange={(e) => setBadgeImage(e.target.files[0])}
              />
              {badgeImage && (
                <small className="text-success d-block mt-2">
                  ✓ Image selected: {badgeImage.name}
                </small>
              )}
            </FormGroup>
            <Button color="primary" block disabled={uploading}>
              {uploading ? "Uploading..." : "Add Certification"}
            </Button>
          </Form>
        </ModalBody>
      </Modal>

      <Modal isOpen={showDetailsModal} toggle={() => setShowDetailsModal(false)}>
        <ModalHeader toggle={() => setShowDetailsModal(false)}>
          {selectedBadge?.title}
        </ModalHeader>
        <ModalBody>
          {selectedBadge && (
            <>
              <img
                src={selectedBadge.badgeImageUrl}
                alt={selectedBadge.title}
                style={{ width: "100%", maxHeight: "300px", objectFit: "contain", marginBottom: "20px" }}
              />
              <p><strong>Issuer:</strong> {selectedBadge.issuer}</p>
              <p><strong>Earned:</strong> {new Date(selectedBadge.earnedDate).toLocaleDateString()}</p>
              {selectedBadge.credentialUrl && (
                <p>
                  <strong>Credential:</strong> <a href={selectedBadge.credentialUrl} target="_blank" rel="noopener noreferrer">View Credential</a>
                </p>
              )}
              <Button color="primary" block href={selectedBadge.credentialUrl} target="_blank">
                View on Issuer Platform
              </Button>
            </>
          )}
        </ModalBody>
      </Modal>

      <FooterDefault />
    </>
  );
}
