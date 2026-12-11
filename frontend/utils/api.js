/**
 * Frontend API client communicating with the JavaScript Express backend.
 */

export async function fetchHistory() {
  const response = await fetch('/api/history');
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Failed to load calculation history');
  }
  return Array.isArray(data.history) ? data.history : [];
}

export async function calculateExpression(expression, displayExpression) {
  const response = await fetch('/api/calculate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ expression, displayExpression }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Unable to calculate expression');
  }
  return data;
}

export async function deleteHistoryItem(id) {
  const response = await fetch(`/api/history/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Failed to delete history entry');
  }
  return Array.isArray(data.history) ? data.history : [];
}

export async function clearAllHistory() {
  const response = await fetch('/api/history', {
    method: 'DELETE',
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Failed to clear history');
  }
  return Array.isArray(data.history) ? data.history : [];
}
