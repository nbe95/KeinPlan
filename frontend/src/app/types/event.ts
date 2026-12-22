import { v4 as uuidv4 } from "uuid";

export interface CalEvent {
  uid: string;
  title: string;
  start_date: Date;
  end_date: Date;
  role?: string;
  location?: string;
}

export interface EditableCalEvent extends CalEvent {
  edited: boolean;
  deleted: boolean;
  custom: boolean;
}

export const makeEditable = (e: CalEvent): EditableCalEvent => ({
  ...e,
  edited: false,
  deleted: false,
  custom: false,
});

export const getDefaultCalEvent = (): EditableCalEvent => {
  const startDate = new Date();
  startDate.setMinutes(0, 0, 0);
  const endDate = new Date(startDate.getTime() + 60 * 60 * 1000);

  return makeEditable({
    uid: uuidv4(),
    title: "Gottesdienst",
    start_date: startDate,
    end_date: endDate,
    location: undefined,
    role: undefined,
  });
};
