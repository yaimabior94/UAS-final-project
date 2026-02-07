import { JSONFilePreset } from 'lowdb/node';

const defaultData = {
    users: [],
    vacancies: [],
    applications: []
};

const dbFile = process.env.NODE_ENV === 'test' ? 'db.test.json' : 'db.json';
const db = await JSONFilePreset(dbFile, defaultData);

export default db;
