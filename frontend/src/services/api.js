import axios from "axios";

const apiClient = axios.create({
  baseURL: "http://127.0.0.1:8000",
  timeout: 30000,
});

export async function uploadDocument(file) {
  const formData = new FormData();

  formData.append("file", file);

  const response = await apiClient.post(
    "/documents/upload",
    formData
  );

  return response.data;
}

export default apiClient;