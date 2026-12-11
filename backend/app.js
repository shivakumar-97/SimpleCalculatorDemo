import express from 'express';
import { evaluateExpression } from './calculatorEngine.js';
import {
  addHistoryEntry,
  clearHistory,
  deleteHistoryEntry,
  getHistory,
} from './historyStore.js';

/**
 * Creates and configures the Express backend API router and middleware.
 * @param {import('express').Express} [existingApp]
 * @returns {import('express').Express}
 */
export function createBackendApp(existingApp) {
  const app = existingApp || express();

  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/api/history', (_req, res) => {
    const history = getHistory();
    res.json({ history });
  });

  app.post('/api/calculate', (req, res) => {
    const { expression, displayExpression } = req.body || {};

    if (typeof expression !== 'string' || !expression.trim()) {
      return res.status(400).json({ error: 'Please enter a valid mathematical expression.' });
    }

    try {
      const { formattedResult } = evaluateExpression(expression);
      const savedExpression =
        typeof displayExpression === 'string' && displayExpression.trim()
          ? displayExpression.trim().slice(0, 200)
          : expression.trim().slice(0, 200);

      const { entry, history } = addHistoryEntry({
        expression: savedExpression,
        result: formattedResult,
      });

      return res.status(201).json({
        entry,
        result: formattedResult,
        history,
      });
    } catch (err) {
      return res.status(400).json({
        error: err instanceof Error ? err.message : 'Unable to evaluate expression.',
      });
    }
  });

  app.delete('/api/history/:id', (req, res) => {
    const { id } = req.params;
    if (!id || typeof id !== 'string' || id.length > 64) {
      return res.status(400).json({ error: 'Invalid history entry ID.' });
    }
    const { deleted, history } = deleteHistoryEntry(id);
    if (!deleted) {
      return res.status(404).json({ error: 'History entry not found.', history });
    }
    return res.json({ history });
  });

  app.delete('/api/history', (_req, res) => {
    const history = clearHistory();
    return res.json({ history });
  });

  return app;
}
