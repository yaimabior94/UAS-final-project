export class User {
    constructor({ id, username, password, role, bio, skills, avatar, externalLinks }) {
        this.id = id;
        this.username = username;
        this.password = password;
        this.role = role; // 'admin' or 'member'
        this.bio = bio || '';
        this.skills = skills || [];
        this.avatar = avatar || '';
        this.externalLinks = externalLinks || { linkedin: '', portfolio: '', github: '' };
    }
}
