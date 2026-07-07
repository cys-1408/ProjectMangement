import axios from 'axios';

const QA_BASE = 'http://localhost:5010/api/v1';

const qaApi = axios.create({
  baseURL: QA_BASE,
  headers: { 'Content-Type': 'application/json' },
});

export const fetchQuestionnaireStatusAll = async () => {
  try {
    const { data } = await qaApi.get('/questionnaires/status');
    return data;
  } catch { return {}; }
};

export const fetchQuestionnaireStatus = async (questionnaireId) => {
  try {
    const { data } = await qaApi.get(`/questionnaires/status/${questionnaireId}`);
    return data;
  } catch { return { isAnswered: false, submissionCount: 0 }; }
};

export const createQuestionnaire = async (title, description = '') => {
  try {
    const { data } = await qaApi.post('/questionnaires', { title, description });
    return data;
  } catch { return null; }
};

export const getAllQuestionnaires = async () => {
  try {
    const { data } = await qaApi.get('/questionnaires');
    return data;
  } catch { return []; }
};

export const findQuestionnaireByTitle = async (title) => {
  try {
    const all = await getAllQuestionnaires();
    return all.find((q) => q.title?.toLowerCase() === title?.toLowerCase()) || null;
  } catch { return null; }
};

export const createAndLinkQuestionnaire = async (projectId, projectName) => {
  if (!projectName?.trim()) return null;
  try {
    const existing = await findQuestionnaireByTitle(projectName.trim());
    if (existing) {
      const qId = existing._id || existing.id;
      await updateProject(projectId, { questionnaireId: qId }).catch(() => {});
      return qId;
    }
  } catch {}
  const result = await createQuestionnaire(projectName.trim());
  if (result?.questionnaireId) {
    const qId = result.questionnaireId;
    await updateProject(projectId, { questionnaireId: qId }).catch(() => {});
    return qId;
  }
  return null;
};

export const updateProject = async (id, data) => {
  try {
    const token = localStorage.getItem('pms-token');
    const res = await axios.put(`http://localhost:5001/api/projects/${id}`, data, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  } catch { return null; }
};

export const QUESTIONNAIRE_URL = 'http://localhost:5177';
