document.querySelector('form').addEventListener('submit', function (event) {
    event.preventDefault();
    alert('Form submitted!');
});

// JavaScript to trigger animations when sections come into view

// Select the elements to be animated
const sections = document.querySelectorAll('.animated');

// Configure the IntersectionObserver to trigger animations
const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('animate'); // Add 'animate' class when section is in view
        } else {
            entry.target.classList.remove('animate'); // Remove 'animate' class when section is out of view
        }
    });
}, {
    threshold: 0.3 // Adjust the threshold as needed to control when animations trigger
});

// Observe each section
sections.forEach(section => {
    observer.observe(section);
});