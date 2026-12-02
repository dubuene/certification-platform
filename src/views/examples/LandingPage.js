import React from "react";

// reactstrap components
import {
  Button,
  Card,
  CardBody,
  CardFooter,
  CardTitle,
  Input,
  InputGroupAddon,
  InputGroupText,
  InputGroup,
  NavItem,
  NavLink,
  Nav,
  Container,
  Row,
  Col,
  Carousel,
  CarouselItem,
  CarouselIndicators
} from "reactstrap";

// core components
import DropdownFixedNavbar from "components/Navbars/DropdownFixedNavbar.js";
import LandingPageHeader from "components/Headers/LandingPageHeader.js";
import FooterDefault from "components/Footers/FooterDefault.js";

function LandingPage() {
  const [pills, setPills] = React.useState("1");
  const [firstFocus, setFirstFocus] = React.useState(false);
  const [emailFocus, setEmailFocus] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [animating, setAnimating] = React.useState(false);
  const certCount = 9;

  const onExiting = () => {
    setAnimating(true);
  };

  const onExited = () => {
    setAnimating(false);
  };

  const next = () => {
    if (animating) return;
    setActiveIndex((prev) => (prev + 1) % certCount);
  };

  const previous = () => {
    if (animating) return;
    setActiveIndex((prev) => (prev - 1 + certCount) % certCount);
  };

  const goToIndex = (newIndex) => {
    if (animating) return;
    setActiveIndex(newIndex);
  };

  const colors = [
    "#FFFFFF", // White
    "#DC3545", // Red
    "#0066CC", // Blue
    "#28A745", // Green
    "#6F42C1", // Purple
    "#FFA500"  // Orange
  ];

  const getCardColor = (index) => {
    return colors[index % colors.length];
  };

  React.useEffect(() => {
    document.body.classList.add("landing-page");
    document.body.classList.add("sidebar-collapse");
    document.documentElement.classList.remove("nav-open");
    window.scrollTo(0, 0);
    document.body.scrollTop = 0;
    return function cleanup() {
      document.body.classList.remove("landing-page");
      document.body.classList.remove("sidebar-collapse");
    };
  }, []);
  return (
    <>
      <DropdownFixedNavbar />
      <div className="wrapper">
        <LandingPageHeader />

        {/* Ticker Tape Certifications */}
        <div className="section" style={{ backgroundColor: "white", padding: "30px 0", marginTop: "-5px" }}>
          <Container fluid>
            <div style={{
              overflow: "hidden",
              backgroundColor: "white",
              borderRadius: "0"
            }}>
              <style>{`
                @keyframes ticker {
                  0% {
                    transform: translateX(100%);
                  }
                  100% {
                    transform: translateX(-100%);
                  }
                }

                .ticker-tape {
                  display: flex;
                  animation: ticker 60s linear infinite;
                  gap: 30px;
                }

                .ticker-tape:hover {
                  animation-play-state: paused;
                }

                .ticker-item {
                  flex-shrink: 0;
                  width: 150px;
                  height: 150px;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  border-radius: 12px;
                  cursor: pointer;
                  transition: transform 0.2s;
                  padding: 15px;
                }

                .ticker-item:hover {
                  transform: scale(1.05);
                }
              `}</style>

              <div className="ticker-tape">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
                  const links = {
                    1: "https://www.uofdjesuit.org/",
                    2: "https://www.tuskegee.edu/",
                    3: "https://www.credly.com/badges/462cee2c-4d22-4aad-bbdb-68d46fc5475a",
                    4: "https://www.credly.com/badges/09f2ef45-573b-48de-932d-3a4dd872f566",
                    5: null,
                    6: null,
                    7: null,
                    8: null,
                    9: null
                  };

                  return (
                    <div
                      key={num}
                      className="ticker-item"
                      style={{ backgroundColor: colors[num - 1] }}
                      onClick={() => {
                        if (links[num]) {
                          window.open(links[num], "_blank");
                        }
                      }}
                    >
                      <img
                        src={require("assets/certificates/cert" + num + ".png")}
                        alt={"Certificate " + num}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "contain"
                        }}
                      />
                    </div>
                  );
                })}

                {/* Duplicate for seamless loop */}
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
                  const links = {
                    1: "https://www.uofdjesuit.org/",
                    2: "https://www.tuskegee.edu/",
                    3: "https://www.credly.com/badges/462cee2c-4d22-4aad-bbdb-68d46fc5475a",
                    4: "https://www.credly.com/badges/09f2ef45-573b-48de-932d-3a4dd872f566",
                    5: null,
                    6: null,
                    7: null,
                    8: null,
                    9: null
                  };

                  return (
                    <div
                      key={`duplicate-${num}`}
                      className="ticker-item"
                      style={{ backgroundColor: colors[num - 1] }}
                      onClick={() => {
                        if (links[num]) {
                          window.open(links[num], "_blank");
                        }
                      }}
                    >
                      <img
                        src={require("assets/certificates/cert" + num + ".png")}
                        alt={"Certificate " + num}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "contain"
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </Container>
        </div>
        <div className="section section-about-us">
          <Container>
            <Row>
              <Col className="ml-auto mr-auto text-center" md="8">
                <h2 className="title">What is the goal?</h2>
                <h5 className="description" style={{ color: "#333" }}>
                  Outcome-Led: Consistent learning builds steady judgment across shifting projects and priorities. Holding lifetime Scrum.org PSM I and PSPO I credentials alongside an MIT xPRO Cybersecurity Certificate and Google AI Professional Badges supports clear, dependable work.
                </h5>
              </Col>
            </Row>
            <div className="separator separator-info"></div>
            <div className="section-story-overview">
              <Row>
                <Col md="6">
                  <div
                    className="image-container image-left"
                    style={{
                      backgroundImage:
                        "url(" + require("assets/img/skylight.png") + ")",
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                      backgroundRepeat: "no-repeat"
                    }}
                  >
                    <p className="blockquote blockquote-info">
                      Consistent self-improvement sharpens day-to-day judgment, backed by lifetime Scrum.org PSM I and PSPO I credentials alongside an MIT xPRO Cybersecurity Certificate and Google AI Professional Badges.
                    </p>
                  </div>
                  <div
                    className="image-container image-left-bottom"
                    style={{
                      backgroundImage:
                        "url(" + require("assets/img/bg24.jpg") + ")"
                    }}
                  ></div>
                </Col>
                <Col md="5">
                  <div
                    className="image-container image-right"
                    style={{
                      backgroundImage:
                        "url(" + require("assets/img/escher.png") + ")"
                    }}
                  ></div>
                  <h3>
                    Lifetime Scrum.org PSM I and PSPO I credentials sharpen agile delivery, while an MIT xPRO Cybersecurity Certificate and Google AI Professional Badges anchor practical work.
                  </h3>
                  <p>
                    Investing in oneself is one of the most worthwhile commitments you can make, and building capability through structured study pays lasting returns. My lifetime Scrum.org credentials—PSM I and PSPO I—anchor how I approach agile delivery and product value across changing teams and priorities. Even as tools and methods evolve rapidly, a strong foundation in practical frameworks keeps work focused on real outcomes.
                  </p>
                  <p>
                    Credentials matter most when they translate into everyday judgment rather than sitting on a shelf. My MIT xPRO Cybersecurity Certificate sharpens how I think about risk, trust, and protecting systems in connected environments. Paired with Google AI Professional Badges, these studies help me evaluate where modern workflows and AI can save time without sacrificing clarity or care.
                  </p>
                  <p>
                    Investing in oneself is one of the most worthwhile commitments you can make, and building capability through structured study pays lasting returns. My lifetime Scrum.org credentials—PSM I and PSPO I—anchor how I approach agile delivery and product value across changing teams and priorities. Even as tools and methods evolve rapidly, a strong foundation in practical frameworks keeps work focused on real outcomes.
                  </p>
                </Col>
              </Row>
            </div>
          </Container>
        </div>
        <div
          className="testimonials-1 section-image"
          style={{
            backgroundImage: "url(" + require("assets/img/bg19.jpg") + ")"
          }}
        >
          <Container>
            <Row>
              <Col className="ml-auto mr-auto text-center" md="6">
                <h2 className="title">MIT xPro</h2>
                <h4 className="description text-white">
                  Built for managers and executives navigating cyber risk, this 24-week program—requiring 15–20 hours per week (360–480 total hours)—grants 36 CEUs while covering threat defense, incident response, and security governance.
                </h4>
              </Col>
            </Row>
            <Row>
              <Col md="4">
                <Card className="card-testimonial">
                  <div className="card-avatar">
                    <a href="#pablo" onClick={(e) => e.preventDefault()}>
                      <img
                        alt="..."
                        className="img img-raised"
                        src={require("assets/img/testimonial1.png")}
                      ></img>
                    </a>
                  </div>
                  <CardBody>
                    <p className="card-description">
                      The program encouraged me to take new assignments leading to a promotion.
                    </p>
                  </CardBody>
                  <div className="icon icon-info">
                    <i className="fa fa-quote-right"></i>
                  </div>
                  <CardFooter>
                    <CardTitle tag="h4">Dana</CardTitle>
                  </CardFooter>
                </Card>
              </Col>
              <Col md="4">
                <Card className="card-testimonial">
                  <div className="card-avatar">
                    <a href="#pablo" onClick={(e) => e.preventDefault()}>
                      <img
                        alt="..."
                        className="img img-raised"
                        src={require("assets/img/testimonial2.png")}
                      ></img>
                    </a>
                  </div>
                  <CardBody>
                    <p className="card-description">
                      Having participants from around the globe gave me contacts I may not have been able to make so easily.
                    </p>
                  </CardBody>
                  <div className="icon icon-info">
                    <i className="fa fa-quote-right"></i>
                  </div>
                  <CardFooter>
                    <CardTitle tag="h4">Emma</CardTitle>
                  </CardFooter>
                </Card>
              </Col>
              <Col md="4">
                <Card className="card-testimonial">
                  <div className="card-avatar">
                    <a href="#pablo" onClick={(e) => e.preventDefault()}>
                      <img
                        alt="..."
                        className="img img-raised"
                        src={require("assets/img/testimonial3.png")}
                      ></img>
                    </a>
                  </div>
                  <CardBody>
                    <p className="card-description">
                      Understanding how medical records are targets for cybercriminals gave us awareness to establish better policies.
                    </p>
                  </CardBody>
                  <div className="icon icon-info">
                    <i className="fa fa-quote-right"></i>
                  </div>
                  <CardFooter>
                    <CardTitle tag="h4">Maxwell</CardTitle>
                  </CardFooter>
                </Card>
              </Col>
            </Row>
          </Container>
        </div>
        <div className="section" style={{ backgroundColor: "white", padding: "60px 0" }}>
          <Container fluid>
            <Row>
              <Col className="ml-auto mr-auto text-center" md="12">
                <h2 className="title" style={{ marginBottom: "40px" }}>My Diplomas and Certifications</h2>
              </Col>
            </Row>
            <Row>
              <Col md="12">
                <div style={{
                  overflow: "hidden",
                  backgroundColor: "white",
                  borderRadius: "12px",
                  padding: "30px 0"
                }}>
                  <style>{`
                    @keyframes ticker {
                      0% {
                        transform: translateX(100%);
                      }
                      100% {
                        transform: translateX(-100%);
                      }
                    }

                    .ticker-tape {
                      display: flex;
                      animation: ticker 60s linear infinite;
                      gap: 30px;
                    }

                    .ticker-tape:hover {
                      animation-play-state: paused;
                    }

                    .ticker-item {
                      flex-shrink: 0;
                      width: 200px;
                      height: 200px;
                      display: flex;
                      align-items: center;
                      justify-content: center;
                      border-radius: 12px;
                      cursor: pointer;
                      transition: transform 0.2s;
                      padding: 15px;
                    }

                    .ticker-item:hover {
                      transform: scale(1.05);
                    }
                  `}

                  <div className="ticker-tape">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
                      const links = {
                        1: "https://www.uofdjesuit.org/",
                        2: "https://www.tuskegee.edu/",
                        3: "https://www.credly.com/badges/462cee2c-4d22-4aad-bbdb-68d46fc5475a",
                        4: "https://www.credly.com/badges/09f2ef45-573b-48de-932d-3a4dd872f566",
                        5: null,
                        6: null,
                        7: null,
                        8: null,
                        9: null
                      };

                      return (
                        <div
                          key={num}
                          className="ticker-item"
                          style={{ backgroundColor: colors[num - 1] }}
                          onClick={() => {
                            if (links[num]) {
                              window.open(links[num], "_blank");
                            }
                          }}
                        >
                          <img
                            src={require("assets/certificates/cert" + num + ".png")}
                            alt={"Certificate " + num}
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "contain"
                            }}
                          />
                        </div>
                      );
                    })}

                    {/* Duplicate for seamless loop */}
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
                      const links = {
                        1: "https://www.uofdjesuit.org/",
                        2: "https://www.tuskegee.edu/",
                        3: "https://www.credly.com/badges/462cee2c-4d22-4aad-bbdb-68d46fc5475a",
                        4: "https://www.credly.com/badges/09f2ef45-573b-48de-932d-3a4dd872f566",
                        5: null,
                        6: null,
                        7: null,
                        8: null,
                        9: null
                      };

                      return (
                        <div
                          key={`duplicate-${num}`}
                          className="ticker-item"
                          style={{ backgroundColor: colors[num - 1] }}
                          onClick={() => {
                            if (links[num]) {
                              window.open(links[num], "_blank");
                            }
                          }}
                        >
                          <img
                            src={require("assets/certificates/cert" + num + ".png")}
                            alt={"Certificate " + num}
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "contain"
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </Col>
            </Row>
          </Container>
        </div>
        <div className="section text-center" style={{ paddingTop: "40px", paddingBottom: "40px" }}>
          <Container>
            <Row>
              <Col className="ml-auto mr-auto text-center" md="8">
                <Card
                  style={{
                    backgroundColor: "#808080",
                    border: "none",
                    borderRadius: "16px",
                    padding: "40px",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.1)"
                  }}
                >
                  <h2 className="title" style={{ color: "white", marginBottom: "20px" }}>
                    Chatbot Coming Soon
                  </h2>
                  <p className="description" style={{ fontSize: "18px", color: "white", marginTop: "0" }}>
                    We're building an AI-powered chatbot to help you explore your certifications and learning pathways. Stay tuned!
                  </p>
                </Card>
              </Col>
            </Row>
          </Container>
        </div>
        <FooterDefault />
      </div>
    </>
  );
}

export default LandingPage;
