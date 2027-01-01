const storageKey = "trustid-portfolio-demo:v1";

function dateDaysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().slice(0, 10);
}

function makeLog(_id, identity, role, service, days, time, reason = "") {
  return {
    _id, identity, role, service, time, reason,
    name: identity,
    date: dateDaysAgo(days),
    status: reason ? "Access Denied" : "Access Granted"
  };
}

function makeSampleData() {
  return {
    students: [
      { _id: "student-1", name: "Avery Morgan", role: "Student", department: "CSE", class: "III CSE A", trustScore: 96 },
      { _id: "student-2", name: "Jordan Ellis", role: "Student", department: "IT", class: "III IT A", trustScore: 91 },
      { _id: "staff-1", name: "Casey Rivera", role: "Faculty", department: "AIDS", class: "Main Campus", trustScore: 99 }
    ],
    logs: [
      makeLog("log-1", "Avery Morgan", "Student", "Library", 0, "09:15:00"),
      makeLog("log-2", "Unknown", "Visitor", "Research Lab", 1, "16:40:00", "No matching sample identity"),
      makeLog("log-3", "Casey Rivera", "Faculty", "Research Lab", 2, "11:20:00"),
      makeLog("log-4", "Jordan Ellis", "Student", "Library", 3, "10:30:00"),
      makeLog("log-5", "Avery Morgan", "Student", "Research Lab", 4, "14:10:00", "Role permission denied"),
      makeLog("log-6", "Casey Rivera", "Faculty", "Library", 5, "08:45:00")
    ],
    subjects: [
      { _id: "service-1", subject: "Library", department: "Student", class: "Main Campus" },
      { _id: "service-2", subject: "Research Lab", department: "Faculty", class: "Science Block" }
    ],
    permissions: [
      { _id: "rule-1", role: "Student", service: "Library", allowed: true },
      { _id: "rule-2", role: "Student", service: "Research Lab", allowed: false },
      { _id: "rule-3", role: "Faculty", service: "Research Lab", allowed: true }
    ],
    assignments: [
      { _id: "assignment-1", faculty: "Student", subject: "Library" },
      { _id: "assignment-2", faculty: "Faculty", subject: "Research Lab" }
    ],
    unknownFaces: [{ image: "sample-event-1", date: dateDaysAgo(1), time: "16:40:00" }]
  };
}

export function readDemoData() {
  const stored = sessionStorage.getItem(storageKey);
  return stored ? JSON.parse(stored) : makeSampleData();
}

export function saveDemoData(data) {
  sessionStorage.setItem(storageKey, JSON.stringify(data));
}

export function simulateVerification(scenario) {
  const data = readDemoData();
  const isVisitor = scenario === "visitor";
  const identity = isVisitor ? undefined : data.students.find((entry) => entry._id === "student-1");
  const role = identity?.role || "Visitor";
  const service = scenario === "library" ? "Library" : "Research Lab";
  const allowed = data.permissions.some((rule) =>
    rule.role === role && rule.service === service && rule.allowed
  );
  const reason = !identity ? "No matching sample identity" : allowed ? "" : "Role permission denied";
  const time = new Date().toTimeString().slice(0, 8);
  const log = makeLog(crypto.randomUUID(), identity?.name || "Unknown", role, service, 0, time, reason);

  data.logs.unshift(log);
  if (!identity) data.unknownFaces.unshift({ image: log._id, date: log.date, time: log.time });
  saveDemoData(data);
  return log;
}
