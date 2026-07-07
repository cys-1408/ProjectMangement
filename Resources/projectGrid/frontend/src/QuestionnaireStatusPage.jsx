import React, { useState, useEffect } from 'react';
import { Box, Typography, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Chip, CircularProgress } from '@mui/material';
import { fetchQuestionnaireStatusAll, getAllQuestionnaires, QUESTIONNAIRE_URL } from './questionnaireApi';

export default function QuestionnaireStatusPage({ rows, onBack }) {
  const [statusMap, setStatusMap] = useState({});
  const [questionnaireMap, setQuestionnaireMap] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStatus() {
      setLoading(true);
      const [status, questionnaires] = await Promise.all([
        fetchQuestionnaireStatusAll(),
        getAllQuestionnaires(),
      ]);
      setStatusMap(status || {});
      const qMap = {};
      for (const q of questionnaires) {
        const title = q.title || '';
        qMap[title.toLowerCase()] = q._id || q.id;
      }
      setQuestionnaireMap(qMap);
      setLoading(false);
    }
    loadStatus();
  }, []);

  const getStatusForProject = (row) => {
    if (row.questionnaireId && statusMap[row.questionnaireId]) return statusMap[row.questionnaireId];
    const name = row.projectName?.trim();
    if (name) {
      const qId = questionnaireMap[name.toLowerCase()];
      if (qId && statusMap[qId]) return statusMap[qId];
    }
    return { isAnswered: false, submissionCount: 0 };
  };

  const getQuestionnaireId = (row) => {
    if (row.questionnaireId) return row.questionnaireId;
    const name = row.projectName?.trim();
    if (name) return questionnaireMap[name.toLowerCase()] || null;
    return null;
  };

  const questionnaireRows = rows.filter((row) => row.projectName?.trim());

  if (loading) return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', gap: 2 }}>
      <CircularProgress /> <Typography color="text.secondary">Loading status…</Typography>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Box sx={{ p: 3, borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper', backdropFilter: 'blur(40px)' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="overline" sx={{ color: 'primary.main', display: 'block' }}>QUESTIONNAIRE STATUS</Typography>
            <Typography variant="h5">Answer Status</Typography>
            <Typography variant="caption" color="text.secondary">Track which project questionnaires have been answered</Typography>
          </Box>
          <Button variant="contained" color="primary" onClick={onBack}>← Back to Project Grid</Button>
        </Box>
      </Box>
      <Box sx={{ flex: 1, p: 3 }}>
        <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Project / Questionnaire</TableCell>
                <TableCell>Versions</TableCell>
                <TableCell>Answer Status</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {questionnaireRows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 8 }}>
                    <Typography color="text.secondary">No projects found. Create a project first.</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                questionnaireRows.map((row) => {
                  const status = getStatusForProject(row);
                  const qId = getQuestionnaireId(row);
                  return (
                    <TableRow key={row._id} hover>
                      <TableCell><Typography fontWeight={600}>{row.projectName}</Typography></TableCell>
                      <TableCell><Typography variant="caption" color="text.secondary">{(row.versions || []).length} version{(row.versions || []).length !== 1 ? 's' : ''}</Typography></TableCell>
                      <TableCell>
                        <Chip
                          label={status.isAnswered ? `✓ Answered (${status.submissionCount})` : '○ Not Answered'}
                          color={status.isAnswered ? 'success' : 'default'}
                          size="small"
                          variant={status.isAnswered ? 'filled' : 'outlined'}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                          {qId && (
                            <>
                              {status.isAnswered && (
                                <Button size="small" variant="outlined" onClick={() => window.open(`${QUESTIONNAIRE_URL}/take/${qId}`, '_blank')}>
                                  View Answers
                                </Button>
                              )}
                              <Button size="small" variant="outlined" onClick={() => window.open(`${QUESTIONNAIRE_URL}/questionnaire/${qId}`, '_blank')}>
                                Builder
                              </Button>
                            </>
                          )}
                          {!qId && <Typography variant="caption" color="text.disabled" sx={{ fontStyle: 'italic' }}>No questionnaire linked</Typography>}
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Box>
  );
}
