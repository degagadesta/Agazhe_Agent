import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, '../../data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

class Database {
  constructor(filename) {
    this.filepath = path.join(DATA_DIR, filename);
    this.ensureFile();
  }

  ensureFile() {
    if (!fs.existsSync(this.filepath)) {
      fs.writeFileSync(this.filepath, JSON.stringify([], null, 2));
    }
  }

  read() {
    try {
      const data = fs.readFileSync(this.filepath, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      console.error(`Error reading ${this.filepath}:`, error);
      return [];
    }
  }

  write(data) {
    try {
      fs.writeFileSync(this.filepath, JSON.stringify(data, null, 2));
      return true;
    } catch (error) {
      console.error(`Error writing ${this.filepath}:`, error);
      return false;
    }
  }

  findById(id) {
    const data = this.read();
    return data.find(item => item.id === id);
  }

  findOne(query) {
    const data = this.read();
    return data.find(item => {
      return Object.keys(query).every(key => item[key] === query[key]);
    });
  }

  findAll(query = {}) {
    const data = this.read();
    if (Object.keys(query).length === 0) return data;
    
    return data.filter(item => {
      return Object.keys(query).every(key => item[key] === query[key]);
    });
  }

  insert(item) {
    const data = this.read();
    const id = data.length > 0 ? Math.max(...data.map(d => d.id)) + 1 : 1;
    const newItem = { id, ...item, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    data.push(newItem);
    this.write(data);
    return newItem;
  }

  update(id, updates) {
    const data = this.read();
    const index = data.findIndex(item => item.id === id);
    if (index === -1) return null;
    
    data[index] = { ...data[index], ...updates, updatedAt: new Date().toISOString() };
    this.write(data);
    return data[index];
  }

  delete(id) {
    const data = this.read();
    const filtered = data.filter(item => item.id !== id);
    if (filtered.length === data.length) return false;
    
    this.write(filtered);
    return true;
  }

  count(query = {}) {
    return this.findAll(query).length;
  }

  // Batch operations
  insertMany(items) {
    const data = this.read();
    let nextId = data.length > 0 ? Math.max(...data.map(d => d.id)) + 1 : 1;
    
    const newItems = items.map(item => ({
      id: nextId++,
      ...item,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }));
    
    data.push(...newItems);
    this.write(data);
    return newItems;
  }
}

// Export database instances
export const ordersDB = new Database('orders.json');
export const paymentsDB = new Database('payments.json');
export const complaintsDB = new Database('complaints.json');

export default Database;
