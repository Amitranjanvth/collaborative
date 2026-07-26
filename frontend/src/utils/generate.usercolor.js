const USER_COLORS = ['#7e22ce', '#1e3c72', '#f59e0b', '#ef4444', '#10b981', '#3b82f6'];

export function generateUserColor() {
    return USER_COLORS[Math.floor(Math.random() * USER_COLORS.length)];
}
