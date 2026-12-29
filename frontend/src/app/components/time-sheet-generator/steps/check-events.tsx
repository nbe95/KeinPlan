import { useEffect, useMemo, useState } from "react";
import { Button, Col, Modal, Row } from "react-bootstrap";
import { FaCalendarPlus } from "react-icons/fa6";
import { EditableCalEvent, getDefaultCalEvent } from "../../../types/event";
import { getMonday, isSameDay } from "../../../utils/dates";
import { IconButton, IconButtonNext, IconButtonPrev } from "../../icon-button";
import MsgBox from "../../msg-box";
import { WeekFilter } from "../date-filter";
import EventCard from "../event-card";
import EventEditor from "../event-editor";

type CheckEventsProps = {
  targetDate: Date;
  eventList: EditableCalEvent[];
  updateEvent: (_e: EditableCalEvent) => void;
  addEvent: (_e: EditableCalEvent) => void;
  deleteEvent: (_e: EditableCalEvent) => void;
  prevStep: () => void;
  nextStep: () => void;
};

const CheckEvents = (props: CheckEventsProps) => {
  // Handle events internally to filter manually deleted ones
  const events: EditableCalEvent[] = useMemo(
    () => props.eventList.filter((e) => !e.deleted),
    [props.eventList],
  );

  const [dateFilter, setDateFilter] = useState<Date>();
  const filteredEvents = events.filter(
    (date) => dateFilter == undefined || isSameDay(date.start_date, dateFilter),
  );

  // Decouple editor for new events from its data - reset/rerender every time
  const [newEventData, setNewEventData] = useState<EditableCalEvent>(getDefaultCalEvent());
  const [showNewEditor, setShowNewEditor] = useState(false);
  const onNewEventClose = () => {
    setShowNewEditor(false);
  };
  const onNewEvent = () => {
    setNewEventData(getDefaultCalEvent());
    setShowNewEditor(true);
  };

  // Confirmation for going back if events have been edited (unless all have been deleted)
  const [showConfirm, setShowConfirm] = useState(false);
  const onConfirmCancel = () => {
    setShowConfirm(false);
  };
  const onConfirmOk = () => {
    props.prevStep();
  };
  const onPrevStep = () => {
    if (events.length > 0 && props.eventList.some((e) => e.edited || e.custom || e.deleted)) {
      setShowConfirm(true);
    } else {
      props.prevStep();
    }
  };

  // Directly focus next button upon first render
  useEffect(() => {
    document.getElementById("btn-next")?.focus({ preventScroll: true });
  }, []);

  return (
    <>
      <p className="lead">Fast fertig: Überprüfe kurz das Ergebnis.</p>
      <p>
        Ändere bei Bedarf ein paar Details oder füge neue Termine hinzu. Wenn alles passt, klicke
        auf <q>Weiter</q>.
      </p>

      <Row className="my-4">
        <Col>
          <WeekFilter
            baseDate={getMonday(props.targetDate)}
            dateList={events.map((entry) => entry.start_date)}
            activeFilter={dateFilter}
            setActiveFilter={setDateFilter}
          />
        </Col>
      </Row>

      <Row className="my-4">
        {events.length ? (
          <>
            {filteredEvents.map((entry: EditableCalEvent, index: number) => (
              <Col key={index} sm={12} md={6}>
                <EventCard
                  event={entry}
                  onUpdate={props.updateEvent}
                  onDelete={props.deleteEvent}
                />
              </Col>
            ))}
            {filteredEvents.length < events.length && (
              <div className="mt-2 small text-muted">
                (+{events.length - filteredEvents.length} ausgeblendete)
              </div>
            )}
          </>
        ) : (
          <div>
            <MsgBox type="info">
              <p className="mb-0">Nanu &ndash; hier sind ja gar keine Termine?!</p>
              <p className="mb-0">
                Macht nichts. Du kannst auch pro forma eine leere Stundenliste erstellen.
              </p>
            </MsgBox>
          </div>
        )}
      </Row>

      <Row>
        <Col className="mb-3">
          <IconButton
            icon={FaCalendarPlus}
            variant="success"
            onClick={onNewEvent}
            className="mx-auto"
          >
            Termin hinzufügen
          </IconButton>
        </Col>
      </Row>

      <Row>
        <Col className="d-flex justify-content-end order-2">
          <IconButtonNext id="btn-next" onClick={props.nextStep} />
        </Col>
        <Col className="d-flex justify-content-start order-1">
          <IconButtonPrev id="btn-prev" onClick={onPrevStep} />
        </Col>
      </Row>

      <EventEditor
        key={newEventData.uid}
        show={showNewEditor}
        event={newEventData}
        isNew
        onSave={props.addEvent}
        onClose={onNewEventClose}
      />

      <Modal show={showConfirm} onHide={onConfirmCancel}>
        <Modal.Header closeButton>
          <Modal.Title>Sicher?</Modal.Title>
        </Modal.Header>
        <Modal.Body>Alle Änderungen werden verloren gehen.</Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onConfirmCancel} className="me-auto">
            Nein, abbrechen
          </Button>
          <Button variant="danger" onClick={onConfirmOk}>
            Ja, zurück
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default CheckEvents;
