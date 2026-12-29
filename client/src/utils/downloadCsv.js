import api from '../services/api';

/**
 * Triggers an authenticated download (includes JWT Authorization header).
 */
export async function downloadAuthenticatedFile(endpoint, fallbackFilename) {
  const res = await api.get(endpoint, { responseType: 'blob' });
  const blobUrl = window.URL.createObjectURL(new Blob([res.data]));
  const link = document.createElement('a');
  link.href = blobUrl;

  const disposition = res.headers['content-disposition'];
  const match = disposition && disposition.match(/filename="?([^"]+)"?/i);
  link.download = match ? match[1] : fallbackFilename;

  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(blobUrl);
}
