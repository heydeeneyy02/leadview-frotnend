/**
 * Escapes a single CSV cell according to RFC 4180.
 */
function escapeCsvCell(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Exports an array of scored lead objects to a downloadable .csv file.
 * Returns export metadata for tracking in the CSV Exports view.
 */
export function exportLeadsToCsv(
  leads,
  filenamePrefix = 'leadfinder-export',
  exactFilename = null
) {
  const headers = [
    'Score',
    'Company',
    'Category',
    'City',
    'Area',
    'Owner',
    'Phone',
    'Email',
    'Reviews',
    'Rating',
    '24/7',
    'Website',
    'Status',
    'Notes',
  ];

  const rows = leads.map((lead) => [
    lead.score ?? '',
    lead.company,
    lead.category,
    lead.city,
    lead.area,
    lead.owner || 'Not listed',
    lead.phone,
    lead.email || 'Not listed',
    lead.reviews,
    lead.rating,
    lead.is24x7 ? 'Yes' : 'No',
    lead.website || 'No Website',
    lead.status,
    lead.notes || '',
  ]);

  const csvLines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];

  const csvContent = csvLines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const dateStamp = new Date().toISOString().slice(0, 10);
  const filename = exactFilename || `${filenamePrefix}-${dateStamp}.csv`;

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return {
    id: `exp-${Date.now()}`,
    filename,
    rowCount: leads.length,
    exportedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}
