const API_KEY = '32804b24a847407391c53709241010';
const BASE_URL = 'http://api.weatherapi.com/v1';

// Aktiviti plan structure
let activities = [];

// Load activities from localStorage
function loadActivities() {
    const saved = localStorage.getItem('myActivityPlans');
    if (saved) {
        activities = JSON.parse(saved);
    } else {
        // Sample activities for demo with proper date format
        const today = getTodayDate();
        activities = [
            {
                id: Date.now() - 86400000,
                name: "Movie Night",
                description: "Watch new release at cinema",
                date: today,
                time: "20:30",
                location: "Mid Valley",
                type: "indoor"
            }
        ];
    }
    saveActivities();
    displayAllActivities();
    displayTodayActivities();
}

// Helper function to get today's date in YYYY-MM-DD format
function getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// Save activities to localStorage
function saveActivities() {
    localStorage.setItem('myActivityPlans', JSON.stringify(activities));
}

// Add new activity
function addActivity(activity) {
    activities.push(activity);
    saveActivities();
    displayAllActivities();
    displayTodayActivities();
}

// Update activity
function updateActivity(id, updatedActivity) {
    const index = activities.findIndex(a => a.id === id);
    if (index !== -1) {
        activities[index] = { ...activities[index], ...updatedActivity };
        saveActivities();
        displayAllActivities();
        displayTodayActivities();
    }
}

// Edit activity 
window.editActivity = function(id) {
    const activity = activities.find(a => a.id === id);
    if (!activity) return;
    
    // Fill form with existing activity data
    document.getElementById('activityName').value = activity.name || '';
    document.getElementById('activityDesc').value = activity.description || '';
    document.getElementById('activityDate').value = activity.date || getTodayDate();
    document.getElementById('activityTime').value = activity.time || '';
    document.getElementById('activityLocation').value = activity.location || '';
    document.getElementById('activityType').value = activity.type || '';
    
    // Update button to save changes instead of adding new activity
    const addBtn = document.getElementById('addActivityBtn');
    addBtn.textContent = ' Update Activity';
    addBtn.classList.add('btn-update');
    
    // Save ID activity 
    addBtn.dataset.editId = id;
    
    // Show cancel button
    const cancelBtn = document.getElementById('cancelActivityBtn');
    if (cancelBtn) {
        cancelBtn.style.display = 'block';
    }
    
    // Scroll ke form
    document.querySelector('.create-activity-section').scrollIntoView({ behavior: 'smooth' });
};

// Function to delete activity 
window.deleteActivity = function(id) {
    if (confirm('Are you sure you want to delete this activity?')) {
        activities = activities.filter(a => a.id !== id);
        saveActivities();
        displayAllActivities();
        displayTodayActivities();
    }
};

// Function to cancel edit
window.cancelEdit = function() {
    resetForm();
    const cancelBtn = document.getElementById('cancelActivityBtn');
    if (cancelBtn) {
        cancelBtn.style.display = 'none';
    }
};

// Reset form to add mode
function resetForm() {
    document.getElementById('activityName').value = '';
    document.getElementById('activityDesc').value = '';
    document.getElementById('activityDate').value = getTodayDate();
    document.getElementById('activityTime').value = '';
    document.getElementById('activityLocation').value = '';
    document.getElementById('activityType').value = '';
    
    const addBtn = document.getElementById('addActivityBtn');
    addBtn.textContent = ' Add to My Activity Plan';
    addBtn.classList.remove('btn-update');
    delete addBtn.dataset.editId;
}

// Display all activities
function displayAllActivities() {
    const container = document.getElementById('allActivities');
    if (!container) return;
    
    if (activities.length === 0) {
        container.innerHTML = '<div class="no-activities"> No activities planned yet. Create your first activity above!</div>';
        return;
    }
    
    // Sort by date and time (soonest first)
    const sortedActivities = [...activities].sort((a, b) => {
        const dateA = new Date(`${a.date}T${a.time}`);
        const dateB = new Date(`${b.date}T${b.time}`);
        return dateA - dateB;
    });
    
    // Separate by type
    const indoorActivities = sortedActivities.filter(a => a.type === 'indoor');
    const outdoorActivities = sortedActivities.filter(a => a.type === 'outdoor');
    
    container.innerHTML = '';
    
    // Display Indoor Activities
    if (indoorActivities.length > 0) {
        const indoorSection = document.createElement('div');
        indoorSection.className = 'activity-type-section';
        indoorSection.innerHTML = '<h3 class="activity-type-title"> Indoor Activities</h3>';
        
        const indoorGrid = document.createElement('div');
        indoorGrid.className = 'activities-grid';
        
        indoorActivities.forEach(activity => {
            const isToday = activity.date === getTodayDate();
            const card = document.createElement('div');
            card.className = `activity-card ${isToday ? 'today' : ''} type-indoor`;
            card.innerHTML = `
                <div class="activity-header">
                    <h3 class="activity-title">${escapeHtml(activity.name)}</h3>
                    ${isToday ? '<span class="today-badge">Today</span>' : ''}
                </div>
                <div class="activity-datetime">
                     ${formatDate(activity.date)} at ${formatTime(activity.time)}
                </div>
                <div class="activity-description">
                    ${escapeHtml(activity.description)}
                </div>
                ${activity.location ? `
                    <div class="activity-location">
                         ${escapeHtml(activity.location)}
                    </div>
                ` : ''}
                <div class="activity-actions">
                    <button class="btn-edit" onclick="editActivity(${activity.id})"> Edit</button>
                    <button class="btn-delete" onclick="deleteActivity(${activity.id})"> Delete</button>
                </div>
            `;
            indoorGrid.appendChild(card);
        });
        
        indoorSection.appendChild(indoorGrid);
        container.appendChild(indoorSection);
    }
    
    // Display Outdoor Activities
    if (outdoorActivities.length > 0) {
        const outdoorSection = document.createElement('div');
        outdoorSection.className = 'activity-type-section';
        outdoorSection.innerHTML = '<h3 class="activity-type-title"> Outdoor Activities</h3>';
        
        const outdoorGrid = document.createElement('div');
        outdoorGrid.className = 'activities-grid';
        
        outdoorActivities.forEach(activity => {
            const isToday = activity.date === getTodayDate();
            const card = document.createElement('div');
            card.className = `activity-card ${isToday ? 'today' : ''} type-outdoor`;
            card.innerHTML = `
                <div class="activity-header">
                    <h3 class="activity-title">${escapeHtml(activity.name)}</h3>
                    ${isToday ? '<span class="today-badge">Today</span>' : ''}
                </div>
                <div class="activity-datetime">
                     ${formatDate(activity.date)} at ${formatTime(activity.time)}
                </div>
                <div class="activity-description">
                    ${escapeHtml(activity.description)}
                </div>
                ${activity.location ? `
                    <div class="activity-location">
                         ${escapeHtml(activity.location)}
                    </div>
                ` : ''}
                <div class="activity-actions">
                    <button class="btn-edit" onclick="editActivity(${activity.id})"> Edit</button>
                    <button class="btn-delete" onclick="deleteActivity(${activity.id})"> Delete</button>
                </div>
            `;
            outdoorGrid.appendChild(card);
        });
        
        outdoorSection.appendChild(outdoorGrid);
        container.appendChild(outdoorSection);
    }
}

// Display today's activities only
function displayTodayActivities() {
    const container = document.getElementById('todayActivities');
    if (!container) return;
    
    const today = getTodayDate();
    const todayActivities = activities.filter(a => a.date === today);
    
    if (todayActivities.length === 0) {
        container.innerHTML = '<div class="no-activities"> No activities planned for today. Create one!</div>';
        return;
    }
    
    // Sort by time
    const sortedToday = [...todayActivities].sort((a, b) => a.time.localeCompare(b.time));
    
    // Separate by type
    const indoorToday = sortedToday.filter(a => a.type === 'indoor');
    const outdoorToday = sortedToday.filter(a => a.type === 'outdoor');
    
    container.innerHTML = '';
    
    // Display Indoor Activities
    if (indoorToday.length > 0) {
        const indoorSection = document.createElement('div');
        indoorSection.className = 'activity-type-section';
        indoorSection.innerHTML = '<h3 class="activity-type-title"> Indoor Activities</h3>';
        
        const indoorGrid = document.createElement('div');
        indoorGrid.className = 'activities-grid';
        
        indoorToday.forEach(activity => {
            const card = document.createElement('div');
            card.className = 'activity-card today type-indoor';
            card.innerHTML = `
                <div class="activity-header">
                    <h3 class="activity-title">${escapeHtml(activity.name)}</h3>
                </div>
                <div class="activity-datetime">
                     ${formatTime(activity.time)}
                </div>
                <div class="activity-description">
                    ${escapeHtml(activity.description)}
                </div>
                ${activity.location ? `
                    <div class="activity-location">
                         ${escapeHtml(activity.location)}
                    </div>
                ` : ''}
                <div class="activity-actions">
                    <button class="btn-edit" onclick="editActivity(${activity.id})"> Edit</button>
                    <button class="btn-delete" onclick="deleteActivity(${activity.id})"> Delete</button>
                </div>
            `;
            indoorGrid.appendChild(card);
        });
        
        indoorSection.appendChild(indoorGrid);
        container.appendChild(indoorSection);
    }
    
    // Display Outdoor Activities
    if (outdoorToday.length > 0) {
        const outdoorSection = document.createElement('div');
        outdoorSection.className = 'activity-type-section';
        outdoorSection.innerHTML = '<h3 class="activity-type-title"> Outdoor Activities</h3>';
        
        const outdoorGrid = document.createElement('div');
        outdoorGrid.className = 'activities-grid';
        
        outdoorToday.forEach(activity => {
            const card = document.createElement('div');
            card.className = 'activity-card today type-outdoor';
            card.innerHTML = `
                <div class="activity-header">
                    <h3 class="activity-title">${escapeHtml(activity.name)}</h3>
                </div>
                <div class="activity-datetime">
                     ${formatTime(activity.time)}
                </div>
                <div class="activity-description">
                    ${escapeHtml(activity.description)}
                </div>
                ${activity.location ? `
                    <div class="activity-location">
                         ${escapeHtml(activity.location)}
                    </div>
                ` : ''}
                <div class="activity-actions">
                    <button class="btn-edit" onclick="editActivity(${activity.id})"> Edit</button>
                    <button class="btn-delete" onclick="deleteActivity(${activity.id})"> Delete</button>
                </div>
            `;
            outdoorGrid.appendChild(card);
        });
        
        outdoorSection.appendChild(outdoorGrid);
        container.appendChild(outdoorSection);
    }
}

// Helper function to escape HTML
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Format date to readable format
function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-MY', { 
        weekday: 'long', 
        day: 'numeric', 
        month: 'long',
        year: 'numeric'
    });
}

// Format time
function formatTime(timeStr) {
    if (!timeStr) return '';
    // Convert 24h to 12h format
    const [hours, minutes] = timeStr.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
}

// Note: 3-day forecast and activity recommendations are now on the Home page

// Set default date to today
function setDefaultDate() {
    const dateInput = document.getElementById('activityDate');
    if (dateInput) {
        dateInput.value = getTodayDate();
    }
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    loadActivities();
    setDefaultDate();
    
    // Add/Update activity button click
    document.getElementById('addActivityBtn').addEventListener('click', function() {
        const name = document.getElementById('activityName').value.trim();
        const desc = document.getElementById('activityDesc').value.trim();
        const date = document.getElementById('activityDate').value;
        const time = document.getElementById('activityTime').value;
        const location = document.getElementById('activityLocation').value.trim();
        const type = document.getElementById('activityType').value;
        const editId = this.dataset.editId;
        
        // Validation
        if (!name) {
            alert('Please enter an activity name');
            return;
        }
        if (!desc) {
            alert('Please enter a description');
            return;
        }
        if (!date) {
            alert('Please select a date');
            return;
        }
        if (!time) {
            alert('Please select a time');
            return;
        }
        if (!type) {
            alert('Please select activity type (Indoor or Outdoor)');
            return;
        }
        
        const activityData = {
            name: name,
            description: desc,
            date: date,
            time: time,
            location: location || 'No location specified',
            type: type
        };
        
        if (editId) {
            // Update existing activity
            updateActivity(parseInt(editId), activityData);
            alert('Activity updated successfully!');
            resetForm();
            const cancelBtn = document.getElementById('cancelActivityBtn');
            if (cancelBtn) {
                cancelBtn.style.display = 'none';
            }
        } else {
            // Create new activity
            const newActivity = {
                id: Date.now(),
                ...activityData
            };
            addActivity(newActivity);
            alert('Activity added successfully!');
            // Clear form
            document.getElementById('activityName').value = '';
            document.getElementById('activityDesc').value = '';
            document.getElementById('activityTime').value = '';
            document.getElementById('activityLocation').value = '';
            document.getElementById('activityType').value = '';
            setDefaultDate();
        }
    });
    
    // Optional: Add cancel button next to add button
    const addBtnContainer = document.querySelector('.btn-primary').parentNode;
    const cancelBtn = document.createElement('button');
    cancelBtn.textContent = ' Cancel Edit';
    cancelBtn.className = 'btn-cancel';
    cancelBtn.style.marginTop = '10px';
    cancelBtn.style.display = 'none';
    cancelBtn.onclick = function() {
        resetForm();
        this.style.display = 'none';
    };
    addBtnContainer.appendChild(cancelBtn);
    
    // Show/hide cancel button based on edit mode
    const originalAddClick = document.getElementById('addActivityBtn').click;
    document.getElementById('addActivityBtn').addEventListener('click', function() {
        if (!this.dataset.editId) {
            cancelBtn.style.display = 'none';
        }
    });
    
    // Override resetForm to hide cancel button
    const originalResetForm = resetForm;
    window.resetForm = function() {
        originalResetForm();
        cancelBtn.style.display = 'none';
    };
});