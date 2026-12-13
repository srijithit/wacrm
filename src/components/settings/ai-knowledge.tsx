'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Loader2, Plus, Trash2, Pencil, RefreshCw, BookOpen, Eye, FileText, Database } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useTranslations } from 'next-intl';

interface DocSummary {
  id: string;
  title: string;
  updated_at: string;
}

/** Editor target: 'new' when creating, a doc id when editing, null when closed. */
type EditTarget = 'new' | string | null;

export function AiKnowledgeCard({
  accountId,
  canEdit,
  hasEmbeddingsKey,
}: {
  accountId: string | null;
  canEdit: boolean;
  hasEmbeddingsKey: boolean;
}) {
  const [docs, setDocs] = useState<DocSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<EditTarget>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [reindexing, setReindexing] = useState(false);
  const [viewerMode, setViewerMode] = useState<'view' | 'edit'>('edit');
  const loadedAccountIdRef = useRef<string | null>(null);
  const t = useTranslations('Settings.aiKnowledge');
  const tZen = useTranslations('Agents.zenaiwa');

  const fetchDocs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai/knowledge');
      const data = await res.json();
      if (res.ok) setDocs(data.documents ?? []);
      else toast.error(data.error ?? t('loadFailed'));
    } catch {
      toast.error(t('loadFailed'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!accountId || loadedAccountIdRef.current === accountId) return;
    loadedAccountIdRef.current = accountId;
    void fetchDocs();
  }, [accountId, fetchDocs]);

  const openNew = () => {
    setEditing('new');
    setViewerMode('edit');
    setTitle('');
    setContent('');
  };

  const openEdit = async (id: string, mode: 'view' | 'edit' = 'edit') => {
    try {
      const res = await fetch(`/api/ai/knowledge/${id}`);
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? t('openFailed'));
        return;
      }
      setEditing(id);
      setViewerMode(mode);
      setTitle(data.title ?? '');
      setContent(data.content ?? '');
    } catch {
      toast.error(t('openFailed'));
    }
  };

  const cancelEdit = () => {
    setEditing(null);
    setTitle('');
    setContent('');
  };

  const save = async () => {
    if (!title.trim() || !content.trim()) {
      toast.error(t('titleContentRequired'));
      return;
    }
    setSaving(true);
    try {
      const isNew = editing === 'new';
      const res = await fetch(
        isNew ? '/api/ai/knowledge' : `/api/ai/knowledge/${editing}`,
        {
          method: isNew ? 'POST' : 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: title.trim(), content: content.trim() }),
        },
      );
      const data = await res.json();
      if (res.ok) {
        // A 200 with `warning` means saved but indexing degraded.
        if (data.warning) toast.warning(data.warning);
        else toast.success(isNew ? t('saveSuccessNew') : t('saveSuccessUpdate'));
        cancelEdit();
        await fetchDocs();
      } else {
        toast.error(data.error ?? t('saveFailed'));
      }
    } catch {
      toast.error(t('saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    try {
      const res = await fetch(`/api/ai/knowledge/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success(t('removeSuccess'));
        setDocs((d) => d.filter((x) => x.id !== id));
      } else {
        const data = await res.json();
        toast.error(data.error ?? t('removeFailed'));
      }
    } catch {
      toast.error(t('removeFailed'));
    }
  };

  const reindex = async () => {
    setReindexing(true);
    try {
      const res = await fetch('/api/ai/knowledge/reindex', { method: 'POST' });
      const data = await res.json();
      const failed: string[] = Array.isArray(data.failed) ? data.failed : [];
      const keywordOnly: string[] = Array.isArray(data.keyword_only) ? data.keyword_only : [];
      if (res.ok && failed.length > 0) {
        const titleById = new Map(docs.map((d) => [d.id, d.title]));
        toast.error(
          t('reindexWithFailures', {
            reindexed: data.reindexed,
            total: data.total,
            failedCount: failed.length,
            titles: failed.map((id) => titleById.get(id) ?? id).join(', '),
          }),
        );
      } else if (res.ok && data.success && keywordOnly.length > 0) {
        toast.warning(
          t('reindexKeywordOnly', {
            count: data.reindexed,
            keywordOnlyCount: keywordOnly.length,
          }),
        );
      } else if (res.ok && data.success) {
        toast.success(t('reindexSuccess', { count: data.reindexed }));
      } else {
        toast.error(data.error ?? t('reindexFailed'));
      }
    } catch {
      toast.error(t('reindexFailed'));
    } finally {
      setReindexing(false);
    }
  };

  return (
    <Card className="rounded-[20px] border-border shadow-xs">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-accent text-primary">
            <Database className="size-4" />
          </span>
          <div>
            <CardTitle className="flex items-center gap-2 text-base font-bold">
              {tZen('ragTitle')}
            </CardTitle>
            <CardDescription>
              {tZen('ragSourcesCount', { count: docs.length })} ·{' '}
              {t('description', {
                searchType: hasEmbeddingsKey ? t('semanticSearchOn') : t('keywordSearchOn'),
              })}
            </CardDescription>
          </div>
        </div>
        {canEdit && (
          <div className="flex flex-wrap items-center gap-2">
            {hasEmbeddingsKey && docs.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={reindex}
                disabled={reindexing}
                title={t('reindexTooltip')}
                className="h-9 rounded-[12px] border-border"
              >
                {reindexing ? (
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                )}
                {t('reindex')}
              </Button>
            )}
            <Button
              size="sm"
              onClick={openNew}
              className="h-9 rounded-[12px] bg-[#0179ff] px-3.5 text-xs font-semibold text-white hover:bg-[#0179ff]/90"
            >
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              {tZen('ragAddSource')}
            </Button>
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <div className="flex items-center py-4 text-sm text-muted-foreground">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> {t('loading')}
          </div>
        ) : (
          <>
            {docs.length === 0 && (
              <p className="rounded-[14px] border border-dashed border-border bg-muted/20 px-4 py-6 text-center text-sm text-muted-foreground">
                {t('noDocs')}
              </p>
            )}

            {docs.length > 0 && (
              <ul className="space-y-2">
                {docs.map((doc) => (
                  <li
                    key={doc.id}
                    className="flex items-center justify-between gap-3 rounded-[14px] border border-border bg-[#fbfdfd] px-4 py-3 transition-colors hover:border-[#bde5dd] dark:bg-muted/30"
                  >
                    <button
                      type="button"
                      onClick={() => void openEdit(doc.id, 'view')}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-accent text-primary">
                        <FileText className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                        {doc.title}
                      </span>
                      <span className="hidden rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-medium text-muted-foreground sm:inline-flex">
                        {hasEmbeddingsKey ? t('semanticSearchOn') : t('keywordSearchOn')}
                      </span>
                    </button>
                    <span className="flex shrink-0 items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 rounded-lg p-0 text-muted-foreground hover:text-foreground"
                        onClick={() => void openEdit(doc.id, 'view')}
                        title={tZen('ragViewBtn')}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      {canEdit && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 rounded-lg p-0 text-destructive hover:text-destructive"
                          onClick={() => void remove(doc.id)}
                          title={t('deleteDoc')}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <Dialog
              open={editing !== null}
              onOpenChange={(open) => {
                if (!open) cancelEdit();
              }}
            >
              <DialogContent className="border-border bg-card sm:max-w-2xl">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2.5">
                    <span className="flex size-8 items-center justify-center rounded-[10px] bg-primary text-primary-foreground">
                      <BookOpen className="size-4" />
                    </span>
                    <span>
                      {editing === 'new' ? t('addDoc') : tZen('ragViewerTitle')}
                    </span>
                  </DialogTitle>
                </DialogHeader>

                {editing !== 'new' && viewerMode === 'view' ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-3 rounded-[14px] border border-border bg-[#fbfdfd] p-4 sm:grid-cols-2 dark:bg-muted/30">
                      <div>
                        <p className="text-[10px] font-bold tracking-[0.7px] text-muted-foreground uppercase">
                          {tZen('ragDocTitleLabel')}
                        </p>
                        <p className="mt-1 text-sm font-semibold text-foreground">{title}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold tracking-[0.7px] text-muted-foreground uppercase">
                          {tZen('ragStatusLabel')}
                        </p>
                        <span className="mt-1 inline-flex items-center rounded-full border border-[#bde5dd] bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                          {hasEmbeddingsKey ? t('semanticSearchOn') : t('keywordSearchOn')}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-foreground">
                          {tZen('ragExtractedText')}
                        </p>
                        {canEdit && (
                          <Button
                            size="sm"
                            onClick={() => setViewerMode('edit')}
                            className="h-8 rounded-[10px] bg-[#0179ff] px-3 text-xs font-semibold text-white hover:bg-[#0179ff]/90"
                          >
                            <Pencil className="mr-1.5 size-3.5" />
                            {t('editDoc')}
                          </Button>
                        )}
                      </div>
                      <div className="max-h-[340px] overflow-y-auto rounded-[14px] border border-border bg-[#fbfdfd] p-4 text-sm leading-relaxed whitespace-pre-wrap text-foreground dark:bg-muted/30">
                        {content}
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={cancelEdit} className="rounded-[12px]">
                        {t('cancel')}
                      </Button>
                    </DialogFooter>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="kb-title">{t('editDocTitle')}</Label>
                      <Input
                        id="kb-title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder={t('editDocTitlePlaceholder')}
                        disabled={saving || !canEdit}
                        className="rounded-[12px]"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="kb-content">{t('editDocContent')}</Label>
                      <Textarea
                        id="kb-content"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder={t('editDocContentPlaceholder')}
                        rows={10}
                        disabled={saving || !canEdit}
                        className="rounded-[14px] font-mono text-xs leading-relaxed"
                      />
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={cancelEdit} disabled={saving} className="rounded-[12px]">
                        {t('cancel')}
                      </Button>
                      {canEdit && (
                        <Button
                          onClick={save}
                          disabled={saving}
                          className="rounded-[12px] bg-primary font-semibold text-primary-foreground hover:bg-primary/90"
                        >
                          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                          {t('saveDoc')}
                        </Button>
                      )}
                    </DialogFooter>
                  </div>
                )}
              </DialogContent>
            </Dialog>
          </>
        )}
      </CardContent>
    </Card>
  );
}
