/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Task } from "../types";

export function exportTasksToICS(tasks: Task[]): void {
  const icsLines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Astra Academic Suite//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH"
  ];

  tasks.forEach((task) => {
    // Format YYYY-MM-DD into YYYYMMDD
    const dateStr = task.dueDate.replace(/-/g, "");
    if (!dateStr || dateStr.length !== 8) return;

    const createdStamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const priorityLabel = task.priority.toUpperCase();

    icsLines.push(
      "BEGIN:VEVENT",
      `UID:${task.id}@astra.academic.suite`,
      `DTSTAMP:${createdStamp}`,
      `DTSTART;VALUE=DATE:${dateStr}`,
      `DTEND;VALUE=DATE:${dateStr}`, // All-day deadline event
      `SUMMARY:[${priorityLabel}] ${task.title} - ${task.subject}`,
      `DESCRIPTION:Academic Task Alert\\nSubject: ${task.subject}\\nPriority: ${task.priority}\\nStatus: ${task.status}`,
      "STATUS:CONFIRMED",
      "SEQUENCE:0",
      "END:VEVENT"
    );
  });

  icsLines.push("END:VCALENDAR");

  const blob = new Blob([icsLines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", "astra_academic_deadlines.ics");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
