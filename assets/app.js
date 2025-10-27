// Ticket App - Twig Implementation
// Main JavaScript functionality

// Authentication functions
function isAuthenticated() {
    const session = localStorage.getItem('ticketapp_session');
    return session !== null;
}

function getCurrentUser() {
    const session = localStorage.getItem('ticketapp_session');
    if (session) {
        try {
            return JSON.parse(session);
        } catch (error) {
            localStorage.removeItem('ticketapp_session');
            return null;
        }
    }
    return null;
}

function login(email, password) {
    return new Promise((resolve, reject) => {
        // Simulate API call
        setTimeout(() => {
            if (email && password) {
                const userData = {
                    id: Date.now(),
                    email,
                    name: email.split('@')[0],
                    loginTime: new Date().toISOString()
                };
                
                localStorage.setItem('ticketapp_session', JSON.stringify(userData));
                resolve(userData);
            } else {
                reject(new Error('Invalid credentials'));
            }
        }, 1000);
    });
}

function signup(email, password, name) {
    return new Promise((resolve, reject) => {
        // Simulate API call
        setTimeout(() => {
            if (email && password && name) {
                const userData = {
                    id: Date.now(),
                    email,
                    name,
                    loginTime: new Date().toISOString()
                };
                
                localStorage.setItem('ticketapp_session', JSON.stringify(userData));
                resolve(userData);
            } else {
                reject(new Error('Please fill in all fields'));
            }
        }, 1000);
    });
}

function logout() {
    localStorage.removeItem('ticketapp_session');
    window.location.href = 'index.html';
}

// Ticket management functions
function getTickets() {
    const savedTickets = localStorage.getItem('ticketapp_tickets');
    if (savedTickets) {
        try {
            return JSON.parse(savedTickets);
        } catch (error) {
            console.error('Error loading tickets:', error);
            return [];
        }
    } else {
        // Initialize with sample data
        const sampleTickets = [
            {
                id: 1,
                title: 'Fix login issue',
                description: 'Users are unable to login with their credentials',
                status: 'open',
                priority: 'high',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            },
            {
                id: 2,
                title: 'Update user interface',
                description: 'Redesign the dashboard layout for better UX',
                status: 'in_progress',
                priority: 'medium',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            },
            {
                id: 3,
                title: 'Database optimization',
                description: 'Optimize database queries for better performance',
                status: 'closed',
                priority: 'low',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            }
        ];
        localStorage.setItem('ticketapp_tickets', JSON.stringify(sampleTickets));
        return sampleTickets;
    }
}

function saveTickets(tickets) {
    localStorage.setItem('ticketapp_tickets', JSON.stringify(tickets));
}

function calculateStats(tickets) {
    const total = tickets.length;
    const open = tickets.filter(t => t.status === 'open').length;
    const inProgress = tickets.filter(t => t.status === 'in_progress').length;
    const closed = tickets.filter(t => t.status === 'closed').length;

    return { total, open, inProgress, closed };
}

// Toast notification functions
function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center;">
            <span>${message}</span>
            <button onclick="this.parentElement.parentElement.remove()" class="modal-close" style="margin-left: 1rem;">×</button>
        </div>
    `;

    toastContainer.appendChild(toast);

    // Auto remove after 3 seconds
    setTimeout(() => {
        if (toast.parentElement) {
            toast.remove();
        }
    }, 3000);
}

// Form validation functions
function validateEmail(email) {
    return /\S+@\S+\.\S+/.test(email);
}

function validateForm(formData, rules) {
    const errors = {};

    for (const field in rules) {
        const rule = rules[field];
        const value = formData[field];

        if (rule.required && (!value || value.trim() === '')) {
            errors[field] = rule.message || `${field} is required`;
        } else if (rule.email && value && !validateEmail(value)) {
            errors[field] = 'Email is invalid';
        } else if (rule.minLength && value && value.length < rule.minLength) {
            errors[field] = `${field} must be at least ${rule.minLength} characters`;
        } else if (rule.match && value !== formData[rule.match]) {
            errors[field] = `${field} does not match`;
        }
    }

    return errors;
}

function showFormErrors(errors) {
    // Clear previous errors
    document.querySelectorAll('.form-error').forEach(el => {
        el.style.display = 'none';
        el.textContent = '';
    });

    // Show new errors
    for (const field in errors) {
        const errorElement = document.getElementById(`${field}Error`);
        if (errorElement) {
            errorElement.textContent = errors[field];
            errorElement.style.display = 'block';
        }
    }
}

function clearFormErrors() {
    document.querySelectorAll('.form-error').forEach(el => {
        el.style.display = 'none';
        el.textContent = '';
    });
}

// Login form handling
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const formData = new FormData(e.target);
            const email = formData.get('email');
            const password = formData.get('password');

            // Validate
            const errors = validateForm({ email, password }, {
                email: { required: true, email: true },
                password: { required: true }
            });

            if (Object.keys(errors).length > 0) {
                showFormErrors(errors);
                return;
            }

            clearFormErrors();

            // Show loading state
            const submitBtn = document.getElementById('loginBtn');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Logging in...';
            submitBtn.disabled = true;

            try {
                await login(email, password);
                showToast('Login successful!', 'success');
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1000);
            } catch (error) {
                showToast(error.message || 'Login failed. Please try again.', 'error');
            } finally {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }

    // Signup form handling
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const formData = new FormData(e.target);
            const name = formData.get('name');
            const email = formData.get('email');
            const password = formData.get('password');
            const confirmPassword = formData.get('confirmPassword');

            // Validate
            const errors = validateForm({ name, email, password, confirmPassword }, {
                name: { required: true },
                email: { required: true, email: true },
                password: { required: true, minLength: 6 },
                confirmPassword: { required: true, match: 'password' }
            });

            if (Object.keys(errors).length > 0) {
                showFormErrors(errors);
                return;
            }

            clearFormErrors();

            // Show loading state
            const submitBtn = document.getElementById('signupBtn');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Creating Account...';
            submitBtn.disabled = true;

            try {
                await signup(email, password, name);
                showToast('Account created successfully!', 'success');
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1000);
            } catch (error) {
                showToast(error.message || 'Signup failed. Please try again.', 'error');
            } finally {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }
});
