import { useState } from "react";
import { Badge, Button, Card, OverlayTrigger, Tooltip } from "react-bootstrap";
import { FaClock, FaLocationDot, FaPen, FaTrash, FaUser } from "react-icons/fa6";
import strftime from "strftime";
import { EditableCalEvent } from "../../types/event";
import { isSameDay } from "../../utils/dates";
import EventEditor from "./event-editor";

interface EventCardProps {
  event: EditableCalEvent;
  onUpdate: (_e: EditableCalEvent) => void;
  onDelete: (_e: EditableCalEvent) => void;
}

const EventCard = (props: EventCardProps) => {
  const strftimeGer = strftime.localizeByIdentifier("de_DE");

  const [isHovered, setIsHovered] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  return (
    <>
      <OverlayTrigger
        delay={{ show: 500, hide: 0 }}
        overlay={
          <Tooltip>
            {strftimeGer("%d.%m.%Y", props.event.start_date)} &ndash; {props.event.title}
          </Tooltip>
        }
      >
        <Card
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="d-flex flex-row my-2 shadow-sm"
          data-uid={props.event.uid}
          data-testid="event-card"
        >
          {props.event.start_date && (
            <div className="bg-light rounded-start border-end">
              <div className="text-center m-3">
                <Badge bg="danger" className="rounded my-0" style={{ textTransform: "uppercase" }}>
                  {strftimeGer("%a", props.event.start_date)}
                </Badge>
                <p className="text-primary display-6 my-0" style={{ width: "3rem" }}>
                  {strftimeGer("%d", props.event.start_date)}
                </p>
                <Badge text="muted" bg="none" className="rounded-0 border-top border-grey my-0">
                  {strftimeGer("%b", props.event.start_date)}
                </Badge>
              </div>
            </div>
          )}
          <div className="m-3 text-truncate flex-grow-1">
            <div className="d-flex flex-row mt-0 mb-1">
              <div className="h5 fw-bold text-truncate flex-grow-1">{props.event.title}</div>
              <div>
                {props.event.custom ? (
                  <Badge
                    bg="secondary"
                    text="light"
                    className="fw-normal rounded-pill m-0 px-2 py-1 small"
                  >
                    hinzugefügt
                  </Badge>
                ) : props.event.edited ? (
                  <Badge
                    bg="secondary"
                    text="light"
                    className="fw-normal rounded-pill m-0 px-2 py-1 small"
                  >
                    bearbeitet
                  </Badge>
                ) : (
                  <></>
                )}
              </div>
            </div>
            <div className="d-flex flex-row">
              <div className="flex-grow-1">
                <div className="d-flex flex-row align-items-center">
                  {props.event.start_date && props.event.end_date && (
                    <>
                      <div style={{ width: "1.5rem" }}>
                        <FaClock className="text-secondary me-2" />
                      </div>
                      <span>
                        {strftimeGer("%H:%M", props.event.start_date)} &ndash;{" "}
                        {strftimeGer("%H:%M", props.event.end_date)}
                      </span>
                      {!isSameDay(props.event.start_date, props.event.end_date) && (
                        <small className="text-muted">&nbsp;(+1)</small>
                      )}
                    </>
                  )}
                </div>
                {props.event.role && (
                  <div className="d-flex flex-row align-items-center">
                    <div style={{ width: "1.5rem" }}>
                      <FaUser className="text-secondary" />
                    </div>
                    <span>{props.event.role}</span>
                  </div>
                )}
                {props.event.location && (
                  <div className="d-flex flex-row align-items-center small">
                    <div style={{ width: "1.5rem" }}>
                      <FaLocationDot className="text-secondary" />
                    </div>
                    <span className="text-secondary">{props.event.location}</span>
                  </div>
                )}
              </div>
              <div
                className={`d-flex ${!isHovered && "d-md-none "} flex-row align-items-end gap-2`}
              >
                <Button
                  variant="light"
                  size="sm"
                  onClick={() => setShowEditModal(true)}
                  className="text-secondary rounded-circle m-0"
                  data-testid="event-edit"
                >
                  <FaPen />
                </Button>
                <Button
                  variant="light"
                  size="sm"
                  onClick={() => props.onDelete(props.event)}
                  className="text-secondary rounded-circle m-0"
                  data-testid="event-delete"
                >
                  <FaTrash />
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </OverlayTrigger>

      <EventEditor
        key={props.event.uid}
        show={showEditModal}
        event={props.event}
        onSave={props.onUpdate}
        onClose={() => setShowEditModal(false)}
      />
    </>
  );
};

export default EventCard;
