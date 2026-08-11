// Theme Toggle Logic
const themeToggle = document.getElementById('themeToggle');
const sunIcon = document.getElementById('sunIcon');
const moonIcon = document.getElementById('moonIcon');

// Apply theme on load
const currentTheme = localStorage.getItem('theme');
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

if (currentTheme === 'dark' || (!currentTheme && prefersDark)) {
    document.documentElement.classList.add('dark');
    sunIcon.classList.remove('hidden');
    moonIcon.classList.add('hidden');
} else {
    document.documentElement.classList.remove('dark');
    sunIcon.classList.add('hidden');
    moonIcon.classList.remove('hidden');
}

// Toggle theme event
themeToggle.addEventListener('click', () => {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    
    if (isDark) {
        sunIcon.classList.remove('hidden');
        moonIcon.classList.add('hidden');
    } else {
        sunIcon.classList.add('hidden');
        moonIcon.classList.remove('hidden');
    }
});

// Section Fade-in Observer
document.querySelectorAll('section').forEach(section => {
    section.classList.add('section-fade');
});

const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            sectionObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.1 });

document.querySelectorAll('section').forEach(section => {
    sectionObserver.observe(section);
});

// Skill progress bar animation
const skillsSection = document.getElementById('skills');
const progressBars = document.querySelectorAll('.progress-fill');

const skillsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            progressBars.forEach(bar => {
                const progress = bar.getAttribute('data-progress');
                bar.style.width = `${progress}%`;
            });
            skillsObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.2 });

if (skillsSection) {
    skillsObserver.observe(skillsSection);
}

// Contact form fields and validation
const inputs = {
    name: document.getElementById('name'),
    email: document.getElementById('email'),
    message: document.getElementById('message')
};
const errors = {
    name: document.getElementById('nameError'),
    email: document.getElementById('emailError'),
    message: document.getElementById('messageError')
};

// Input event listeners for live validation feedback
Object.keys(inputs).forEach(key => {
    inputs[key].addEventListener('input', () => {
        if (key === 'email') {
            const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inputs.email.value.trim());
            inputs.email.classList.toggle('border-red-500', !isValid && inputs.email.value !== '');
            errors.email.classList.toggle('hidden', isValid || inputs.email.value === '');
        } else {
            const isEmpty = inputs[key].value.trim() === '';
            inputs[key].classList.toggle('border-red-500', isEmpty);
            errors[key].classList.toggle('hidden', !isEmpty);
        }
    });
});

// Form submission handler using FormSubmit.co
const submitBtn = document.getElementById('submitBtn');
const btnText = document.getElementById('btnText');
const loadingSpinner = document.getElementById('loadingSpinner');
const formMessage = document.getElementById('formMessage');

submitBtn.addEventListener('click', () => {
    const name = inputs.name.value.trim();
    const email = inputs.email.value.trim();
    const message = inputs.message.value.trim();

    let hasErrors = false;

    // Validate fields
    if (name === '') {
        inputs.name.classList.add('border-red-500');
        errors.name.classList.remove('hidden');
        hasErrors = true;
    }
    
    if (email === '' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        inputs.email.classList.add('border-red-500');
        errors.email.classList.remove('hidden');
        hasErrors = true;
    }

    if (message === '') {
        inputs.message.classList.add('border-red-500');
        errors.message.classList.remove('hidden');
        hasErrors = true;
    }

    if (hasErrors) {
        formMessage.textContent = 'Please fill in all required fields correctly.';
        formMessage.className = 'text-xs font-mono text-red-500 pt-2 block';
        return;
    }

    // Dynamic recipient email extraction from mailto link
    const mailtoLink = document.querySelector('#contact a[href^="mailto:"]');
    const recipientEmail = mailtoLink ? mailtoLink.getAttribute('href').replace('mailto:', '').trim() : 'test@gmail.com';

    // Show loading spinner
    btnText.classList.add('hidden');
    loadingSpinner.classList.remove('hidden');
    submitBtn.disabled = true;

    // AJAX POST request to FormSubmit.co
    fetch(`https://formsubmit.co/ajax/${recipientEmail}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify({
            name: name,
            email: email,
            message: message,
            _subject: 'New Security Portfolio Inquiry'
        })
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Failed to send message.');
        }
        return response.json();
    })
    .then(data => {
        // Handle success
        formMessage.className = 'text-xs font-mono text-green-600 dark:text-green-400 pt-2 block';
        if (recipientEmail === 'test@gmail.com') {
            formMessage.innerHTML = 'Success (Demo)! Message sent to placeholder email. Please configure your email in the HTML mailto link.';
        } else {
            formMessage.innerHTML = 'Message sent successfully! <strong>Note:</strong> If this is the first submission to this email, please check your inbox to confirm/activate FormSubmit.';
        }
        
        // Clear fields
        inputs.name.value = '';
        inputs.email.value = '';
        inputs.message.value = '';
        
        // Hide errors
        Object.values(errors).forEach(err => err.classList.add('hidden'));
        Object.values(inputs).forEach(input => input.classList.remove('border-red-500'));
    })
    .catch(error => {
        formMessage.textContent = 'Error: Unable to transmit message. Please try again later.';
        formMessage.className = 'text-xs font-mono text-red-500 pt-2 block';
        console.error('Submission error:', error);
    })
    .finally(() => {
        // Reset button state
        btnText.classList.remove('hidden');
        loadingSpinner.classList.add('hidden');
        submitBtn.disabled = false;
    });
});
