import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText, CheckCircle, AlertCircle, Loader2, Download, X, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import ImportHistory from '@/components/ImportHistory';

type EntityType = 'leads' | 'customers' | 'deals';

interface ParsedRow {
  [key: string]: string;
}

interface ColumnMapping {
  csvColumn: string;
  dbColumn: string;
}

const DB_COLUMNS: Record<EntityType, string[]> = {
  leads: ['name', 'email', 'company', 'phone', 'status', 'source', 'score', 'value', 'notes'],
  customers: ['name', 'email', 'company', 'phone', 'total_deals', 'total_revenue', 'status', 'avatar'],
  deals: ['title', 'value', 'stage', 'lead_name', 'company', 'probability', 'expected_close'],
};

function parseCSV(text: string): { headers: string[]; rows: ParsedRow[] } {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return { headers: [], rows: [] };
  const headers = lines[0].split(',').map((h) => h.trim().replace(/^"|"$/g, ''));
  const rows = lines.slice(1).map((line) => {
    const vals = line.split(',').map((v) => v.trim().replace(/^"|"$/g, ''));
    const obj: ParsedRow = {};
    headers.forEach((h, i) => (obj[h] = vals[i] || ''));
    return obj;
  });
  return { headers, rows };
}

function autoMap(csvHeaders: string[], dbColumns: string[]): ColumnMapping[] {
  return csvHeaders.map((csv) => {
    const lower = csv.toLowerCase().replace(/[_\s-]/g, '');
    const match = dbColumns.find((db) => db.toLowerCase().replace(/[_\s-]/g, '') === lower);
    return { csvColumn: csv, dbColumn: match || '' };
  });
}

type ImportMode = 'insert' | 'upsert';

const UPSERT_KEYS: Record<EntityType, string> = {
  leads: 'email',
  customers: 'email',
  deals: 'title',
};

const DataImport = () => {
  const { user } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);
  const [entityType, setEntityType] = useState<EntityType>('leads');
  const [importMode, setImportMode] = useState<ImportMode>('insert');
  const [file, setFile] = useState<File | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [mappings, setMappings] = useState<ColumnMapping[]>([]);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{ imported: number; failed: number; updated: number; errors: string[] } | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setResult(null);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const { headers: h, rows: r } = parseCSV(text);
      setHeaders(h);
      setRows(r);
      setMappings(autoMap(h, DB_COLUMNS[entityType]));
    };
    reader.readAsText(f);
  };

  const updateMapping = (csvCol: string, dbCol: string) => {
    setMappings((prev) => prev.map((m) => (m.csvColumn === csvCol ? { ...m, dbColumn: dbCol } : m)));
  };

  const runImport = async () => {
    if (!user) return;
    setImporting(true);
    const errors: string[] = [];
    let imported = 0;
    let updated = 0;
    const activeMappings = mappings.filter((m) => m.dbColumn && m.dbColumn !== '__skip__');
    const BATCH = 500;

    const buildRow = (row: ParsedRow) => {
      const obj: any = { user_id: user.id };
      activeMappings.forEach((m) => {
        let val: any = row[m.csvColumn];
        if (['score', 'total_deals', 'probability'].includes(m.dbColumn)) val = parseInt(val) || 0;
        if (['value', 'total_revenue'].includes(m.dbColumn)) val = parseFloat(val) || 0;
        obj[m.dbColumn] = val;
      });
      if (entityType === 'leads' && !obj.name) obj.name = 'Unknown';
      if (entityType === 'customers' && !obj.name) obj.name = 'Unknown';
      if (entityType === 'deals' && !obj.title) obj.title = 'Untitled Deal';
      return obj;
    };

    if (importMode === 'upsert') {
      // Update existing records one by one matched by key, insert if not found
      const matchKey = UPSERT_KEYS[entityType];
      for (const row of rows) {
        const obj = buildRow(row);
        const matchValue = obj[matchKey];
        if (!matchValue) {
          const { error } = await (supabase.from(entityType) as any).insert(obj);
          if (error) errors.push(`Row "${obj.name || obj.title}": ${error.message}`);
          else imported++;
          continue;
        }
        const { data: existing } = await (supabase.from(entityType) as any)
          .select('id')
          .eq('user_id', user.id)
          .eq(matchKey, matchValue)
          .limit(1);

        if (existing && existing.length > 0) {
          const updateObj = { ...obj };
          delete updateObj.user_id;
          const { error } = await (supabase.from(entityType) as any).update(updateObj).eq('id', existing[0].id);
          if (error) errors.push(`Update "${matchValue}": ${error.message}`);
          else updated++;
        } else {
          const { error } = await (supabase.from(entityType) as any).insert(obj);
          if (error) errors.push(`Insert "${matchValue}": ${error.message}`);
          else imported++;
        }
      }
    } else {
      // Original batch insert
      for (let i = 0; i < rows.length; i += BATCH) {
        const batch = rows.slice(i, i + BATCH).map(buildRow);
        const { error } = await (supabase.from(entityType) as any).insert(batch);
        if (error) {
          errors.push(`Batch ${Math.floor(i / BATCH) + 1}: ${error.message}`);
        } else {
          imported += batch.length;
        }
      }
    }

    // Log the import
    await supabase.from('data_imports').insert({
      user_id: user.id,
      file_name: file?.name || 'unknown',
      entity_type: entityType,
      total_rows: rows.length,
      imported_rows: imported + updated,
      failed_rows: rows.length - imported - updated,
      status: errors.length ? 'partial' : 'completed',
      errors,
    } as any);

    setResult({ imported, updated, failed: rows.length - imported - updated, errors });
    setImporting(false);
    toast.success(`${imported} new, ${updated} updated ${entityType}`);
  };

  const downloadTemplate = () => {
    const cols = DB_COLUMNS[entityType];
    const csv = cols.join(',') + '\n';
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${entityType}_template.csv`;
    a.click();
  };

  const [exporting, setExporting] = useState(false);
  const [exportSearch, setExportSearch] = useState('');
  const [exportStatusFilter, setExportStatusFilter] = useState('all');
  const [exportPreview, setExportPreview] = useState<any[]>([]);
  const [exportTotal, setExportTotal] = useState(0);
  const [exportPage, setExportPage] = useState(1);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const EXPORT_PAGE_SIZE = 20;

  const STATUS_OPTIONS: Record<EntityType, string[]> = {
    leads: ['new', 'contacted', 'qualified', 'converted'],
    customers: ['active', 'inactive'],
    deals: ['new', 'contacted', 'negotiation', 'closed'],
  };

  const buildExportQuery = () => {
    let query = (supabase.from(entityType) as any).select('*', { count: 'exact' }).eq('user_id', user?.id);
    if (exportSearch) {
      const s = `%${exportSearch}%`;
      if (entityType === 'deals') {
        query = query.or(`title.ilike.${s},company.ilike.${s},lead_name.ilike.${s}`);
      } else {
        query = query.or(`name.ilike.${s},email.ilike.${s},company.ilike.${s}`);
      }
    }
    if (exportStatusFilter !== 'all') {
      query = query.eq(entityType === 'deals' ? 'stage' : 'status', exportStatusFilter);
    }
    return query;
  };

  const loadExportPreview = async () => {
    if (!user) return;
    setLoadingPreview(true);
    const from = (exportPage - 1) * EXPORT_PAGE_SIZE;
    const { data, count, error } = await buildExportQuery()
      .range(from, from + EXPORT_PAGE_SIZE - 1)
      .order('created_at', { ascending: false });
    if (!error) {
      setExportPreview(data || []);
      setExportTotal(count || 0);
    }
    setLoadingPreview(false);
  };

  useEffect(() => {
    if (user) {
      setExportPage(1);
    }
  }, [exportSearch, exportStatusFilter, entityType]);

  useEffect(() => {
    if (user) loadExportPreview();
  }, [exportPage, exportSearch, exportStatusFilter, entityType, user]);

  const exportData = async () => {
    if (!user) return;
    setExporting(true);
    const { data, error } = await buildExportQuery();
    if (error) {
      toast.error('Failed to export data');
      setExporting(false);
      return;
    }
    if (!data || data.length === 0) {
      toast.error(`No ${entityType} matching filters`);
      setExporting(false);
      return;
    }
    const cols = DB_COLUMNS[entityType];
    const header = cols.join(',');
    const csvRows = data.map((row: any) =>
      cols.map((col) => {
        const val = row[col] ?? '';
        const str = String(val);
        return str.includes(',') || str.includes('"') || str.includes('\n')
          ? `"${str.replace(/"/g, '""')}"`
          : str;
      }).join(',')
    );
    const csv = [header, ...csvRows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${entityType}_export_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setExporting(false);
    toast.success(`Exported ${data.length} ${entityType}`);
  };
  const totalExportPages = Math.ceil(exportTotal / EXPORT_PAGE_SIZE);

  return (
    <div>
      <PageHeader
        title="Data Import & Export"
        subtitle="Import CSV files or export your data as CSV"
        action={
          <div className="flex gap-2">
            <Button variant="outline" onClick={downloadTemplate}>
              <Download className="w-4 h-4 mr-2" /> Template
            </Button>
            <Button onClick={exportData} disabled={exporting} className="gradient-primary border-0 text-primary-foreground hover:opacity-90">
              {exporting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
              Export {entityType}
            </Button>
          </div>
        }
      />

      <div className="max-w-3xl space-y-6">
        {/* Step 1: Select type */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
          <h3 className="font-display font-semibold text-foreground mb-4">1. Select Data Type</h3>
          <div className="flex gap-3">
            {(['leads', 'customers', 'deals'] as EntityType[]).map((t) => (
              <button
                key={t}
                onClick={() => { setEntityType(t); setFile(null); setHeaders([]); setRows([]); setResult(null); }}
                className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${entityType === t ? 'gradient-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'}`}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="mt-4">
            <p className="text-sm text-muted-foreground mb-2">Import Mode:</p>
            <div className="flex gap-3">
              {([
                { value: 'insert' as ImportMode, label: 'Add New Only', desc: 'Insert all rows as new records' },
                { value: 'upsert' as ImportMode, label: 'Update Existing', desc: `Match by ${UPSERT_KEYS[entityType]}, update if found` },
              ]).map((m) => (
                <button
                  key={m.value}
                  onClick={() => setImportMode(m.value)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${importMode === m.value ? 'gradient-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'}`}
                >
                  <span>{m.label}</span>
                  <p className="text-xs opacity-75 mt-0.5">{m.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Step 2: Upload */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-6">
          <h3 className="font-display font-semibold text-foreground mb-4">2. Upload CSV File</h3>
          <input ref={fileRef} type="file" accept=".csv" onChange={handleFile} className="hidden" />
          <div
            onClick={() => fileRef.current?.click()}
            className="border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
          >
            {file ? (
              <div className="flex items-center justify-center gap-3">
                <FileText className="w-6 h-6 text-primary" />
                <span className="text-foreground font-medium">{file.name}</span>
                <span className="text-muted-foreground text-sm">({rows.length} rows)</span>
                <button onClick={(e) => { e.stopPropagation(); setFile(null); setHeaders([]); setRows([]); setResult(null); }}>
                  <X className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>
            ) : (
              <>
                <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">Click to upload or drag & drop a CSV file</p>
                <p className="text-xs text-muted-foreground mt-1">Supports up to 35,000+ records</p>
              </>
            )}
          </div>
        </motion.div>

        {/* Step 3: Column Mapping */}
        {headers.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
            <h3 className="font-display font-semibold text-foreground mb-4">3. Map Columns</h3>
            <div className="space-y-3">
              {mappings.map((m) => (
                <div key={m.csvColumn} className="flex items-center gap-4">
                  <span className="text-sm text-foreground w-40 truncate">{m.csvColumn}</span>
                  <span className="text-muted-foreground">→</span>
                  <Select value={m.dbColumn} onValueChange={(v) => updateMapping(m.csvColumn, v)}>
                    <SelectTrigger className="w-48 bg-background">
                      <SelectValue placeholder="Skip column" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__skip__">Skip</SelectItem>
                      {DB_COLUMNS[entityType].map((col) => (
                        <SelectItem key={col} value={col}>{col}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ))}
            </div>

            {/* Preview */}
            <div className="mt-4 overflow-x-auto">
              <p className="text-xs text-muted-foreground mb-2">Preview (first 5 rows):</p>
              <table className="w-full text-xs">
                <thead>
                  <tr>
                    {mappings.filter((m) => m.dbColumn && m.dbColumn !== '__skip__').map((m) => (
                      <th key={m.dbColumn} className="text-left p-2 text-muted-foreground border-b border-border">{m.dbColumn}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, 5).map((row, i) => (
                    <tr key={i}>
                      {mappings.filter((m) => m.dbColumn && m.dbColumn !== '__skip__').map((m) => (
                        <td key={m.dbColumn} className="p-2 text-foreground border-b border-border">{row[m.csvColumn]}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Button onClick={runImport} disabled={importing} className="mt-4 gradient-primary border-0 text-primary-foreground hover:opacity-90 w-full">
              {importing ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Importing...</> : `Import ${rows.length} ${entityType}`}
            </Button>
          </motion.div>
        )}

        {/* Result */}
        {result && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
            <div className="flex items-center gap-3 mb-3">
              {result.failed === 0 ? (
                <CheckCircle className="w-6 h-6 text-accent" />
              ) : (
                <AlertCircle className="w-6 h-6 text-destructive" />
              )}
              <h3 className="font-display font-semibold text-foreground">Import Complete</h3>
            </div>
            <div className="flex gap-6 text-sm">
              {result.imported > 0 && <span className="text-accent">{result.imported} new</span>}
              {result.updated > 0 && <span className="text-primary">{result.updated} updated</span>}
              {result.failed > 0 && <span className="text-destructive">{result.failed} failed</span>}
            </div>
            {result.errors.length > 0 && (
              <div className="mt-3 p-3 rounded-lg bg-destructive/10 text-destructive text-xs space-y-1">
                {result.errors.map((e, i) => <p key={i}>{e}</p>)}
              </div>
            )}
          </motion.div>
        )}

        {/* Export Preview with Search & Pagination */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-6">
          <h3 className="font-display font-semibold text-foreground mb-4">Export Preview</h3>
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder={`Search ${entityType}...`}
                value={exportSearch}
                onChange={(e) => setExportSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={exportStatusFilter} onValueChange={setExportStatusFilter}>
              <SelectTrigger className="w-40 bg-background">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All {entityType === 'deals' ? 'stages' : 'statuses'}</SelectItem>
                {STATUS_OPTIONS[entityType].map((s) => (
                  <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {loadingPreview ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            </div>
          ) : exportPreview.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No {entityType} found</p>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr>
                      {DB_COLUMNS[entityType].slice(0, 5).map((col) => (
                        <th key={col} className="text-left p-2 text-muted-foreground border-b border-border capitalize">{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {exportPreview.map((row: any) => (
                      <tr key={row.id} className="hover:bg-muted/50">
                        {DB_COLUMNS[entityType].slice(0, 5).map((col) => (
                          <td key={col} className="p-2 text-foreground border-b border-border truncate max-w-[160px]">{row[col] ?? ''}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between mt-4">
                <p className="text-xs text-muted-foreground">{exportTotal} total records{exportSearch || exportStatusFilter !== 'all' ? ' (filtered)' : ''}</p>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" disabled={exportPage <= 1} onClick={() => setExportPage((p) => p - 1)}>
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <span className="text-xs text-muted-foreground">{exportPage} / {totalExportPages || 1}</span>
                  <Button variant="outline" size="sm" disabled={exportPage >= totalExportPages} onClick={() => setExportPage((p) => p + 1)}>
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </>
          )}

          <Button onClick={exportData} disabled={exporting || exportTotal === 0} className="mt-4 gradient-primary border-0 text-primary-foreground hover:opacity-90 w-full">
            {exporting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Exporting...</> : `Export ${exportTotal} ${entityType} as CSV`}
          </Button>
        </motion.div>

        <ImportHistory />
      </div>
    </div>
  );
};

export default DataImport;
