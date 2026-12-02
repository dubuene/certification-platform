import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Button,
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
  Alert,
  Row,
  Col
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
import { db } from "config/firebaseConfig";
import WhiteNavbar from "components/Navbars/WhiteNavbar";
import FooterDefault from "components/Footers/FooterDefault";

const SUPER_ADMIN_EMAIL = "dubeune@gmail.com";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user, logout, loading: authLoading } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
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
  const [isNewUser, setIsNewUser] = useState(false);
  const [isNewCert, setIsNewCert] = useState(false);
  const [userForm, setUserForm] = useState({ displayName: "", email: "", permission: "member", role: "", createdAt: "" });
  const [certForm, setCertForm] = useState({
    title: "",
    issuer: "",
    earnedDate: new Date().toISOString().split("T")[0],
    credentialUrl: "",
    userId: ""
  });
  const [message, setMessage] = useState({ type: "", text: "" });
  const [adminProfile, setAdminProfile] = useState(null);

  useEffect(() => {
    if (authLoading) {
      return;
    }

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
  }, [user, authLoading, navigate]);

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

  const handleAddUser = () => {
    setIsNewUser(true);
    setSelectedUser(null);
    setUserForm({ displayName: "", email: "", permission: "member", role: "", createdAt: new Date().toISOString().split('T')[0] });
    setShowUserModal(true);
  };

  const handleUserEdit = (user) => {
    setIsNewUser(false);
    setSelectedUser(user);
    let createdAtStr = "";
    if (user.createdAt) {
      if (typeof user.createdAt === 'string') {
        createdAtStr = user.createdAt.split('T')[0];
      } else if (user.createdAt.toDate) {
        createdAtStr = user.createdAt.toDate().toISOString().split('T')[0];
      }
    }
    setUserForm({
      displayName: user.displayName || "",
      email: user.email || "",
      permission: user.permission || "member",
      role: user.role || "",
      createdAt: createdAtStr
    });
    setShowUserModal(true);
  };

  const handleUserSave = async () => {
    try {
      const saveData = {
        displayName: userForm.displayName,
        email: userForm.email,
        permission: userForm.permission,
        role: userForm.role
      };

      if (isNewUser) {
        await addDoc(collection(db, "users"), {
          ...saveData,
          createdAt: userForm.createdAt ? new Date(userForm.createdAt).toISOString() : new Date().toISOString(),
          authMethod: "email"
        });
        setMessage({ type: "success", text: "User created successfully" });
      } else if (selectedUser) {
        if (userForm.createdAt) {
          saveData.createdAt = new Date(userForm.createdAt).toISOString();
        }
        await updateDoc(doc(db, "users", selectedUser.id), saveData);
        setMessage({ type: "success", text: "User updated successfully" });
      }
      setShowUserModal(false);
      setIsNewUser(false);
      loadAdminData();
    } catch (error) {
      setMessage({ type: "danger", text: "Error saving user: " + error.message });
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

  const handleAddCert = () => {
    setIsNewCert(true);
    setSelectedCert(null);
    setCertForm({
      title: "",
      issuer: "",
      earnedDate: new Date().toISOString().split("T")[0],
      credentialUrl: "",
      userId: users.length > 0 ? users[0].id : ""
    });
    setShowCertModal(true);
  };

  const handleCertEdit = (cert) => {
    setIsNewCert(false);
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

  const updateCertificationCount = async (userId) => {
    try {
      const userCertsSnapshot = await getDocs(query(collection(db, "certifications"), where("userId", "==", userId)));
      const count = userCertsSnapshot.size;
      await updateDoc(doc(db, "users", userId), { certificationCount: count });
    } catch (error) {
      console.error("Error updating certification count:", error);
    }
  };

  const handleCertSave = async () => {
    try {
      // Validate required fields
      if (!certForm.title || !certForm.issuer || !certForm.userId) {
        setMessage({ type: "warning", text: "Please fill in all required fields (Title, Issuer, User)" });
        return;
      }

      const certData = {
        title: certForm.title,
        issuer: certForm.issuer,
        earnedDate: certForm.earnedDate,
        credentialUrl: certForm.credentialUrl,
        userId: certForm.userId
      };

      if (isNewCert) {
        console.log("Creating new certification:", certData);
        const docRef = await addDoc(collection(db, "certifications"), {
          ...certData,
          createdAt: new Date().toISOString()
        });
        console.log("Certification created with ID:", docRef.id);
        setMessage({ type: "success", text: "Certification created successfully!" });
        // Update certification count
        await updateCertificationCount(certForm.userId);
      } else if (selectedCert) {
        console.log("Updating certification:", certData);
        await updateDoc(doc(db, "certifications", selectedCert.id), certData);
        console.log("Certification updated");
        setMessage({ type: "success", text: "Certification updated successfully!" });
        // Update certification count if userId changed
        if (selectedCert.userId !== certForm.userId) {
          await updateCertificationCount(selectedCert.userId);
          await updateCertificationCount(certForm.userId);
        }
      }

      setShowCertModal(false);
      setIsNewCert(false);
      await loadAdminData();
    } catch (error) {
      console.error("Error saving certification:", error);
      setMessage({ type: "danger", text: "Error saving certification: " + error.message });
    }
  };

  const handleCertDelete = async (certId) => {
    if (window.confirm("Are you sure you want to delete this certification?")) {
      try {
        const certDoc = await getDoc(doc(db, "certifications", certId));
        const certUserId = certDoc.data().userId;

        await deleteDoc(doc(db, "certifications", certId));
        setMessage({ type: "success", text: "Certification deleted successfully" });

        // Update certification count
        await updateCertificationCount(certUserId);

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
        <div style={{ marginTop: "60px", padding: "30px" }}>
          <Alert color="danger">
            <h4>Access Denied</h4>
            <p>You do not have permission to access the admin dashboard.</p>
            <Button color="primary" onClick={handleLogout}>
              Return to Home
            </Button>
          </Alert>
        </div>
        <FooterDefault />
      </>
    );
  }

  if (loading) {
    return (
      <>
        <WhiteNavbar />
        <div style={{ marginTop: "60px", padding: "30px", textAlign: "center" }}>
          <p>Loading admin dashboard...</p>
        </div>
      </>
    );
  }

  return (
    <>
      <WhiteNavbar />
      <div style={{ display: "flex", marginTop: "60px", minHeight: "calc(100vh - 60px)" }}>
        {/* Sidebar */}
        <div
          style={{
            width: sidebarOpen ? "250px" : "0px",
            backgroundColor: "#1a1a2e",
            color: "white",
            padding: sidebarOpen ? "20px" : "0",
            transition: "width 0.3s ease, padding 0.3s ease",
            overflow: "hidden",
            borderRight: "1px solid #e9ecef",
            flexShrink: 0
          }}
        >
          <h5 style={{ marginBottom: "25px", marginTop: 0, color: "white" }}>Navigation</h5>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <a
              href="#pablo"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab("dashboard");
              }}
              style={{
                padding: "12px 15px",
                borderRadius: "6px",
                backgroundColor: activeTab === "dashboard" ? "#51cbce" : "transparent",
                color: "white",
                textDecoration: "none",
                cursor: "pointer",
                transition: "background-color 0.2s"
              }}
            >
              <i className="now-ui-icons design_app" style={{ marginRight: "10px" }}></i> Dashboard
            </a>
            <a
              href="#pablo"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab("users");
              }}
              style={{
                padding: "12px 15px",
                borderRadius: "6px",
                backgroundColor: activeTab === "users" ? "#51cbce" : "transparent",
                color: "white",
                textDecoration: "none",
                cursor: "pointer",
                transition: "background-color 0.2s"
              }}
            >
              <i className="now-ui-icons users_circle-08" style={{ marginRight: "10px" }}></i> Users
            </a>
            <a
              href="#pablo"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab("certifications");
              }}
              style={{
                padding: "12px 15px",
                borderRadius: "6px",
                backgroundColor: activeTab === "certifications" ? "#51cbce" : "transparent",
                color: "white",
                textDecoration: "none",
                cursor: "pointer",
                transition: "background-color 0.2s"
              }}
            >
              <i className="now-ui-icons education_paper" style={{ marginRight: "10px" }}></i> Certifications
            </a>
            <hr style={{ borderColor: "rgba(255,255,255,0.2)", margin: "12px 0" }} />
            <a
              href="#pablo"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab("profile");
              }}
              style={{
                padding: "12px 15px",
                borderRadius: "6px",
                backgroundColor: activeTab === "profile" ? "#51cbce" : "transparent",
                color: "white",
                textDecoration: "none",
                cursor: "pointer",
                transition: "background-color 0.2s"
              }}
            >
              <i className="now-ui-icons users_single-02" style={{ marginRight: "10px" }}></i> Profile
            </a>
            <a
              href="#pablo"
              onClick={(e) => {
                e.preventDefault();
                handleLogout();
              }}
              style={{
                padding: "12px 15px",
                borderRadius: "6px",
                backgroundColor: "transparent",
                color: "white",
                textDecoration: "none",
                cursor: "pointer",
                transition: "background-color 0.2s"
              }}
            >
              <i className="now-ui-icons ui-1_lock-circle-open" style={{ marginRight: "10px" }}></i> Logout
            </a>
          </div>
        </div>

        {/* Main Content */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          {/* Header */}
          <div
            style={{
              backgroundColor: "white",
              borderBottom: "1px solid #e9ecef",
              padding: "15px 30px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              height: "auto"
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
              <Button
                color="link"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                style={{ padding: 0, color: "#1a1a2e" }}
              >
                <i className="now-ui-icons ui-1_align-center-h" style={{ fontSize: "20px" }}></i>
              </Button>
              <div>
                <h5 style={{ margin: 0, color: "#1a1a2e", fontSize: "16px" }}>Admin Dashboard</h5>
                <p style={{ margin: 0, fontSize: "11px", color: "#8898aa" }}>
                  Welcome back, {adminProfile?.displayName || user.email}
                </p>
              </div>
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <Button
                color="info"
                onClick={() => window.open(window.location.origin, "_blank")}
                size="sm"
              >
                <i className="now-ui-icons arrows-1_share-66"></i> View Site
              </Button>
              <Button color="danger" onClick={handleLogout} size="sm">
                <i className="now-ui-icons ui-1_lock-circle-open"></i> Logout
              </Button>
            </div>
          </div>

          {/* Page Content */}
          <div style={{ flex: 1, padding: "30px", overflowY: "auto" }}>
            {message.text && (
              <Alert color={message.type} style={{ marginBottom: "20px" }}>
                {message.text}
              </Alert>
            )}

            {/* KPI Cards */}
            <Row className="mb-4">
              <Col lg="3" md="6" sm="12" className="mb-3">
                <Card style={{ backgroundColor: "#51cbce", borderRadius: "10px", border: "none" }}>
                  <CardBody>
                    <Row>
                      <Col xs="5">
                        <div
                          style={{
                            width: "50px",
                            height: "50px",
                            borderRadius: "10px",
                            backgroundColor: "rgba(255,255,255,0.3)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center"
                          }}
                        >
                          <i className="now-ui-icons users_circle-08" style={{ fontSize: "26px", color: "white" }}></i>
                        </div>
                      </Col>
                      <Col xs="7" style={{ textAlign: "right" }}>
                        <span style={{ color: "white", fontSize: "22px", fontWeight: "bold" }}>
                          {stats.totalUsers}
                        </span>
                        <p style={{ color: "rgba(255,255,255,0.9)", marginBottom: 0, fontSize: "12px" }}>Total Users</p>
                      </Col>
                    </Row>
                  </CardBody>
                </Card>
              </Col>

              <Col lg="3" md="6" sm="12" className="mb-3">
                <Card style={{ backgroundColor: "#6f42c1", borderRadius: "10px", border: "none" }}>
                  <CardBody>
                    <Row>
                      <Col xs="5">
                        <div
                          style={{
                            width: "50px",
                            height: "50px",
                            borderRadius: "10px",
                            backgroundColor: "rgba(255,255,255,0.3)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center"
                          }}
                        >
                          <i className="now-ui-icons education_paper" style={{ fontSize: "26px", color: "white" }}></i>
                        </div>
                      </Col>
                      <Col xs="7" style={{ textAlign: "right" }}>
                        <span style={{ color: "white", fontSize: "22px", fontWeight: "bold" }}>
                          {stats.totalCertifications}
                        </span>
                        <p style={{ color: "rgba(255,255,255,0.9)", marginBottom: 0, fontSize: "12px" }}>Certifications</p>
                      </Col>
                    </Row>
                  </CardBody>
                </Card>
              </Col>

              <Col lg="3" md="6" sm="12" className="mb-3">
                <Card style={{ backgroundColor: "#0066CC", borderRadius: "10px", border: "none" }}>
                  <CardBody>
                    <Row>
                      <Col xs="5">
                        <div
                          style={{
                            width: "50px",
                            height: "50px",
                            borderRadius: "10px",
                            backgroundColor: "rgba(255,255,255,0.3)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center"
                          }}
                        >
                          <i className="now-ui-icons tech_mobile" style={{ fontSize: "26px", color: "white" }}></i>
                        </div>
                      </Col>
                      <Col xs="7" style={{ textAlign: "right" }}>
                        <span style={{ color: "white", fontSize: "22px", fontWeight: "bold" }}>
                          {stats.googleUsers}
                        </span>
                        <p style={{ color: "rgba(255,255,255,0.9)", marginBottom: 0, fontSize: "12px" }}>Google Auth</p>
                      </Col>
                    </Row>
                  </CardBody>
                </Card>
              </Col>

              <Col lg="3" md="6" sm="12" className="mb-3">
                <Card style={{ backgroundColor: "#28A745", borderRadius: "10px", border: "none" }}>
                  <CardBody>
                    <Row>
                      <Col xs="5">
                        <div
                          style={{
                            width: "50px",
                            height: "50px",
                            borderRadius: "10px",
                            backgroundColor: "rgba(255,255,255,0.3)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center"
                          }}
                        >
                          <i className="now-ui-icons ui-1_email-85" style={{ fontSize: "26px", color: "white" }}></i>
                        </div>
                      </Col>
                      <Col xs="7" style={{ textAlign: "right" }}>
                        <span style={{ color: "white", fontSize: "22px", fontWeight: "bold" }}>
                          {stats.emailUsers}
                        </span>
                        <p style={{ color: "rgba(255,255,255,0.9)", marginBottom: 0, fontSize: "12px" }}>Email Auth</p>
                      </Col>
                    </Row>
                  </CardBody>
                </Card>
              </Col>
            </Row>

            {/* Tabs */}
            <Card>
              <CardHeader>
                <Nav tabs>
                  <NavItem>
                    <NavLink
                      href="#pablo"
                      active={activeTab === "profile"}
                      onClick={(e) => {
                        e.preventDefault();
                        setActiveTab("profile");
                      }}
                    >
                      Profile
                    </NavLink>
                  </NavItem>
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
                      Users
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
                      Certifications
                    </NavLink>
                  </NavItem>
                </Nav>
              </CardHeader>
              <CardBody>
                <TabContent activeTab={activeTab}>
                  {/* Profile Tab */}
                  <TabPane tabId="profile">
                    <Row>
                      <Col md="6">
                        <Card>
                          <CardHeader>
                            <h4>Admin Profile</h4>
                          </CardHeader>
                          <CardBody>
                            <div style={{ marginBottom: "20px" }}>
                              <label style={{ fontWeight: "600", color: "#525f7f" }}>Display Name</label>
                              <p style={{ marginTop: "5px", fontSize: "14px" }}>{adminProfile?.displayName || "N/A"}</p>
                            </div>
                            <div style={{ marginBottom: "20px" }}>
                              <label style={{ fontWeight: "600", color: "#525f7f" }}>Email</label>
                              <p style={{ marginTop: "5px", fontSize: "14px" }}>{adminProfile?.email || "N/A"}</p>
                            </div>
                            <div style={{ marginBottom: "20px" }}>
                              <label style={{ fontWeight: "600", color: "#525f7f" }}>Role</label>
                              <p style={{ marginTop: "5px", fontSize: "14px" }}>{adminProfile?.role || "Administrator"}</p>
                            </div>
                            <div style={{ marginBottom: "20px" }}>
                              <label style={{ fontWeight: "600", color: "#525f7f" }}>Account Status</label>
                              <BadgeUI color="success" style={{ fontSize: "12px" }}>
                                Active
                              </BadgeUI>
                            </div>
                            <div style={{ marginBottom: "20px" }}>
                              <label style={{ fontWeight: "600", color: "#525f7f" }}>Join Date</label>
                              <p style={{ marginTop: "5px", fontSize: "14px" }}>
                                {adminProfile?.createdAt
                                  ? new Date(adminProfile.createdAt).toLocaleDateString()
                                  : "N/A"}
                              </p>
                            </div>
                            <div style={{ marginBottom: "20px" }}>
                              <label style={{ fontWeight: "600", color: "#525f7f" }}>Certifications Managed</label>
                              <p style={{ marginTop: "5px", fontSize: "14px" }}>{stats.totalCertifications}</p>
                            </div>
                            <div style={{ marginBottom: "20px" }}>
                              <label style={{ fontWeight: "600", color: "#525f7f" }}>Users Managed</label>
                              <p style={{ marginTop: "5px", fontSize: "14px" }}>{stats.totalUsers}</p>
                            </div>
                          </CardBody>
                        </Card>
                      </Col>
                    </Row>
                  </TabPane>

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
                            </Row>
                          </CardBody>
                        </Card>
                      </Col>
                    </Row>
                  </TabPane>

                  {/* Users Tab */}
                  <TabPane tabId="users">
                    <div style={{ marginBottom: "20px" }}>
                      <Button color="primary" onClick={handleAddUser}>
                        <i className="now-ui-icons ui-1_simple-add"></i> Add User
                      </Button>
                    </div>
                    <div style={{ overflowX: "auto" }}>
                      <Table hover responsive style={{ marginBottom: 0 }}>
                        <thead style={{ backgroundColor: "#f8f9fa", borderTop: "1px solid #e9ecef" }}>
                          <tr>
                            <th style={{ fontSize: "12px", fontWeight: "600", textTransform: "uppercase", color: "#525f7f" }}>
                              Author
                            </th>
                            <th style={{ fontSize: "12px", fontWeight: "600", textTransform: "uppercase", color: "#525f7f" }}>
                              Auth Method
                            </th>
                            <th style={{ fontSize: "12px", fontWeight: "600", textTransform: "uppercase", color: "#525f7f" }}>
                              Role
                            </th>
                            <th style={{ fontSize: "12px", fontWeight: "600", textTransform: "uppercase", color: "#525f7f" }}>
                              Status
                            </th>
                            <th style={{ fontSize: "12px", fontWeight: "600", textTransform: "uppercase", color: "#525f7f" }}>
                              Joined
                            </th>
                            <th style={{ fontSize: "12px", fontWeight: "600", textTransform: "uppercase", color: "#525f7f" }}>
                              Action
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {users.map((userItem) => (
                            <tr key={userItem.id} style={{ borderBottom: "1px solid #e9ecef" }}>
                              <td style={{ paddingTop: "15px", paddingBottom: "15px" }}>
                                <div style={{ display: "flex", alignItems: "center" }}>
                                  <div
                                    style={{
                                      width: "36px",
                                      height: "36px",
                                      borderRadius: "8px",
                                      backgroundColor: "#51cbce",
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                      marginRight: "12px",
                                      color: "white",
                                      fontSize: "14px",
                                      fontWeight: "bold"
                                    }}
                                  >
                                    {userItem.displayName?.charAt(0).toUpperCase() || userItem.email?.charAt(0).toUpperCase()}
                                  </div>
                                  <div>
                                    <p style={{ margin: 0, fontSize: "13px", fontWeight: "500", color: "#32325d" }}>
                                      {userItem.displayName || "N/A"}
                                    </p>
                                    <p style={{ margin: 0, fontSize: "11px", color: "#8898aa" }}>
                                      {userItem.email}
                                    </p>
                                  </div>
                                </div>
                              </td>
                              <td>
                                <BadgeUI color={userItem.authMethod === "google" ? "info" : "success"} style={{ fontSize: "11px" }}>
                                  {userItem.authMethod === "google" ? "Google" : "Email"}
                                </BadgeUI>
                              </td>
                              <td>
                                <BadgeUI color={userItem.role === "admin" ? "danger" : "primary"} style={{ fontSize: "11px" }}>
                                  {userItem.role || "member"}
                                </BadgeUI>
                              </td>
                              <td>
                                <BadgeUI color="success" style={{ fontSize: "11px" }}>
                                  active
                                </BadgeUI>
                              </td>
                              <td>
                                <span style={{ fontSize: "11px", color: "#8898aa" }}>
                                  {userItem.createdAt ? new Date(userItem.createdAt).toLocaleDateString() : "N/A"}
                                </span>
                              </td>
                              <td>
                                <a
                                  href="#pablo"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handleUserEdit(userItem);
                                  }}
                                  style={{ color: "#51cbce", fontSize: "11px", fontWeight: "600", marginRight: "10px", textDecoration: "none" }}
                                >
                                  Edit
                                </a>
                                <a
                                  href="#pablo"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handleUserDelete(userItem.id);
                                  }}
                                  style={{ color: "#f5365c", fontSize: "11px", fontWeight: "600", textDecoration: "none" }}
                                >
                                  Delete
                                </a>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    </div>
                  </TabPane>

                  {/* Certifications Tab */}
                  <TabPane tabId="certifications">
                    <div style={{ marginBottom: "20px" }}>
                      <Button color="success" onClick={handleAddCert}>
                        <i className="now-ui-icons ui-1_simple-add"></i> Add Certification
                      </Button>
                    </div>
                    <div style={{ overflowX: "auto" }}>
                      <Table hover responsive style={{ marginBottom: 0 }}>
                        <thead style={{ backgroundColor: "#f8f9fa", borderTop: "1px solid #e9ecef" }}>
                          <tr>
                            <th style={{ fontSize: "12px", fontWeight: "600", textTransform: "uppercase", color: "#525f7f" }}>
                              Title
                            </th>
                            <th style={{ fontSize: "12px", fontWeight: "600", textTransform: "uppercase", color: "#525f7f" }}>
                              Issuer
                            </th>
                            <th style={{ fontSize: "12px", fontWeight: "600", textTransform: "uppercase", color: "#525f7f" }}>
                              User
                            </th>
                            <th style={{ fontSize: "12px", fontWeight: "600", textTransform: "uppercase", color: "#525f7f" }}>
                              Status
                            </th>
                            <th style={{ fontSize: "12px", fontWeight: "600", textTransform: "uppercase", color: "#525f7f" }}>
                              Earned Date
                            </th>
                            <th style={{ fontSize: "12px", fontWeight: "600", textTransform: "uppercase", color: "#525f7f" }}>
                              Action
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {certifications.map((cert) => {
                            const certUser = users.find(u => u.id === cert.userId);
                            return (
                              <tr key={cert.id} style={{ borderBottom: "1px solid #e9ecef" }}>
                                <td style={{ paddingTop: "15px", paddingBottom: "15px" }}>
                                  <div style={{ display: "flex", alignItems: "center" }}>
                                    <div
                                      style={{
                                        width: "36px",
                                        height: "36px",
                                        borderRadius: "8px",
                                        backgroundColor: "#6f42c1",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        marginRight: "12px",
                                        color: "white",
                                        fontSize: "14px",
                                        fontWeight: "bold"
                                      }}
                                    >
                                      <i className="now-ui-icons education_paper"></i>
                                    </div>
                                    <div>
                                      <p style={{ margin: 0, fontSize: "13px", fontWeight: "500", color: "#32325d" }}>
                                        {cert.title || "N/A"}
                                      </p>
                                      <p style={{ margin: 0, fontSize: "11px", color: "#8898aa" }}>
                                        {cert.id.substring(0, 8)}...
                                      </p>
                                    </div>
                                  </div>
                                </td>
                                <td>
                                  <span style={{ fontSize: "13px", fontWeight: "500", color: "#32325d" }}>
                                    {cert.issuer || "N/A"}
                                  </span>
                                </td>
                                <td>
                                  <div style={{ display: "flex", alignItems: "center" }}>
                                    <div
                                      style={{
                                        width: "32px",
                                        height: "32px",
                                        borderRadius: "50%",
                                        backgroundColor: "#0066cc",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        marginRight: "10px",
                                        color: "white",
                                        fontSize: "11px",
                                        fontWeight: "bold"
                                      }}
                                    >
                                      {certUser?.displayName?.charAt(0).toUpperCase() || certUser?.email?.charAt(0).toUpperCase() || "?"}
                                    </div>
                                    <p style={{ margin: 0, fontSize: "11px", fontWeight: "500", color: "#32325d" }}>
                                      {certUser?.displayName || certUser?.email || "Unknown"}
                                    </p>
                                  </div>
                                </td>
                                <td>
                                  <BadgeUI color="success" style={{ fontSize: "11px" }}>
                                    verified
                                  </BadgeUI>
                                </td>
                                <td>
                                  <span style={{ fontSize: "11px", color: "#8898aa" }}>
                                    {cert.earnedDate ? new Date(cert.earnedDate).toLocaleDateString() : "N/A"}
                                  </span>
                                </td>
                                <td>
                                  <a
                                    href="#pablo"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      handleCertEdit(cert);
                                    }}
                                    style={{ color: "#51cbce", fontSize: "11px", fontWeight: "600", marginRight: "10px", textDecoration: "none" }}
                                  >
                                    Edit
                                  </a>
                                  <a
                                    href="#pablo"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      handleCertDelete(cert.id);
                                    }}
                                    style={{ color: "#f5365c", fontSize: "11px", fontWeight: "600", textDecoration: "none" }}
                                  >
                                    Delete
                                  </a>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </Table>
                    </div>
                  </TabPane>
                </TabContent>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>

      {/* User Modal */}
      <Modal isOpen={showUserModal} toggle={() => setShowUserModal(false)} size="lg">
        <ModalHeader toggle={() => setShowUserModal(false)}>
          {isNewUser ? "Add New User" : "Edit User"}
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
              <Label for="permission">Permission Level</Label>
              <Input
                type="select"
                name="permission"
                id="permission"
                value={userForm.permission}
                onChange={(e) => setUserForm({ ...userForm, permission: e.target.value })}
              >
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </Input>
            </FormGroup>
            <FormGroup>
              <Label for="role">Role/Title</Label>
              <Input
                type="text"
                name="role"
                id="role"
                placeholder="e.g., Manager, Developer, Analyst"
                value={userForm.role}
                onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
              />
            </FormGroup>
            <FormGroup>
              <Label for="createdAt">Join Date</Label>
              <Input
                type="date"
                name="createdAt"
                id="createdAt"
                value={userForm.createdAt}
                onChange={(e) => setUserForm({ ...userForm, createdAt: e.target.value })}
              />
            </FormGroup>
          </Form>
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={() => setShowUserModal(false)}>
            Cancel
          </Button>
          <Button color="primary" onClick={handleUserSave}>
            {isNewUser ? "Create User" : "Save Changes"}
          </Button>
        </ModalFooter>
      </Modal>

      {/* Certification Modal */}
      <Modal isOpen={showCertModal} toggle={() => setShowCertModal(false)} size="lg">
        <ModalHeader toggle={() => setShowCertModal(false)}>
          {isNewCert ? "Add New Certification" : "Edit Certification"}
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
              <Label for="userId">User</Label>
              <Input
                type="select"
                name="userId"
                id="userId"
                value={certForm.userId}
                onChange={(e) => setCertForm({ ...certForm, userId: e.target.value })}
              >
                <option value="">Select a user</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.displayName || u.email}
                  </option>
                ))}
              </Input>
            </FormGroup>
          </Form>
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={() => setShowCertModal(false)}>
            Cancel
          </Button>
          <Button color="success" onClick={handleCertSave}>
            {isNewCert ? "Create Certification" : "Save Changes"}
          </Button>
        </ModalFooter>
      </Modal>

      <FooterDefault />
    </>
  );
}
