// Gamified Task Manager JavaScript

class TaskManager {
    constructor() {
        this.tasks = [];
        this.gameData = {
            totalXP: 0,
            currentLevel: 1,
            completedTasks: 0,
            achievements: [],
            streak: 0,
            lastCompletionDate: null
        };
        this.achievements = [
            { id: "first_task", name: "First Steps", description: "Complete your first task", threshold: 1, type: "tasks" },
            { id: "task_master_5", name: "Task Master", description: "Complete 5 tasks", threshold: 5, type: "tasks" },
            { id: "task_champion_10", name: "Task Champion", description: "Complete 10 tasks", threshold: 10, type: "tasks" },
            { id: "task_legend_25", name: "Task Legend", description: "Complete 25 tasks", threshold: 25, type: "tasks" },
            { id: "task_hero_50", name: "Task Hero", description: "Complete 50 tasks", threshold: 50, type: "tasks" },
            { id: "task_deity_100", name: "Task Deity", description: "Complete 100 tasks", threshold: 100, type: "tasks" },
            { id: "level_5", name: "Rising Star", description: "Reach level 5", threshold: 5, type: "level" },
            { id: "level_10", name: "Expert", description: "Reach level 10", threshold: 10, type: "level" },
            { id: "level_15", name: "Master", description: "Reach level 15", threshold: 15, type: "level" },
            { id: "level_20", name: "Legend", description: "Reach level 20", threshold: 20, type: "level" }
        ];
        this.editingTaskId = null;
        this.taskToDelete = null;
        
        this.init();
    }

    init() {
        this.loadData();
        this.bindEvents();
        
        // Initialize with sample data if no data exists
        if (this.tasks.length === 0 && this.gameData.totalXP === 0) {
            this.initializeSampleData();
        }
        
        this.updateUI();
        this.renderTasks();
        this.renderAchievements();
        this.updateStats();
    }

    initializeSampleData() {
        const sampleTasks = [
            {
                id: this.generateId(),
                title: "Complete React tutorial",
                description: "Finish the advanced React hooks tutorial",
                category: "Learning",
                deadline: "2025-09-05",
                completed: false,
                createdAt: "2025-08-31"
            },
            {
                id: this.generateId(),
                title: "Morning workout",
                description: "30 minute cardio session",
                category: "Health",
                deadline: "2025-09-01",
                completed: true,
                createdAt: "2025-08-31"
            }
        ];

        this.tasks = sampleTasks;
        this.gameData = {
            totalXP: 15,
            currentLevel: 1,
            completedTasks: 1,
            achievements: ["first_task"],
            streak: 1,
            lastCompletionDate: "2025-08-31"
        };

        this.saveData();
    }

    bindEvents() {
        // Task form events
        const addTaskBtn = document.getElementById('addTaskBtn');
        const taskForm = document.getElementById('taskForm');
        const cancelBtn = document.getElementById('cancelBtn');

        if (addTaskBtn) {
            addTaskBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showTaskForm();
            });
        }

        if (taskForm) {
            taskForm.addEventListener('submit', (e) => this.handleTaskSubmit(e));
        }

        if (cancelBtn) {
            cancelBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.hideTaskForm();
            });
        }

        // Modal events
        const levelUpClose = document.getElementById('levelUpClose');
        const achievementClose = document.getElementById('achievementClose');
        const cancelDelete = document.getElementById('cancelDelete');
        const confirmDelete = document.getElementById('confirmDelete');

        if (levelUpClose) {
            levelUpClose.addEventListener('click', () => this.hideModal('levelUpModal'));
        }
        if (achievementClose) {
            achievementClose.addEventListener('click', () => this.hideModal('achievementModal'));
        }
        if (cancelDelete) {
            cancelDelete.addEventListener('click', () => this.hideModal('deleteModal'));
        }
        if (confirmDelete) {
            confirmDelete.addEventListener('click', () => this.confirmDelete());
        }

        // Close modals when clicking outside
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.hideModal(modal.id);
                }
            });
        });
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    showTaskForm(task = null) {
        const container = document.getElementById('taskFormContainer');
        const form = document.getElementById('taskForm');
        
        if (task) {
            // Editing mode
            this.editingTaskId = task.id;
            document.getElementById('taskTitle').value = task.title;
            document.getElementById('taskDescription').value = task.description || '';
            document.getElementById('taskCategory').value = task.category;
            document.getElementById('taskDeadline').value = task.deadline || '';
            document.getElementById('saveBtn').textContent = 'Update Quest';
        } else {
            // Adding mode
            this.editingTaskId = null;
            form.reset();
            document.getElementById('saveBtn').textContent = 'Save Quest';
        }
        
        // Show the form container
        container.style.display = 'block';
        container.classList.add('show');
        
        setTimeout(() => {
            document.getElementById('taskTitle').focus();
        }, 100);
    }

    hideTaskForm() {
        const container = document.getElementById('taskFormContainer');
        const form = document.getElementById('taskForm');
        
        container.style.display = 'none';
        container.classList.remove('show');
        form.reset();
        this.editingTaskId = null;
    }

    handleTaskSubmit(e) {
        e.preventDefault();
        
        const formData = {
            title: document.getElementById('taskTitle').value.trim(),
            description: document.getElementById('taskDescription').value.trim(),
            category: document.getElementById('taskCategory').value,
            deadline: document.getElementById('taskDeadline').value
        };

        if (!formData.title || !formData.category) {
            alert('Please fill in all required fields');
            return;
        }

        if (this.editingTaskId) {
            this.updateTask(this.editingTaskId, formData);
        } else {
            this.addTask(formData);
        }

        this.hideTaskForm();
    }

    addTask(taskData) {
        const task = {
            id: this.generateId(),
            ...taskData,
            completed: false,
            createdAt: new Date().toISOString().split('T')[0]
        };

        this.tasks.unshift(task);
        this.saveData();
        this.renderTasks();
        this.updateStats();
    }

    updateTask(taskId, taskData) {
        const taskIndex = this.tasks.findIndex(task => task.id === taskId);
        if (taskIndex !== -1) {
            this.tasks[taskIndex] = { ...this.tasks[taskIndex], ...taskData };
            this.saveData();
            this.renderTasks();
            this.updateStats();
        }
    }

    deleteTask(taskId) {
        this.taskToDelete = taskId;
        this.showModal('deleteModal');
    }

    confirmDelete() {
        if (this.taskToDelete) {
            const task = this.tasks.find(t => t.id === this.taskToDelete);
            
            // If task was completed, adjust game data
            if (task && task.completed) {
                this.gameData.completedTasks = Math.max(0, this.gameData.completedTasks - 1);
                this.removeXP(task);
            }
            
            this.tasks = this.tasks.filter(task => task.id !== this.taskToDelete);
            this.saveData();
            this.renderTasks();
            this.updateUI();
            this.updateStats();
            this.taskToDelete = null;
        }
        this.hideModal('deleteModal');
    }

    toggleTaskComplete(taskId) {
        const task = this.tasks.find(task => task.id === taskId);
        if (!task) return;

        const wasCompleted = task.completed;
        task.completed = !task.completed;
        
        if (task.completed && !wasCompleted) {
            // Task completed
            this.awardXP(task);
            this.gameData.completedTasks++;
            this.updateStreak();
            this.checkAchievements();
        } else if (!task.completed && wasCompleted) {
            // Task uncompleted
            this.removeXP(task);
            this.gameData.completedTasks = Math.max(0, this.gameData.completedTasks - 1);
        }

        this.saveData();
        this.renderTasks();
        this.updateUI();
        this.updateStats();
    }

    awardXP(task) {
        const baseXP = 10;
        const categoryBonus = task.category ? 5 : 0;
        const deadlineBonus = task.deadline ? 3 : 0;
        const totalXP = baseXP + categoryBonus + deadlineBonus;
        
        const oldLevel = this.gameData.currentLevel;
        this.gameData.totalXP += totalXP;
        this.gameData.currentLevel = this.calculateLevel(this.gameData.totalXP);
        
        // Show level up modal if leveled up
        if (this.gameData.currentLevel > oldLevel) {
            setTimeout(() => {
                this.showLevelUpModal(this.gameData.currentLevel);
            }, 500);
        }
    }

    removeXP(task) {
        const baseXP = 10;
        const categoryBonus = task.category ? 5 : 0;
        const deadlineBonus = task.deadline ? 3 : 0;
        const totalXP = baseXP + categoryBonus + deadlineBonus;
        
        this.gameData.totalXP = Math.max(0, this.gameData.totalXP - totalXP);
        this.gameData.currentLevel = this.calculateLevel(this.gameData.totalXP);
    }

    calculateLevel(totalXP) {
        return Math.floor(totalXP / 100) + 1;
    }

    updateStreak() {
        const today = new Date().toISOString().split('T')[0];
        const lastDate = this.gameData.lastCompletionDate;
        
        if (!lastDate) {
            this.gameData.streak = 1;
        } else {
            const lastCompletionDate = new Date(lastDate);
            const todayDate = new Date(today);
            const diffTime = todayDate.getTime() - lastCompletionDate.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays === 1) {
                this.gameData.streak++;
            } else if (diffDays === 0) {
                // Same day, keep streak
            } else {
                this.gameData.streak = 1;
            }
        }
        
        this.gameData.lastCompletionDate = today;
    }

    checkAchievements() {
        const newAchievements = [];
        
        this.achievements.forEach(achievement => {
            if (this.gameData.achievements.includes(achievement.id)) return;
            
            let earned = false;
            
            if (achievement.type === 'tasks') {
                earned = this.gameData.completedTasks >= achievement.threshold;
            } else if (achievement.type === 'level') {
                earned = this.gameData.currentLevel >= achievement.threshold;
            }
            
            if (earned) {
                this.gameData.achievements.push(achievement.id);
                newAchievements.push(achievement);
            }
        });
        
        // Show achievement modals with delay
        newAchievements.forEach((achievement, index) => {
            setTimeout(() => {
                this.showAchievementModal(achievement);
            }, (index + 1) * 1000);
        });
        
        if (newAchievements.length > 0) {
            this.renderAchievements();
        }
    }

    showLevelUpModal(level) {
        document.getElementById('newLevelNumber').textContent = level;
        this.showModal('levelUpModal');
    }

    showAchievementModal(achievement) {
        document.getElementById('achievementName').textContent = achievement.name;
        document.getElementById('achievementDescription').textContent = achievement.description;
        this.showModal('achievementModal');
    }

    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'flex';
            modal.classList.add('show');
        }
    }

    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'none';
            modal.classList.remove('show');
        }
    }

    renderTasks() {
        const taskList = document.getElementById('taskList');
        
        if (this.tasks.length === 0) {
            taskList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-tasks"></i>
                    <p>No quests yet! Create your first quest to start earning XP.</p>
                </div>
            `;
            return;
        }

        taskList.innerHTML = this.tasks.map(task => this.renderTask(task)).join('');
        
        // Bind task events after rendering
        this.bindTaskEvents();
    }

    bindTaskEvents() {
        this.tasks.forEach(task => {
            const taskElement = document.querySelector(`#task-${task.id}`);
            if (!taskElement) return;

            const checkbox = taskElement.querySelector('.task-checkbox');
            const editBtn = taskElement.querySelector('.btn-edit');
            const deleteBtn = taskElement.querySelector('.btn-delete');
            
            if (checkbox) {
                // Remove existing event listeners to prevent duplicates
                const newCheckbox = checkbox.cloneNode(true);
                checkbox.parentNode.replaceChild(newCheckbox, checkbox);
                
                newCheckbox.addEventListener('change', (e) => {
                    this.toggleTaskComplete(task.id);
                });
            }
            
            if (editBtn) {
                // Remove existing event listeners to prevent duplicates
                const newEditBtn = editBtn.cloneNode(true);
                editBtn.parentNode.replaceChild(newEditBtn, editBtn);
                
                newEditBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.showTaskForm(task);
                });
            }
            
            if (deleteBtn) {
                // Remove existing event listeners to prevent duplicates
                const newDeleteBtn = deleteBtn.cloneNode(true);
                deleteBtn.parentNode.replaceChild(newDeleteBtn, deleteBtn);
                
                newDeleteBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.deleteTask(task.id);
                });
            }
        });
    }

    renderTask(task) {
        const isOverdue = task.deadline && new Date(task.deadline) < new Date() && !task.completed;
        const deadlineText = task.deadline ? new Date(task.deadline).toLocaleDateString() : '';
        
        return `
            <div class="task-item ${task.completed ? 'completed' : ''}" id="task-${task.id}">
                <div class="task-header">
                    <div class="task-title-section">
                        <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                        <h3 class="task-title ${task.completed ? 'completed' : ''}">${this.escapeHtml(task.title)}</h3>
                    </div>
                    <div class="task-actions">
                        <button type="button" class="btn-icon btn-edit" title="Edit Quest">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button type="button" class="btn-icon btn-delete" title="Delete Quest">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                
                ${task.description ? `<div class="task-description">${this.escapeHtml(task.description)}</div>` : ''}
                
                <div class="task-meta">
                    <div class="task-category">
                        <i class="fas fa-tag"></i>
                        ${task.category}
                    </div>
                    ${task.deadline ? `
                        <div class="task-deadline ${isOverdue ? 'overdue' : ''}">
                            <i class="fas fa-calendar-alt"></i>
                            ${deadlineText}
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }

    renderAchievements() {
        const achievementsGrid = document.getElementById('achievementsGrid');
        
        achievementsGrid.innerHTML = this.achievements.map(achievement => {
            const isUnlocked = this.gameData.achievements.includes(achievement.id);
            return `
                <div class="achievement-badge ${isUnlocked ? 'unlocked' : ''}">
                    <div class="achievement-icon">
                        <i class="fas fa-trophy"></i>
                    </div>
                    <div class="achievement-name">${achievement.name}</div>
                    <div class="achievement-description">${achievement.description}</div>
                </div>
            `;
        }).join('');
    }

    updateUI() {
        // Update level and XP displays
        document.getElementById('currentLevel').textContent = this.gameData.currentLevel;
        document.getElementById('currentXP').textContent = this.gameData.totalXP;
        
        // Update progress bar
        const currentLevelXP = (this.gameData.currentLevel - 1) * 100;
        const nextLevelXP = this.gameData.currentLevel * 100;
        const progressXP = this.gameData.totalXP - currentLevelXP;
        const progressPercentage = (progressXP / 100) * 100;
        
        document.getElementById('nextLevel').textContent = this.gameData.currentLevel + 1;
        document.getElementById('progressText').textContent = `${progressXP} / 100 XP`;
        document.getElementById('progressFill').style.width = `${Math.min(Math.max(progressPercentage, 0), 100)}%`;
    }

    updateStats() {
        document.getElementById('totalTasks').textContent = this.tasks.length;
        document.getElementById('completedTasks').textContent = this.gameData.completedTasks;
        document.getElementById('totalAchievements').textContent = this.gameData.achievements.length;
        document.getElementById('streak').textContent = this.gameData.streak;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text || '';
        return div.innerHTML;
    }

    saveData() {
        try {
            const dataToSave = {
                tasks: this.tasks,
                gameData: this.gameData
            };
            localStorage.setItem('taskManagerData', JSON.stringify(dataToSave));
        } catch (error) {
            console.error('Failed to save data to localStorage:', error);
        }
    }

    loadData() {
        try {
            const data = localStorage.getItem('taskManagerData');
            if (data) {
                const parsed = JSON.parse(data);
                this.tasks = Array.isArray(parsed.tasks) ? parsed.tasks : [];
                this.gameData = {
                    totalXP: 0,
                    currentLevel: 1,
                    completedTasks: 0,
                    achievements: [],
                    streak: 0,
                    lastCompletionDate: null,
                    ...parsed.gameData
                };
            }
        } catch (error) {
            console.error('Failed to load data from localStorage:', error);
            this.tasks = [];
            this.gameData = {
                totalXP: 0,
                currentLevel: 1,
                completedTasks: 0,
                achievements: [],
                streak: 0,
                lastCompletionDate: null
            };
        }
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.taskManager = new TaskManager();
});

// Make TaskManager available globally for debugging
window.TaskManager = TaskManager;