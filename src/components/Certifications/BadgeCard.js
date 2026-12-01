import React from "react";
import { Button, Card, CardBody } from "reactstrap";
import "./BadgeCard.css";

export default function BadgeCard({ badge, onView, onShare, earned = false }) {
  return (
    <Card className="badge-card h-100">
      <div className="badge-image-container">
        <img
          src={badge.badgeImageUrl || "https://via.placeholder.com/150?text=Badge"}
          alt={badge.title}
          className="badge-image"
        />
        {earned && <span className="badge-earned-label">Earned</span>}
      </div>
      <CardBody className="d-flex flex-column">
        <h5 className="card-title">{badge.title}</h5>
        <p className="text-muted small">{badge.issuer}</p>
        <p className="card-text flex-grow-1">{badge.description}</p>

        {earned && badge.earnedDate && (
          <p className="text-info small">
            Earned: {new Date(badge.earnedDate).toLocaleDateString()}
          </p>
        )}

        <div className="d-flex gap-2 mt-3">
          <Button
            size="sm"
            color="primary"
            outline
            onClick={() => onView(badge)}
            className="flex-grow-1"
          >
            View Details
          </Button>
          {earned && (
            <Button
              size="sm"
              color="info"
              outline
              onClick={() => onShare(badge)}
            >
              Share
            </Button>
          )}
        </div>
      </CardBody>
    </Card>
  );
}
