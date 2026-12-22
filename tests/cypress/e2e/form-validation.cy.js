let icsDebugUrl = new URL(Cypress.config("baseUrl"));
icsDebugUrl.pathname = "test-kaplan-debug.ics";

let icsEmptyUrl = new URL(Cypress.config("baseUrl"));
icsEmptyUrl.pathname = "test-kaplan-empty.ics";

const FEEDBACK = {
  employer: "Sorry, darf nicht leer sein.",
  kaplan: "Sorry, das ist kein gültiger Abonnement-String.",
};

const fillUserForm = (data) => {
  cy.get('input[name="first_name"]').type(data.firstName);
  cy.get('input[name="last_name"]').type(data.lastName);
  cy.get('input[name="employer"]').type(data.employer);
};

const goToDateForm = () => {
  cy.visit("/");
  cy.fixture("form-data.json").then((data) => {
    fillUserForm(data);
    cy.get("#btn-next").click();
  });
  cy.get("#stepper ol li:nth-child(2)").should("have.class", "active");
};

const goToCheckEvents = () => {
  cy.visit("/");
  cy.fixture("form-data.json").then((data) => {
    fillUserForm(data);
    cy.get("#btn-next").click();

    cy.get('input[name="target_date"]').type(data.targetDate);
    cy.get('input[name="kaplan_ics"]').type(icsDebugUrl.toString());
    cy.get("#btn-next").click();
  });
  cy.get("#stepper ol li:nth-child(3)").should("have.class", "active");
  cy.get('[data-testid="event-card"]').should("have.length", 4);
};

describe("user form validation", () => {
  beforeEach(() => {
    cy.visit("/");
  });

  it("should block the next step when required fields are empty", () => {
    cy.get("#btn-next").click();

    cy.get("#stepper ol li:nth-child(1)").should("have.class", "active");
    cy.get('input[name="first_name"]').should("match", ":invalid");
    cy.get('input[name="last_name"]').should("match", ":invalid");
    cy.get('input[name="employer"]').should("match", ":invalid");
    cy.contains(FEEDBACK.employer).should("be.visible");
  });

  it("should accept valid input and advance to the next step", () => {
    cy.fixture("form-data.json").then((data) => {
      fillUserForm(data);
    });
    cy.get('input[name="first_name"]').should("match", ":valid");
    cy.get('input[name="last_name"]').should("match", ":valid");
    cy.get('input[name="employer"]').should("match", ":valid");

    cy.get("#btn-next").click();
    cy.get("#stepper ol li:nth-child(2)").should("have.class", "active");
  });
});

describe("date form validation", () => {
  beforeEach(() => {
    goToDateForm();
  });

  it("should display the calendar week for a selected date", () => {
    cy.get('input[name="target_date"]').type("2024-09-02").blur().next().contains("KW 36/2024");
  });

  it("should block the next step when the KaPlan string is empty", () => {
    cy.get('input[name="kaplan_ics"]').should("have.value", "");
    cy.get("#btn-next").click();

    cy.get("#stepper ol li:nth-child(2)").should("have.class", "active");
    cy.get('input[name="kaplan_ics"]').should("match", ":invalid");
    cy.contains(FEEDBACK.kaplan).should("be.visible");
  });

  it("should reject a KaPlan string that is not a URL", () => {
    cy.get('input[name="kaplan_ics"]').type("kaplan-no-url");
    cy.get('input[name="kaplan_ics"]').should("match", ":invalid");

    cy.get("#btn-next").click();
    cy.get("#stepper ol li:nth-child(2)").should("have.class", "active");
  });

  it("should accept a valid KaPlan URL and proceed to the event check", () => {
    cy.get('input[name="kaplan_ics"]').type(icsEmptyUrl.toString());
    cy.get('input[name="kaplan_ics"]').should("match", ":valid");

    cy.get("#btn-next").click();
    cy.get("#stepper ol li:nth-child(3)").should("have.class", "active");
  });
});

describe("event editor validation", () => {
  const openFirstEditor = () => {
    cy.get('[data-testid="event-edit"]').first().click();
    cy.get(".modal").should("be.visible");
  };

  const saveEditor = () => {
    cy.get(".modal").contains("button", "Speichern").click();
  };

  const cancelEditor = () => {
    cy.get(".modal").contains("button", "Abbrechen").click();
    cy.get(".modal").should("not.exist");
  };

  beforeEach(() => {
    // Small viewport: event card action buttons are always visible
    cy.viewport(375, 812);
    goToCheckEvents();
  });

  it("should block saving when the start time is missing", () => {
    openFirstEditor();

    cy.get('.modal input[name="start_time"]').clear();
    saveEditor();

    cy.get(".modal").should("be.visible");
    cy.get('.modal input[name="start_time"]').should("match", ":invalid");

    cancelEditor();
  });
});
