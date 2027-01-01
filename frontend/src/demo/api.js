import axios from "axios";
import { readDemoData, saveDemoData } from "./data";

function updateDemoData(data, property, value, message = "Sample data updated") {
  saveDemoData({ ...data, [property]: value });
  return { message };
}

function requestDemoData(method, pathname, body) {
  const data = readDemoData();
  const [, route, encodedId] = pathname.split("/");
  const id = encodedId ? decodeURIComponent(encodedId) : "";

  if (method === "get") {
    switch (route) {
      case "students": return data.students;
      case "subjects": return data.subjects;
      case "permissions": return data.permissions;
      case "assignments": return data.assignments;
      case "attendance":
      case "access_logs": return data.logs;
      case "student_attendance": return data.logs.filter((log) => log.identity === id);
      case "unknown_faces": return data.unknownFaces;
      case "latest_verification": return data.logs[0] || {};
      case "low_attendance": return data.students
        .map((student) => {
          const logs = data.logs.filter((log) => log.identity === student.name);
          const granted = logs.filter((log) => log.status === "Access Granted").length;
          return { name: student.name, percentage: logs.length ? Math.round(100 * granted / logs.length) : 0 };
        })
        .filter((student) => student.percentage < 75);
      default: break;
    }
  }

  if (method === "post") {
    const record = { ...body, _id: crypto.randomUUID() };
    switch (route) {
      case "register_student":
        if (!record.name?.trim()) throw new Error("Enter a fictional identity name.");
        record.name = record.name.trim();
        if (data.students.some((student) => student.name.toLowerCase() === record.name.toLowerCase())) {
          throw new Error("A sample identity with that name already exists.");
        }
        return updateDemoData(data, "students", [...data.students, { ...record, trustScore: 0 }], "Sample identity registered");
      case "add_subject": return updateDemoData(data, "subjects", [...data.subjects, record]);
      case "assign_subject": return updateDemoData(data, "assignments", [...data.assignments, record]);
      case "permissions": return updateDemoData(data, "permissions", [...data.permissions, record]);
      default: break;
    }
  }

  if (method === "put" && route === "permissions") {
    return updateDemoData(data, "permissions", data.permissions.map((rule) =>
      rule._id === id ? { ...rule, allowed: body.allowed } : rule
    ));
  }

  if (method === "delete") {
    switch (route) {
      case "delete_student": return updateDemoData(data, "students", data.students.filter((student) => student.name !== id));
      case "delete_subject": return updateDemoData(data, "subjects", data.subjects.filter((service) => service.subject !== id));
      case "permissions": return updateDemoData(data, "permissions", data.permissions.filter((rule) => rule._id !== id));
      case "delete_unknown": return updateDemoData(data, "unknownFaces", data.unknownFaces.filter((event) => event.image !== id));
      case "delete_attendance":
      case "delete_access_log": return updateDemoData(data, "logs", data.logs.filter((log) => log._id !== id));
      default: break;
    }
  }

  throw new Error("This request is unavailable in the demo.");
}

export function enableDemoApi() {
  axios.defaults.adapter = async (config) => {
    try {
      const { pathname } = new URL(config.url, window.location.origin);
      const body = typeof config.data === "string" ? JSON.parse(config.data) : config.data;
      const data = requestDemoData(config.method, pathname, body);
      return { config, data, headers: {}, status: 200, statusText: "OK" };
    } catch (error) {
      const response = { config, data: { message: error.message }, headers: {}, status: 400 };
      throw new axios.AxiosError(error.message, "ERR_BAD_REQUEST", config, undefined, response);
    }
  };
}
