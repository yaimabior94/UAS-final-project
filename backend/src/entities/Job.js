export class Job {
    constructor({ id, title, company, location, salary, description, postedBy, category, tags }) {
        this.id = id;
        this.title = title;
        this.company = company;
        this.location = location;
        this.salary = salary;
        this.description = description;
        this.postedBy = postedBy; // admin userId
        this.category = category || 'General';
        this.tags = tags || [];
        this.createdAt = new Date().toISOString();
    }
}
