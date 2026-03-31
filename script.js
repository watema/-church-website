document.addEventListener('DOMContentLoaded', function() {
    const menuBtn = document.getElementById('menuBtn');
    const siteNav = document.getElementById('siteNav');
    const yearSpan = document.getElementById('year');
    
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }
    
    if (menuBtn && siteNav) {
        menuBtn.addEventListener('click', function() {
            siteNav.classList.toggle('open');
        });
    }
    
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactSubmit);
    }
    
    const registrationForm = document.getElementById('registrationForm');
    if (registrationForm) {
        registrationForm.addEventListener('submit', handleRegistrationSubmit);
    }
    
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLoginSubmit);
    }
    
    const prayerForm = document.getElementById('prayerForm');
    if (prayerForm) {
        prayerForm.addEventListener('submit', handlePrayerSubmit);
    }
    
    const donationForm = document.getElementById('donationForm');
    if (donationForm) {
        donationForm.addEventListener('submit', handleDonationSubmit);
    }
    
    const eventRegistrationForm = document.getElementById('eventRegistrationForm');
    if (eventRegistrationForm) {
        eventRegistrationForm.addEventListener('submit', handleEventRegistrationSubmit);
    }
    
    window.onclick = function(event) {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        });
    };
});

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
}

function showFormStatus(formId, message, isError = false) {
    const statusElement = document.querySelector(`#${formId} .form-status`) || 
                          document.getElementById('formStatus');
    if (statusElement) {
        statusElement.textContent = message;
        statusElement.style.color = isError ? '#ff6b6b' : '#51cf66';
        statusElement.style.display = 'block';
        
        setTimeout(() => {
            statusElement.textContent = '';
            statusElement.style.display = 'none';
        }, 5000);
    }
}

async function handleContactSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    try {
        const response = await fetch('/api/contact', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showFormStatus('contactForm', 'Message sent successfully! We\'ll get back to you soon.');
            e.target.reset();
        } else {
            showFormStatus('contactForm', result.message || 'Failed to send message. Please try again.', true);
        }
    } catch (error) {
        console.error('Contact form error:', error);
        showFormStatus('contactForm', 'Network error. Please check your connection and try again.', true);
    }
}

async function handleRegistrationSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    if (data.password !== data.confirmPassword) {
        showFormStatus('registrationForm', 'Passwords do not match!', true);
        return;
    }
    
    delete data.confirmPassword;
    
    try {
        const response = await fetch('/api/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showFormStatus('registrationForm', 'Registration successful! You can now log in.');
            e.target.reset();
            
            setTimeout(() => {
                window.location.href = '#login';
            }, 2000);
        } else {
            showFormStatus('registrationForm', result.message || 'Registration failed. Please try again.', true);
        }
    } catch (error) {
        console.error('Registration error:', error);
        showFormStatus('registrationForm', 'Network error. Please check your connection and try again.', true);
    }
}

async function handleLoginSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (result.success) {
            localStorage.setItem('token', result.token);
            localStorage.setItem('user', JSON.stringify(result.user));
            
            showFormStatus('loginForm', 'Login successful! Welcome back.');
            e.target.reset();
            
            setTimeout(() => {
                window.location.reload();
            }, 1500);
        } else {
            showFormStatus('loginForm', result.message || 'Login failed. Please check your credentials.', true);
        }
    } catch (error) {
        console.error('Login error:', error);
        showFormStatus('loginForm', 'Network error. Please check your connection and try again.', true);
    }
}

async function handlePrayerSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    try {
        const response = await fetch('/api/prayer-request', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showFormStatus('prayerForm', 'Prayer request submitted! Our team will be praying for you.');
            e.target.reset();
        } else {
            showFormStatus('prayerForm', result.message || 'Failed to submit prayer request. Please try again.', true);
        }
    } catch (error) {
        console.error('Prayer request error:', error);
        showFormStatus('prayerForm', 'Network error. Please check your connection and try again.', true);
    }
}

async function handleDonationSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    try {
        const response = await fetch('/api/donate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showFormStatus('donationForm', `Thank you for your donation of $${data.amount}! Your generosity is greatly appreciated.`);
            e.target.reset();
        } else {
            showFormStatus('donationForm', result.message || 'Donation processing failed. Please try again.', true);
        }
    } catch (error) {
        console.error('Donation error:', error);
        showFormStatus('donationForm', 'Network error. Please check your connection and try again.', true);
    }
}

async function handleEventRegistrationSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    const eventId = e.target.dataset.eventId;
    
    if (!eventId) {
        showFormStatus('eventRegistrationForm', 'Event ID is missing. Please try again.', true);
        return;
    }
    
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user.id) {
        showFormStatus('eventRegistrationForm', 'Please log in to register for events.', true);
        return;
    }
    
    data.userId = user.id;
    
    try {
        const response = await fetch(`/api/events/${eventId}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showFormStatus('eventRegistrationForm', 'Event registration successful! We\'ll see you there.');
            e.target.reset();
        } else {
            showFormStatus('eventRegistrationForm', result.message || 'Registration failed. Please try again.', true);
        }
    } catch (error) {
        console.error('Event registration error:', error);
        showFormStatus('eventRegistrationForm', 'Network error. Please check your connection and try again.', true);
    }
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.reload();
}

function isLoggedIn() {
    return !!localStorage.getItem('token');
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem('user') || '{}');
}

function updateAuthUI() {
    const user = getCurrentUser();
    const loginLinks = document.querySelectorAll('.login-link');
    const registerLinks = document.querySelectorAll('.register-link');
    const userMenu = document.querySelector('.user-menu');
    
    if (user.id) {
        loginLinks.forEach(link => link.style.display = 'none');
        registerLinks.forEach(link => link.style.display = 'none');
        
        if (userMenu) {
            userMenu.style.display = 'block';
            const userName = userMenu.querySelector('.user-name');
            if (userName) {
                userName.textContent = `${user.firstName} ${user.lastName}`;
            }
        }
    } else {
        loginLinks.forEach(link => link.style.display = 'block');
        registerLinks.forEach(link => link.style.display = 'block');
        
        if (userMenu) {
            userMenu.style.display = 'none';
        }
    }
}

document.addEventListener('DOMContentLoaded', updateAuthUI);
