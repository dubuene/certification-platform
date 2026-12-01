import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Button,
  Container,
  Row,
  Col,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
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
      setLoading(true);

      const usersSnapshot = await getDocs(collection(db, "users"));
      const usersData = usersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setUsers(usersData);

      const certsSnapshot = await getDocs(collection(db, "certifications"));
      const certsData = certsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setCertifications(certsData);

      const googleUsers = usersData.filter(u => u.authMethod === "google").length;
      const emailUsers = usersData.filter(u => u.authMethod === "email").length;

      setStats({
        totalUsers: usersData.length,
        totalCertifications: certsData.length,
        googleUsers: googleUsers,
        emailUsers: emailUsers
      });

      setLoading(false);
    } catch (error) {
      console.error("Error loading admin data:", error);
      setLoading(false);
    }
  };

  const handleUserEdit = (user) => {
    setSelectedUser(user);
    setUserForm({
      displayName: user.displayName || "",
      email: user.email || "",
      role: user.role || "member"
    });
    setShowUserModal(true);
  };

  const handleUserSave = async () => {
    try {
      if (selectedUser) {
        await updateDoc(doc(db, "users", selectedUser.id), userForm);
        setMessage({ type: "success", text: "User updated successfully" });
        setShowUserModal(false);
        loadAdminData();
      }
    } catch (error) {
      setMessage({ type: "danger", text: "Error updating user: " + error.message });
    }
  };

  const handleUserDelete = async (userId) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        await deleteDoc(doc(db, "users", userId));
        setMessage({ type: "success", text: "User deleted successfully" });
        loadAdminData();
      } catch (error) {
        setMessage({ type: "danger", text: "Error deleting user: " + error.message });
      }
    }
  };

  const handleCertEdit = (cert) => {
    setSelectedCert(cert);
    setCertForm({
      title: cert.title || "",
      issuer: cert.issuer || "",
      earnedDate: cert.earnedDate || new Date().toISOString().split("T")[0],
      credentialUrl: cert.credentialUrl || "",
      userId: cert.userId || ""
    });
    setShowCertModal(true);
  };

  const handleCertSave = async () => {
    try {
      if (selectedCert) {
        const updateData = { ...certForm };

        if (certImage) {
          const storageRef = ref(storage, `certifications/${selectedCert.id}`);
          await uploadBytes(storageRef, certImage);
          updateData.imageUrl = await getDownloadURL(storageRef);
        }

        await updateDoc(doc(db, "certifications", selectedCert.id), updateData);
        setMessage({ type: "success", text: "Certification updated successfully" });
        setShowCertModal(false);
        setCertImage(null);
        loadAdminData();
      }
    } catch (error) {
      setMessage({ type: "danger", text: "Error updating certification: " + error.message });
    }
  };

  const handleCertDelete = async (certId) => {
    if (window.confirm("Are you sure you want to delete this certification?")) {
      try {
        await deleteDoc(doc(db, "certifications", certId));
        setMessage({ type: "success", text: "Certification deleted successfully" });
        loadAdminData();
      } catch (error) {
        setMessage({ type: "danger", text: "Error deleting certification: " + error.message });
      }
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/");
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  if (!isAdmin) {
    return (
      <>
        <WhiteNavbar />
        <div className="wrapper" style={{ minHeight: "100vh" }}>
          <Container style={{ paddingTop: "100px" }}>
            <Alert color="danger">
              <h4>Access Denied</h4>
              <p>You do not have permission to access the admin dashboard.</p>
              <Button color="primary" onClick={handleLogout}>
                Return to Home
              </Button>
            </Alert>
          </Container>
        </div>
        <FooterDefault />
      </>
    );
  }

  if (loading) {
    return (
      <>
        <WhiteNavbar />
        <div className="wrapper" style={{ minHeight: "100vh", paddingTop: "100px", textAlign: "center" }}>
          <p>Loading admin dashboard...</p>
        </div>
      </>
    );
  }

  return (
    <>
      <WhiteNavbar />
      <div className="wrapper">
        <div className="main" style={{ marginTop: "60px", paddingBottom: "50px" }}>
          <div className="page-header" style={{ marginBottom: "30px" }}>
            <Container fluid>
              <Row>
                <Col md="12">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <h1 className="title">Admin Dashboard</h1>
                      <p className="category">Welcome back, {adminProfile?.displayName || user.email}</p>
                    </div>
                    <Button color="danger" onClick={handleLogout}>
                      <i className="now-ui-icons ui-1_lock-circle-open"></i> Logout
                    </Button>
                  </div>
                </Col>
              </Row>
            </Container>
          </div>

          {message.text && (
            <Container>
              <Alert color={message.type} style={{ marginBottom: "20px" }}>
                {message.text}
              </Alert>
            </Container>
          )}

          {/* KPI Cards */}
          <Container fluid>
            <Row className="mb-4">
              <Col lg="3" md="6" sm="12" className="mb-3">
                <Card className="card-stats" style={{ backgroundColor: "#51cbce", borderRadius: "10px" }}>
                  <CardBody>
                    <Row>
                      <Col xs="5">
                        <div
                          style={{
                            width: "60px",
                            height: "60px",
                            borderRadius: "12px",
                            backgroundColor: "rgba(255,255,255,0.3)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center"
                          }}
                        >
                          <i
                            className="now-ui-icons users_circle-08"
                            style={{ fontSize: "30px", color: "white" }}
                          ></i>
                        </div>
                      </Col>
                      <Col xs="7" style={{ textAlign: "right" }}>
                        <span style={{ color: "white", fontSize: "24px", fontWeight: "bold" }}>
                          {stats.totalUsers}
                        </span>
                        <p style={{ color: "rgba(255,255,255,0.8)", marginBottom: 0 }}>Total Users</p>
                      </Col>
                    </Row>
                  </CardBody>
                </Card>
              </Col>

              <Col lg="3" md="6" sm="12" className="mb-3">
                <Card className="card-stats" style={{ backgroundColor: "#6f42c1", borderRadius: "10px" }}>
                  <CardBody>
                    <Row>
                      <Col xs="5">
                        <div
                          style={{
                            width: "60px",
                            height: "60px",
                            borderRadius: "12px",
                            backgroundColor: "rgba(255,255,255,0.3)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center"
                          }}
                        >
                          <i
                            className="now-ui-icons education_paper"
                            style={{ fontSize: "30px", color: "white" }}
                          ></i>
                        </div>
                      </Col>
                      <Col xs="7" style={{ textAlign: "right" }}>
                        <span style={{ color: "white", fontSize: "24px", fontWeight: "bold" }}>
                          {stats.totalCertifications}
                        </span>
                        <p style={{ color: "rgba(255,255,255,0.8)", marginBottom: 0 }}>Certifications</p>
                      </Col>
                    </Row>
                  </CardBody>
                </Card>
              </Col>

              <Col lg="3" md="6" sm="12" className="mb-3">
                <Card className="card-stats" style={{ backgroundColor: "#0066CC", borderRadius: "10px" }}>
                  <CardBody>
                    <Row>
                      <Col xs="5">
                        <div
                          style={{
                            width: "60px",
                            height: "60px",
                            borderRadius: "12px",
                            backgroundColor: "rgba(255,255,255,0.3)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center"
                          }}
                        >
                          <i
                            className="now-ui-icons tech_mobile"
                            style={{ fontSize: "30px", color: "white" }}
                          ></i>
                        </div>
                      </Col>
                      <Col xs="7" style={{ textAlign: "right" }}>
                        <span style={{ color: "white", fontSize: "24px", fontWeight: "bold" }}>
                          {stats.googleUsers}
                        </span>
                        <p style={{ color: "rgba(255,255,255,0.8)", marginBottom: 0 }}>Google Auth</p>
                      </Col>
                    </Row>
                  </CardBody>
                </Card>
              </Col>

              <Col lg="3" md="6" sm="12" className="mb-3">
                <Card className="card-stats" style={{ backgroundColor: "#28A745", borderRadius: "10px" }}>
                  <CardBody>
                    <Row>
                      <Col xs="5">
                        <div
                          style={{
                            width: "60px",
                            height: "60px",
                            borderRadius: "12px",
                            backgroundColor: "rgba(255,255,255,0.3)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center"
                          }}
                        >
                          <i
                            className="now-ui-icons ui-1_email-85"
                            style={{ fontSize: "30px", color: "white" }}
                          ></i>
                        </div>
                      </Col>
                      <Col xs="7" style={{ textAlign: "right" }}>
                        <span style={{ color: "white", fontSize: "24px", fontWeight: "bold" }}>
                          {stats.emailUsers}
                        </span>
                        <p style={{ color: "rgba(255,255,255,0.8)", marginBottom: 0 }}>Email Auth</p>
                      </Col>
                    </Row>
                  </CardBody>
                </Card>
              </Col>
            </Row>
          </Container>

          {/* Tabs for Users and Certifications */}
          <Container fluid>
            <Card>
              <CardHeader>
                <Nav tabs>
                  <NavItem>
                    <NavLink
                      href="#pablo"
                      active={activeTab === "dashboard"}
                      onClick={(e) => {
                        e.preventDefault();
                        setActiveTab("dashboard");
                      }}
                    >
                      Dashboard
                    </NavLink>
                  </NavItem>
                  <NavItem>
                    <NavLink
                      href="#pablo"
                      active={activeTab === "users"}
                      onClick={(e) => {
                        e.preventDefault();
                        setActiveTab("users");
                      }}
                    >
                      Users Management
                    </NavLink>
                  </NavItem>
                  <NavItem>
                    <NavLink
                      href="#pablo"
                      active={activeTab === "certifications"}
                      onClick={(e) => {
                        e.preventDefault();
                        setActiveTab("certifications");
                      }}
                    >
                      Certifications Management
                    </NavLink>
                  </NavItem>
                </Nav>
              </CardHeader>
              <CardBody>
                <TabContent activeTab={activeTab}>
                  {/* Dashboard Tab */}
                  <TabPane tabId="dashboard">
                    <Row>
                      <Col md="12">
                        <Card>
                          <CardHeader>
                            <h4>System Overview</h4>
                          </CardHeader>
                          <CardBody>
                            <Row>
                              <Col md="6">
                                <h5>Quick Stats</h5>
                                <ul style={{ listStyle: "none", padding: 0 }}>
                                  <li style={{ padding: "10px 0", borderBottom: "1px solid #eee" }}>
                                    <strong>Total Users:</strong> {stats.totalUsers}
                                  </li>
                                  <li style={{ padding: "10px 0", borderBottom: "1px solid #eee" }}>
                                    <strong>Total Certifications:</strong> {stats.totalCertifications}
                                  </li>
                                  <li style={{ padding: "10px 0", borderBottom: "1px solid #eee" }}>
                                    <strong>Google OAuth Users:</strong> {stats.googleUsers}
                                  </li>
                                  <li style={{ padding: "10px 0" }}>
                                    <strong>Email Auth Users:</strong> {stats.emailUsers}
                                  </li>
                                </ul>
                              </Col>
                              <Col md="6">
                                <h5>Recent Activity</h5>
                                <p style={{ color: "#666" }}>
                                  <i className="now-ui-icons ui-1_check"></i> {stats.totalUsers} registered users
                                </p>
                                <p style={{ color: "#666" }}>
                                  <i className="now-ui-icons ui-1_check"></i> {stats.totalCertifications} certifications added
                                </p>
                                <p style={{ color: "#666" }}>
                                  <i className="now-ui-icons ui-1_check"></i> Admin dashboard active
                                </p>
                              </Col>
                            </Row>
                          </CardBody>
                        </Card>
                      </Col>
                    </Row>
                  </TabPane>

                  {/* Users Tab */}
                  <TabPane tabId="users">
                    <Row>
                      <Col md="12">
                        <div style={{ overflowX: "auto" }}>
                          <Table striped hover responsive>
                            <thead>
                              <tr style={{ backgroundColor: "#f8f9fa" }}>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Auth Method</th>
                                <th>Role</th>
                                <th>Joined</th>
                                <th>Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {users.map((userItem) => (
                                <tr key={userItem.id}>
                                  <td>
                                    <strong>{userItem.displayName || "N/A"}</strong>
                                  </td>
                                  <td>{userItem.email}</td>
                                  <td>
                                    <BadgeUI color={userItem.authMethod === "google" ? "info" : "success"}>
                                      {userItem.authMethod === "google" ? "Google" : "Email"}
                                    </BadgeUI>
                                  </td>
                                  <td>
                                    <BadgeUI color={userItem.role === "admin" ? "danger" : "primary"}>
                                      {userItem.role || "member"}
                                    </BadgeUI>
                                  </td>
                                  <td>{userItem.createdAt ? new Date(userItem.createdAt).toLocaleDateString() : "N/A"}</td>
                                  <td>
                                    <Button
                                      size="sm"
                                      color="warning"
                                      onClick={() => handleUserEdit(userItem)}
                                      style={{ marginRight: "5px" }}
                                    >
                                      <i className="now-ui-icons ui-2_settings-90"></i> Edit
                                    </Button>
                                    <Button
                                      size="sm"
                                      color="danger"
                                      onClick={() => handleUserDelete(userItem.id)}
                                    >
                                      <i className="now-ui-icons ui-1_trash"></i> Delete
                                    </Button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </Table>
                        </div>
                      </Col>
                    </Row>
                  </TabPane>

                  {/* Certifications Tab */}
                  <TabPane tabId="certifications">
                    <Row>
                      <Col md="12">
                        <div style={{ overflowX: "auto" }}>
                          <Table striped hover responsive>
                            <thead>
                              <tr style={{ backgroundColor: "#f8f9fa" }}>
                                <th>Title</th>
                                <th>Issuer</th>
                                <th>User</th>
                                <th>Earned Date</th>
                                <th>Credential</th>
                                <th>Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {certifications.map((cert) => {
                                const certUser = users.find(u => u.id === cert.userId);
                                return (
                                  <tr key={cert.id}>
                                    <td>
                                      <strong>{cert.title || "N/A"}</strong>
                                    </td>
                                    <td>{cert.issuer || "N/A"}</td>
                                    <td>{certUser?.displayName || certUser?.email || "Unknown"}</td>
                                    <td>{cert.earnedDate ? new Date(cert.earnedDate).toLocaleDateString() : "N/A"}</td>
                                    <td>
                                      {cert.credentialUrl ? (
                                        <a href={cert.credentialUrl} target="_blank" rel="noopener noreferrer">
                                          <BadgeUI color="info">View</BadgeUI>
                                        </a>
                                      ) : (
                                        <BadgeUI color="secondary">None</BadgeUI>
                                      )}
                                    </td>
                                    <td>
                                      <Button
                                        size="sm"
                                        color="warning"
                                        onClick={() => handleCertEdit(cert)}
                                        style={{ marginRight: "5px" }}
                                      >
                                        <i className="now-ui-icons ui-2_settings-90"></i> Edit
                                      </Button>
                                      <Button
                                        size="sm"
                                        color="danger"
                                        onClick={() => handleCertDelete(cert.id)}
                                      >
                                        <i className="now-ui-icons ui-1_trash"></i> Delete
                                      </Button>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </Table>
                        </div>
                      </Col>
                    </Row>
                  </TabPane>
                </TabContent>
              </CardBody>
            </Card>
          </Container>
        </div>
      </div>

      {/* User Edit Modal */}
      <Modal isOpen={showUserModal} toggle={() => setShowUserModal(false)} size="lg">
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
                disabled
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
          <Button color="primary" onClick={handleUserSave}>
            Save Changes
          </Button>
        </ModalFooter>
      </Modal>

      {/* Certification Edit Modal */}
      <Modal isOpen={showCertModal} toggle={() => setShowCertModal(false)} size="lg">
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
                type="text"
                name="issuer"
                id="issuer"
                value={certForm.issuer}
                onChange={(e) => setCertForm({ ...certForm, issuer: e.target.value })}
              />
            </FormGroup>
            <FormGroup>
              <Label for="earnedDate">Earned Date</Label>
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
              <Label for="certImage">Certificate Image</Label>
              <Input
                type="file"
                name="certImage"
                id="certImage"
                accept="image/*"
                onChange={(e) => setCertImage(e.target.files[0])}
              />
            </FormGroup>
          </Form>
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={() => setShowCertModal(false)}>
            Cancel
          </Button>
          <Button color="primary" onClick={handleCertSave}>
            Save Changes
          </Button>
        </ModalFooter>
      </Modal>

      <FooterDefault />
    </>
  );
}
