// Form Validation and Submission Handler
(function() {
    'use strict';

    // DOM Elements
    const form = document.getElementById('contactForm');
    const submitButton = document.querySelector('.form-submit');
    const formStatus = document.getElementById('formStatus');
    
    // Form fields
    const fields = {
        fullName: document.getElementById('fullName'),
        email: document.getElementById('email'),
        phone: document.getElementById('phone'),
        businessType: document.getElementById('businessType'),
        message: document.getElementById('message')
    };

    // Validation rules
    const validationRules = {
        fullName: {
            required: true,
            minLength: 2,
            pattern: /^[a-zA-Z\s.'-]+$/,
            message: 'Please enter your full name (letters, spaces, and common punctuation only)'
        },
        email: {
            required: true,
            pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            message: 'Please enter a valid email address'
        },
        phone: {
            required: true,
            pattern: /^(\+91[\s-]?)?[6-9]\d{9}$/,
            message: 'Please enter a valid Indian phone number (10 digits starting with 6-9)'
        },
        businessType: {
            required: true,
            message: 'Please select your business type'
        }
    };

    // Error messages
    const errorMessages = {
        required: 'This field is required',
        email: 'Please enter a valid email address',
        phone: 'Please enter a valid phone number',
        minLength: 'This field is too short',
        pattern: 'Please enter a valid value'
    };

    // Initialize form
    function initForm() {
        // Add event listeners for real-time validation
        Object.keys(fields).forEach(fieldName => {
            const field = fields[fieldName];
            if (field) {
                // Validate on blur (when user leaves field)
                if (validationRules[fieldName]) {
                    field.addEventListener('blur', () => validateField(fieldName));
                }
                
                // Clear errors on input (when user starts typing)
                field.addEventListener('input', () => clearFieldError(fieldName));
                
                // Handle Enter key for better keyboard navigation
                field.addEventListener('keydown', handleEnterKey);
            }
        });

        // Handle form submission
        form.addEventListener('submit', handleSubmit);

        // Enhance accessibility
        enhanceAccessibility();
    }

    // Validate individual field
    function validateField(fieldName) {
        const field = fields[fieldName];
        const rule = validationRules[fieldName];
        const value = field.value.trim();

        // Clear previous errors
        clearFieldError(fieldName);

        // Check if field is required
        if (rule.required && !value) {
            setFieldError(fieldName, errorMessages.required);
            return false;
        }

        // Skip further validation if field is empty and not required
        if (!value && !rule.required) {
            return true;
        }

        // Validate minimum length
        if (rule.minLength && value.length < rule.minLength) {
            setFieldError(fieldName, `Minimum ${rule.minLength} characters required`);
            return false;
        }

        // Validate pattern
        if (rule.pattern && !rule.pattern.test(value)) {
            setFieldError(fieldName, rule.message || errorMessages.pattern);
            return false;
        }

        // Special validation for email
        if (fieldName === 'email' && !isValidEmail(value)) {
            setFieldError(fieldName, errorMessages.email);
            return false;
        }

        // Special validation for phone
        if (fieldName === 'phone' && !isValidPhone(value)) {
            setFieldError(fieldName, validationRules.phone.message);
            return false;
        }

        return true;
    }

    // Email validation
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // Phone validation (Indian numbers)
    function isValidPhone(phone) {
        // Remove spaces and hyphens
        const cleanPhone = phone.replace(/[\s-]/g, '');
        
        // Check for +91 country code or direct 10-digit number
        const phoneRegex = /^(\+91)?[6-9]\d{9}$/;
        return phoneRegex.test(cleanPhone);
    }

    // Set field error
    function setFieldError(fieldName, message) {
        const field = fields[fieldName];
        const formGroup = field.closest('.form-group');
        const errorElement = document.getElementById(`${fieldName}-error`);

        formGroup.classList.add('error');
        field.setAttribute('aria-invalid', 'true');
        
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.setAttribute('role', 'alert');
        }

        // Announce error to screen readers
        announceToScreenReader(`Error in ${fieldName.replace(/([A-Z])/g, ' $1').toLowerCase()}: ${message}`);
    }

    // Clear field error
    function clearFieldError(fieldName) {
        const field = fields[fieldName];
        const formGroup = field.closest('.form-group');
        const errorElement = document.getElementById(`${fieldName}-error`);

        formGroup.classList.remove('error');
        field.setAttribute('aria-invalid', 'false');
        
        if (errorElement) {
            errorElement.textContent = '';
            errorElement.removeAttribute('role');
        }
    }

    // Validate entire form
    function validateForm() {
        let isValid = true;
        const requiredFields = Object.keys(validationRules);

        requiredFields.forEach(fieldName => {
            if (!validateField(fieldName)) {
                isValid = false;
            }
        });

        return isValid;
    }

    // Handle form submission
    async function handleSubmit(e) {
        e.preventDefault();
        
        // Clear previous status
        hideFormStatus();
        
        // Validate form
        if (!validateForm()) {
            showFormStatus('error', 'Please fix the errors above and try again.');
            
            // Focus on first error field
            const firstErrorField = form.querySelector('.form-group.error .form-input, .form-group.error .form-select');
            if (firstErrorField) {
                firstErrorField.focus();
            }
            return;
        }

        // Show loading state
        setSubmitButtonLoading(true);
        
        try {
            // Prepare form data
            const formData = {
                fullName: fields.fullName.value.trim(),
                email: fields.email.value.trim(),
                phone: fields.phone.value.trim(),
                businessType: fields.businessType.value,
                message: fields.message.value.trim(),
                timestamp: new Date().toISOString(),
                source: 'landing-page'
            };

            // Submit to mock API (replace with actual endpoint)
            const response = await submitFormData(formData);
            
            if (response.success) {
                showFormStatus('success', 'Thank you! We\'ll be in touch within 24 hours to set up your free trial.');
                resetForm();
                
                // Track conversion (if analytics are implemented)
                trackFormSubmission(formData);
            } else {
                throw new Error(response.message || 'Submission failed');
            }
            
        } catch (error) {
            console.error('Form submission error:', error);
            showFormStatus('error', 'Sorry, something went wrong. Please try again or email us at support@credora.ai');
        } finally {
            setSubmitButtonLoading(false);
        }
    }

    // Submit form data to mock API
    async function submitFormData(data) {
        // Mock API endpoint - replace with actual endpoint
        const mockApiUrl = 'https://jsonplaceholder.typicode.com/posts';
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        try {
            const response = await fetch(mockApiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                const responseData = await response.json();
                return { success: true, data: responseData };
            } else {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
        } catch (error) {
            // For demo purposes, simulate success 90% of the time
            if (Math.random() > 0.1) {
                return { success: true, data: { id: Date.now() } };
            } else {
                throw error;
            }
        }
    }

    // Set submit button loading state
    function setSubmitButtonLoading(loading) {
        if (loading) {
            submitButton.classList.add('loading');
            submitButton.disabled = true;
            submitButton.setAttribute('aria-busy', 'true');
        } else {
            submitButton.classList.remove('loading');
            submitButton.disabled = false;
            submitButton.setAttribute('aria-busy', 'false');
        }
    }

    // Show form status message
    function showFormStatus(type, message) {
        formStatus.className = `form-status ${type} show`;
        formStatus.textContent = message;
        formStatus.setAttribute('role', 'alert');
        formStatus.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        
        // Announce to screen readers
        announceToScreenReader(message);
    }

    // Hide form status message
    function hideFormStatus() {
        formStatus.className = 'form-status';
        formStatus.textContent = '';
        formStatus.removeAttribute('role');
    }

    // Reset form
    function resetForm() {
        form.reset();
        
        // Clear all errors
        Object.keys(fields).forEach(fieldName => {
            clearFieldError(fieldName);
        });
    }

    // Handle Enter key for better keyboard navigation
    function handleEnterKey(e) {
        if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
            e.preventDefault();
            
            // Find next focusable element
            const focusableElements = form.querySelectorAll(
                'input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled])'
            );
            
            const currentIndex = Array.from(focusableElements).indexOf(e.target);
            const nextElement = focusableElements[currentIndex + 1];
            
            if (nextElement) {
                nextElement.focus();
            } else {
                // If last element, submit form
                form.dispatchEvent(new Event('submit'));
            }
        }
    }

    // Enhance accessibility
    function enhanceAccessibility() {
        // Add keyboard navigation hints
        const firstInput = form.querySelector('input');
        if (firstInput) {
            firstInput.setAttribute('aria-describedby', 'form-navigation-hint');
            
            const hint = document.createElement('div');
            hint.id = 'form-navigation-hint';
            hint.className = 'sr-only';
            hint.textContent = 'Use Tab to navigate between fields, Enter to move to next field';
            form.insertBefore(hint, firstInput.closest('.form-group'));
        }

        // Improve select accessibility
        const businessTypeSelect = fields.businessType;
        if (businessTypeSelect) {
            businessTypeSelect.addEventListener('change', function() {
                if (this.value) {
                    clearFieldError('businessType');
                }
            });
        }

        // Add screen reader only class for hidden content
        if (!document.querySelector('.sr-only')) {
            const style = document.createElement('style');
            style.textContent = `
                .sr-only {
                    position: absolute;
                    width: 1px;
                    height: 1px;
                    padding: 0;
                    margin: -1px;
                    overflow: hidden;
                    clip: rect(0, 0, 0, 0);
                    white-space: nowrap;
                    border: 0;
                }
            `;
            document.head.appendChild(style);
        }
    }

    // Announce message to screen readers
    function announceToScreenReader(message) {
        const announcement = document.createElement('div');
        announcement.setAttribute('aria-live', 'polite');
        announcement.setAttribute('aria-atomic', 'true');
        announcement.className = 'sr-only';
        announcement.textContent = message;
        
        document.body.appendChild(announcement);
        
        // Remove after announcement
        setTimeout(() => {
            document.body.removeChild(announcement);
        }, 1000);
    }

    // Track form submission for analytics
    function trackFormSubmission(data) {
        // Implement analytics tracking here
        console.log('Form submitted successfully:', data);
        
        // Example: Google Analytics 4 event
        if (typeof gtag !== 'undefined') {
            gtag('event', 'form_submit', {
                event_category: 'engagement',
                event_label: 'contact_form',
                business_type: data.businessType
            });
        }
    }

    // Handle navigation button clicks
    function initNavigation() {
        const ctaButtons = document.querySelectorAll('.cta-button-small, .cta-button-main');
        
        ctaButtons.forEach(button => {
            button.addEventListener('click', function(e) {
                e.preventDefault();
                
                // Smooth scroll to contact form
                const contactSection = document.getElementById('contact');
                if (contactSection) {
                    contactSection.scrollIntoView({ 
                        behavior: 'smooth',
                        block: 'start'
                    });
                    
                    // Focus on first form field after scroll
                    setTimeout(() => {
                        const firstInput = fields.fullName;
                        if (firstInput) {
                            firstInput.focus();
                        }
                    }, 1000);
                }
            });
        });
    }

    // Handle responsive form behavior
    function handleResponsiveForm() {
        // Adjust form behavior based on viewport size
        const mediaQuery = window.matchMedia('(max-width: 768px)');
        
        function handleViewportChange(e) {
            if (e.matches) {
                // Mobile view - adjust form spacing
                form.classList.add('mobile');
            } else {
                // Desktop view
                form.classList.remove('mobile');
            }
        }
        
        mediaQuery.addListener(handleViewportChange);
        handleViewportChange(mediaQuery);
    }

    // Initialize everything when DOM is ready
    function init() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initializeApp);
        } else {
            initializeApp();
        }
    }

    function initializeApp() {
        initForm();
        initNavigation();
        handleResponsiveForm();
        
        console.log('CREDORA.AI Contact Form initialized successfully');
    }

    // Start the application
    init();

})();

// Additional utilities for enhanced UX
(function() {
    'use strict';

    // Smooth scrolling for skip links and internal navigation
    function initSmoothScrolling() {
        document.addEventListener('click', function(e) {
            const target = e.target.closest('a[href^="#"]');
            if (target) {
                e.preventDefault();
                const targetId = target.getAttribute('href');
                const targetElement = document.querySelector(targetId);
                
                if (targetElement) {
                    targetElement.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                    
                    // Update focus for accessibility
                    if (targetId === '#main-content') {
                        targetElement.setAttribute('tabindex', '-1');
                        targetElement.focus();
                    }
                }
            }
        });
    }

    // Progressive enhancement for animations
    function respectUserPreferences() {
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        
        if (prefersReducedMotion.matches) {
            document.body.classList.add('reduce-motion');
        }
        
        prefersReducedMotion.addEventListener('change', function(e) {
            if (e.matches) {
                document.body.classList.add('reduce-motion');
            } else {
                document.body.classList.remove('reduce-motion');
            }
        });
    }

    // Handle viewport changes for better mobile experience
    function handleViewportChanges() {
        let resizeTimer;
        
        window.addEventListener('resize', function() {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(function() {
                // Update CSS custom properties for dynamic viewport sizing
                const vh = window.innerHeight * 0.01;
                document.documentElement.style.setProperty('--vh', `${vh}px`);
            }, 250);
        });
        
        // Initial setup
        const vh = window.innerHeight * 0.01;
        document.documentElement.style.setProperty('--vh', `${vh}px`);
    }

    // Initialize utilities
    function initUtilities() {
        initSmoothScrolling();
        respectUserPreferences();
        handleViewportChanges();
    }

    // Start utilities
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initUtilities);
    } else {
        initUtilities();
    }

})();