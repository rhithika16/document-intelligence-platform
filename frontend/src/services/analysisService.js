import api from "./api";

export const analyzeDocument = async (file) => {
  const formData = new FormData();

  formData.append("file", file);

  const response = await api.post(
    "/analysis/analyze-file",
    formData
  );

  return response.data;
};