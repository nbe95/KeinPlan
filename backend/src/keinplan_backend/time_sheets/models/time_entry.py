"""Time entry module for KeinPlan."""

from dataclasses import dataclass
from datetime import date, datetime, time, timedelta
from typing import Optional


@dataclass(frozen=True)
class TimeEntry:
    """Class for each individual time entry."""

    uid: Optional[str]
    title: str
    role: str
    location: str
    date: date
    start_time: time
    end_time: time

    def get_hours(self, precision_h: float = 0.25) -> float:
        """Get the rounded duration in hours.

        An end time that is not later than the start time (including an exact match, e.g.
        13:00 to 13:00) is interpreted as crossing midnight into the next day.
        """
        end_date: date = (
            date.min + timedelta(days=1) if self.end_time <= self.start_time else date.min
        )
        duration: timedelta = datetime.combine(end_date, self.end_time) - datetime.combine(
            date.min, self.start_time
        )
        hours: float = duration.total_seconds() / 60 / 60
        return round(hours / precision_h) * precision_h
