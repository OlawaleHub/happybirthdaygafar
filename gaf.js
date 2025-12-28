// js/music-control.js

document.addEventListener('DOMContentLoaded', () => {
    const audioPlayer = document.getElementById('story-music');
    const musicKey = 'storyMusicTime';

    if (audioPlayer) {
        // --- 1. Attempt to Resume Playback ---
        const savedTime = localStorage.getItem(musicKey);
        
        // This check ensures we only resume if a time was previously saved.
        if (savedTime && parseFloat(savedTime) > 0) {
            audioPlayer.currentTime = parseFloat(savedTime);
        }

        // IMPORTANT: Modern browsers block auto-play. We need to initiate play 
        // after a user interaction (like clicking the "Start" button or a link).
        // A simple way is to monitor when the player is ready to play.
        audioPlayer.onloadedmetadata = () => {
             // Try to play. If it fails (due to auto-play rules), it will be handled
             // by the smooth-nav script's user click handler.
             audioPlayer.play().catch(error => {
                console.log("Audio auto-play blocked. User interaction required.");
                // We'll rely on the user clicking the 'Start' button to trigger playback.
             });
        };
    }

    // --- 2. Save Playback Time Before Navigation ---
    // Use 'pagehide' event which is more reliable for mobile browsers.
    window.addEventListener('pagehide', () => {
        if (audioPlayer && !audioPlayer.paused) {
            localStorage.setItem(musicKey, audioPlayer.currentTime.toString());
        }
    });
    
    // --- 3. Clean up when the story is over (optional) ---
    // If navigating to the final page, you might stop/fade out the music.
    // For now, we'll keep it simple and just let it loop.
});

// js/smooth-nav.js

document.addEventListener('DOMContentLoaded', () => {
    const links = document.querySelectorAll('a[href^="gaf.html"] , a[href="gaf1.html"]');
    const body = document.body;
    const audioPlayer = document.getElementById('story-music');

    links.forEach(link => {
        link.addEventListener('click', (event) => {
            event.preventDefault(); // Stop default navigation immediately
            const targetUrl = link.href;

            // Step 1: Start Music (Crucial for satisfying auto-play policies)
            if (audioPlayer && audioPlayer.paused) {
                audioPlayer.play().catch(e => console.log('Playback manually started after click failed.', e));
            }

        
            // Step 2: Initiate Fade-Out Transition
            body.style.opacity = '0'; 

            // Step 3: Navigate after the transition time (0.3s defined in CSS)
            setTimeout(() => {
                window.location.href = targetUrl;
            }, 300); // Wait 300ms (matching the CSS transition-speed variable)
        });
    });

    // Step 4: Fade-In on Page Load
    // This makes the incoming page appear smoothly (it was faded out in Step 2).
    // We rely on the CSS transition property on the <body> tag.
    body.style.opacity = '1';
});

js/chapter-interactivity.js

document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. Interactive Hover/Click Reveal ---
    const secretBox = document.getElementById('secret-box');

    if (secretBox) {
        const teaser = secretBox.querySelector('.teaser');
        const revealText = secretBox.querySelector('.reveal-text');

        // Event for desktop users (hover)
        secretBox.addEventListener('mouseover', () => {
            revealText.classList.remove('hidden');
            teaser.style.display = 'none';
            
        });

        // Event for touch devices (click)
        secretBox.addEventListener('click', () => {
            if (teaser.style.display !== 'none') {
                revealText.classList.remove('hidden');
                 teaser.style.display = 'none';
            }
        });

        // Reset the element when the mouse leaves (for desktop)
        secretBox.addEventListener('mouseleave', () => {
            revealText.classList.add('hidden');
            teaser.style.display = 'block';
        });
    }

    // --- 2. Scroll Reveal Effect (Optional but highly recommended) ---
    // This gives the content a polished, dynamic look.
    const sections = document.querySelectorAll('.story-section[data-scroll-reveal]');

    // Function to check if an element is in the viewport
    const checkVisibility = () => {
        sections.forEach(section => {
            const rect = section.getBoundingClientRect();
            // Check if top edge is above the bottom 15% of the viewport
            const isVisible = (rect.top <= (window.innerHeight || document.documentElement.clientHeight) * 0.85);

            if (isVisible) {
                // Remove the data attribute and add the 'revealed' class
                section.classList.add('revealed'); 
            }
        });
    };
    
    // Initial setup: Hide elements before they are revealed
    sections.forEach(section => {
        // Add CSS to hide sections until they are 'revealed'
        section.style.opacity = 0;
        section.style.transform = 'translateY(20px)';
        section.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
    });

    // CSS for the revealed state (add this to your style.css):
    // .story-section.revealed {
    //     opacity: 1 !important;
    //     transform: translateY(0) !important;
    // }

    window.addEventListener('scroll', checkVisibility);
    window.addEventListener('resize', checkVisibility);
    checkVisibility(); // Run on load to catch elements already in view
});