import { FormEvent, useState } from "react";
import { Col, Form, Modal, Row } from "react-bootstrap";

import {
  FaCalendarDays,
  FaClock,
  FaFloppyDisk,
  FaLocationDot,
  FaTag,
  FaUserTag,
  FaX,
} from "react-icons/fa6";

import { EditableCalEvent } from "../../types/event";
import { formatDateForInput, formatTimeForInput } from "../../utils/dates";
import { IconButton } from "../icon-button";

interface EventEditorProps {
  show: boolean;
  event: EditableCalEvent;
  isNew?: boolean;
  onSave: (_e: EditableCalEvent) => void;
  onClose: () => void;
}

const EventEditor = (props: EventEditorProps) => {
  // Local working copy of the event being edited. Callers pass `key={event.uid}` so this
  // component remounts when a different event is opened. The modal itself stays mounted
  // between open/close, so the working copy is reset from props every time it is shown.
  const [calEvent, setCalEvent] = useState<EditableCalEvent>(props.event);

  const [title, setTitle] = useState(props.event.title);
  const [dateStr, setDateStr] = useState(formatDateForInput(props.event.start_date));
  const [startTimeStr, setStartTimeStr] = useState(formatTimeForInput(props.event.start_date));
  const [endTimeStr, setEndTimeStr] = useState(formatTimeForInput(props.event.end_date));
  const [location, setLocation] = useState(props.event.location ?? "");
  const [role, setRole] = useState(props.event.role ?? "");

  const resetForm = () => {
    setCalEvent(props.event);
    setTitle(props.event.title);
    setDateStr(formatDateForInput(props.event.start_date));
    setStartTimeStr(formatTimeForInput(props.event.start_date));
    setEndTimeStr(formatTimeForInput(props.event.end_date));
    setLocation(props.event.location ?? "");
    setRole(props.event.role ?? "");
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Validation
    const form = event.target as HTMLFormElement;
    form.classList.add("was-validated");
    if (!form.checkValidity()) {
      return;
    }

    const start_date = new Date(`${dateStr}T${startTimeStr}`);
    const end_date = new Date(`${dateStr}T${endTimeStr}`);
    // The form only has a single date field for both start and end. If the end time is not
    // after the start time, assume the event runs past midnight into the next day.
    if (end_date <= start_date) {
      end_date.setDate(end_date.getDate() + 1);
    }

    const edited: EditableCalEvent = {
      ...calEvent,
      title,
      start_date,
      end_date,
      role,
      location,
      edited: true,
    };

    if (props.isNew || hasChanges(edited)) {
      setCalEvent(edited);
      props.onSave(edited);
    }
    props.onClose();
  };

  const hasChanges = (edited: EditableCalEvent): boolean => {
    if (calEvent.title !== edited.title) return true;
    if ((calEvent.role ?? "") !== (edited.role ?? "")) return true;
    if ((calEvent.location ?? "") !== (edited.location ?? "")) return true;
    if (calEvent.start_date.getTime() !== edited.start_date.getTime()) return true;
    if (calEvent.end_date.getTime() !== edited.end_date.getTime()) return true;
    return false;
  };

  return (
    <Modal
      show={props.show}
      onHide={props.onClose}
      onEnter={resetForm}
      centered
      size="lg"
      fullscreen="sm-down"
      backdrop="static"
    >
      <Form onSubmit={onSubmit} noValidate>
        <Modal.Header closeButton>
          <Modal.Title>Termin bearbeiten</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row>
            <Form.Group className="mb-3" controlId="title">
              <Form.Label className="d-flex align-items-center">
                <FaTag className="me-2" />
                Titel
              </Form.Label>
              <Form.Control
                type="text"
                name="event_title"
                placeholder="Was ist passiert?"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={100}
                minLength={3}
                required
              />
              <Form.Control.Feedback type="invalid">
                Was wäre ein Termin ohne einen aussagekräftigen Titel?
              </Form.Control.Feedback>
            </Form.Group>
          </Row>

          <Row>
            <Form.Group as={Col} xs={12} lg={4} className="mb-3" controlId="date">
              <Form.Label className="d-flex align-items-center">
                <FaCalendarDays className="me-2" />
                Datum
              </Form.Label>
              <Form.Control
                type="date"
                name="event_date"
                value={dateStr}
                onChange={(event) => setDateStr(event.target.value)}
                required
              />
              <Form.Control.Feedback type="invalid">
                Wähle ein gültiges Datum aus.
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group as={Col} xs={6} lg={4} className="mb-3" controlId="startTime">
              <Form.Label className="d-flex align-items-center">
                <FaClock className="me-2" />
                Startzeit
              </Form.Label>
              <Form.Control
                type="time"
                name="start_time"
                value={startTimeStr}
                onChange={(event) => setStartTimeStr(event.target.value)}
                required
              />
              <Form.Control.Feedback type="invalid">Ungültige Eingabe.</Form.Control.Feedback>
            </Form.Group>

            <Form.Group as={Col} xs={6} lg={4} className="mb-3" controlId="endTime">
              <Form.Label className="d-flex align-items-center">
                <FaClock className="me-2" />
                Endzeit
              </Form.Label>
              <Form.Control
                type="time"
                name="end_time"
                value={endTimeStr}
                onChange={(event) => setEndTimeStr(event.target.value)}
                required
              />
              <Form.Control.Feedback type="invalid">Ungültige Eingabe.</Form.Control.Feedback>
            </Form.Group>
          </Row>

          <Row>
            <Form.Group as={Col} xs={12} md={6} className="mb-3" controlId="location">
              <Form.Label className="d-flex align-items-center">
                <FaLocationDot className="me-2" />
                Ort
              </Form.Label>
              <Form.Control
                type="text"
                name="event_location"
                placeholder="Wo war das?"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                maxLength={50}
              />
            </Form.Group>

            <Form.Group as={Col} xs={12} md={6} className="mb-3" controlId="role">
              <Form.Label className="d-flex align-items-center">
                <FaUserTag className="me-2" />
                Rolle
              </Form.Label>
              <Form.Control
                type="text"
                placeholder="Was hast du da gemacht?"
                name="event_role"
                value={role}
                onChange={(event) => setRole(event.target.value)}
                maxLength={50}
              />
            </Form.Group>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <IconButton icon={FaX} variant="secondary" onClick={props.onClose}>
            Abbrechen
          </IconButton>
          <IconButton icon={FaFloppyDisk} type="submit" variant="primary">
            Speichern
          </IconButton>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default EventEditor;
