let icsDebugUrl = new URL(Cypress.config("baseUrl"));
icsDebugUrl.pathname = "test-kaplan-debug.ics";

const FIRST_UID = "KAPLAN-ID-TEST0001";
const FIRST_TITLE = "Veranstaltung";
const SECOND_UID = "KAPLAN-ID-TEST0002";

const cardByUid = (uid) => cy.get(`[data-uid="${uid}"]`);

const openEditorFor = (uid) => {
  cardByUid(uid).find('[data-testid="event-edit"]').click();
  cy.get(".modal").should("be.visible").and("contain", "Termin bearbeiten");
};

const saveEditor = () => {
  cy.get(".modal").contains("button", "Speichern").click();
  cy.get(".modal").should("not.exist");
};

const cancelEditor = () => {
  cy.get(".modal").contains("button", "Abbrechen").click();
  cy.get(".modal").should("not.exist");
};

const goToCheckEvents = () => {
  cy.visit("/");
  cy.fixture("form-data.json").then((data) => {
    cy.get('input[name="first_name"]').type(data.firstName);
    cy.get('input[name="last_name"]').type(data.lastName);
    cy.get('input[name="employer"]').type(data.employer);
    cy.get("#btn-next").click();

    cy.get('input[name="target_date"]').type(data.targetDate);
    cy.get('input[name="kaplan_ics"]').type(icsDebugUrl.toString());
    cy.get("#btn-next").click();
  });
  cy.get("#stepper ol li:nth-child(3)").should("have.class", "active");
  cy.get('[data-testid="event-card"]').should("have.length", 4);
};

describe("event edit and delete", () => {
  beforeEach(() => {
    // Small viewport: edit/delete buttons are always visible on the event cards
    cy.viewport(375, 812);
    goToCheckEvents();
  });

  describe("editing", () => {
    it("should open the editor pre-filled with the event's values", () => {
      openEditorFor(FIRST_UID);

      cy.get('.modal input[name="event_title"]').should("have.value", FIRST_TITLE);
      cy.get('.modal input[name="event_date"]').should("have.value", "2024-09-02");
      cy.get('.modal input[name="start_time"]').should("have.value", "10:00");
      cy.get('.modal input[name="end_time"]').should("have.value", "11:00");
      cy.get('.modal input[name="event_location"]').should("have.value", "Kirchengemeinde");
      cy.get('.modal input[name="event_role"]').should("have.value", "Rolle");

      cancelEditor();
    });

    it("should save changed values and reflect them in the event card", () => {
      openEditorFor(FIRST_UID);

      cy.get('.modal input[name="event_title"]').clear().type("Geänderte Veranstaltung");
      cy.get('.modal input[name="start_time"]').clear().type("09:30");
      cy.get('.modal input[name="end_time"]').clear().type("11:45");
      cy.get('.modal input[name="event_location"]').clear().type("Gemeindesaal");
      cy.get('.modal input[name="event_role"]').clear().type("Leitung");
      saveEditor();

      cardByUid(FIRST_UID)
        .should("contain", "Geänderte Veranstaltung")
        .and("contain", "09:30")
        .and("contain", "11:45")
        .and("contain", "Gemeindesaal")
        .and("contain", "Leitung")
        .and("contain", "bearbeitet");
      // Check the title element only: the new title itself contains FIRST_TITLE as a substring
      cardByUid(FIRST_UID).find(".h5").should("have.text", "Geänderte Veranstaltung");
    });

    it("should keep the event list length unchanged after editing", () => {
      openEditorFor(FIRST_UID);
      cy.get('.modal input[name="event_title"]').clear().type("Neuer Titel");
      saveEditor();

      cy.get('[data-testid="event-card"]').should("have.length", 4);
    });

    it("should close the editor without changes when cancelled", () => {
      openEditorFor(FIRST_UID);
      cy.get('.modal input[name="event_title"]').clear().type("Verworfen");
      cancelEditor();

      cardByUid(FIRST_UID)
        .should("contain", FIRST_TITLE)
        .and("not.contain", "Verworfen")
        .and("not.contain", "bearbeitet");
    });

    it("should not mark an event as edited when saved without changes", () => {
      openEditorFor(FIRST_UID);
      saveEditor();

      cardByUid(FIRST_UID).should("contain", FIRST_TITLE).and("not.contain", "bearbeitet");
    });

    it("should only change the edited event", () => {
      openEditorFor(FIRST_UID);
      cy.get('.modal input[name="event_title"]').clear().type("Nur dieser Termin");
      saveEditor();

      cardByUid(SECOND_UID).should("contain", "Hl. Messe").and("not.contain", "bearbeitet");
    });

    it("should treat an end time before the start time as running past midnight", () => {
      openEditorFor(FIRST_UID);
      cy.get('.modal input[name="start_time"]').clear().type("23:00");
      cy.get('.modal input[name="end_time"]').clear().type("01:00");
      saveEditor();

      cardByUid(FIRST_UID)
        .should("contain", "23:00")
        .and("contain", "01:00")
        .and("contain", "(+1)");

      // The stored end must be on the next day: reopening the editor shows the saved end time
      openEditorFor(FIRST_UID);
      cy.get('.modal input[name="event_date"]').should("have.value", "2024-09-02");
      cy.get('.modal input[name="start_time"]').should("have.value", "23:00");
      cy.get('.modal input[name="end_time"]').should("have.value", "01:00");
      cancelEditor();
    });

    it("should not show the next-day marker for an event ending on the same day", () => {
      openEditorFor(FIRST_UID);
      cy.get('.modal input[name="start_time"]').clear().type("09:00");
      cy.get('.modal input[name="end_time"]').clear().type("11:00");
      saveEditor();

      cardByUid(FIRST_UID).should("contain", "09:00").and("not.contain", "(+1)");
    });
  });

  describe("deleting", () => {
    it("should remove the event from the list and update the count", () => {
      cy.contains(".nav-link", "Alle").should("contain", "4");

      cardByUid(FIRST_UID).find('[data-testid="event-delete"]').click();

      cy.get('[data-testid="event-card"]').should("have.length", 3);
      cy.get(`[data-uid="${FIRST_UID}"]`).should("not.exist");
      cy.contains(".nav-link", "Alle").should("contain", "3");
    });

    it("should keep the other events intact after deleting one", () => {
      cardByUid(FIRST_UID).find('[data-testid="event-delete"]').click();

      cardByUid(SECOND_UID).should("contain", "Hl. Messe");
      cy.get('[data-testid="event-card"]').should("contain", "Andacht");
    });

    it("should be able to delete several events", () => {
      cardByUid(FIRST_UID).find('[data-testid="event-delete"]').click();
      cardByUid(SECOND_UID).find('[data-testid="event-delete"]').click();

      cy.get('[data-testid="event-card"]').should("have.length", 2);
      cy.contains(".nav-link", "Alle").should("contain", "2");
    });

    it("should not show a deleted event's edit state after deleting an edited event", () => {
      openEditorFor(FIRST_UID);
      cy.get('.modal input[name="event_title"]').clear().type("Wird gelöscht");
      saveEditor();

      cardByUid(FIRST_UID).find('[data-testid="event-delete"]').click();

      cy.get(`[data-uid="${FIRST_UID}"]`).should("not.exist");
      cy.get('[data-testid="event-card"]').should("have.length", 3);
    });
  });
});
