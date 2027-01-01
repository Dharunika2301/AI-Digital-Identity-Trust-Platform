import { readDemoData } from "./data";

const headers = ["Identity", "Role", "Service", "Date", "Time", "Decision", "Reason"];

function logRows() {
  return readDemoData().logs.map((log) =>
    [log.identity, log.role, log.service, log.date, log.time, log.status, log.reason]
  );
}

export function downloadCsvReport() {
  const escapeCell = (value) => {
    const text = String(value ?? "");
    const safeText = /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
    return '"' + safeText.replaceAll('"', '""') + '"';
  };
  const csv = [headers, ...logRows()].map((row) => row.map(escapeCell).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "trustid-sample-access-logs.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadPdfReport() {
  const { jsPDF } = await import("jspdf");
  const report = new jsPDF();
  report.setFontSize(18);
  report.text("TrustID sample verification report", 15, 20);
  report.setFontSize(10);
  report.text("Portfolio demonstration. All records are fictional.", 15, 29);

  let y = 42;
  for (const [identity, role, service, date, time, status, reason] of logRows()) {
    const lines = report.splitTextToSize(
      `${date} ${time} | ${identity} (${role}) | ${service}\n${status}${reason ? " - " + reason : ""}`,
      180
    );
    const height = 6 + 5 * lines.length;
    if (y + height > 280) {
      report.addPage();
      y = 20;
    }
    report.text(lines, 15, y);
    y += height;
  }
  report.save("trustid-sample-verification-report.pdf");
}
