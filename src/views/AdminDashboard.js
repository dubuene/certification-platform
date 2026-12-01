import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Button,
  Container,
  Row,
  Col,
  Card,
  CardBody,
  Table,
  Badge as BadgeUI,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Form,
  FormGroup,
  Input,
  Label,
  Nav,
  NavItem,
  NavLink,
  TabContent,
  TabPane,
  Alert
} from "reactstrap";
import { useAuth } from "context/AuthContext";
import {
  collection,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  query,
  where
} from "firebase/firestore";
import { db, storage } from "config/firebaseConfig";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import WhiteNavbar from "components/Navbars/WhiteNavbar";
import FooterDefault from "components/Footers/FooterDefault";

const SUPER_ADMIN_EMAIL = "dubeune@gmail.com";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [users, setUsers] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCertifications: 0,
    googleUsers: 0,
    emailUsers: 0
  });
  const [showUserModal, setShowUserModal] = useState(false);
  const [showCertModal, setShowCertModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedCert, setSelectedCert] = useState(null);
  const [userForm, setUserForm] = useState({ displayName: "", email: "", role: "member" });
  const [certForm, setCertForm] = useState({
    title: "",
    issuer: "",
    earnedDate: new Date().toISOString().split("T")[0],
    credentialUrl: "",
    userId: ""
  });
  const [certImage, setCertImage] = useState(null);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [adminProfile, setAdminProfile] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate("/certification-login");
      return;
    }

    if (user.email === SUPER_ADMIN_EMAIL) {
      setIsAdmin(true);
      loadAdminProfile();
      loadAdminData();
    } else {
      setIsAdmin(false);
      setLoading(false);
    }
  }, [user, navigate]);

  const loadAdminProfile = async () => {
    try {
      if (user && user.uid) {
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
          setAdminProfile(userDoc.data());
        }
      }
    } catch (err) {
      console.error("Error loading admin profile:", err);
    }
  };

  const loadAdminData = async () => {
    try {
      const usersSnapshot = await getDocs(collection(db, "users"));
      const usersData = [];
      const allCerts = [];
      let totalCerts = 0;
      let googleCount = 0;
      let emailCount = 0;

      for (const userDoc of usersSnapshot.docs) {
        const userData = userDoc.data();
        usersData.push({
          id: userDoc.id,
          email: userData.email,
          displayName: userData.displayName,
          role: userData.role || "member",
          certCount: userData.certifications ? userData.certifications.length : 0,
          createdAt: userData.createdAt
        });

        if (userData.certifications) {
          userData.certifications.forEach(cert => {
            allCerts.push({
              ...cert,
              userId: userDoc.id,
              userName: userData.displayName || userData.email
            });
          });
          totalCerts += userData.certifications.length;
        }

        if (userData.email.includes("@")) {
          if (userData.email.includes("@gmail") || userData.email.includes("@outlook")) {
            emailCount++;
          } else {
            googleCount++;
          }
        }
      }

      setUsers(usersData);
      setCertifications(allCerts);
      setStats({
        totalUsers: usersData.length,
        totalCertifications: totalCerts,
        googleUsers: googleCount,
        emailUsers: emailCount
      });
    } catch (err) {
      console.error("Error loading admin data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        await deleteDoc(doc(db, "users", userId));
        setMessage({ type: "success", text: "User deleted successfully" });
        loadAdminData();
        setTimeout(() => setMessage({ type: "", text: "" }), 3000);
      } catch (err) {
        setMessage({ type: "danger", text: "Error deleting user: " + err.message });
      }
    }
  };

  const handleEditUser = (user) => {
    setSelectedUser(user);
    setUserForm({
      displayName: user.displayName || "",
      email: user.email,
      role: user.role || "member"
    });
    setShowUserModal(true);
  };

  const handleSaveUser = async () => {
    if (!selectedUser) return;
    try {
      await updateDoc(doc(db, "users", selectedUser.id), {
        displayName: userForm.displayName,
        email: userForm.email,
        role: userForm.role
      });
      setMessage({ type: "success", text: "User updated successfully" });
      setShowUserModal(false);
      loadAdminData();
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (err) {
      setMessage({ type: "danger", text: "Error updating user: " + err.message });
    }
  };

  const handleDeleteCert = async (userId, certId) => {
    if (window.confirm("Are you sure you want to delete this certification?")) {
      try {
        const userRef = doc(db, "users", userId);
        const userDoc = await getDoc(userRef);
        const updatedCerts = userDoc.data().certifications.filter(c => c.id !== certId);
        await updateDoc(userRef, { certifications: updatedCerts });
        setMessage({ type: "success", text: "Certification deleted successfully" });
        loadAdminData();
        setTimeout(() => setMessage({ type: "", text: "" }), 3000);
      } catch (err) {
        setMessage({ type: "danger", text: "Error deleting certification: " + err.message });
      }
    }
  };

  const handleEditCert = (cert) => {
    setSelectedCert(cert);
    setCertForm({
      title: cert.title,
      issuer: cert.issuer,
      earnedDate: new Date(cert.earnedDate).toISOString().split("T")[0],
      credentialUrl: cert.credentialUrl || "",
      userId: cert.userId
    });
    setShowCertModal(true);
  };

  const handleSaveCert = async () => {
    if (!selectedCert) return;
    try {
      let badgeImageUrl = selectedCert.badgeImageUrl;

      // Upload image if provided
      if (certImage) {
        const storageRef = ref(storage, `badges/${selectedCert.userId}/${Date.now()}_${certImage.name}`);
        await uploadBytes(storageRef, certImage);
        badgeImageUrl = await getDownloadURL(storageRef);
      }

      const userRef = doc(db, "users", certForm.userId);
      const userDoc = await getDoc(userRef);
      const updatedCerts = userDoc.data().certifications.map(c =>
        c.id === selectedCert.id
          ? {
              ...c,
              title: certForm.title,
              issuer: certForm.issuer,
              earnedDate: new Date(certForm.earnedDate).getTime(),
              credentialUrl: certForm.credentialUrl,
              badgeImageUrl: badgeImageUrl
            }
          : c
      );
      await updateDoc(userRef, { certifications: updatedCerts });
      setMessage({ type: "success", text: "Certification updated successfully" });
      setShowCertModal(false);
      setCertImage(null);
      loadAdminData();
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (err) {
      setMessage({ type: "danger", text: "Error updating certification: " + err.message });
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  if (loading) {
    return <div className="text-center py-5">Loading...</div>;
  }

  if (!isAdmin) {
    return (
      <div className="text-center py-5">
        <h3>Access Denied</h3>
        <p>You do not have admin privileges.</p>
        <Button color="primary" onClick={() => navigate("/certification-dashboard")}>
          Back to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <>
      <WhiteNavbar />
      <div style={{ display: "flex", minHeight: "calc(100vh - 70px)" }}>
        {/* SIDEBAR NAVIGATION */}
        <div
          style={{
            width: "250px",
            backgroundColor: "#f8f9fa",
            borderRight: "1px solid #dee2e6",
            padding: "30px 0",
            position: "fixed",
            height: "calc(100vh - 70px)",
            overflowY: "auto"
          }}
        >
          <Nav vertical style={{ gap: "10px", paddingLeft: "0" }}>
            <NavItem style={{ paddingLeft: "0" }}>
              <NavLink
                active={activeTab === "dashboard"}
                onClick={() => setActiveTab("dashboard")}
                style={{
                  cursor: "pointer",
                  paddingLeft: "20px",
                  paddingRight: "20px",
                  paddingTop: "10px",
                  paddingBottom: "10px",
                  color: activeTab === "dashboard" ? "#667eea" : "#666",
                  backgroundColor: activeTab === "dashboard" ? "#f0f0ff" : "transparent",
                  borderLeft: activeTab === "dashboard" ? "4px solid #667eea" : "4px solid transparent"
                }}
              >
                <i className="fas fa-home me-2"></i> Welcome
              </NavLink>
            </NavItem>
            <NavItem style={{ paddingLeft: "0" }}>
              <NavLink
                active={activeTab === "users"}
                onClick={() => setActiveTab("users")}
                style={{
                  cursor: "pointer",
                  paddingLeft: "20px",
                  paddingRight: "20px",
                  paddingTop: "10px",
                  paddingBottom: "10px",
                  color: activeTab === "users" ? "#667eea" : "#666",
                  backgroundColor: activeTab === "users" ? "#f0f0ff" : "transparent",
                  borderLeft: activeTab === "users" ? "4px solid #667eea" : "4px solid transparent"
                }}
              >
                <i className="fas fa-users me-2"></i> Users
              </NavLink>
            </NavItem>
            <NavItem style={{ paddingLeft: "0" }}>
              <NavLink
                active={activeTab === "certifications"}
                onClick={() => setActiveTab("certifications")}
                style={{
                  cursor: "pointer",
                  paddingLeft: "20px",
                  paddingRight: "20px",
                  paddingTop: "10px",
                  paddingBottom: "10px",
                  color: activeTab === "certifications" ? "#667eea" : "#666",
                  backgroundColor: activeTab === "certifications" ? "#f0f0ff" : "transparent",
                  borderLeft: activeTab === "certifications" ? "4px solid #667eea" : "4px solid transparent"
                }}
              >
                <i className="fas fa-certificate me-2"></i> Certifications
              </NavLink>
            </NavItem>
          </Nav>

          <div
            style={{
              borderTop: "1px solid #dee2e6",
              marginTop: "20px",
              paddingTop: "20px",
              paddingLeft: "20px",
              paddingRight: "20px"
            }}
          >
            <Button
              color="danger"
              outline
              block
              size="sm"
              onClick={handleLogout}
            >
              <i className="fas fa-sign-out-alt me-2"></i> Logout
            </Button>
          </div>
        </div>

        {/* MAIN CONTENT */}
        <div style={{ marginLeft: "250px", flex: 1, padding: "30px 20px" }}>
          <Container fluid className="mb-5 pb-5">
            {message.text && (
              <Alert color={message.type} className="mb-4">
                {message.text}
              </Alert>
            )}

            <TabContent activeTab={activeTab}>
              {/* Dashboard Tab */}
              <TabPane tabId="dashboard">
                <div className="mt-4">
                  <div className="mb-5">
                    <h2 style={{ fontSize: "32px", fontWeight: "bold" }}>
                      Welcome, <span style={{ color: "#667eea" }}>{adminProfile?.displayName || user.email}</span>
                    </h2>
                    <p className="text-muted" style={{ fontSize: "16px" }}>
                      Here's an overview of your platform
                    </p>
                  </div>

                  {/* Stats Row */}
                  <Row className="mb-5">
                    <Col md="3" sm="6" xs="12" className="mb-4">
                      <Card>
                        <CardBody className="text-center">
                          <h3 className="text-primary">{stats.totalUsers}</h3>
                          <p className="text-muted">Total Users</p>
                        </CardBody>
                      </Card>
                    </Col>
                    <Col md="3" sm="6" xs="12" className="mb-4">
                      <Card>
                        <CardBody className="text-center">
                          <h3 className="text-info">{stats.totalCertifications}</h3>
                          <p className="text-muted">Total Certifications</p>
                        </CardBody>
                      </Card>
                    </Col>
                    <Col md="3" sm="6" xs="12" className="mb-4">
                      <Card>
                        <CardBody className="text-center">
                          <h3 className="text-success">{stats.googleUsers}</h3>
                          <p className="text-muted">Google Auth Users</p>
                        </CardBody>
                      </Card>
                    </Col>
                    <Col md="3" sm="6" xs="12" className="mb-4">
                      <Card>
                        <CardBody className="text-center">
                          <h3 className="text-warning">{stats.emailUsers}</h3>
                          <p className="text-muted">Email Auth Users</p>
                        </CardBody>
                      </Card>
                    </Col>
                  </Row>
                </div>
              </TabPane>

              {/* Users Tab */}
              <TabPane tabId="users">
                <div className="mt-4">
                  {users.length === 0 ? (
                    <p className="text-muted">No users yet</p>
                  ) : (
                    <Table striped responsive>
                      <thead>
                        <tr>
                          <th>Email</th>
                          <th>Name</th>
                          <th>Role</th>
                          <th>Certifications</th>
                          <th>Joined</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((usr) => (
                          <tr key={usr.id}>
                            <td>{usr.email}</td>
                            <td>{usr.displayName || "N/A"}</td>
                            <td>
                              {usr.email === SUPER_ADMIN_EMAIL ? (
                                <BadgeUI color="danger">Super Admin</BadgeUI>
                              ) : usr.role === "admin" ? (
                                <BadgeUI color="warning">Admin</BadgeUI>
                              ) : (
                                <BadgeUI color="secondary">Member</BadgeUI>
                              )}
                            </td>
                            <td>{usr.certCount}</td>
                            <td>{usr.createdAt ? new Date(usr.createdAt.seconds * 1000).toLocaleDateString() : "N/A"}</td>
                            <td>
                              <Button
                                size="sm"
                                color="primary"
                                outline
                                onClick={() => handleEditUser(usr)}
                                className="me-2"
                              >
                                Edit
                              </Button>
                              {usr.email !== SUPER_ADMIN_EMAIL && (
                                <Button
                                  size="sm"
                                  color="danger"
                                  outline
                                  onClick={() => handleDeleteUser(usr.id)}
                                >
                                  Delete
                                </Button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  )}
                </div>
              </TabPane>

              {/* Certifications Tab */}
              <TabPane tabId="certifications">
                <div className="mt-4">
                  {certifications.length === 0 ? (
                    <p className="text-muted">No certifications yet</p>
                  ) : (
                    <Table striped responsive>
                      <thead>
                        <tr>
                          <th>Title</th>
                          <th>Issuer</th>
                          <th>User</th>
                          <th>Date Earned</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {certifications.map((cert, idx) => (
                          <tr key={idx}>
                            <td>{cert.title}</td>
                            <td>{cert.issuer}</td>
                            <td>{cert.userName}</td>
                            <td>{new Date(cert.earnedDate).toLocaleDateString()}</td>
                            <td>
                              <Button
                                size="sm"
                                color="primary"
                                outline
                                onClick={() => handleEditCert(cert)}
                                className="me-2"
                              >
                                Edit
                              </Button>
                              <Button
                                size="sm"
                                color="danger"
                                outline
                                onClick={() => handleDeleteCert(cert.userId, cert.id)}
                              >
                                Delete
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  )}
                </div>
              </TabPane>
            </TabContent>
          </Container>
        </div>
      </div>

      {/* Edit User Modal */}
      <Modal isOpen={showUserModal} toggle={() => setShowUserModal(false)}>
        <ModalHeader toggle={() => setShowUserModal(false)}>
          Edit User
        </ModalHeader>
        <ModalBody>
          <Form>
            <FormGroup>
              <Label for="displayName">Display Name</Label>
              <Input
                type="text"
                name="displayName"
                id="displayName"
                value={userForm.displayName}
                onChange={(e) => setUserForm({ ...userForm, displayName: e.target.value })}
              />
            </FormGroup>
            <FormGroup>
              <Label for="email">Email</Label>
              <Input
                type="email"
                name="email"
                id="email"
                value={userForm.email}
                onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
              />
            </FormGroup>
            <FormGroup>
              <Label for="role">Role</Label>
              <Input
                type="select"
                name="role"
                id="role"
                value={userForm.role}
                onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
              >
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </Input>
            </FormGroup>
          </Form>
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={() => setShowUserModal(false)}>
            Cancel
          </Button>
          <Button color="primary" onClick={handleSaveUser}>
            Save
          </Button>
        </ModalFooter>
      </Modal>

      {/* Edit Certification Modal */}
      <Modal isOpen={showCertModal} toggle={() => setShowCertModal(false)}>
        <ModalHeader toggle={() => setShowCertModal(false)}>
          Edit Certification
        </ModalHeader>
        <ModalBody>
          <Form>
            <FormGroup>
              <Label for="title">Title</Label>
              <Input
                type="text"
                name="title"
                id="title"
                value={certForm.title}
                onChange={(e) => setCertForm({ ...certForm, title: e.target.value })}
              />
            </FormGroup>
            <FormGroup>
              <Label for="issuer">Issuer</Label>
              <Input
                type="select"
                name="issuer"
                id="issuer"
                value={certForm.issuer}
                onChange={(e) => setCertForm({ ...certForm, issuer: e.target.value })}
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
                value={certForm.earnedDate}
                onChange={(e) => setCertForm({ ...certForm, earnedDate: e.target.value })}
              />
            </FormGroup>
            <FormGroup>
              <Label for="credentialUrl">Credential URL</Label>
              <Input
                type="url"
                name="credentialUrl"
                id="credentialUrl"
                value={certForm.credentialUrl}
                onChange={(e) => setCertForm({ ...certForm, credentialUrl: e.target.value })}
              />
            </FormGroup>
            <FormGroup>
              <Label for="badgeImage">Badge Image (optional)</Label>
              <Input
                type="file"
                name="badgeImage"
                id="badgeImage"
                accept="image/*"
                onChange={(e) => setCertImage(e.target.files[0])}
              />
              {certImage && (
                <small className="text-success d-block mt-2">
                  ✓ Image selected: {certImage.name}
                </small>
              )}
            </FormGroup>
          </Form>
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={() => setShowCertModal(false)}>
            Cancel
          </Button>
          <Button color="primary" onClick={handleSaveCert}>
            Save
          </Button>
        </ModalFooter>
      </Modal>

      <FooterDefault />
    </>
  );
}
