import Dexie, { Table } from 'dexie';

export interface LocalProject {
    id: string;
    topic: string;
    markdown: string;
    sections: any[];
    updatedAt: number;
    isDirty: boolean; // True if not synced to cloud
}

export class SwiftDocDatabase extends Dexie {
    localProjects!: Table<LocalProject>;

    constructor() {
        super('SwiftDocDB');
        this.version(1).stores({
            localProjects: 'id, updatedAt, isDirty'
        });
    }
}

export const db = new SwiftDocDatabase();
