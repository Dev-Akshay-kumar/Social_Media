import axios from "axios";

const clientServer = axios.create({
    baseURL: "https://social-media-iuky.onrender.com",
});

export const getWithBody = (url, params) =>
  clientServer.get(url, { params: { ...params, token: localStorage?.getItem("token") } });

export const mediaUrl = (filename) => {
  if (!filename) return "";
  if (filename.startsWith("http")) return filename;
  return `https://social-media-iuky.onrender.com/${filename}`;
};

export default clientServer;
