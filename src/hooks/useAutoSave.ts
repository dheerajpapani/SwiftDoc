import { useEffect, useRef } from 'react';
import { apiFetch } from '@/lib/api';
import { useDocumentStore } from '@/store/documentStore';
import { db } from '@/lib/local-db';

/**
 * useAutoSave hook
 * Implements Dual-Write: Dexie (Local) ➔ DynamoDB (Cloud)
 */
export function useAutoSave(data: any, type: 'outline' | 'markdown' | 'both') {
    const { currentProjectId, currentProjectVersion, setProjectContext, topic, sections, markdownContent } = useDocumentStore();
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        if (!currentProjectId) return;

        // 1. Immediate Local Save (Dexie)
        const localSave = async () => {
            try {
                await db.localProjects.put({
                    id: currentProjectId,
                    topic,
                    sections: sections || [],
                    markdown: markdownContent || '',
                    updatedAt: Date.now(),
                    isDirty: true // Mark as needing cloud sync
                });
            } catch (e) {
                console.error('Local save failed:', e);
            }
        };
        localSave();

        // 2. Debounced Cloud Sync (DynamoDB)
        if (timerRef.current) clearTimeout(timerRef.current);

        timerRef.current = setTimeout(async () => {
            try {
                const payload: any = {
                    expectedVersion: currentProjectVersion,
                    title: topic
                };

                if (type === 'outline' || type === 'both') payload.sections = sections;
                if (type === 'markdown' || type === 'both') payload.markdown = markdownContent;

                const response = await apiFetch(`/api/projects/${currentProjectId}`, {
                    method: 'PUT',
                    body: JSON.stringify(payload)
                });

                if (response?.version) {
                    setProjectContext(currentProjectId, response.version);

                    // Clear Dirty Flag on success
                    await db.localProjects.update(currentProjectId, { isDirty: false });
                }
            } catch (error: any) {
                if (error.status === 409) {
                    console.warn('OCC Conflict: Cloud is ahead of local.');
                } else {
                    console.error('Cloud sync failed:', error);
                }
            }
        }, 3000);

        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, [data, currentProjectId]);
}
