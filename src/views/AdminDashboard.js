import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Container, Row, Col, Card, CardBody, Table, Badge as BadgeUI } from "reactstrap";
import { useAuth } from "context/AuthContext";
import { collection, getDocs, doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "config/firebaseConfig";
import WhiteNavbar from "components/Navbars/WhiteNavbar";
import FooterDefault from "components/Footers/FooterDefault";

const SUPER_ADMIN_EMAIL = "dubeune@gmail.com";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCertifications: 0,
    googleUsers: 0,
    emailUsers: 0
  });

  useEffect(() => {
    if (!user) {
      navigate("/certification-login");
      return;
    }

    // Check if user is SuperAdmin
    if (user.email === SUPER_ADMIN_EMAIL) {
      setIsAdmin(true);
      loadAdminData();
    } else {
      setIsAdmin(false);
      setLoading(false);
    }
  }, [user, navigate]);

  const loadAdminData = async () => {
    try {
      // Get all users
      const usersSnapshot = await getDocs(collection(db, "users"));
      const usersData = [];
      let totalCerts = 0;
      let googleCount = 0;
      let emailCount = 0;

      for (const userDoc of usersSnapshot.docs) {
        const userData = userDoc.data();
        usersData.push({
          id: userDoc.id,
          email: userData.email,
          displayName: userData.displayName,
          certCount: userData.certifications ? userData.certifications.length : 0,
          createdAt: userData.createdAt
        });
        totalCerts += userData.certifications ? userData.certifications.length : 0;
        if (userData.email.includes("@")) {
          if (userData.email.includes("@gmail") || userData.email.includes("@outlook")) {
            emailCount++;
          } else {
            googleCount++;
          }
        }
      }

      setUsers(usersData);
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
      <div className="page-header" style={{ paddingTop: "120px", paddingBottom: "60px", minHeight: "auto" }}>
        <Container>
          <Row className="align-items-center">
            <Col md="8">
              <h1 className="title">Admin Dashboard</h1>
              <p className="category">Welcome, {user.email}</p>
            </Col>
            <Col md="4" className="text-right">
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
        {/* Stats Row */}
        <Row className="mb-5">
          <Col md="3">
            <Card>
              <CardBody className="text-center">
                <h3 className="text-primary">{stats.totalUsers}</h3>
                <p className="text-muted">Total Users</p>
              </CardBody>
            </Card>
          </Col>
          <Col md="3">
            <Card>
              <CardBody className="text-center">
                <h3 className="text-info">{stats.totalCertifications}</h3>
                <p className="text-muted">Total Certifications</p>
              </CardBody>
            </Card>
          </Col>
          <Col md="3">
            <Card>
              <CardBody className="text-center">
                <h3 className="text-success">{stats.googleUsers}</h3>
                <p className="text-muted">Google Auth Users</p>
              </CardBody>
            </Card>
          </Col>
          <Col md="3">
            <Card>
              <CardBody className="text-center">
                <h3 className="text-warning">{stats.emailUsers}</h3>
                <p className="text-muted">Email Auth Users</p>
              </CardBody>
            </Card>
          </Col>
        </Row>

        {/* Users Table */}
        <h3 className="mb-4">Users</h3>
        <Card>
          <CardBody>
            {users.length === 0 ? (
              <p className="text-muted">No users yet</p>
            ) : (
              <Table striped responsive>
                <thead>
                  <tr>
                    <th>Email</th>
                    <th>Name</th>
                    <th>Certifications</th>
                    <th>Joined</th>
                    <th>Admin Status</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td>{user.email}</td>
                      <td>{user.displayName || "N/A"}</td>
                      <td>{user.certCount}</td>
                      <td>{user.createdAt ? new Date(user.createdAt.seconds * 1000).toLocaleDateString() : "N/A"}</td>
                      <td>
                        {user.email === SUPER_ADMIN_EMAIL ? (
                          <BadgeUI color="danger">SuperAdmin</BadgeUI>
                        ) : (
                          <BadgeUI color="secondary">User</BadgeUI>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </CardBody>
        </Card>
      </Container>

      <FooterDefault />
    </>
  );
}
