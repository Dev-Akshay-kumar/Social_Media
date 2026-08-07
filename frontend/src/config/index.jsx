import axios from "axios";

const clientServer = axios.create({
  baseURL: "http://localhost:8080",
});

export const getWithBody = (url, params) =>
  clientServer.get(url, { params });

export const mediaUrl = (filename) => {
  if (!filename) return "";
  if (filename.startsWith("http")) return filename;
  return `http://localhost:8080/${filename}`;
};

export default clientServer;
